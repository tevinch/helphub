"""Read the actual PDF files independently of pdfmake and PDFKit."""
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import pdfplumber


def segment(line):
    return tuple(round(line[k], 3) for k in ("x0", "top", "x1", "bottom"))


def inspect(path, size, closed):
    found = []
    summary = []
    with pdfplumber.open(path) as pdf:
        table_pages = pdf.pages
        if size == 120:
            first, *table_pages, last = pdf.pages
            assert first.extract_text() == "Cover" and last.extract_text() == "Notes"
            assert not first.lines and not last.lines
        assert (len(table_pages) == 1) == (size <= 41)
        if size == 120:
            assert len(table_pages) >= 3

        for index, page in enumerate(table_pages):
            text = page.extract_text()
            assert text.startswith("Product Units") and text.count("Product Units") == 1
            rows = [(int(k), int(v)) for k, v in re.findall(r"Item-(\d+) (\d+)", text)]
            assert rows
            if size == 120:
                assert text.count("Second line") == sum(k % 3 == 1 for k, _ in rows)
            found.extend(rows)

            for line in page.lines:
                assert line["linewidth"] == 0.5 and line["stroke"]
                assert all(abs(c - 128 / 255) < 0.001 for c in line["stroking_color"])
            vertical = [segment(l) for l in page.lines if l["width"] == 0]
            horizontal = [segment(l) for l in page.lines if l["height"] == 0]
            assert len(vertical) == 2 * (len(rows) + 1)
            left, right = sorted({x for x, _, _, _ in vertical})
            sides = [[(y, end) for x, y, _, end in vertical if x == side]
                     for side in (left, right)]
            assert sides[0] == sides[1]
            bottom = sides[0][-1][1]
            final_page = index == len(table_pages) - 1
            overlay = closed and not final_page
            # pdfmake draws each of the native horizontal rules in two segments.
            assert len(horizontal) == 4 + 2 * final_page + overlay
            assert len({y for _, y, _, _ in horizontal}) == (3 if closed or final_page else 2)
            if overlay:
                x0, y, x1, _ = horizontal.pop()
                assert (x0, x1) == (left - 0.25, right + 0.25)
                assert abs(y - (bottom - 0.25)) < 0.002
            if final_page:
                assert abs(horizontal[-1][1] - (bottom - 0.25)) < 0.002
            summary.append((text, vertical, horizontal))
    assert found == [(i + 1, i + 100) for i in range(size)]
    return summary


with TemporaryDirectory() as folder:
    subprocess.run(["node", str(Path(__file__).with_name("fixtures.cjs")), folder], check=True)
    for size in (1, 41, 42, 60, 120):
        control, fixed, repeated = [
            inspect(Path(folder) / f"{size}-{mode}.pdf", size, mode != "control")
            for mode in ("control", "closed", "again")
        ]
        assert control == fixed == repeated
        print(size, "rows,", len(fixed), "table pages, one layout per PDF")
