"""Plain-text bookmarks in a python-docx main document."""

from copy import deepcopy
import re

from docx.opc.constants import CONTENT_TYPE as CT
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import qn
from docx.parts.document import DocumentPart
from docx.text.paragraph import Paragraph
from docx.text.run import Run


BOOKMARK_ID = qn("w:id")
BOOKMARK_NAME = qn("w:name")
TEXT_ELEMENTS = {qn(name) for name in ("w:rPr", "w:t", "w:tab", "w:br", "w:cr")}
OTHER_STORIES = {
    CT.WML_COMMENTS, CT.WML_DOCUMENT_GLOSSARY, CT.WML_ENDNOTES,
    CT.WML_FOOTER, CT.WML_FOOTNOTES, CT.WML_HEADER,
}


def _id(marker):
    raw = marker.get(BOOKMARK_ID, "")
    if not re.fullmatch(r"[+-]?[0-9]+", raw):
        raise ValueError(f"Invalid bookmark ID {raw!r}")
    return int(raw)


def _bookmark_range(document, name):
    body = document.part.element.body
    starts = body.xpath(".//w:bookmarkStart")
    matches = [
        marker for marker in starts
        if marker.get(BOOKMARK_NAME, "").casefold() == name.casefold()
    ]
    if not matches:
        raise KeyError(f"No bookmark named {name!r} in the document body")
    if len(matches) != 1:
        raise ValueError(f"Bookmark name {name!r} is ambiguous")

    start = matches[0]
    bookmark_id = _id(start)
    ends = [
        marker for marker in body.xpath(".//w:bookmarkEnd")
        if _id(marker) == bookmark_id
    ]
    if sum(_id(marker) == bookmark_id for marker in starts) != 1 or len(ends) != 1:
        raise ValueError(f"Bookmark {name!r} does not have exactly one start and end")
    end = ends[0]
    paragraph = start.getparent()
    if (
        paragraph is not end.getparent()
        or paragraph.tag != qn("w:p")
        or paragraph.index(start) >= paragraph.index(end)
        or start.get(qn("w:colFirst")) is not None
        or start.get(qn("w:colLast")) is not None
    ):
        raise ValueError(f"Bookmark {name!r} must be a forward range in one paragraph")

    runs = list(paragraph)[paragraph.index(start) + 1 : paragraph.index(end)]
    for run in runs:
        if run.tag != qn("w:r") or any(
            child.tag not in TEXT_ELEMENTS
            or (child.tag == qn("w:br") and child.get(qn("w:type"), "textWrapping") != "textWrapping")
            for child in run
        ):
            raise ValueError(f"Bookmark {name!r} contains markup other than plain text runs")

    return Paragraph(paragraph, document), end, runs


def read_bookmark(document, name):
    """Read the text in a named bookmark. A collapsed bookmark returns an empty string."""
    paragraph, _, runs = _bookmark_range(document, name)
    return "".join(Run(run, paragraph).text for run in runs)


def replace_bookmark(document, name, text):
    """Fill a bookmark, preserving its markers and using its first run's formatting."""
    paragraph, end, runs = _bookmark_range(document, name)
    replacement = deepcopy(runs[0]) if runs else OxmlElement("w:r")
    Run(replacement, paragraph).text = text
    if runs:
        paragraph._p.replace(runs[0], replacement)
        for run in runs[1:]:
            Run(run, paragraph).clear()
    elif text:
        end.addprevious(replacement)


def add_bookmark(paragraph, name, text=""):
    """Append a named text range or an empty insertion point to a body paragraph."""
    if not re.fullmatch(r"[A-Za-z][A-Za-z0-9_]{0,39}", name):
        raise ValueError("Use 1–40 ASCII letters, digits, or underscores, starting with a letter")

    part = paragraph.part
    if not isinstance(part, DocumentPart) or part.element.body not in paragraph._p.iterancestors():
        raise ValueError("Use an attached body paragraph or a paragraph in a body table cell")

    roots = [part.element.body] + [
        parse_xml(related.blob)
        for related in part.package.parts
        if related.content_type in OTHER_STORIES
    ]
    starts = [marker for root in roots for marker in root.iter(qn("w:bookmarkStart"))]
    if any(marker.get(BOOKMARK_NAME, "").casefold() == name.casefold() for marker in starts):
        raise ValueError(f"Bookmark {name!r} already exists")
    ends = [marker for root in roots for marker in root.iter(qn("w:bookmarkEnd"))]
    existing_ids = {_id(marker) for marker in starts + ends}
    bookmark_id = str(next(number for number in range(len(existing_ids) + 1) if number not in existing_ids))

    start = OxmlElement("w:bookmarkStart")
    start.set(BOOKMARK_ID, bookmark_id)
    start.set(BOOKMARK_NAME, name)
    end = OxmlElement("w:bookmarkEnd")
    end.set(BOOKMARK_ID, bookmark_id)
    run = OxmlElement("w:r")
    Run(run, paragraph).text = text
    paragraph._p.append(start)
    if text:
        paragraph._p.append(run)
    paragraph._p.append(end)
