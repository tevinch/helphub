import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from xml.etree import ElementTree as ET

HERE = Path(__file__).resolve().parent
SVG = "{http://www.w3.org/2000/svg}"


class ExportTest(unittest.TestCase):
    def test_export_preserves_native_drawing_and_removes_label_lengths(self):
        veusz = os.environ.get("VEUSZ", "veusz")
        source = HERE / "figure.vsz"
        with tempfile.TemporaryDirectory() as folder:
            original = Path(folder) / "original.svg"
            editable = Path(folder) / "editable.svg"
            subprocess.run([veusz, "--export", str(original), "--export-option",
                            "svgtextastext=True", str(source)], check=True)
            before = ET.parse(original).getroot()
            self.assertTrue(any("textLength" in label.attrib for label in before.iter(SVG + "text")))
            self.assertTrue(list(before.iter(SVG + "path")))
            self.assertIn("Trial iii", ["".join(label.itertext()) for label in before.iter(SVG + "text")])
            subprocess.run([sys.executable, str(HERE / "export_svg.py"), str(source),
                            str(editable), "--veusz", veusz], check=True)
            after = ET.parse(editable).getroot()
            for tag in ("text", "tspan", "textPath"):
                for label in before.iter(SVG + tag):
                    label.attrib.pop("textLength", None)
            self.assertEqual(ET.canonicalize(ET.tostring(after)), ET.canonicalize(ET.tostring(before)))

    def test_page_number_and_existing_artwork(self):
        veusz = os.environ.get("VEUSZ", "veusz")
        with tempfile.TemporaryDirectory() as folder:
            output = Path(folder) / "second page.svg"
            command = [sys.executable, str(HERE / "export_svg.py"), str(HERE / "figure.vsz"),
                       str(output), "--page", "2", "--veusz", veusz]
            subprocess.run(command, check=True)
            labels = ET.parse(output).getroot().iter(SVG + "text")
            self.assertEqual(["".join(label.itertext()) for label in labels], ["Second page"])
            output.write_text("An existing edit", encoding="utf-8")
            repeat = subprocess.run(command, capture_output=True, text=True)
            self.assertNotEqual(repeat.returncode, 0)
            self.assertIn("already exists", repeat.stderr)
            self.assertEqual(output.read_text(encoding="utf-8"), "An existing edit")


if __name__ == "__main__":
    unittest.main()
