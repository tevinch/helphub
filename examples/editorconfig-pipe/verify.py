"""Check responses on a live pipe against the C core's command-line output."""
import os
import select
import subprocess
import sys
import tempfile
import time
from pathlib import Path


def read_frame(p):
    out = bytearray()
    end = time.monotonic() + 2
    while not out.endswith(b"\n\n"):
        timeout = end - time.monotonic()
        if timeout <= 0 or not select.select([p.stdout], [], [], timeout)[0]:
            raise AssertionError(f"No complete frame while stdin is open: {out!r}")
        chunk = os.read(p.stdout.fileno(), 4096)
        assert chunk, f"Unexpected EOF: {out!r}"
        out.extend(chunk)
    return bytes(out)


def check(root):
    config = root / ".editorconfig"
    config.write_text("root=true\n[*.txt]\ncharset=utf-8\n")
    sub = root / "child"
    sub.mkdir()
    nested = sub / ".editorconfig"
    nested.write_text('[*.txt]\ncustom="a\\n\\nb"\n')
    a = sub / "café notes.txt"
    b = root / "none.dat"
    a.touch()
    b.touch()

    cmd = sys.argv[1:] or ["./stream"]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE) as p:
        try:
            def request(path, expected):
                arg = os.fsencode(path)
                normal = subprocess.check_output(["editorconfig", str(path)])
                assert normal == expected, normal
                p.stdin.write(b"\n\t " + arg + b"  \r\n")
                p.stdin.flush()
                actual = read_frame(p)
                assert actual == b"[" + arg + b"]\n" + normal + b"\n", actual
                assert p.poll() is None

            request(a, b'charset=utf-8\ncustom="a\\n\\nb"\n')
            request(b, b"")
            nested.write_text("[*.txt]\ncharset=latin1\n")
            request(a, b"charset=latin1\n")
            out, _ = p.communicate(os.fsencode(b), timeout=2)
            assert p.returncode == 0 and out == b"[" + os.fsencode(b) + b"]\n\n"
        finally:
            if p.poll() is None:
                p.kill()
    print("One process returned three complete frames before EOF and one at EOF.")


with tempfile.TemporaryDirectory() as directory:
    check(Path(directory).resolve())
