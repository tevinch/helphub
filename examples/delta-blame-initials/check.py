"""Run with python3 check.py from this directory."""

import re
import subprocess
import sys
from pathlib import Path

prefix = b"^0123456 ("
suffix = b" 2026-01-02 03:04:05 +0000   1) "
source = b'    print("John Doe: 2026-01-02")\n'


def sample(name):
    return prefix + name.encode() + suffix + source


cases = [
    ("John Doe", "JD"),
    ("Mary    Ann Lee", "MAL"),
    ("Ada", "Ad"),
    ("José Álvarez", "JÁ"),
    ("Not Committed Yet", "Not Committed Yet"),
    ("X", "X"),
]
raw = b"".join(sample(name) for name, _ in cases) + b"unrelated line\n"
expected = b"".join(sample(short) for _, short in cases) + b"unrelated line\n"
filtered = subprocess.check_output(
    [sys.executable, str(Path(__file__).with_name("initials.py"))], input=raw
)
assert filtered == expected
rendered = subprocess.check_output(
    ["delta", "--no-gitconfig", "--paging=never", "--blame-format={author:<2} {commit:<8}"],
    input=filtered.splitlines(keepends=True)[0],
)
plain = re.sub(rb"\x1b\[[0-9;]*[mK]", b"", rendered)
assert plain.startswith(b"JD ^0123456") and source.strip() in plain, plain
print("Checked six names, unchanged source and the Delta display.")
