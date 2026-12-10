"""Run the LightCraft 0.22.0 headless UI against a throwaway photo library."""

import hashlib
import json
from pathlib import Path
import struct
import subprocess
import sys
import tempfile
import zlib


def write_photo(folder, stem, rgb):
    def chunk(kind, data):
        checksum = zlib.crc32(kind + data)
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", checksum)

    width, height = 800, 600
    scanline = bytes([0]) + bytes(rgb) * width
    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(scanline * height))
    png += chunk(b"IEND", b"")
    path = folder / (stem + ".png")
    path.write_bytes(png)
    regions = []
    for x, label in [(0.25, ""), (0.73, "<mwg-rs:Name>Keep</mwg-rs:Name>")]:
        regions.append(
            '<rdf:li rdf:parseType="Resource"><mwg-rs:Area rdf:parseType="Resource" '
            f'stArea:x="{x}" stArea:y="0.5" stArea:w="0.24" stArea:h="0.35" '
            'stArea:unit="normalized"/><mwg-rs:Type>Face</mwg-rs:Type>'
            + label + "</rdf:li>"
        )
    path.with_suffix(".xmp").write_text(
        '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF '
        'xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description '
        'rdf:about="" xmlns:mwg-rs="http://www.metadataworkinggroup.com/schemas/regions/" '
        'xmlns:stArea="http://ns.adobe.com/xmp/sType/Area#"><mwg-rs:Regions '
        'rdf:parseType="Resource"><mwg-rs:RegionList><rdf:Bag>'
        + "".join(regions)
        + "</rdf:Bag></mwg-rs:RegionList></mwg-rs:Regions></rdf:Description></rdf:RDF></x:xmpmeta>",
        encoding="utf-8",
    )
    return path


def step(method, **params):
    return {"method": method, "params": params}


def command(command_id, **params):
    return step("engine.execute", command=command_id, params=params)


def snapshot(cli, folder, requests, imports=()):
    script = folder / "requests.jsonl"
    script.write_text("".join(json.dumps(r) + "\n" for r in requests), encoding="utf-8")
    call = [cli, "snapshot", "--library", folder / "library", *imports, "--script", script]
    result = subprocess.run(call, capture_output=True, text=True)
    replies = [json.loads(line) for line in result.stdout.splitlines()]
    errors = [row for row in replies if not row.get("ok")]
    if result.returncode or len(replies) != len(requests) or errors:
        raise RuntimeError(f"LightCraft check failed: {errors} {result.stderr}")
    return [row["result"] for row in replies]


def verify(cli, folder):
    (folder / "library").mkdir()
    photos = [write_photo(folder, "blue", (57, 65, 150)), write_photo(folder, "red", (155, 50, 60))]
    originals = photos + [p.with_suffix(".xmp") for p in photos]

    def hashes():
        return [hashlib.sha256(path.read_bytes()).hexdigest() for path in originals]

    baseline = hashes()
    people = command("view.people")
    unnamed = command("faces.unnamed")
    named = command("faces.person", name="Keep")
    tiles = step("ui.widgets", filter="unnamed-face:")
    hover = step("ui.hoverWidget", id="canvas:image", fx=0.25, fy=0.5)
    remove = step("ui.clickWidget", id="regionRemove:0", fx=0.15, fy=0.85)
    back = step("ui.key", key="Escape")
    state = step("ui.inspect")

    def open_photo(photo_id):
        return step("ui.clickWidget", id=f"unnamed-face:{photo_id}:0", count=2)

    def tile_ids(rows):
        return {row["id"] for row in rows}

    first = snapshot(cli, folder, [
        people, tiles, open_photo(1), step("ui.settle"), state,
        command("view.faceBoxes"), hover, step("ui.widgets", filter="regionRemove:"),
        command("view.faceBoxes"), hover, step("ui.widgets", filter="regionRemove:"),
        remove, unnamed, named, command("edit.undo"), unnamed,
        hover, remove, back, state, tiles,
    ], photos)
    assert tile_ids(first[1]) == {"unnamed-face:1:0", "unnamed-face:2:0"}
    assert first[4]["ui"]["view"] == "detail" and first[4]["active"] == 1
    assert not first[7] and "regionRemove:0" in tile_ids(first[10])
    assert [f["photo"] for f in first[12]["faces"]] == [2]
    assert {f["photo"] for f in first[13]["confirmed"]} == {1, 2}
    assert first[14]["undone"] == "Remove Face Box" and first[15]["total"] == 2
    assert first[19]["ui"]["view"] == "people" and tile_ids(first[20]) == {"unnamed-face:2:0"}

    second = snapshot(cli, folder, [
        people, tiles, open_photo(2), step("ui.settle"), state, hover, remove, back, state, tiles,
    ])
    assert tile_ids(second[1]) == {"unnamed-face:2:0"}
    assert second[4]["ui"]["view"] == "detail" and second[4]["active"] == 2
    assert second[8]["ui"]["view"] == "people" and not second[9]

    reopened = snapshot(cli, folder, [people, unnamed, named, tiles])
    assert reopened[1]["total"] == 0 and not reopened[3]
    assert {f["photo"] for f in reopened[2]["confirmed"]} == {1, 2}
    assert hashes() == baseline


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Usage: python3 verify.py /path/to/lightcraft-cli")
    with tempfile.TemporaryDirectory() as directory:
        verify(str(Path(sys.argv[1]).resolve()), Path(directory))
    print("Two unwanted regions removed; undo and reopen checked; originals and wanted regions preserved.")
