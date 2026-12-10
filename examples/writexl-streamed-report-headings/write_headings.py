"""Finish a plain, single-sheet workbook staged by make_report.R."""
import csv
import os
import re
import shutil
import sys
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path
from zipfile import ZIP64_LIMIT, ZIP_DEFLATED, ZipFile

CHUNK = 128 * 1024
MAIN_SHEET = "xl/worksheets/sheet1.xml"


def transfer_until(source, target, marker):
    """Copy up to marker and return bytes read past it; keep at most one block."""
    latest = b""
    while True:
        block = source.read(CHUNK)
        if not block:
            raise ValueError(f"Missing worksheet boundary {marker!r}")
        latest += block
        start = latest.find(marker)
        if start >= 0:
            target.write(latest[:start])
            return latest[start + len(marker):]
        tail = len(marker) - 1
        target.write(latest[:-tail])
        latest = latest[-tail:]


def column_name(number):
    name = ""
    while number:
        number, digit = divmod(number - 1, 26)
        name = chr(65 + digit) + name
    return name


def replace_headings(source, target, headings, widths):
    # This layout is produced by writexl 2.0.1 in constant-memory mode.
    first = transfer_until(source, target, b"<sheetData>")
    target.write(b"<sheetData>")
    while b"</row>" not in first:
        block = source.read(CHUNK)
        if not block or len(first) > 32 * 1024 * 1024:
            raise ValueError("Expected the native column-name row")
        first += block
    header, remainder = first.split(b"</row>", 1)
    row = ET.fromstring(header + b"</row>")
    styles = {c.get("s") for c in row.findall("c")}
    if row.get("r") != "1" or len(row) != len(headings[0]) or len(styles) != 1:
        raise ValueError("Unexpected column-name row")
    style = styles.pop()
    if not style or not style.isdigit():
        raise ValueError("The staged worksheet needs a formatted header")
    while b">" not in remainder:
        block = source.read(CHUNK)
        if not block:
            raise ValueError("Expected a data row after the native header")
        remainder += block
    next_row = re.match(rb'<row r="(\d+)"', remainder)
    if not next_row or int(next_row[1]) <= len(headings):
        raise ValueError("The staged worksheet must reserve the heading rows")
    for number, fields in enumerate(headings, 1):
        node = ET.Element("row", {"r": str(number), "s": style, "customFormat": "1"})
        for column, value in enumerate(fields, 1):
            if value:
                cell = ET.SubElement(node, "c", {"r": f"{column_name(column)}{number}",
                                                 "s": style, "t": "inlineStr"})
                text = ET.SubElement(ET.SubElement(cell, "is"), "t")
                text.set("xml:space", "preserve")
                # Escape Excel's literal escape introducer before writing XML text.
                if re.search(r"[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]", value):
                    raise ValueError("Use XML-compatible heading text")
                text.text = re.sub(r"_(?=x[0-9A-Fa-f]{4}_)", "_x005F_", value)
        target.write(ET.tostring(node, encoding="utf-8"))
    # Split on a closing tag even when it crosses an input block boundary.
    marker = b"</sheetData>"
    tail = remainder
    while marker not in tail:
        cut = max(0, len(tail) - len(marker) + 1)
        target.write(tail[:cut])
        block = source.read(CHUNK)
        if not block:
            raise ValueError("Missing worksheet data end")
        tail = tail[cut:] + block
    body, suffix = tail.split(marker, 1)
    target.write(body + marker)
    if widths:
        merges = ET.Element("mergeCells")
        start = 1
        for width in widths:
            if width > 1:
                ET.SubElement(merges, "mergeCell", {
                    "ref": f"{column_name(start)}1:{column_name(start + width - 1)}1"})
            start += width
        if len(merges):
            merges.set("count", str(len(merges)))
            target.write(ET.tostring(merges, encoding="utf-8"))
    target.write(suffix)
    shutil.copyfileobj(source, target, CHUNK)


def finish(staged, header_file, group_sizes, output):
    with open(header_file, newline="", encoding="utf-8") as source:
        headings = list(csv.reader(source))
    if len(headings) < 2 or not headings[0] or any(len(h) != len(headings[0]) for h in headings):
        raise ValueError("Supply a rectangular heading block")
    widths = [int(w) for w in group_sizes.split(",")] if group_sizes else []
    if widths and (min(widths) < 1 or sum(widths) != len(headings[0])):
        raise ValueError("Group widths must cover the sheet exactly")
    if widths:
        start = 0
        for width in widths:
            if any(headings[0][start + 1:start + width]):
                raise ValueError("Only the first cell in each merged title can have text")
            start += width
    # A private sibling file allows a completed result to be published without
    # overwriting an existing file, including when two writers finish together.
    with tempfile.TemporaryDirectory(dir=Path(output).resolve().parent) as scratch:
        complete = Path(scratch) / "report.xlsx"
        with ZipFile(staged) as original, ZipFile(complete, "w", ZIP_DEFLATED) as result:
            if MAIN_SHEET not in original.namelist():
                raise ValueError("The staged Report worksheet is missing")
            for entry in original.infolist():
                # Only large members need ZIP64 local headers.
                large = entry.file_size + Path(header_file).stat().st_size * 8 + 1024**2 >= ZIP64_LIMIT
                with original.open(entry) as source, result.open(entry.filename, "w", force_zip64=large) as target:
                    if entry.filename == MAIN_SHEET:
                        replace_headings(source, target, headings, widths)
                    else:
                        shutil.copyfileobj(source, target, CHUNK)
        os.link(complete, output)


if __name__ == "__main__":
    finish(*sys.argv[1:])
