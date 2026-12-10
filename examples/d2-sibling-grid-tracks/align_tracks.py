"""Emit D2 with matching sizes for corresponding rows or columns in sibling grids."""

import argparse
import base64
import math
from pathlib import Path
import re
import subprocess
import sys
import xml.etree.ElementTree as ET

SVG = "{http://www.w3.org/2000/svg}"
SIMPLE_PATH = re.compile(r"[A-Za-z_][A-Za-z0-9_-]*(?:\.[A-Za-z_][A-Za-z0-9_-]*)+")


def render(source, directory, layout):
    result = subprocess.run(
        ["d2", "--layout", layout, "-", "-"], input=source,
        cwd=directory, text=True, capture_output=True,
    )
    if result.returncode:
        raise ValueError(result.stderr.strip())
    return ET.fromstring(result.stdout)


def geometry(svg, paths, dimension):
    result = {}
    coordinate = "y" if dimension == "height" else "x"
    for path in paths:
        # D2 0.11.0 exports a node group with its absolute ID as a Base64 class.
        key = base64.b64encode(path.encode()).decode()
        groups = [g for g in svg.iter(SVG + "g") if key in g.get("class", "").split()]
        if len(groups) != 1:
            raise ValueError(f"{path}: expected one node in the rendered diagram")
        rect = groups[0].find(f"./{SVG}g[@class='shape']/{SVG}rect")
        if rect is None:
            raise ValueError(f"{path}: expected a rectangular node")
        size = float(rect.attrib[dimension])
        result[path] = (size, float(rect.attrib[coordinate]) + size / 2)
    return result


def align(source, directory, tracks, dimension, layout):
    paths = [path for track in tracks for path in track]
    if any(len(track) < 2 for track in tracks):
        raise ValueError("Give at least two node IDs per row or column.")
    if len(paths) != len(set(paths)) or any(not SIMPLE_PATH.fullmatch(path) for path in paths):
        raise ValueError("Use distinct dotted node IDs with simple unquoted names.")
    base = geometry(render(source, directory, layout), paths, dimension)
    overrides = []
    for track in tracks:
        size = math.ceil(max(base[path][0] for path in track))
        overrides.extend(f"{path}.{dimension}: {size}" for path in track)
    output = source.rstrip() + "\n\n# Shared grid track sizes\n" + "\n".join(overrides) + "\n"

    final = geometry(render(output, directory, layout), paths, dimension)
    for track in tracks:
        centers = [final[path][1] for path in track]
        if max(centers) - min(centers) > 0.5:
            raise ValueError(f"{track}: centers still differ; check group offsets, gaps and padding.")
    return output


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", type=Path)
    parser.add_argument("--layout", choices=["dagre", "elk"], default="dagre")
    direction = parser.add_mutually_exclusive_group(required=True)
    direction.add_argument("--row", action="append", nargs="+", metavar="NODE")
    direction.add_argument("--column", action="append", nargs="+", metavar="NODE")
    args = parser.parse_args()
    try:
        output = align(
            args.file.read_text(encoding="utf-8"), args.file.resolve().parent,
            args.row or args.column, "height" if args.row else "width", args.layout,
        )
    except (OSError, ValueError, ET.ParseError) as error:
        parser.exit(1, f"Could not align this diagram: {error}\n")
    sys.stdout.write(output)


if __name__ == "__main__":
    main()
