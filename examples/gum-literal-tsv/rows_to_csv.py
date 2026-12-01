"""Encode literal TSV or Jujutsu log JSONL for gum table."""

import argparse
import csv
import json
import sys


def literal_tsv(lines):
    rows = []
    for number, line in enumerate(lines, start=1):
        if line.endswith("\r\n"):
            line = line[:-2]
        else:
            line = line.removesuffix("\n")
        row = line.split("\t")
        if rows and len(row) != len(rows[0]):
            raise ValueError(
                f"line {number}: expected {len(rows[0])} tab-separated fields, got {len(row)}"
            )
        rows.append(row)
    if not rows:
        raise ValueError("expected a TSV header")
    return rows


def jj_log(lines):
    rows = [["Change ID", "Description"]]
    for number, line in enumerate(lines, start=1):
        try:
            row = json.loads(line)
        except json.JSONDecodeError as exc:
            raise ValueError(f"line {number}: {exc.msg}") from exc
        if not (
            isinstance(row, list)
            and len(row) == 2
            and all(isinstance(cell, str) for cell in row)
        ):
            raise ValueError(f"line {number}: expected [change ID, description]")
        rows.append(row)
    return rows


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input_format", choices=("tsv", "jj"))
    args = parser.parse_args()

    sys.stdin.reconfigure(encoding="utf-8", newline="\n")
    sys.stdout.reconfigure(encoding="utf-8", newline="")
    try:
        rows = literal_tsv(sys.stdin) if args.input_format == "tsv" else jj_log(sys.stdin)
    except ValueError as exc:
        parser.error(str(exc))

    csv.writer(sys.stdout, quoting=csv.QUOTE_ALL, lineterminator="\n").writerows(rows)


if __name__ == "__main__":
    main()
