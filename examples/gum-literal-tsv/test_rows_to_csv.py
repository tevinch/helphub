import csv
import io
import json
from pathlib import Path
import subprocess
import sys
import unittest


SCRIPT = Path(__file__).with_name("rows_to_csv.py")


def convert(mode, source):
    return subprocess.run(
        [sys.executable, str(SCRIPT), mode],
        input=source.encode("utf-8"),
        capture_output=True,
        check=False,
    )


def records(data):
    return list(csv.reader(io.StringIO(data.decode("utf-8"), newline="")))


class ConvertRowsTests(unittest.TestCase):
    def test_literal_tsv_preserves_quotes_order_and_empty_cells(self):
        result = convert(
            "tsv",
            'a\tb\r\nsay "hi"\tx\r\n"quoted" start\ty\r\nnaïve, café\t\r\nnext\tz',
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(
            records(result.stdout),
            [["a", "b"], ['say "hi"', "x"], ['"quoted" start', "y"], ["naïve, café", ""], ["next", "z"]],
        )

    def test_literal_tsv_rejects_ambiguous_row_width(self):
        result = convert("tsv", "a\tb\nextra\ttab\tfield\n")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn(b"line 2", result.stderr)
        self.assertEqual(result.stdout, b"")

    def test_jj_jsonl_preserves_tabs_quotes_unicode_and_empty_description(self):
        rows = [["first", 'say "hi"'], ["second", '"quoted", café\tinside'], ["blank", ""]]
        result = convert("jj", "".join(json.dumps(row) + "\n" for row in rows))
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(records(result.stdout), [["Change ID", "Description"], *rows])

    def test_jj_jsonl_requires_two_strings(self):
        result = convert("jj", '["valid","row"]\n["invalid",null]\n')
        self.assertNotEqual(result.returncode, 0)
        self.assertIn(b"line 2", result.stderr)
        self.assertEqual(result.stdout, b"")


if __name__ == "__main__":
    unittest.main()
