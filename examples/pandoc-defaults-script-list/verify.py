"""Exercise the script-list overlay against actual Pandoc HTML output."""
import json
import os
import subprocess
import tempfile
import unittest
from html.parser import HTMLParser
from pathlib import Path

PANDOC = os.environ.get("PANDOC", "pandoc")
MERGER = Path(__file__).with_name("script-list.lua").resolve()


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.scripts = []
        self.styles = []
        self.profile = None
        self.words = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "script":
            self.scripts.append(attrs["src"])
        elif tag == "link" and attrs.get("rel") == "stylesheet":
            self.styles.append(attrs["href"])
        elif tag == "body":
            self.profile = attrs.get("data-profile")

    def handle_data(self, data):
        self.words.append(data)


class ScriptDefaults(unittest.TestCase):
    def setUp(self):
        self.workspace = tempfile.TemporaryDirectory()
        self.addCleanup(self.workspace.cleanup)
        self.root = Path(self.workspace.name)
        self.write("base settings/nav.yaml", """
variables:
  js: [nav.js]
  profile: navigation
css: [file1.css, file2.css]
include-before-body: ["${.}/notice.html"]
""")
        self.write("base settings/notice.html", "<aside>Navigation notice</aside>")
        self.write("audio.yaml", """
variables:
  js: [audio.js]
  profile: audio
css: [file3.css, file4.css]
""")
        self.write("article.md", "# An existing heading\n\nKeep **this paragraph**.")
        self.write("page.html", """<!doctype html><html><head><title>Example</title>
$for(css)$<link rel="stylesheet" href="$css$">$endfor$
$for(js)$<script defer src="$js$"></script>$endfor$
</head><body data-profile="$profile$">$for(include-before)$$include-before$$endfor$$body$</body></html>""")
        self.nav = "base settings/nav.yaml"
        self.audio = "audio.yaml"

    def write(self, name, text):
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")

    def run_pandoc(self, *args, check=True):
        return subprocess.run([PANDOC, *args], cwd=self.root, text=True,
                              capture_output=True, check=check)

    def overlay(self, *profiles):
        result = self.run_pandoc("lua", str(MERGER), *profiles)
        self.write("scripts.yaml", result.stdout)
        return json.loads(result.stdout)

    def render(self, *args):
        self.run_pandoc(*args, "-s", "-t", "html5", "--template=page.html",
                        "article.md", "-o", "result.html")
        page = Page()
        page.feed((self.root / "result.html").read_text(encoding="utf-8"))
        page.close()
        self.assertIn("An existing heading", " ".join(" ".join(page.words).split()))
        self.assertIn("this paragraph", page.words)
        return page

    def test_command_line_and_unmodified_defaults(self):
        self.assertEqual(self.render("-V", "js=nav.js", "-V", "js=audio.js").scripts,
                         ["nav.js", "audio.js"])
        self.assertEqual(self.render("-d", self.nav, "-V", "js=audio.js").scripts,
                         ["nav.js", "audio.js"])
        page = self.render("-d", self.nav, "-d", self.audio)
        self.assertEqual(page.scripts, ["audio.js"])
        self.assertEqual(page.styles, ["file1.css", "file2.css", "file3.css", "file4.css"])

    def test_both_profile_orders_and_cli_overrides(self):
        for first, second, scripts, styles, profile in [
            (self.nav, self.audio, ["nav.js", "audio.js"],
             ["file1.css", "file2.css", "file3.css", "file4.css"], "audio"),
            (self.audio, self.nav, ["audio.js", "nav.js"],
             ["file3.css", "file4.css", "file1.css", "file2.css"], "navigation"),
        ]:
            with self.subTest(first=first):
                self.assertEqual(self.overlay(first, second), {"variables": {"js": scripts}})
                flags = ["-d", first, "-d", second, "-d", "scripts.yaml"]
                page = self.render(*flags)
                self.assertEqual((page.scripts, page.styles, page.profile), (scripts, styles, profile))
                self.assertIn("Navigation notice", page.words)
                self.assertEqual(self.render(*flags, "-V", "js=extra.js").scripts, scripts + ["extra.js"])
                self.assertEqual(self.render(*flags, '--variable-json=js=["only.js"]').scripts, ["only.js"])

    def test_effective_nested_values_missing_empty_and_repeated_paths(self):
        self.write("base settings/inherit.yaml", 'defaults: ["${.}/nav.yaml"]')
        self.write("base settings/override.yaml", """
defaults: ["${.}/nav.yaml"]
variables:
  js: ["space name.js", "audio.js", "app.js?v=1%202&x=3"]
""")
        self.write("no scripts.yaml", "variables: {profile: unused}")
        self.write("empty.yaml", "variables: {js: []}")
        self.write("scalar.yaml", "variables: {js: audio.js}")
        profiles = ["no scripts.yaml", "base settings/inherit.yaml", "empty.yaml",
                    "base settings/override.yaml", "scalar.yaml"]
        expected = ["nav.js", "space name.js", "audio.js", "app.js?v=1%202&x=3", "audio.js"]
        self.assertEqual(self.overlay(*profiles), {"variables": {"js": expected}})
        flags = [flag for name in profiles for flag in ("-d", name)]
        self.assertEqual(self.render(*flags, "-d", "scripts.yaml").scripts, expected)
        self.assertEqual(self.overlay("no scripts.yaml", "empty.yaml"), {"variables": {"js": []}})

    def test_no_variable_preserves_the_document_fallback(self):
        self.write("styles.yaml", "css: [theme.css]")
        self.write("article.md", "---\njs: doc.js\n---\n# An existing heading\n\nKeep **this paragraph**.")
        self.assertEqual(self.overlay("styles.yaml"), {"variables": {}})
        self.assertEqual(self.render("-d", "styles.yaml", "-d", "scripts.yaml").scripts, ["doc.js"])

    def test_invalid_input_never_emits_a_partial_overlay(self):
        for filename, content in [("map.yaml", "variables: {js: {url: a.js}}"),
                                  ("mixed.yaml", "variables: {js: [a.js, false]}")]:
            self.write(filename, content)
            with self.subTest(filename=filename):
                result = self.run_pandoc("lua", str(MERGER), self.nav, filename, check=False)
                self.assertNotEqual(result.returncode, 0)
                self.assertEqual(result.stdout, "")
                self.assertIn(filename, result.stderr)

if __name__ == "__main__":
    unittest.main(verbosity=2)
