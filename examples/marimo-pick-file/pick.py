"""Browse trusted folders one level at a time, then open one local notebook."""
import argparse
from pathlib import Path
import subprocess
import sys


def choose(start, ask=input):
    here = Path(start).absolute()
    while True:
        print(f"\n{str(here)!r}    [..] parent    [q] quit")
        entries = sorted(
            (p for p in here.iterdir() if p.is_symlink() or p.is_dir() or p.suffix == ".py"),
            key=lambda p: p.name,
        )
        for i, p in enumerate(entries, 1):
            mark = "@" if p.is_symlink() else "/" if p.is_dir() else ""
            print(f"{i:4}  {p.name!r}{mark}")
        answer = ask("Number, .. or q: ").strip()
        if answer == "q":
            return None
        if answer == "..":
            here = here.parent
            continue
        if not answer.isdecimal() or not 1 <= int(answer) <= len(entries):
            continue
        path = entries[int(answer) - 1]
        if path.is_dir():
            here = path
            continue
        try:
            real = path.resolve(strict=True)
        except (OSError, RuntimeError):
            print("Target unavailable")
            continue
        if real.is_file() and real.suffix == ".py":
            print(f"Resolved file: {str(real)!r}")
            if ask("Open this trusted marimo notebook? [y/N] ").strip() == "y":
                return real


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("start", nargs="?", default=".")
    parser.add_argument("--headless", action="store_true")
    args = parser.parse_args()
    path = choose(args.start)
    if path is not None:
        flags = ["--headless"] if args.headless else []
        subprocess.run([sys.executable, "-I", "-m", "marimo", "edit", *flags, str(path)], check=True)


if __name__ == "__main__":
    main()
