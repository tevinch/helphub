"""Filter plain, UTF-8, ISO-dated git blame output before it reaches Delta."""

import re
import sys

HEADER = re.compile(
    rb"^\^?[0-9a-f]{4,40} \((?P<name>.+?) +"
    rb"\d{4}-\d\d-\d\d \d\d:\d\d:\d\d [+-]\d{4} +\d+\) "
)


def compact(line):
    match = HEADER.match(line)
    if not match:
        return line
    try:
        words = match["name"].decode("utf-8").split()
    except UnicodeDecodeError:
        return line
    if not words or words == ["Not", "Committed", "Yet"]:
        return line

    # Delta 0.24.0 needs two non-space ends to recognize the author field.
    short = "".join(word[0] for word in words) if len(words) > 1 else words[0][:2]
    if len(short) < 2:
        return line
    return line[:match.start("name")] + short.encode("utf-8") + line[match.end("name"):]


if __name__ == "__main__":
    for row in sys.stdin.buffer:
        sys.stdout.buffer.write(compact(row))
