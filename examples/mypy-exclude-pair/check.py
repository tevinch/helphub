"""Run with the same interpreter in which mypy is installed."""

from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory

from api_example import choose, foo


def check(directory: Path, name: str, lines: list[str], expected: dict[int, str]) -> None:
    path = directory / name
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    run = subprocess.run(
        [sys.executable, "-m", "mypy", "--strict", "--no-pretty",
         "--no-error-summary", "--no-color-output", "--cache-dir", str(directory / "cache"),
         "api_example.py", str(path)],
        cwd=Path(__file__).resolve().parent, text=True, capture_output=True,
    )
    errors = [line for line in run.stdout.splitlines() if ": error:" in line]
    numbers = {
        int(match[1]): match[2] for line in errors
        if (match := re.search(re.escape(name) + r":(\d+): error: .*\[([a-z-]+)\]$", line))
    }
    if run.returncode != int(bool(expected)) or numbers != expected or len(errors) != len(expected):
        raise AssertionError(run.stdout + run.stderr)
    print(name, "rejected lines", sorted(numbers))


with TemporaryDirectory() as tmp:
    root = Path(tmp)
    check(root, "valid.py", [
        "from api_example import choose, foo",
        "foo(bar=42, baz=42)",
        "foo(bar=None, baz=42)",
        "foo(bar=None, baz=None)",
        "choose(left=0)",
        "choose(right=0)",
        "choose(left=1, right=2)",
        "def narrowed(bar: int | None, baz: int | None) -> int | None:",
        "    if bar is None:",
        "        return foo(bar=bar, baz=baz)",
        "    if baz is not None:",
        "        return foo(bar=bar, baz=baz)",
        "    return None",
    ], {})
    check(root, "invalid.py", [
        "from api_example import choose, foo",
        "foo(bar=42, baz=None)",
        "foo(baz=None, bar=0)",
        "choose()",
        "choose(left=None, right=None)",
        "def unknown(bar: int | None, baz: int | None) -> None:",
        "    foo(bar=bar, baz=baz)",
    ], {2: "call-overload", 3: "call-overload", 4: "call-overload",
        5: "call-overload", 7: "arg-type"})

assert foo(bar=42, baz=42) == 42
assert foo(bar=None, baz=42) == 42
assert foo(bar=None, baz=None) is None
assert choose(left=0, right=9) == 0
assert choose(right=9) == 9
print("Runtime checks passed")
