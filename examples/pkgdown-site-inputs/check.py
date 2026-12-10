"""Check the outputs from the two fixture builds described in the README."""
import json
from pathlib import Path
import sys
from xml.etree import ElementTree


def check(root, filtered):
    expected = {"USAGE": "Publicindigo", "SUPPORT": "Publicazure"}
    excluded = {"STYLE": "Privateviolet", "internal-editorial": "Privateamber"}
    search = json.loads((root / "search.json").read_text())
    sitemap = [entry.text for entry in ElementTree.parse(root / "sitemap.xml").findall(".//{*}loc")]
    assert (root / "index.html").is_file()
    assert (root / "llms.txt").is_file()
    for name, marker in (expected | excluded).items():
        present = name in expected or not filtered
        for suffix in ("html", "md"):
            file = root / f"{name}.{suffix}"
            assert file.exists() == present, file
            if present:
                assert marker in file.read_text(), file
        assert any(marker in row["text"] for row in search) == present, name
        assert any(url.endswith(f"/{name}.html") for url in sitemap) == present, name
    if filtered:
        for path in root.rglob("*"):
            if path.is_file() and path.suffix in {".md", ".html", ".txt", ".xml", ".json"}:
                text = path.read_text()
                assert all(marker not in text for marker in excluded.values()), path


baseline, filtered = map(Path, sys.argv[1:])
check(baseline, False)
check(filtered, True)
print("Verified retained and excluded HTML, Markdown, search records, sitemap URLs and clean output.")
