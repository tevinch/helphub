import subprocess
import sys
import tempfile
import unittest
from datetime import datetime
from pathlib import Path

from openpyxl import load_workbook


SCRIPT = Path(__file__).with_name("csv_to_xlsx.py")
HEADER = "id;date;amount;rate;note\n"


class ConversionTests(unittest.TestCase):
    def setUp(self):
        workspace = tempfile.TemporaryDirectory()
        self.addCleanup(workspace.cleanup)
        self.source = Path(workspace.name) / "original.csv"
        self.target = self.source.with_suffix(".xlsx")

    def convert(self, text, options=("--date", "date", "--number", "amount", "--number", "rate")):
        original = text.encode("utf-8-sig")
        self.source.write_bytes(original)
        result = subprocess.run(
            [sys.executable, str(SCRIPT), str(self.source), str(self.target), *options],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(self.source.read_bytes(), original)
        return result

    def test_keeps_native_row_order_and_types(self):
        result = self.convert(
            HEADER
            + '0007;2026-10-31;1234567.89;3.1416;"Café; line 1\nline 2"\n'
            + "0002;2026-10-01;-12.5;1e-3;=1+2\n"
            + "0001;;;;plain\n"
            + ";;;;\n"
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        book = load_workbook(self.target)
        self.addCleanup(book.close)
        sheet = book.active
        self.assertEqual(list(sheet.values), [
            ("id", "date", "amount", "rate", "note"),
            ("0007", datetime(2026, 10, 31), 1234567.89, 3.1416, "Café; line 1\nline 2"),
            ("0002", datetime(2026, 10, 1), -12.5, 0.001, "=1+2"),
            ("0001", None, None, None, "plain"),
            (None, None, None, None, None),
        ])
        self.assertEqual(sheet["B2"].number_format, "dd/mm/yyyy")
        self.assertIn("B", sheet.column_dimensions)
        self.assertEqual(sheet.column_dimensions["B"].width, 13)
        self.assertEqual(sheet["E3"].data_type, "s")

    def test_invalid_fields_leave_no_output(self):
        for value, expected in [
            ("0007;2026-02-30;1;3.14;note\n", "date"),
            ("0007;20261031;1;3.14;note\n", "ISO date"),
            ("0007;2026-10-31;1;3,14;note\n", "decimal point"),
            ("0007;2026-10-31;1;NaN;note\n", "decimal point"),
            ("0007;2026-10-31;1;1234567890123456;note\n", "Excel precision"),
            ("0007;2026-10-31;1;1e-999;note\n", "Excel numeric range"),
            ("0007;2026-10-31;1;1e308;note\n", "Excel numeric range"),
            ("0007;2026-10-31;1;-1e308;note\n", "Excel numeric range"),
            ("0007;2026-10-31;1;2.22508e-308;note\n", "Excel numeric range"),
            ("0007;2026-10-31;1;3.14\n", "5 fields"),
            ('0007;2026-10-31;1;3.14;"broken\n', "unexpected end"),
        ]:
            with self.subTest(value=value):
                self.target.unlink(missing_ok=True)
                result = self.convert(HEADER + value)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn(expected, result.stderr)
                self.assertFalse(self.target.exists())

    def test_declared_columns_must_exist_and_have_one_type(self):
        for options, text, expected in [
            (("--number", "total"), HEADER, "Unknown column"),
            (("--date", "date", "--number", "date"), HEADER, "one type"),
            (("--date", "date"), "id;date;date\n", "unique"),
        ]:
            with self.subTest(options=options):
                result = self.convert(text, options)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn(expected, result.stderr)
                self.assertFalse(self.target.exists())

    def test_does_not_replace_existing_file(self):
        self.target.write_bytes(b"keep me")
        result = self.convert(HEADER)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("exists", result.stderr)
        self.assertEqual(self.target.read_bytes(), b"keep me")

    def test_tab_export(self):
        result = self.convert("id\trate\n0004\t3.1416\n", ("--delimiter", "tab", "--number", "rate"))
        self.assertEqual(result.returncode, 0, result.stderr)
        book = load_workbook(self.target)
        self.addCleanup(book.close)
        self.assertEqual(list(book.active.values), [("id", "rate"), ("0004", 3.1416)])


if __name__ == "__main__":
    unittest.main()
