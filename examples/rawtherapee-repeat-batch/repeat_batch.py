"""Save a paused RawTherapee queue and render its photos again."""

import argparse
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
from zipfile import ZipFile


def save_queue(queue, archive):
    raw = queue.read_bytes()
    rows = raw.decode("utf-8-sig").splitlines()
    if not rows or not rows[0].startswith("input image full path|param file full path|"):
        raise ValueError("Expected a nonempty RawTherapee queue.csv.")
    entries = []
    for row in rows[1:]:
        fields = row.split("|")
        if len(fields) < 15 or not fields[0] or not fields[1]:
            raise ValueError("Incomplete queue entry. Pause the queue before saving it.")
        image, profile = map(Path, fields[:2])
        if not image.is_absolute() or not image.is_file() or not profile.is_file():
            raise ValueError(f"Missing queued input or profile: {image}")
        if fields[13] not in ("0", "false", ""):
            raise ValueError("Use ordinary queue entries; fast export uses different processing.")
        entries.append((image, profile))
    if not entries:
        raise ValueError("Queue is empty. Save it before starting the export.")
    with tempfile.TemporaryDirectory(dir=archive.parent) as tmp:
        staged = Path(tmp) / "saved.zip"
        with ZipFile(staged, "w") as bundle:
            for index, (_, profile) in enumerate(entries):
                bundle.write(profile, f"{index}.pp3")
            bundle.writestr("photos.json", json.dumps([str(photo) for photo, _ in entries]))
        if queue.read_bytes() != raw:
            raise ValueError("Queue changed during capture. Stop processing and retry.")
        archive.hardlink_to(staged)
    print(f"Saved {len(entries)} queued photos to {archive}")


def render(archive, kind, destination, only):
    with ZipFile(archive) as bundle:
        images = [Path(name) for name in json.loads(bundle.read("photos.json"))]
        selected = set(only) if only else set(range(1, len(images) + 1))
        if not selected or not selected <= set(range(1, len(images) + 1)):
            raise ValueError("Photo numbers must be present in the saved batch.")
        items = [(i, path) for i, path in enumerate(images, 1) if i in selected]
        if not all(image.is_absolute() and image.is_file() for _, image in items):
            raise ValueError("One or more original photos are missing.")
        renderer = shutil.which("rawtherapee-cli")
        if not renderer:
            raise ValueError("Put rawtherapee-cli on PATH.")
        settings = ["-j92"] if kind == "jpg" else ["-t", "-b16"]
        destination.mkdir()
        with tempfile.TemporaryDirectory(dir=destination) as tmp:
            work = Path(tmp)
            for number, image in items:
                profile = work / "current.pp3"
                profile.write_bytes(bundle.read(f"{number - 1}.pp3"))
                name = f"{number:04d}-{image.stem}.{kind}"
                staged = work / name
                subprocess.run([renderer, "-o", str(staged), "-p", str(profile),
                                *settings, "-c", str(image)], check=True)
                if not staged.is_file() or not staged.stat().st_size:
                    raise ValueError(f"No output for {image}")
                (destination / name).hardlink_to(staged)
                staged.unlink()
    print(f"Rendered {len(items)} photos to {destination}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    cmds = parser.add_subparsers(dest="command", required=True)
    save = cmds.add_parser("save")
    save.add_argument("queue", type=Path)
    save.add_argument("archive", type=Path)
    listing = cmds.add_parser("list")
    listing.add_argument("archive", type=Path)
    run = cmds.add_parser("render")
    run.add_argument("archive", type=Path)
    run.add_argument("format", choices=("tif", "jpg"))
    run.add_argument("destination", type=Path)
    run.add_argument("--only", type=int, nargs="+", metavar="NUMBER")
    args = parser.parse_args()
    if args.command == "save":
        save_queue(args.queue, args.archive)
    elif args.command == "list":
        with ZipFile(args.archive) as bundle:
            for number, image in enumerate(json.loads(bundle.read("photos.json")), 1):
                print(number, image)
    else:
        render(args.archive, args.format, args.destination, args.only)


if __name__ == "__main__":
    main()
