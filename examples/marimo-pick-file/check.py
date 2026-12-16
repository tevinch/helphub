"""Only uses empty placeholder files. Never starts a notebook."""
from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path
import sys
import tempfile
from unittest.mock import patch

import pick

if not __debug__:
    raise SystemExit("Run without -O")

with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp).resolve()
    work = root / "workspace"
    (work / "data" / "large").mkdir(parents=True)
    notes = root / "real notes"
    notes.mkdir()
    target = notes / "Draft one.py"
    target.touch()
    (work / "notes").symlink_to(notes, target_is_directory=True)
    (work / "next.py").touch()
    # Entries are data/, next.py, notes@. A symlink is followed only on selection.
    scanned = []

    def record(event, args):
        if event in ("os.listdir", "os.scandir") and isinstance(args[0], (str, bytes)):
            scanned.append(Path(args[0]))

    sys.addaudithook(record)
    answers = iter(["0", "3", "..", "3", "1", "n", "1", "y"])
    out = StringIO()
    with redirect_stdout(out):
        selected = pick.choose(work, lambda prompt: next(answers))
    assert selected == target and repr(str(target)) in out.getvalue()
    assert scanned and set(scanned) == {work, work / "notes"}
    with redirect_stdout(out):
        assert pick.choose(work, lambda prompt: "q") is None
        with patch.object(sys, "argv", ["pick.py", str(work), "--headless"]):
            with patch.object(pick, "choose", return_value=selected):
                with patch.object(pick.subprocess, "run") as launch:
                    pick.main()
    launch.assert_called_once_with(
        [sys.executable, "-I", "-m", "marimo", "edit", "--headless", str(target)],
        check=True,
    )
    assert target.read_bytes() == b""
    print("Picker, navigation, scan scope, confirmation and command passed")
