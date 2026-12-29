"""Integration checks using a temporary fixture and the installed sqlite-utils CLI."""
from contextlib import closing
import json
from pathlib import Path
import sqlite3
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest


HERE = Path(__file__).resolve().parent


class PreviewTests(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.database = self.root / "my #1 items.db"
        with closing(sqlite3.connect(self.database)) as db:
            db.executescript("""
                CREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT, score REAL DEFAULT 2.5);
                INSERT INTO items VALUES (1, 'one', 1.25), (99, 'ninety-nine', 0);
                CREATE TABLE untouched (x);
            """)
        self.original = self.database.read_bytes()

    def run_preview(self, source, *options, target=None, error=None):
        if target is None:
            target = ["--database", self.database]
        original_input = source.read_bytes()
        result = subprocess.run(
            [sys.executable, "-B", HERE / "preview.py", *target, "items", source, *options],
            text=True, capture_output=True, cwd=self.root, timeout=20,
        )
        self.assertEqual(self.database.read_bytes(), self.original)
        self.assertEqual(source.read_bytes(), original_input)
        if error is not None:
            self.assertNotEqual(result.returncode, 0)
            self.assertIn(error, result.stderr)
            self.assertFalse(result.stdout)
            return
        self.assertEqual(result.returncode, 0, result.stderr)
        return json.loads(result.stdout)

    def test_alter_and_retry(self):
        source = HERE / "items.json"
        self.run_preview(source, error="no column named extra")
        result = self.run_preview(source, "--alter")
        self.assertNotIn("extra", result["before_sql"])
        self.assertIn("extra", result["after_sql"])
        self.assertEqual(result["added_columns"], {"extra": "TEXT"})
        self.assertEqual((result["rows_before"], result["rows_after"]), (2, 3))
        self.assertEqual(result["sample"], [{"id": 3, "name": "three", "score": 2.5, "extra": "x"}])
        self.assertEqual(self.run_preview(source, "--alter"), result)

    def test_inferred_schema(self):
        data = self.root / "fresh.json"
        data.write_text('[{"id":4,"name":"four","score":1.25}]')
        result = self.run_preview(data, "--pk", "id", target=["--new"])
        self.assertIsNone(result["before_sql"])
        self.assertIn('"id" INTEGER PRIMARY KEY', result["after_sql"])
        self.assertEqual(result["added_columns"], {"id": "INTEGER", "name": "TEXT", "score": "REAL"})
        self.assertEqual(result["sample"], json.loads(data.read_text()))

    def test_row_eleven_matters(self):
        data = self.root / "many.ndjson"
        rows = [{"id": i} for i in range(2, 14)]
        data.write_text("".join(json.dumps(row) + "\n" for row in rows))
        result = self.run_preview(data, "--nl")
        self.assertEqual(result["added_rows"], 12)
        self.assertEqual([r["id"] for r in result["sample"]], list(range(2, 12)))
        rows[10] = {"id": 1}
        data.write_text("".join(json.dumps(row) + "\n" for row in rows))
        self.run_preview(data, "--nl", error="UNIQUE constraint failed")

    def test_delimited(self):
        for flag, separator in [("--csv", ","), ("--tsv", "\t")]:
            with self.subTest(flag=flag):
                data = self.root / "rows.txt"
                data.write_text(f"id{separator}name\n5{separator}five\n")
                result = self.run_preview(data, flag)
                self.assertEqual(result["sample"], [{"id": 5, "name": "five", "score": 2.5}])
                self.assertEqual(result["before_sql"], result["after_sql"])

    def test_committed_wal_row_is_visible(self):
        with closing(sqlite3.connect(self.database)) as db:
            self.assertEqual(db.execute("PRAGMA journal_mode=wal").fetchone()[0], "wal")
            db.execute("INSERT INTO items(id, name) VALUES (3, 'already there')")
            db.commit()
            self.original = self.database.read_bytes()
            self.run_preview(HERE / "items.json", "--alter", error="UNIQUE constraint failed")
            self.assertEqual(db.execute("SELECT name FROM items WHERE id=3").fetchone(), ("already there",))
            self.assertNotIn("extra", [r[1] for r in db.execute("PRAGMA table_info(items)")])

    def test_no_creation_on_typo(self):
        typo = self.root / "absent.db"
        self.run_preview(HERE / "items.json", target=["--database", typo], error="absent.db")
        self.assertFalse(typo.exists())

    def test_unsupported_tables(self):
        for statement, message in [
            ("CREATE TABLE items(id PRIMARY KEY) WITHOUT ROWID", "rowid table"),
            ("CREATE TABLE items(_rowid_ TEXT)", "shadows"),
            ("CREATE TABLE items(id UNIQUE ON CONFLICT REPLACE)", "Replacing"),
            ("CREATE TABLE items(id); CREATE TRIGGER x AFTER INSERT ON items BEGIN SELECT 1; END", "trigger"),
        ]:
            with self.subTest(statement=statement):
                with closing(sqlite3.connect(self.database)) as db:
                    db.executescript("DROP TABLE items;" + statement)
                self.original = self.database.read_bytes()
                self.run_preview(HERE / "items.json", error=message)


if __name__ == "__main__":
    unittest.main(verbosity=2)
