"""Check the palette and layout produced by the native D2 CLI."""
import argparse
import hashlib
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import xml.etree.ElementTree as ET


def geometry(svg):
    result = []
    for element in svg.iter():
        tag = element.tag.split("}")[-1]
        if tag in {"svg", "rect", "text", "path"}:
            attrs = tuple((key, element.get(key)) for key in (
                "viewBox", "x", "y", "width", "height", "d"
            ) if key in element.attrib)
            result.append((tag, attrs))
    return result


def test(d2):
    example = Path(__file__).resolve().parent
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp)
        for folder in ["diagrams", "palettes"]:
            shutil.copytree(example / folder, work / folder)
        for skin in ["light", "dark"]:
            shutil.copyfile(example / f"{skin}.d2", work / f"{skin}.d2")

        def sources():
            return {p.relative_to(work): hashlib.sha256(p.read_bytes()).hexdigest()
                    for p in work.rglob("*.d2")}

        def render(args):
            result = subprocess.run([d2, *args, "-"], cwd=work, check=True, capture_output=True)
            return ET.fromstring(result.stdout)

        original = sources()
        baseline = geometry(render(["diagrams/article.d2"]))
        assert geometry(render(["--layout", "dagre", "diagrams/article.d2"])) != baseline
        assert geometry(render(["--layout", "elk", "diagrams/article.d2"])) == baseline
        for skin, theme, canvas, stroke in [
            ("light", "0", "#FAF5ED", "#C86830"),
            ("dark", "200", "#0F0D0B", "#E8A27B"),
        ]:
            svg = render(["--theme", theme, "--dark-theme", theme, f"{skin}.d2"])
            assert geometry(svg) == baseline
            styles = "\n".join(el.text or "" for el in svg.findall(".//{*}style"))
            for token, paint, value in [
                ("fill-N7", "fill", canvas),
                ("stroke-B1", "stroke", stroke),
                ("fill-B6", "fill", "#ACB4C6"),
            ]:
                rule = rf"\.{token}\s*\{{\s*{paint}\s*:\s*([^}};]+)"
                assert re.findall(rule, styles) == [value, value]
            assert {el.text for el in svg.findall(".//{*}text")} == {
                "Records", "Preview", "Author's swatch"
            }
            assert any(el.get("fill") == "#8899AA" for el in svg.findall(".//{*}rect"))
        assert sources() == original


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--d2", default="d2", help="D2 executable on PATH or its absolute path")
    opts = parser.parse_args()
    test(opts.d2)
    print("Both palettes rendered with the original diagram geometry, labels and source files.")
