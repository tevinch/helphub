"""Exercise the compiled command from empty directories using disposable databases."""

import json
import sqlite3
import subprocess
import tempfile
import unittest
from contextlib import closing
from pathlib import Path

build = subprocess.check_output(
    ["cargo", "build", "--locked", "--message-format=json"], text=True
)
binary, = (
    message["executable"]
    for message in map(json.loads, build.splitlines())
    if message.get("executable") and message["target"]["name"] == "migrate-notes"
)


class MigrationTest(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        self.db = self.root / "notes-demo.sqlite"

    def command(self, *args):
        return subprocess.run(
            [binary, *args], cwd=self.root, capture_output=True, text=True
        )

    def test_only_accepts_apply(self):
        for args in [(), ("reset",), ("apply", "--url", "other")]:
            result = self.command(*args)
            self.assertNotEqual(result.returncode, 0)
            self.assertIn("usage:", result.stderr)
            self.assertEqual(list(self.root.iterdir()), [])

    def test_apply_then_repeat(self):
        first = self.command("apply")
        self.assertEqual(first.returncode, 0, first.stderr)
        self.assertIn("Applying notes migrations", first.stderr)
        self.assertEqual(first.stdout.strip(), "applied=2 skipped=0")
        with closing(sqlite3.connect(self.db)) as db:
            db.execute("INSERT INTO notes VALUES (1, 'existing note')")
            db.commit()
        second = self.command("apply")
        self.assertEqual(second.returncode, 0, second.stderr)
        self.assertEqual(second.stdout.strip(), "applied=0 skipped=2")
        with closing(sqlite3.connect(self.db)) as db:
            self.assertEqual(db.execute("SELECT * FROM notes").fetchall(), [(1, "existing note")])
            self.assertEqual(db.execute("PRAGMA index_list(notes)").fetchone()[1], "notes_by_title")
            history = db.execute("SELECT id, name FROM __toasty_migrations ORDER BY id")
            self.assertEqual(history.fetchall(), [(101, "0000_notes.sql"), (102, "0001_title_index.sql")])

    def test_conflict_stops_before_second_migration(self):
        with closing(sqlite3.connect(self.db)) as db:
            db.execute("CREATE TABLE notes (legacy TEXT)")
            db.execute("INSERT INTO notes VALUES ('keep')")
            db.commit()
        result = self.command("apply")
        self.assertNotEqual(result.returncode, 0)
        self.assertNotIn("applied=", result.stdout)
        with closing(sqlite3.connect(self.db)) as db:
            self.assertEqual(db.execute("SELECT * FROM notes").fetchall(), [("keep",)])
            self.assertEqual(db.execute("SELECT * FROM __toasty_migrations").fetchall(), [])
            self.assertEqual(db.execute("PRAGMA index_list(notes)").fetchall(), [])


if __name__ == "__main__":
    unittest.main()
