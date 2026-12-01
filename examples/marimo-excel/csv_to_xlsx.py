"""Convert a native marimo table download into a typed Excel workbook."""

import argparse
import csv
import re
from datetime import date
from decimal import Decimal, InvalidOperation
from io import BytesIO
from pathlib import Path

from openpyxl import Workbook
from openpyxl.utils import get_column_letter
from openpyxl.utils.exceptions import IllegalCharacterError


DELIMITERS = {"semicolon": ";", "tab": "\t", "comma": ","}
DECIMAL = re.compile(r"[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?")
ISO_DATE = re.compile(r"[0-9]{4}-[0-9]{2}-[0-9]{2}")
EXCEL_MIN_NUMBER = Decimal("2.2251e-308")
EXCEL_MAX_NUMBER = Decimal("9.99999999999999e307")


def set_cell(cell, text, column_type):
    if text == "":
        return
    if column_type == "date":
        if not ISO_DATE.fullmatch(text):
            raise ValueError("expected an ISO date (YYYY-MM-DD)")
        value = date.fromisoformat(text)
        if value.year < 1900:
            raise ValueError("date precedes the Excel 1900 date system")
        cell.value = value
        cell.number_format = "dd/mm/yyyy"
    elif column_type == "number":
        if not DECIMAL.fullmatch(text):
            raise ValueError("expected a finite number with a decimal point and no grouping")
        value = Decimal(text)
        digits = value.as_tuple().digits
        if len("".join(map(str, digits)).rstrip("0")) > 15:
            raise ValueError("value exceeds Excel precision (15 significant digits)")
        if value and not EXCEL_MIN_NUMBER <= value.copy_abs() <= EXCEL_MAX_NUMBER:
            raise ValueError("value exceeds the Excel numeric range")
        cell.value = float(value)
    else:
        if len(text.encode("utf-16-le")) // 2 > 32767:
            raise ValueError("text exceeds the Excel cell length limit")
        cell.value = text
        cell.data_type = "s"


def convert(source, target, delimiter, number_columns, date_columns):
    if target.suffix.lower() != ".xlsx":
        raise ValueError("the destination must end in .xlsx")
    if number_columns & date_columns:
        raise ValueError("each column can have only one type")

    workbook = Workbook()
    sheet = workbook.active
    with source.open(encoding="utf-8-sig", newline="") as input_file:
        reader = csv.reader(input_file, delimiter=delimiter, strict=True)
        headers = next(reader, [])
        if not headers or "" in headers or len(set(headers)) != len(headers):
            raise ValueError("expected a header row with nonempty, unique column names")
        if len(headers) > 16384:
            raise ValueError("input exceeds the Excel column limit")
        missing = (number_columns | date_columns) - set(headers)
        if missing:
            raise ValueError(f"Unknown column(s): {', '.join(sorted(missing))}")
        types = {column: "number" for column in number_columns}
        types.update({column: "date" for column in date_columns})
        for column, name in enumerate(headers, start=1):
            set_cell(sheet.cell(1, column), name, None)
            if name in date_columns:
                sheet.column_dimensions[get_column_letter(column)].width = 13
        for row, values in enumerate(reader, start=2):
            if row > 1048576:
                raise ValueError("input exceeds the Excel row limit")
            if len(values) != len(headers):
                raise ValueError(f"record {row}: expected {len(headers)} fields, got {len(values)}")
            if not any(values):
                sheet.cell(row, 1).number_format = "@"
                continue
            for column, (name, value) in enumerate(zip(headers, values), start=1):
                try:
                    set_cell(sheet.cell(row, column), value, types.get(name))
                except (ValueError, InvalidOperation, IllegalCharacterError) as error:
                    raise ValueError(f"record {row}, column {name!r}: {error}") from error

    with BytesIO() as contents:
        workbook.save(contents)
        destination = target.open("xb")
        try:
            with destination:
                destination.write(contents.getbuffer())
        except OSError:
            target.unlink()
            raise


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="CSV or TSV downloaded from marimo")
    parser.add_argument("target", type=Path, help="new .xlsx file")
    parser.add_argument("--delimiter", choices=DELIMITERS, default="semicolon")
    parser.add_argument("--number", action="append", default=[], metavar="COLUMN")
    parser.add_argument("--date", action="append", default=[], metavar="COLUMN")
    args = parser.parse_args()
    try:
        convert(args.source, args.target, DELIMITERS[args.delimiter], set(args.number), set(args.date))
    except (ValueError, OSError, csv.Error, IllegalCharacterError) as error:
        parser.exit(1, f"{error}\n")


if __name__ == "__main__":
    main()
