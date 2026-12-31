# Read EditorConfig results before closing stdin

An editor can ask for one file at a time and leave the process running. With the 0.12.11 C command, a pipe can stay silent while the editor waits for a reply. Even if you change the buffering, a header by itself might be a complete answer or the start of a longer one.

[stream.c](stream.c) uses the [same C library](https://github.com/editorconfig/editorconfig-core-c/tree/v0.12.11/include/editorconfig) to resolve each path. It opens a fresh handle per lookup so changes to nested configuration take effect on the next request. After the last property it writes a blank line and flushes stdout. That step also runs when no properties match.

## Try it

On a POSIX system with the EditorConfig development headers and library installed, run

```sh
cc -std=c99 stream.c -leditorconfig -o stream
printf '%s\n' "$PWD/a.txt" "$PWD/b.txt" | ./stream
```

For a nonstandard install, add the include and library paths from `pkg-config --cflags --libs editorconfig` if available. Keep the normal `editorconfig` command for file arguments, alternate configuration names or compatibility flags. This separate executable only reads paths on stdin.

For a Python client, pass a full path and wait for exactly one blank line before submitting the next request.

```python
from pathlib import Path
from subprocess import PIPE, Popen


def properties(proc, path):
    path = str(Path(path).absolute())
    if path != path.strip() or any(c in path for c in "\r\n\0"):
        raise ValueError("Path cannot round-trip through the line protocol")
    proc.stdin.write(path + "\n")
    proc.stdin.flush()
    if proc.stdout.readline() != f"[{path}]\n":
        raise RuntimeError("Missing or unexpected path header")
    result = {}
    for line in proc.stdout:
        if line == "\n":
            return result
        key, value = line.rstrip("\n").split("=", 1)
        result[key] = value
    raise RuntimeError("Incomplete response")


with Popen(["./stream"], stdin=PIPE, stdout=PIPE, text=True) as p:
    print(properties(p, "a.txt"))
    print(properties(p, "b.txt"))
```

Like the C command, the reader trims surrounding whitespace and skips blank input lines. Use ordinary local paths and single-line property values. The C core preserves the escape sequences inside quoted strings such as `"a\n\nb"`. On a parse error the helper reports the error on stderr and exits. Treat EOF before the delimiter as a failure.

## Check the live pipe

Run `python3 verify.py` with the matching C command on PATH. The test compares each reply with the ordinary argument form, including a path with spaces, a file without properties and a changed nested configuration. The final request ends at EOF without a newline.

On macOS with EditorConfig C Core 0.12.11, all three earlier replies arrived while the input pipe stayed open. Running `python3 verify.py editorconfig -` as a control timed out on the first reply.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
