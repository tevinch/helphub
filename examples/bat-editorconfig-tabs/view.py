"""View one file in bat using its project's EditorConfig tab stops."""
import argparse
import os
from pathlib import Path

from editorconfig import EditorConfigError, get_properties


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", type=Path)
    parser.add_argument("--tabs", type=int, metavar="N", help="override the width (0 keeps raw tabs)")
    parser.add_argument("--no-editorconfig", action="store_true", help="use bat's usual settings")
    args = parser.parse_args()
    width = args.tabs
    if width is not None and width < 0:
        parser.error("--tabs needs a nonnegative integer")

    path = args.file.absolute()
    if width is None and not args.no_editorconfig:
        try:
            value = get_properties(str(path)).get("tab_width", "")
        except EditorConfigError as exc:
            parser.exit(1, f"Could not read EditorConfig for {path}: {exc}\n")
        if value.isascii() and value.isdecimal() and int(value) > 0:
            width = int(value)

    command = ["bat"]
    if width is not None:
        command.append(f"--tabs={width}")
    try:
        os.execvp("bat", [*command, "--", str(path)])
    except OSError as exc:
        parser.exit(1, f"Could not start bat: {exc}\n")


if __name__ == "__main__":
    main()
