import base64
from pathlib import Path
import re
import subprocess
import unittest
import sys
from tempfile import TemporaryDirectory
import xml.etree.ElementTree as ET

HERE = Path(__file__).resolve().parent
SVG = "{http://www.w3.org/2000/svg}"
NAMES = ["source", "review", "publish"]
TRACKS = [[f"draft.{row}", f"release.{row}"] for row in NAMES]


def draw(source, layout):
    result = subprocess.run(["d2", "--layout", layout, "-", "-"], input=source,
                            text=True, check=True, capture_output=True)
    return ET.fromstring(result.stdout)


def shape(svg, path):
    key = base64.b64encode(path.encode()).decode()
    return next(g for g in svg.iter(SVG + "g") if key in g.get("class", "").split())


def sizes(svg, track, axis):
    rects = [shape(svg, node).find(f"{SVG}g/{SVG}rect") for node in track]
    return [float(rect.attrib[axis]) for rect in rects]


def draw_edges(svg):
    return [p.get("d") for p in svg.iter(SVG + "path")
            if "connection" in p.get("class", "").split()]


class AlignedGrids(unittest.TestCase):
    def check_variant(self, source, axis, layout, directory):
        original = directory / "original.d2"
        original.write_text(source, encoding="utf-8")
        arguments = [sys.executable, str(HERE / "align_tracks.py"), str(original),
                     "--layout", layout]
        for track in TRACKS:
            arguments += ["--row" if axis == "height" else "--column", *track]
        rendered_before = draw(source, layout)
        result = subprocess.run(arguments, text=True, capture_output=True, check=True)
        self.assertEqual(original.read_text(), source)
        final = draw(result.stdout, layout)
        for track in TRACKS:
            maximum = max(sizes(rendered_before, track, axis))
            self.assertEqual(sizes(final, track, axis), [maximum, maximum])
        for group, title in [("draft", "Draft"), ("release", "Release")]:
            self.assertIn(title, "".join(shape(final, group).itertext()))
        text = " ".join(final.itertext())
        for label in ("Review handoff", "Archive handoff", "Brief", "Proposal"):
            self.assertIn(label, text)

        # Inspect the actual exported connector segments, independently of node sizes.
        def offsets(diagram):
            edges = draw_edges(diagram)
            self.assertEqual(len(edges), 2)
            distances = []
            for edge in edges:
                match = re.fullmatch(r"M ([-.\d]+) ([-.\d]+) L ([-.\d]+) ([-.\d]+)", edge)
                self.assertIsNotNone(match, edge)
                x1, y1, x2, y2 = map(float, match.groups())
                distances.append(abs(y2 - y1) if axis == "height" else abs(x2 - x1))
            return distances
        self.assertTrue(all(distance > 20 for distance in offsets(rendered_before)))
        self.assertEqual(offsets(final), [0, 0])

    def test_exports(self):
        source = (HERE / "layers.d2").read_text()
        multiline = source.replace("Approval", '"Reviewer\\nchecks\\neach\\nhandoff"')
        columns = (source.replace("grid-rows: 1\ngrid-columns: 2", "grid-rows: 2\ngrid-columns: 1")
                   .replace("  grid-rows: 3\n  grid-columns: 1", "  grid-rows: 1\n  grid-columns: 3")
                   .replace("height: 160", "width: 260"))
        for layout in ["dagre", "elk"]:
            for name, diagram, axis in [("rows", source, "height"), ("multiline", multiline, "height"),
                                        ("columns", columns, "width")]:
                with self.subTest(layout=layout, example=name), TemporaryDirectory() as temporary:
                    self.check_variant(diagram, axis, layout, Path(temporary))


if __name__ == "__main__":
    unittest.main()
