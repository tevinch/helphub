"""Test with local Dufs, curl, and a grep that supports --line-buffered."""
from pathlib import Path
from tempfile import TemporaryDirectory
import os
import select
import subprocess
import time


def request(sock, path, status, head=False):
    args = ["curl", "--silent", "--show-error", "--max-time", "3",
            "--noproxy", "*", "--unix-socket", str(sock), "--output", os.devnull,
            "--write-out", "%{http_code}"]
    if head:
        args.append("--head")
    actual = subprocess.check_output(args + ["http://localhost" + path])
    assert actual == str(status).encode(), (path, actual)


def collect(root):
    sock = root / "local.sock"
    data = root / "data"
    data.mkdir()
    (data / "note.txt").write_text("sample")
    with subprocess.Popen(["dufs", "--bind", str(sock), str(data)],
                          env={"PATH": os.environ["PATH"]},
                          stdout=subprocess.PIPE, stderr=subprocess.STDOUT) as server:
        try:
            for _ in range(100):
                if sock.exists():
                    break
                assert server.poll() is None, server.stdout.read()
                time.sleep(0.05)
            assert sock.exists()
            request(sock, "/__dufs__/health", 200)
            request(sock, "/note.txt", 200)
            request(sock, "/__dufs__/health", 200)
            request(sock, "/missing", 404)
            request(sock, "/__dufs__/health", 200, head=True)
            request(sock, "/__dufs__/health?verbose", 200)
        finally:
            server.terminate()
            server.wait(timeout=3)
        return server.stdout.read()


def check(raw):
    lines = raw.splitlines(keepends=True)
    hidden = b' INFO - - "GET /__dufs__/health" 200\n'
    hits = [line for line in lines if line.endswith(hidden)]
    assert len(hits) == 2, raw
    for suffix in [b'GET /note.txt" 200', b'GET /missing" 404',
                   b'HEAD /__dufs__/health" 200', b'GET /__dufs__/health?verbose" 200']:
        assert suffix in raw, raw
    extra = b''.join(hits[0].replace(b'200\n', status+b'\n') for status in (b'403', b'503'))
    extra += hits[0].replace(b'/health"', b'/health/details"')
    extra += hits[0].replace(b'INFO', b'WARN')
    expected = b''.join(line for line in lines if line not in hits) + extra
    with subprocess.Popen(["sh", "view.sh"], stdin=subprocess.PIPE, stdout=subprocess.PIPE) as view:
        view.stdin.write(raw + extra)
        view.stdin.flush()
        ready, _, _ = select.select([view.stdout], [], [], 2)
        assert ready, "No output while input was still open"
        out = os.read(view.stdout.fileno(), 65536)
        out += view.communicate(timeout=3)[0]
        assert view.returncode == 0 and out == expected, (out, expected)
    print("Two probe successes hidden, remaining bytes identical. Output arrived before EOF.")


with TemporaryDirectory(dir="/tmp") as home:
    log = collect(Path(home))
    check(log)
