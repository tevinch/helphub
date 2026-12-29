"""Check both orders with the D2 v0.12.1 CLI. All writes go to a temporary folder."""

import base64
import subprocess
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path


def render(folder, source):
    path = folder / "grid.d2"
    path.write_text(source, encoding="utf-8")
    dest = folder / "out.svg"
    return subprocess.run(
        ["d2", str(path), str(dest)], capture_output=True, text=True, timeout=30
    )


def check_svg(svg):
    root = ET.fromstring(svg)
    colors = ["#00695c", "#7c3aed", "#f59e0b"]
    for row, letter in enumerate("ABCDEFGHIJKLMNOPQR"):
        for column in range(18):
            name = f"{letter}{column+1:02}"
            # D2 0.12.1 encodes the three-byte shape ID as an SVG class.
            tag = base64.b64encode(name.encode()).decode()
            (group,) = root.findall(f'.//{{*}}g[@class="{tag}"]')
            rect = group.find(".//{*}rect")
            assert rect is not None
            assert int(rect.get("x")) == column * 100, name
            assert int(rect.get("y")) == row * 100, name
            assert rect.get("width") == rect.get("height") == "100", name
            assert group.find(".//{*}text") is None, name
            if (row + column) % 2:
                assert group.get("style") == "opacity:0", name
            else:
                assert group.get("style") is None, name
                assert rect.get("stroke") == rect.get("fill") == colors[column // 6], name


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O so assertions are active.")
    source = Path(__file__).with_name("grid.d2").read_text(encoding="utf-8")
    before, glob = source.rsplit("\n*:", 1)
    layout, groups = before.split("[", 1)
    early = layout + "*:" + glob + "\n[" + groups

    with tempfile.TemporaryDirectory() as directory:
        folder = Path(directory)
        result = render(folder, source)
        assert result.returncode == 0, result.stderr
        output = folder / "out.svg"
        check_svg(output.read_bytes())
        print("Verified all 324 cells with the wildcard last.")
        output.unlink()
        control = render(folder, early)
        assert control.returncode != 0 and "glob expansion exceeds limit" in control.stderr, (
            "The early wildcard control is specific to D2 v0.12.1.", control.stderr
        )
        print("Reproduced the expansion limit with the wildcard first.")
