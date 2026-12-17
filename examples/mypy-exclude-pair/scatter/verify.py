"""Compare the same calls with and without the hook."""
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

from chart import scatter


def check(config: str, cache: str, expected: list[str]) -> None:
    proc = subprocess.run(
        [sys.executable, "-m", "mypy", "--strict", "--no-pretty", "--no-color-output",
         "--no-error-summary", "--cache-dir", cache, "--config-file", config,
         "chart.py", "calls.py", "rules.py"],
        capture_output=True, text=True,
    )
    if proc.stdout.splitlines() != expected or proc.returncode != int(bool(expected)):
        raise AssertionError((proc.returncode, proc.stdout, proc.stderr, expected))


with TemporaryDirectory() as tmp:
    lines = Path("calls.py").read_text(encoding="utf-8").splitlines()
    diagnoses = [
        f"calls.py:{n}: error: {line.split('# ', 1)[1]}  [misc]"
        for n, line in enumerate(lines, start=1) if "# " in line
    ]
    assert len(diagnoses) == 8
    check("", tmp + "/baseline", [])
    check("rules.ini", tmp + "/enabled", diagnoses)

assert scatter([], [], True, "red", "solid", 0) is None
assert scatter([], [], line_style=(3, 4)) == (3, 4)
assert scatter([], [], line_style="dotted", dashes=(2,)) == (2,)


def dynamic(style: str) -> None:
    scatter([], [], line_style=style, dashes=(1,))


for call, message in [
    (lambda: scatter([], [], False, line_width=0), "line settings require a line"),
    (lambda: scatter([], [], line_style=(4,), dashes=()), "two dash patterns"),
    (lambda: dynamic("solid"), "solid with dashes"),
]:
    try:
        call()
    except ValueError as exc:
        assert str(exc) == message
    else:
        raise AssertionError(message)
print("Baseline clean. Eight expected diagnostics with the hook. Runtime checks passed.")
