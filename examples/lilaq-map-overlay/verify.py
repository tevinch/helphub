"""Render both approaches in a scratch directory. Run from this folder."""
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory

import typst
from PIL import Image

source = Path("layer.typ").read_text()
example = Path("map.typ").read_text()
with TemporaryDirectory() as folder:
    def png(document):
        path = Path(folder) / "check.typ"
        path.write_text(document)
        data = typst.compile(str(path), root=folder, format="png", ppi=144)
        return Image.open(BytesIO(data)).convert("RGBA")

    (Path(folder) / "layer.svg").write_bytes(typst.compile(source.encode(), format="svg"))
    overlay = png(example.replace("#place(top + left, line", "//#place(top + left, line"))
    with_line = png(example)
    original = png(source.replace("map.viridis,", "map.viridis.map(c => c.transparentize(40%)),"))
    assert overlay.size == original.size == with_line.size == (227, 227)
    assert overlay.getchannel("A").crop((2, 2, 225, 225)).getextrema() == (153, 153)
    assert original.getchannel("A").getextrema()[1] > 250
    points = [(x, x) for x in range(10, 215, 10)]
    assert len({overlay.getpixel(p)[:3] for p in points}) > 5
    for point in points:
        rgb = overlay.getpixel(point)[:3]
        actual = with_line.getpixel(point)
        assert actual[3] == 255
        assert all(abs(a - 0.6 * c) <= 2 for a, c in zip(actual[:3], rgb))
    assert with_line.getpixel((15, 160)) == overlay.getpixel((15, 160))
    print("Uniform alpha 153/255 across the interior. Background line visible across bands.")
