"""Read-only, version-specific preview of pipx manifest sync decisions."""

import argparse
from importlib.metadata import version
import json
import logging
import os
from pathlib import Path
import sys


def stop(reason):
    print(json.dumps({"error": reason}), file=sys.stderr)
    raise SystemExit(2)


def inspect_store(manifest_path, home, prune):
    # Set the store in this process before pipx initializes its path context.
    os.environ["PIPX_HOME"] = str(home)
    from packaging.utils import canonicalize_name
    from pipx.commands.manifest import _load_manifest, _read_venv_state
    from pipx.commands.transaction import _pending_reinstall_backups
    from pipx.paths import CTX
    from pipx.pipx_metadata_file import LEGACY_UNFINISHED_MARKER, PIPX_INFO_FILENAME
    from pipx.util import PipxError
    from pipx.venv import VenvContainer

    if CTX.home != home or CTX.venvs.is_symlink() or not CTX.venvs.is_dir():
        stop("Expected the selected pipx home to contain a local venvs directory.")
    if CTX.trash.is_symlink() or any(_pending_reinstall_backups()):
        stop("Cannot preview a redirected trash directory or pending recovery.")
    for path in CTX.venvs.iterdir():
        if path.is_symlink() or path.name.endswith(".txn"):
            stop("Found a symlink or pending transaction in venvs.")
        if path.is_dir():
            metadata = path / PIPX_INFO_FILENAME
            if (path / LEGACY_UNFINISHED_MARKER).exists():
                stop("Found an unfinished installation.")
            if metadata.is_symlink() or (metadata.exists() and not metadata.is_file()):
                stop("Expected ordinary local metadata files.")

    try:
        manifest = _load_manifest(manifest_path, require_locks=True)
    except PipxError:
        stop("Manifest validation failed. Check tool names, suffixes and required lock files.")

    store = VenvContainer(CTX.venvs)
    actions = []
    declared = {tool.environment for tool in manifest.tools}
    for tool in manifest.tools:
        try:
            path = store.get_venv_dir(tool.environment)
            if path.exists() and not path.is_dir():
                stop("A declared environment path is not a directory.")
            state = _read_venv_state(path)
        except PipxError:
            stop("Cannot determine declared environment state. No prune plan produced.")

        if not state.existed:
            action = "install"
        elif state.recorded.main_package.pinned:
            action = "skip_pinned"
        else:
            action = "force_install"
        actions.append({"environment": tool.environment, "action": action})

    candidates = []
    if prune:
        candidates = sorted(
            path.name for path in store.iter_venv_dirs()
            if canonicalize_name(path.name) not in declared
        )
    return {
        "pipx": version("pipx"),
        "home": str(home),
        "actions": actions,
        "prune_requested": prune,
        "uninstall_only_if_sync_succeeds": candidates,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("--home", type=Path, required=True, help="Existing pipx home")
    parser.add_argument("--prune", action="store_true", help="List potential removals")
    args = parser.parse_args()
    if version("pipx") != "1.21.5":
        stop("This example requires pipx 1.21.5.")
    logging.disable(logging.CRITICAL)
    try:
        result = inspect_store(args.manifest, args.home.expanduser().absolute(), args.prune)
    except OSError:
        stop("Could not read the selected store, manifest or lock files.")
    print(json.dumps(result, indent=2))
