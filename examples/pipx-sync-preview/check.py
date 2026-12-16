"""Exercise the preview against synthetic records inside a temporary directory."""

from dataclasses import replace
from importlib.metadata import version
import json
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory


def snapshot(root):
    return {
        str(p.relative_to(root)): (
            p.lstat().st_mtime_ns,
            os.readlink(p) if p.is_symlink() else p.read_bytes() if p.is_file() else None,
        )
        for p in root.rglob("*")
    }


def fixture(root):
    from pipx.pipx_metadata_file import PIPX_INFO_FILENAME, PipxMetadata

    store = root / "venvs"
    store.mkdir()
    for name in ("kept", "fixed", "old", "old-pinned"):
        directory = store / name
        directory.mkdir()
        record = PipxMetadata(directory, read=False)
        record.main_package = replace(
            record.main_package, package=name, package_or_url=name + "==1",
            package_version="1", pinned=name in ("fixed", "old-pinned"),
        )
        (directory / PIPX_INFO_FILENAME).write_text(json.dumps(record.to_dict()))
    (root / "tool.toml").write_text(
        """[project]
name = "sample"
version = "0"
dependencies = []
[dependency-groups]
kept = ["kept==1"]
fixed = ["fixed==2"]
fresh-dev = ["fresh"]
[tool.pipx]
version = "1.0"
[tool.pipx.tools.fresh-dev]
suffix = "-dev"
lock = "pylock.fresh.toml"
"""
    )
    # Only existence is validated at the manifest-loading stage.
    (root / "pylock.fresh.toml").write_text("# placeholder for the preview\n")
    for item in ("bin", "man"):
        path = root / item
        path.mkdir()
        (path / "old").symlink_to(store / "old" / "sample")


def verify(root, prune=False, fail=False):
    before = snapshot(root)
    command = [
        sys.executable, "-I", "-B", str(Path(__file__).with_name("preview.py")),
        str(root / "tool.toml"), "--home", str(root),
    ]
    if prune:
        command.append("--prune")
    run = subprocess.run(command, capture_output=True, text=True)
    assert before == snapshot(root), "the preview changed the fixture"
    if fail:
        assert run.returncode == 2 and not run.stdout and json.loads(run.stderr)["error"]
        return
    assert run.returncode == 0, run.stderr
    result = json.loads(run.stdout)
    assert result["actions"] == [
        {"environment": "kept", "action": "force_install"},
        {"environment": "fixed", "action": "skip_pinned"},
        {"environment": "fresh-dev", "action": "install"},
    ]
    assert result["prune_requested"] == prune
    assert result["uninstall_only_if_sync_succeeds"] == (["old", "old-pinned"] if prune else [])


if __name__ == "__main__":
    assert version("pipx") == "1.21.5"
    with TemporaryDirectory() as tmp:
        root = Path(tmp)
        os.environ["PIPX_HOME"] = tmp
        fixture(root)
        verify(root)
        verify(root, prune=True)
        verify(root, prune=True)
        lock = root / "pylock.fresh.toml"
        lock.rename(root / "missing.toml")
        verify(root, prune=True, fail=True)
        (root / "missing.toml").rename(lock)
        (root / "venvs" / ".kept.txn").touch()
        verify(root, prune=True, fail=True)
        (root / "venvs" / ".kept.txn").unlink()
        (root / "venvs" / "kept" / "pipx_metadata.json").write_text("{}")
        verify(root, prune=True, fail=True)
    print("Preview and read-only checks passed")
