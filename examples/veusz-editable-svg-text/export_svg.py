"""Export a Veusz page with editable, naturally spaced SVG text."""
import argparse
from pathlib import Path
import subprocess
import tempfile
from xml.dom import minidom
from xml.parsers.expat import ExpatError


SVG = "http://www.w3.org/2000/svg"


def export_page(source, output, veusz, page):
    if source.suffix.lower() != ".vsz" or not source.is_file():
        raise ValueError("Choose an existing Veusz .vsz document.")
    if output.suffix.lower() != ".svg" or page < 1:
        raise ValueError("Use an .svg output filename and a page number starting at 1.")
    if output.exists():
        raise FileExistsError(f"Choose a new output filename. {output} already exists.")

    with tempfile.TemporaryDirectory() as folder:
        native = Path(folder) / "page.svg"
        subprocess.run([veusz, "--export", str(native), "--export-option", "svgtextastext=True",
                        "--export-option", f"page=[{page - 1}]", str(source.resolve())], check=True)
        if not native.is_file():
            raise ValueError("Veusz did not export the page. Check its messages and the page number.")
        with minidom.parse(str(native)) as drawing:
            if not drawing.getElementsByTagNameNS(SVG, "text"):
                raise ValueError("The exported page contains no editable text.")
            for tag in ("text", "tspan", "textPath"):
                for label in drawing.getElementsByTagNameNS(SVG, tag):
                    if label.hasAttribute("textLength"):
                        label.removeAttribute("textLength")
            result = drawing.toxml(encoding="utf-8")

    # Exclusive creation also protects a destination created while Veusz was running.
    stream = output.open("xb")
    try:
        with stream:
            stream.write(result)
    except OSError:
        output.unlink(missing_ok=True)
        raise


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="saved Veusz document")
    parser.add_argument("output", type=Path, help="new SVG file")
    parser.add_argument("--page", type=int, default=1, help="one-based page number (default 1)")
    parser.add_argument("--veusz", default="veusz", help="path to the Veusz executable")
    args = parser.parse_args()
    try:
        export_page(args.source, args.output, args.veusz, args.page)
    except (ValueError, OSError, ExpatError, subprocess.CalledProcessError) as error:
        parser.exit(1, f"{error}\n")


if __name__ == "__main__":
    main()
