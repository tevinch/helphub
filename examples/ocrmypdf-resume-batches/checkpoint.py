"""Process one inclusive range of pages into a new, complete PDF checkpoint."""

import argparse
import os
from pathlib import Path
import re
import subprocess
import tempfile


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("pages", help="One page or a range, e.g. 1-20 or 21-end")
    parser.add_argument("destination", type=Path)
    parser.add_argument("--language", default="eng", help="Installed Tesseract language(s)")
    args = parser.parse_args()
    if not re.fullmatch(r"[1-9]\d*(?:-(?:[1-9]\d*|end))?", args.pages):
        parser.error("Expected a page number or an inclusive range such as 21-end.")
    if not args.source.is_file():
        parser.error("The source must be an existing PDF.")
    if os.path.lexists(args.destination):
        parser.error(f"Destination already exists: {args.destination}")

    with tempfile.TemporaryDirectory(dir=args.destination.parent) as work:
        staged = Path(work) / "stage.pdf"
        subprocess.run(
            [
                "ocrmypdf", "--mode", "skip", "--pages", args.pages,
                "--output-type", "pdf", "--optimize", "0",
                "--language", args.language, str(args.source.resolve()), str(staged),
            ],
            check=True,
        )
        # Publish only after success. A competing writer cannot replace an existing file.
        os.link(staged, args.destination)
    print(f"Saved {args.destination}")


if __name__ == "__main__":
    main()
