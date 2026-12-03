#!/usr/bin/env python3
"""Convert a rectangular UTF-8 CSV file to an editable draw.io table."""

import argparse
import csv
import html
from pathlib import Path
import re
import xml.etree.ElementTree as ET


TABLE_STYLE = (
    "shape=table;startSize=0;container=1;collapsible=0;"
    "childLayout=tableLayout;fixedHeader=1;tableRender=collapsed;"
)
ROW_STYLE = (
    "shape=tableRow;horizontal=0;startSize=0;swimlaneHead=0;"
    "swimlaneBody=0;strokeColor=inherit;collapsible=0;dropTarget=0;"
    "fillColor=none;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;fixedHeader=1;"
)
CELL_STYLE = (
    "shape=partialRectangle;html=1;whiteSpace=wrap;connectable=0;"
    "strokeColor=inherit;overflow=hidden;fillColor=none;pointerEvents=1;"
    "align=left;spacingLeft=7;"
)
COLUMN_WIDTH = 180
INVALID_XML = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\ud800-\udfff\ufffe\uffff]")


def read_rows(path, delimiter):
    rows = []
    with path.open(encoding="utf-8-sig", newline="") as source:
        reader = csv.reader(source, delimiter=delimiter, strict=True)
        for row in reader:
            if not row:
                continue
            if rows and len(row) != len(rows[0]):
                raise ValueError(
                    f"Record ending at line {reader.line_num}: expected {len(rows[0])} fields, got {len(row)}."
                )
            if any(INVALID_XML.search(value) for value in row):
                raise ValueError(f"Record ending at line {reader.line_num} contains a character disallowed in XML.")
            rows.append([value.replace("\r\n", "\n").replace("\r", "\n") for value in row])
    if not rows:
        raise ValueError("CSV contains no rows.")
    return rows


def vertex(root, cell_id, parent, style, geometry, value=""):
    cell = ET.SubElement(root, "mxCell", {
        "id": cell_id, "parent": parent, "style": style, "value": value, "vertex": "1",
    })
    attrs = {key: str(number) for key, number in zip(("x", "y", "width", "height"), geometry)}
    ET.SubElement(cell, "mxGeometry", {**attrs, "as": "geometry"})


def make_diagram(rows):
    file = ET.Element("mxfile")
    page = ET.SubElement(file, "diagram", {"id": "parts-page", "name": "Table"})
    graph = ET.SubElement(page, "mxGraphModel")
    root = ET.SubElement(graph, "root")
    ET.SubElement(root, "mxCell", {"id": "0"})
    ET.SubElement(root, "mxCell", {"id": "1", "parent": "0"})

    table_id = "csv-table"
    width = len(rows[0]) * COLUMN_WIDTH
    heights = [max(36, 16 * max(len(value.split("\n")) for value in row) + 12) for row in rows]
    vertex(root, table_id, "1", TABLE_STYLE, (40, 40, width, sum(heights)))
    row_y = 0
    for row_index, (row, height) in enumerate(zip(rows, heights)):
        row_id = f"row-{row_index}"
        vertex(root, row_id, table_id, ROW_STYLE, (0, row_y, width, height))
        row_y += height
        for column_index, value in enumerate(row):
            escaped = html.escape(value, quote=False)
            label = escaped.replace("\n", "<br>")
            if value != value.strip(" ") or "  " in value:
                label = f'<span style="white-space:pre-wrap">{label}</span>'
            vertex(root, f"cell-{row_index}-{column_index}", row_id, CELL_STYLE,
                   (column_index * COLUMN_WIDTH, 0, COLUMN_WIDTH, height), label)
    return ET.tostring(file, encoding="utf-8", xml_declaration=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="UTF-8 CSV file (a BOM is accepted)")
    parser.add_argument("output", type=Path, help="new .drawio file")
    parser.add_argument("--delimiter", default=",", choices=[",", ";", "\t"])
    args = parser.parse_args()

    try:
        diagram = make_diagram(read_rows(args.source, args.delimiter))
        with args.output.open("xb") as output:
            output.write(diagram)
    except (OSError, ValueError, csv.Error) as exc:
        parser.exit(1, f"{exc}\n")


if __name__ == "__main__":
    main()
