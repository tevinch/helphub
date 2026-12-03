# Fill Word report bookmarks with python-docx

Use named bookmarks in a Word template as placeholders for report values. The helper matches `w:bookmarkStart` to `w:bookmarkEnd` by ID and replaces the text between them. Surrounding text and links to the bookmark stay intact.

## Try it

Save [bookmarks.py](bookmarks.py) beside your report script and install the tested version.

```sh
python -m pip install python-docx==1.2.0
```

To prepare a template in Word, select placeholder text (or place the cursor at an insertion point), choose **Insert → Bookmark**, and name it `ProjectName`. Use a unique name for each value, then save the template.

This standalone example creates a small template so you can try the same fill workflow without Word.

```python
from docx import Document

from bookmarks import add_bookmark, read_bookmark, replace_bookmark

template = Document()
paragraph = template.add_paragraph("Project: ")
add_bookmark(paragraph, "ProjectName", "Placeholder")
paragraph.add_run(" (draft)")
add_bookmark(template.add_paragraph("Reviewer: "), "Reviewer")
template.save("template.docx")

report = Document("template.docx")
replace_bookmark(report, "ProjectName", "Accessibility review")
replace_bookmark(report, "Reviewer", "Ada")
report.save("report.docx")

saved_report = Document("report.docx")
assert read_bookmark(saved_report, "ProjectName") == "Accessibility review"
assert saved_report.paragraphs[0].text == "Project: Accessibility review (draft)"
assert saved_report.paragraphs[1].text == "Reviewer: Ada"
```

For an existing Word-authored template, start with `Document("template.docx")` and the two calls to `replace_bookmark`. Save to a different path so you can use the same template for the next report.

## Supported placeholders

The example works with empty or plain-text bookmarks within a single body paragraph, including a paragraph in a table cell. A replacement takes the first marked run's formatting. An empty bookmark uses the paragraph's default character formatting. Lookup is case-insensitive. New names use a portable subset of Word bookmark names, starting with an ASCII letter and using up to 40 letters, digits, or underscores.

A bookmark spanning multiple paragraphs, selecting table columns, or enclosing markup such as a hyperlink, field, drawing, or nested bookmark raises an error before replacing its content. Use ordinary template text outside fields and tracked changes. Header and footer bookmarks are outside the fill workflow. A Word field that references a replaced bookmark may need a separate field refresh in Word.

The helper uses python-docx's lower-level XML objects because 1.2.0 has no public bookmark methods. [Word bookmark start and end markers](https://learn.microsoft.com/en-us/dotnet/api/documentformat.openxml.wordprocessing.bookmarkstart?view=openxml-3.0.1)

To verify the round trip with a synthetic template, run the included tests from this directory.

```sh
python -m unittest -v test_bookmarks
```

## Optional coffee

If this saved you time and you’d like to buy me a coffee, a contribution is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
