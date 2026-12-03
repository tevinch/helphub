import subprocess
import sys
import tempfile
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path


SCRIPT = Path(__file__).with_name("csv_to_table.py")


class CsvToTableTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.source = Path(temp.name) / "parts.csv"
        self.output = Path(temp.name) / "parts.drawio"

    def convert(self, csv, *arguments):
        self.source.write_bytes(csv.encode("utf-8-sig"))
        return subprocess.run(
            [sys.executable, str(SCRIPT), str(self.source), str(self.output), *arguments],
            capture_output=True,
            text=True,
        )

    def test_native_table_retains_csv_data(self):
        result = self.convert(
            'Part,Notes,Quantity\r\n'
            'M-01,"Left, ""wide""",12\r\n'
            'Écrou,"<left> & right\r\nSecond line",\r\n'
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        graph = ET.parse(self.output).find("diagram/mxGraphModel/root")
        cells = {cell.get("id"): cell for cell in graph.findall("mxCell")}
        table = next(c for c in cells.values() if "childLayout=tableLayout;" in c.get("style", ""))
        rows = [c for c in cells.values() if c.get("parent") == table.get("id")]
        actual = []
        for row in rows:
            self.assertIn("shape=tableRow;", row.get("style"))
            children = [c for c in cells.values() if c.get("parent") == row.get("id")]
            self.assertTrue(all(c.get("vertex") == "1" for c in children))
            actual.append([c.get("value") for c in children])
        self.assertEqual(actual, [
            ["Part", "Notes", "Quantity"],
            ["M-01", "Left, \"wide\"", "12"],
            ["Écrou", "&lt;left&gt; &amp; right<br>Second line", ""],
        ])

    def test_keeps_significant_spaces_in_cell_labels(self):
        result = self.convert('Part\n"  A  B  "\n')
        self.assertEqual(result.returncode, 0, result.stderr)
        value = ET.parse(self.output).find(".//mxCell[@id='cell-1-0']").get("value")
        self.assertEqual(value, '<span style="white-space:pre-wrap">  A  B  </span>')

    def test_excel_semicolon_delimiter(self):
        result = self.convert('ID;Name\r\n007;"Washer; steel"\r\n', "--delimiter", ";")
        self.assertEqual(result.returncode, 0, result.stderr)
        values = [c.get("value") for c in ET.parse(self.output).iter("mxCell")]
        self.assertIn("007", values)
        self.assertIn("Washer; steel", values)

    def test_rejects_characters_disallowed_in_xml(self):
        for bad_character in ("\x0b", "\ufffe"):
            with self.subTest(bad_character=repr(bad_character)):
                self.output.unlink(missing_ok=True)
                result = self.convert(f"Part\nWasher{bad_character}\n")
                self.assertNotEqual(result.returncode, 0)
                self.assertIn("XML", result.stderr)
                self.assertFalse(self.output.exists())

    def test_normalizes_lone_carriage_return_and_sizes_multiline_row(self):
        result = self.convert('Part\r\n"First\rSecond\rThird"\r\n')
        self.assertEqual(result.returncode, 0, result.stderr)
        root = ET.parse(self.output)
        self.assertEqual(root.find(".//mxCell[@id='cell-1-0']").get("value"), "First<br>Second<br>Third")
        self.assertEqual(root.find(".//mxCell[@id='row-1']/mxGeometry").get("height"), "60")

    def test_rejects_short_row_without_writing_partial_file(self):
        result = self.convert("One,Two\nA\n")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("2 fields", result.stderr)
        self.assertFalse(self.output.exists())

    def test_rejects_empty_input_without_writing_partial_file(self):
        result = self.convert("")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("no rows", result.stderr)
        self.assertFalse(self.output.exists())

    def test_preserves_existing_file(self):
        self.output.write_text("existing diagram", encoding="utf-8")
        result = self.convert("Name\nM-001\n")
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(self.output.read_text(encoding="utf-8"), "existing diagram")


if __name__ == "__main__":
    unittest.main()
