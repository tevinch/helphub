"""Build two revisions and resolve the same incoming links in each."""
from html.parser import HTMLParser
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from xml.etree import ElementTree



class PageParser(HTMLParser):
    """Read the small HTML fixture, including its void horizontal-rule element."""

    def __init__(self):
        super().__init__()
        self.tree = ElementTree.TreeBuilder()

    def handle_starttag(self, tag, attrs):
        self.tree.start(tag, dict(attrs))
        if tag == "hr":
            self.tree.end(tag)

    def handle_data(self, data):
        self.tree.data(data)

    def handle_endtag(self, tag):
        self.tree.end(tag)


def rendered(path):
    reader = PageParser()
    reader.feed(path.read_text(encoding="utf-8").strip())
    reader.close()
    return reader.tree.close()


def write(root, name, contents):
    path = root / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(contents, encoding="utf-8")


reference = '{{< anchor "note-ref-hat" >}}only hat{{< /anchor >}}[^hat]'
definition = '{{< anchor "note-hat" >}}The original hat is brown.{{< /anchor >}}'
before = f"---\ntitle: Hats\n---\nMy {reference}.\n\n[^hat]: {definition}\n"
after = before.replace("My ", "The new hat[^green] arrived.\n\nMy ")
after += "\n[^green]: The new hat is green.\n"
incoming = '---\ntitle: Links\n---\n[Original reference](/hats/#note-ref-hat) and [its definition](/hats/#note-hat).\n'
binary = os.environ.get("HUGO", "hugo")
shortcode = Path(__file__).with_name("anchor.html").read_text(encoding="utf-8")
with TemporaryDirectory() as tmp:
    site = Path(tmp)
    write(site, "hugo.toml", 'baseURL = "https://example.org/"\n[markup.goldmark.renderer]\nunsafe = false\n')
    write(site, "layouts/_shortcodes/anchor.html", shortcode)
    write(site, "layouts/page.html", "<main>{{ .Content }}</main>")
    write(site, "content/links.md", incoming)
    for revision, content, expected in [("before", before, "1"), ("after", after, "2")]:
        write(site, "content/hats.md", content)
        subprocess.run([binary, "--source", str(site), "--destination", str(site / revision)], check=True, capture_output=True)
        target = rendered(site / revision / "hats/index.html")
        source = rendered(site / revision / "links/index.html")
        ids = [el.get("id") for el in target.iter() if el.get("id")]
        assert len(ids) == len(set(ids))
        urls = [el.attrib["href"] for el in source.iter("a")]
        assert urls == ["/hats/#note-ref-hat", "/hats/#note-hat"]
        locations = [target.find(f".//*[@id='{url.split('#')[1]}']") for url in urls]
        assert [el.text for el in locations] == ["only hat", "The original hat is brown."]
        ref_paragraph = next(p for p in target.iter("p") if locations[0] in list(p))
        reference_link = ref_paragraph.find("sup/a")
        assert reference_link.text == expected
        note_id = reference_link.attrib["href"].removeprefix("#")
        note = target.find(f".//li[@id='{note_id}']")
        assert locations[1] in list(note.iter())
        back = next(a for a in note.iter("a") if a.attrib.get("role") == "doc-backlink")
        ref_id = back.attrib["href"].removeprefix("#")
        assert ref_paragraph.find(f".//*[@id='{ref_id}']") is not None
        print(f"{revision}: both external fragments resolve, displayed number {expected}, forward link and backlink resolve")
