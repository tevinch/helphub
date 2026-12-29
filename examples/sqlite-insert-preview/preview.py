"""Try sqlite-utils insert on a temporary snapshot of a trusted local database."""
import argparse
from contextlib import closing
import json
from pathlib import Path
import re
import sqlite3
import subprocess
import sys
from tempfile import TemporaryDirectory


def describe(db, table):
    info = db.execute(
        "SELECT type, wr FROM pragma_table_list WHERE schema='main' AND name=? COLLATE NOCASE",
        (table,),
    ).fetchone()
    if not info:
        return None, {}
    if tuple(info) != ("table", 0):
        raise ValueError("Choose an ordinary SQLite rowid table")
    ddl = db.execute(
        "SELECT sql FROM sqlite_schema WHERE type='table' AND name=? COLLATE NOCASE",
        (table,),
    ).fetchone()[0]
    columns = dict(db.execute("SELECT name, type FROM pragma_table_xinfo(?, 'main')", (table,)))
    if any(name.lower() == "_rowid_" for name in columns):
        raise ValueError("The table shadows _rowid_")
    if re.search(r"\bON\s+CONFLICT\s+REPLACE\b", ddl, re.I):
        raise ValueError("Replacing rows is outside this insert-only preview")
    if db.execute(
        "SELECT 1 FROM sqlite_schema WHERE type='trigger' AND tbl_name=? COLLATE NOCASE",
        (table,),
    ).fetchone():
        raise ValueError("Use a target without triggers")
    return ddl, columns


def preview(database, table, source, flags):
    if not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*", table):
        raise ValueError("Use a simple table name such as items")
    if not source.is_file():
        raise ValueError("Input must be a local file")
    with TemporaryDirectory() as folder:
        copy = Path(folder) / "preview.db"
        with closing(sqlite3.connect(copy, isolation_level=None)) as db:
            if database:
                uri = database.resolve(strict=True).as_uri() + "?mode=ro"
                with closing(sqlite3.connect(uri, uri=True)) as original:
                    original.backup(db)

            before, old = describe(db, table)
            # A separate connection runs the CLI. This TEMP table stays local
            # to the observer and survives a schema change on the working copy.
            db.execute("CREATE TEMP TABLE prior (id INTEGER PRIMARY KEY)")
            if before:
                db.execute(f'INSERT INTO temp.prior SELECT _rowid_ FROM main."{table}"')
            count = db.execute("SELECT count(*) FROM temp.prior").fetchone()[0]

            command = [
                sys.executable, "-I", "-m", "sqlite_utils", "insert",
                str(copy), table, str(source.resolve()), *flags,
            ]
            subprocess.run(command, check=True, cwd=folder, stdout=sys.stderr)
            after, current = describe(db, table)
            if not after:
                raise ValueError("No target table after import")
            total = db.execute(f'SELECT count(*) FROM main."{table}"').fetchone()[0]
            db.row_factory = sqlite3.Row
            sample = db.execute(
                f'SELECT * FROM main."{table}" AS t '
                "WHERE NOT EXISTS (SELECT 1 FROM temp.prior WHERE id=t._rowid_) "
                "ORDER BY t._rowid_ LIMIT 10"
            )
            return {
                "before_sql": before,
                "after_sql": after,
                "added_columns": {k: v for k, v in current.items() if k not in old},
                "rows_before": count,
                "rows_after": total,
                "added_rows": total - count,
                "sample": [dict(row) for row in sample],
            }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    target = parser.add_mutually_exclusive_group(required=True)
    target.add_argument("--database", type=Path, help="Existing local SQLite file")
    target.add_argument("--new", action="store_true", help="Start with an empty database")
    parser.add_argument("table")
    parser.add_argument("source", type=Path)
    modes = parser.add_mutually_exclusive_group()
    for kind in ("nl", "csv", "tsv"):
        modes.add_argument("--" + kind, dest="format", action="store_const", const="--" + kind)
    parser.add_argument("--pk")
    parser.add_argument("--alter", action="store_true")
    args = parser.parse_args()
    flags = [args.format] if args.format else []
    if args.pk:
        flags.append("--pk=" + args.pk)
    if args.alter:
        flags.append("--alter")
    try:
        result = preview(args.database, args.table, args.source, flags)
        print(json.dumps(result, indent=2, ensure_ascii=False, default=repr))
    except subprocess.CalledProcessError as error:
        sys.exit(error.returncode)
    except (ValueError, OSError, sqlite3.Error) as error:
        sys.exit(str(error))


if __name__ == "__main__":
    main()
