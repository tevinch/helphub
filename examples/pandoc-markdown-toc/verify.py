"""Compare a saved Markdown All in One TOC to the IDs Pandoc writes."""
from html.parser import HTMLParser
from pathlib import Path
from subprocess import check_output
from urllib.parse import unquote


class Navigation(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.ids = []

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if tag == "a" and attr.get("href", "").startswith("#"):
            self.links.append(unquote(attr["href"][1:]))
        if tag in {"h1", "h2", "h3", "h4", "h5", "h6"}:
            self.ids.append(attr.get("id"))


def render(source, reader):
    html = check_output(["pandoc", "-f", reader, "-t", "html5", source])
    page = Navigation()
    page.feed(html.decode("utf-8"))
    page.close()
    return page


def verify():
    for name, count in [("before.md", 6), ("after.md", 7)]:
        source = Path(__file__).with_name(name)
        standard = render(source, "markdown")
        github = render(source, "markdown+gfm_auto_identifiers")
        assert len(standard.links) == len(github.links) == count
        assert standard.links == github.links
        assert standard.ids[0] == github.ids[0] == "key-binding"
        assert standard.ids[1] == "opening-files"
        assert standard.links[1] == "1-opening-files"
        assert len(set(github.ids)) == count
        assert github.links == github.ids, (github.links, github.ids)
        print(name, "default mismatches:", sorted(set(standard.links) - set(standard.ids)))
        print(name, "all links match in order:", github.ids)


if __name__ == "__main__":
    verify()
