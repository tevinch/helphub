"""Encode existing MKV files into timestamp-prefixed sibling folders."""

import argparse
from datetime import datetime
import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory


PREFIX_FORMATS = {"time": "%H-%M", "date": "%Y-%m-%d", "date-time": "%Y-%m-%d_%H-%M"}


def output_path(source, started_at, prefix="time"):
    folder = source.parent
    if not folder.name:
        raise ValueError(f"Place the input in a named folder: {source}")
    stamp = started_at.strftime(PREFIX_FORMATS[prefix])
    return folder.parent / f"{stamp} {folder.name}" / source.with_suffix(".mp4").name


def collect_inputs(operands):
    sources = []
    for operand in operands:
        path = Path(os.path.abspath(operand))
        if path.is_dir():
            matches = sorted(
                (child for child in path.iterdir() if child.suffix.lower() == ".mkv" and child.is_file()),
                key=lambda child: (child.name.casefold(), child.name),
            )
            if not matches:
                raise ValueError(f"No MKV files directly inside {path}")
            sources.extend(matches)
        elif path.suffix.lower() == ".mkv" and path.is_file():
            sources.append(path)
        else:
            raise ValueError(f"Expected an existing MKV file or a folder: {path}")
    if not sources:
        raise ValueError("Provide at least one MKV file or source folder")
    return list(dict.fromkeys(sources))


def preset_entries(entries):
    for entry in entries:
        if entry.get("Folder"):
            yield from preset_entries(entry.get("ChildrenArray", []))
        else:
            yield entry


def transcode(operands, *, cli, preset_file, preset, prefix="time", started_at=None):
    started_at = datetime.now() if started_at is None else started_at
    sources = collect_inputs(operands)
    preset_file = Path(os.path.abspath(preset_file))
    with preset_file.open(encoding="utf-8-sig") as file:
        exported = json.load(file)
    entries = exported.get("PresetList", []) if isinstance(exported, dict) else []
    matches = [entry for entry in preset_entries(entries) if entry.get("PresetName") == preset]
    if len(matches) != 1 or matches[0].get("FileFormat") != "av_mp4":
        raise ValueError(f"Expected one exported MP4 preset named {preset!r} in {preset_file}")

    targets = [output_path(source, started_at, prefix) for source in sources]
    if len(set(targets)) != len(targets):
        raise ValueError("Multiple input files produce the same output name")

    folders = list(dict.fromkeys(target.parent for target in targets))
    created = []
    try:
        for folder in folders:
            folder.mkdir()
            created.append(folder)
        for source, target in zip(sources, targets):
            with TemporaryDirectory(prefix=".handbrake-", dir=target.parent) as directory:
                staged = Path(directory) / target.name
                subprocess.run([
                    os.fspath(cli), "--preset-import-file", str(preset_file), "--preset", preset,
                    "-i", str(source), "-o", str(staged),
                ], check=True)
                if not staged.is_file() or staged.stat().st_size == 0:
                    raise RuntimeError(f"HandBrake produced no MP4 for {source}")
                if os.name == "nt":
                    staged.rename(target)
                else:
                    os.link(staged, target)
    finally:
        for folder in reversed(created):
            try:
                folder.rmdir()
            except OSError:
                pass
    return targets


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cli", default="HandBrakeCLI", help="path to the official HandBrakeCLI executable")
    parser.add_argument("--preset-file", required=True, type=Path, help="exported HandBrake presets JSON")
    parser.add_argument("--preset", required=True, help="case-sensitive name of the exported MP4 preset")
    parser.add_argument("--prefix", choices=PREFIX_FORMATS, default="time")
    parser.add_argument("inputs", nargs="+", type=Path, help="MKV files or folders containing them")
    args = parser.parse_args()
    try:
        outputs = transcode(
            args.inputs, cli=args.cli, preset_file=args.preset_file, preset=args.preset, prefix=args.prefix,
        )
    except subprocess.CalledProcessError as error:
        parser.exit(1, f"HandBrakeCLI exited with status {error.returncode}. See its output above.\n")
    except (OSError, ValueError, RuntimeError) as error:
        parser.exit(1, f"{error}\n")
    for output in outputs:
        print(output)


if __name__ == "__main__":
    main()
