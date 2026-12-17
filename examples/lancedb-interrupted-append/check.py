"""Run four local append races, with a controlled pause in one input stream."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from random import Random
from tempfile import TemporaryDirectory
from threading import Event
from time import monotonic, sleep

import lancedb
import pyarrow as pa

SCHEMA = pa.schema([("id", pa.int64()), ("data", pa.binary())])
FIRST = list(range(1, 5))
SECOND = list(range(5, 17))
FAILURE = "intentional source failure"


def batch(ids):
    # Make the paused writer large enough to observe local staging.
    payload = [Random(i).randbytes(2 * 1024**2) if i in SECOND else b"" for i in ids]
    return pa.record_batch([pa.array(ids), pa.array(payload)], schema=SCHEMA)


def staged_bytes(folder):
    # All other rows have empty payloads. Only the suspended writer creates
    # multi-megabyte files in this private directory.
    deadline = monotonic() + 5
    while monotonic() < deadline:
        largest = max((p.stat().st_size for p in Path(folder).rglob("*")
                       if p.is_file()), default=0)
        if largest >= 1024**2:
            return largest
        sleep(0.05)
    raise AssertionError("No evidence of data written before the interruption")


def verify(table, expected, versions):
    rows = table.to_arrow().sort_by("id")
    ids = rows.column("id").to_pylist()
    history = sorted(entry["version"] for entry in table.list_versions())
    assert ids == expected, ids
    assert rows.equals(pa.Table.from_batches([batch(expected)]))
    assert table.count_rows() == len(expected)
    assert history == list(range(1, versions + 1)), history
    assert table.version == versions
    return f"v{table.version} ids={ids}"


def run(folder, shared, fail):
    def reopen():
        return lancedb.connect(folder).open_table("records")

    slow = lancedb.connect(folder).create_table("records", data=batch([0]))
    fast = slow if shared else reopen()
    observer = reopen()
    for handle in (slow, fast, observer):
        verify(handle, [0], 1)

    waiting = Event()
    resume = Event()
    consumed = []

    def stream():
        for start in range(0, len(SECOND), 2):
            ids = SECOND[start : start + 2]
            yield batch(ids)
            consumed.extend(ids)  # the reader requested another batch
            if len(consumed) == 8:
                waiting.set()
                if not resume.wait(20):
                    raise TimeoutError("the other append did not complete")
                if fail:
                    raise RuntimeError(FAILURE)

    reader = pa.RecordBatchReader.from_batches(SCHEMA, stream())
    with ThreadPoolExecutor(max_workers=2) as pool:
        pending = pool.submit(slow.add, reader)
        try:
            started = waiting.wait(20)
            assert started, "input stream never advanced"
            result = pool.submit(fast.add, batch(FIRST)).result(timeout=15)
            assert result.version == 2
            assert not pending.done()
            staged = staged_bytes(folder)
            assert not pending.done()
            verify(reopen(), [0] + FIRST, 2)
        finally:
            resume.set()
        try:
            result = pending.result(timeout=20)
        except Exception as error:
            if not fail or FAILURE not in str(error):
                raise
            status = type(error).__name__
        else:
            assert not fail and result.version == 3
            status = "success"

    assert consumed == (SECOND[:8] if fail else SECOND), consumed
    expected = [0] + FIRST if fail else [0] + FIRST + SECOND
    message = verify(reopen(), expected, 2 if fail else 3)
    before = observer.version
    observer.checkout_latest()
    verify(observer, expected, 2 if fail else 3)
    print("shared" if shared else "separate", status, message,
          f"observer v{before} -> v{observer.version}, staged bytes >= {staged}")

    if fail:
        # Only this controlled input failure has been established here.
        retry = slow.add(batch(SECOND))
        assert retry.version == 3
        print("  fresh input:", verify(reopen(), [0] + FIRST + SECOND, 3))


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run Python without -O to enable the checks.")
    print("LanceDB", lancedb.__version__, "PyArrow", pa.__version__)
    for shared_handle in (False, True):
        for broken_input in (False, True):
            with TemporaryDirectory() as path:
                run(path, shared_handle, broken_input)
