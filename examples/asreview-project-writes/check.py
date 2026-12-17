"""Compare ASReview project writes in two disposable local projects."""

from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from importlib.metadata import version
from pathlib import Path
import sqlite3
from tempfile import TemporaryDirectory
from threading import Barrier

from asreview import Project, Record


def decisions(path):
    # A new handle observes only committed decisions.
    with Project(path) as project:
        frame = project.db.get_results_table(columns=["record_id", "label", "user_id"])
        return sorted(frame.itertuples(index=False, name=None))


def save(path, record_id, start=None):
    with Project(path) as project:
        db = project.db
        if start is not None:
            start.wait(timeout=30)
        db.label_record(record_id, record_id % 2, user_id=100 + record_id)
    return record_id


def run(root):
    a, b = root / "a", root / "b"
    burst = range(2, 14)
    for path in (a, b):
        with Project.create(path) as project:
            assert project.db_path == path / "results.db"
            project.db.input.add_records([Record(i, "demo") for i in range(14)])
            project.db.label_record(0, 0, user_id=100)

    with closing(sqlite3.connect(a / "results.db")) as holder:
        holder.execute("BEGIN IMMEDIATE")
        assert holder.in_transaction
        save(b, 1)
        assert decisions(b) == [(0, 0, 100), (1, 1, 101)]
        print("A reserved for writing. B saved a second decision.")
        try:
            save(a, 1)
        except sqlite3.OperationalError as exc:
            if exc.sqlite_errorcode != sqlite3.SQLITE_BUSY:
                raise
            print("A second writer to A got SQLITE_BUSY.")
        else:
            raise AssertionError("Expected the competing write to be blocked")
        assert holder.in_transaction and decisions(a) == [(0, 0, 100)]
        holder.rollback()

    # This controlled attempt is known to have failed before writing.
    save(a, 1)
    assert decisions(a) == decisions(b)
    print("After release, both projects have two decisions.")

    # Twelve independent connections, each labeling a different record.
    start = Barrier(len(burst))
    with ThreadPoolExecutor(max_workers=len(burst)) as pool:
        jobs = [pool.submit(save, a, i, start) for i in burst]
        assert [job.result() for job in jobs] == list(burst)
    assert decisions(a) == [(i, i % 2, 100 + i) for i in range(14)]
    assert decisions(b) == [(0, 0, 100), (1, 1, 101)]
    print("12 concurrent calls completed. Fresh reads found 14 decisions in A and 2 in B.")


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run without -O so the checks are active.")
    print("ASReview", version("asreview"), "SQLite", sqlite3.sqlite_version)
    with TemporaryDirectory() as folder:
        run(Path(folder))
