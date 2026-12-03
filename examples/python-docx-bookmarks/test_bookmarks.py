import tempfile
import unittest
from pathlib import Path

from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

from bookmarks import add_bookmark, read_bookmark, replace_bookmark


def marker(tag, bookmark_id, name=None):
    element = OxmlElement(f"w:bookmark{tag}")
    element.set(qn("w:id"), bookmark_id)
    if name is not None:
        element.set(qn("w:name"), name)
    return element


def existing_template():
    document = Document()
    paragraph = document.add_paragraph("Report for ")
    paragraph._p.append(marker("Start", "7", "Owner"))
    paragraph.add_run("old ").bold = True
    paragraph.add_run("name").italic = True
    paragraph._p.append(marker("End", "7"))
    paragraph.add_run(" and team")
    cell = document.add_table(rows=1, cols=1).cell(0, 0)
    cell_paragraph = cell.paragraphs[0]
    cell_paragraph.add_run("Total: ")
    cell_paragraph._p.append(marker("Start", "8", "Total"))
    cell_paragraph._p.append(marker("End", "8"))
    link_paragraph = document.add_paragraph()
    link = OxmlElement("w:hyperlink")
    link.set(qn("w:anchor"), "Owner")
    link_paragraph._p.append(link)
    link.append(link_paragraph.add_run("Go to report owner")._r)
    return document


class BookmarkTests(unittest.TestCase):
    def test_fill_template_round_trip_and_repeat(self):
        document = existing_template()
        with tempfile.TemporaryDirectory() as folder:
            template = Path(folder) / "template.docx"
            report = Path(folder) / "report.docx"
            updated_report = Path(folder) / "updated-report.docx"
            document.save(template)
            original = template.read_bytes()
            working = Document(template)
            self.assertEqual(read_bookmark(working, "owner"), "old name")
            self.assertEqual(read_bookmark(working, "Total"), "")
            replace_bookmark(working, "Owner", " Ada & Béla ")
            replace_bookmark(working, "Total", "1,250")
            working.save(report)

            reopened = Document(report)
            self.assertEqual(reopened.paragraphs[0].text, "Report for  Ada & Béla  and team")
            self.assertTrue(reopened.paragraphs[0].runs[1].bold)
            self.assertEqual(reopened.tables[0].cell(0, 0).text, "Total: 1,250")
            self.assertEqual(reopened.paragraphs[1].hyperlinks[0].fragment, "Owner")
            self.assertEqual(reopened.paragraphs[1].hyperlinks[0].text, "Go to report owner")
            self.assertEqual(reopened.part.element.xpath(".//w:bookmarkStart/@w:id"), ["7", "8"])
            self.assertEqual(reopened.part.element.xpath(".//w:bookmarkEnd/@w:id"), ["7", "8"])
            self.assertEqual(read_bookmark(reopened, "Owner"), " Ada & Béla ")

            replace_bookmark(reopened, "owner", "Next owner")
            replace_bookmark(reopened, "Total", "")
            reopened.save(updated_report)
            second = Document(updated_report)
            self.assertEqual(second.paragraphs[0].text, "Report for Next owner and team")
            self.assertTrue(second.paragraphs[0].runs[1].bold)
            self.assertEqual(read_bookmark(second, "Total"), "")
            self.assertEqual(template.read_bytes(), original)

    def test_append_new_bookmarks_with_distinct_ids_and_names(self):
        document = existing_template()
        paragraph = document.add_paragraph("Location: ", style="Title")
        add_bookmark(paragraph, "Site", "Paris")
        add_bookmark(paragraph, "Note")
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "created.docx"
            document.save(path)
            reopened = Document(path)
            self.assertEqual(read_bookmark(reopened, "Site"), "Paris")
            self.assertEqual(read_bookmark(reopened, "Note"), "")
            ids = reopened.part.element.xpath(".//w:bookmarkStart/@w:id")
            self.assertEqual(ids, reopened.part.element.xpath(".//w:bookmarkEnd/@w:id"))
            self.assertEqual(len(ids), len(set(ids)))
            self.assertEqual(reopened.paragraphs[2].style.name, "Title")
            self.assertEqual(reopened.paragraphs[2].text, "Location: Paris")

    def test_reject_duplicate_name_invalid_name_and_other_story(self):
        document = existing_template()
        paragraph = document.add_paragraph()
        header_paragraph = document.sections[0].header.paragraphs[0]
        before = document.part.element.xml
        for p, name in [(paragraph, "owner"), (paragraph, "two words"), (header_paragraph, "Header")]:
            with self.subTest(name=name):
                with self.assertRaises(ValueError):
                    add_bookmark(p, name, "new")
                self.assertEqual(document.part.element.xml, before)
        with self.assertRaises(KeyError):
            read_bookmark(document, "Unknown")

    def test_creation_reserves_existing_names_and_ids_in_header(self):
        document = existing_template()
        header = document.sections[0].header.paragraphs[0]
        header._p.append(marker("Start", "0", "HeaderTitle"))
        header._p.append(marker("End", "0"))
        paragraph = document.add_paragraph()
        with self.assertRaises(ValueError):
            add_bookmark(paragraph, "headertitle")
        add_bookmark(paragraph, "Site", "Paris")
        self.assertEqual(paragraph._p.xpath("./w:bookmarkStart/@w:id"), ["1"])
        self.assertEqual(header._p.xpath("./w:bookmarkStart/@w:id"), ["0"])

    def test_reject_mismatched_range_missing_id_and_non_text_atomically(self):
        def add_duplicate_end(doc, paragraph):
            paragraph._p.append(marker("End", "07"))

        def move_end_to_different_paragraph(doc, paragraph):
            end = paragraph._p.xpath("./w:bookmarkEnd")[0]
            doc.add_paragraph()._p.append(end)

        def change_end_id(doc, paragraph):
            paragraph._p.xpath("./w:bookmarkEnd")[0].set(qn("w:id"), "123")

        def add_field(doc, paragraph):
            paragraph.runs[1]._r.append(OxmlElement("w:fldChar"))

        def add_nested_start(doc, paragraph):
            target = paragraph._p.xpath("./w:bookmarkStart")[0]
            target.addnext(marker("Start", "91", "Nested"))
            paragraph._p.xpath("./w:bookmarkEnd")[0].addprevious(marker("End", "91"))

        for mutate in (add_duplicate_end, move_end_to_different_paragraph, change_end_id,
                       add_field, add_nested_start):
            with self.subTest(mutate=mutate.__name__):
                document = existing_template()
                mutate(document, document.paragraphs[0])
                before = document.part.element.xml
                with self.assertRaises(ValueError):
                    replace_bookmark(document, "Owner", "Replacement")
                self.assertEqual(document.part.element.xml, before)

    def test_reject_invalid_replacement_text_before_mutation(self):
        document = existing_template()
        before = document.part.element.xml
        with self.assertRaises(ValueError):
            replace_bookmark(document, "Owner", "Bad\x00value")
        self.assertEqual(document.part.element.xml, before)


if __name__ == "__main__":
    unittest.main()
