# Preview a sqlite-utils import against an existing table

[preview.py](preview.py) runs the real `sqlite-utils insert` command on a temporary copy. It reports the SQL definition before and after, added columns, row counts and up to ten newly stored rows in rowid order. An invalid import returns the CLI error. The original database is opened read-only and the copy is discarded.

## Try the example

In a fresh Python 3.12 environment with SQLite 3.37 or newer, install the tested release and run the [checks](verify.py).

```sh
python -m pip install sqlite-utils==4.4
python verify.py
python preview.py --new items items.json --pk id
```

The last command previews a new table from [one input row](items.json). For an existing local database with an `items(id, name, score)` table and no row for ID 3, try the same input twice.

```sh
python preview.py --database catalog.db items items.json
python preview.py --database catalog.db items items.json --alter
```

The first command reports a missing `extra` column. The second reports `"added_columns": {"extra": "TEXT"}` and shows the stored row, including any default for `score`. Both runs leave the original table unchanged. A misspelled database path fails instead of creating an empty file.

## Scope

- Use trusted local files, a clean environment and ordinary rowid tables with simple names. The example excludes target triggers, replacement conflicts and tables that shadow `_rowid_`.
- JSON is the default. Use `--nl` for newline-delimited JSON, `--csv` or `--tsv` for delimited text. Only append-style inserts with optional `--pk` and `--alter` are covered.
- SQLite's backup API includes committed changes in the write-ahead log. A real import later can see different data.
- Allow temporary disk space for the database, a rowid index and the full import. Only the displayed sample is limited to ten. A duplicate key on row eleven still fails. The report can include private data from the input and schema.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
