"""Run against the installed PowerShell, Git and Delta in a temporary tree."""
from pathlib import Path
import os
import re
import subprocess
import tempfile

script = Path(__file__).resolve().with_name("Show-Orig.ps1")
environment = dict(os.environ, GIT_CONFIG_NOSYSTEM="1", GIT_CONFIG_GLOBAL=os.devnull)
environment.pop("DELTA_FEATURES", None)


def review(root):
    result = subprocess.run(
        ["pwsh", "-NoLogo", "-NoProfile", "-NonInteractive", "-File", str(script), str(root)],
        capture_output=True, check=True, env=environment, encoding="utf-8",
    )
    return re.sub(r"\x1b\[[0-9;]*[A-Za-z]", "", result.stdout)


def snapshot(root):
    return {p.relative_to(root): p.read_bytes() for p in root.rglob("*") if p.is_file()}


with tempfile.TemporaryDirectory() as temp:
    base = Path(temp) / "docs [copy]"
    base.mkdir()
    assert not review(base).strip()
    cases = [
        ("1/A.md", "apple", "pear"),
        ("1/1.1/B [draft].md", "cat", "dog"),
        ("2/C's.md", "café", "thé"),
    ]
    for name, old, new in cases + [("2/D.md", "stable", "stable")]:
        path = base / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(new + "\n", encoding="utf-8")
        path.with_name(path.name + ".orig").write_text(old + "\n", encoding="utf-8")
    (base / "orphan.orig").write_text("never shown\n", encoding="utf-8")
    before = snapshot(base)
    for _ in range(2):
        result = review(base)
        lines = [line.strip() for line in result.splitlines()]
        for name, old, new in cases:
            assert Path(name).name + ".orig" in result, name
            assert lines.count(old) == lines.count(new) == 1, lines
            assert lines.index(old) < lines.index(new), lines
        assert "stable" not in lines and "D.md.orig" not in result
        assert "Skipping unpaired" in result and "never shown" not in result
        assert snapshot(base) == before

print("Passed empty tree, three nested pairs, unchanged and orphan cases, repeat and file preservation")
