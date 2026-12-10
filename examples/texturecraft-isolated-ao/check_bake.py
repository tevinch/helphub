"""Compare AO on the same surface with a neighboring mesh present and absent."""

import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile


def main(cli):
    source = Path(__file__).resolve().parent
    with tempfile.TemporaryDirectory() as scratch:
        work = Path(scratch)
        geometry = (source / "model.obj").read_text()
        (work / "both.obj").write_text(geometry)
        (work / "floor.obj").write_text(geometry.split("o Cover_low")[0])
        shutil.copyfile(source / "surfaces.mtl", work / "surfaces.mtl")

        def run(*args):
            return subprocess.check_output([cli, "--no-prefs", *args], cwd=work, text=True)

        def command(project, name, parameters, *args):
            return json.loads(run("run", project, name, json.dumps(parameters), *args))

        def bake(input_project, mode, result):
            settings = {
                "ts": 0, "resolution": 128, "cpu": True, "maps": ["ambientOcclusion"],
                "ao": {"selfOcclusion": mode, "ignoreBackface": "never", "rays": 64},
            }
            actual = command(input_project, "bake.run", settings, "-o", result)
            assert actual["baked"] == [0] and actual["tracer"] == ["CPU"]
            layout = command(result, "export.preset.get", {"name": "Mesh maps"})
            index = next(i for i, item in enumerate(layout["maps"])
                         if item["channels"][0][1].get("Baked", {}).get("map") == "AmbientOcclusion")
            preview = command(result, "export.preview",
                              {"ts": 0, "preset": "Mesh maps", "map": index, "side": 64})
            assert (preview["width"], preview["height"], preview["channels"]) == (64, 64, ["L"])
            return preview["pixels"]

        run("new", "both.obj", "both.tcraft", "--resolution", "128")
        run("new", "floor.obj", "floor.tcraft", "--resolution", "128")
        full = json.loads(run("info", "both.tcraft"))
        assert [item["parts"] for item in full["textureSets"]] == [["Floor_low"], ["Cover_low"]]
        original = (work / "both.tcraft").read_bytes()
        together = bake("both.tcraft", "always", "together.tcraft")
        filtered = bake("both.tcraft", "sameMeshName", "filtered.tcraft")
        floor_only = bake("floor.tcraft", "always", "floor-only.tcraft")
        assert len(filtered) == 4096 and filtered == floor_only
        assert min(together) < 128 and set(filtered) == {255}
        assert (work / "both.tcraft").read_bytes() == original
        differences = sum(a != b for a, b in zip(together, filtered))
        print(f"Neighbor affected {differences} samples. Filtered AO matches the floor-only bake.")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python3 check_bake.py /path/to/texturecraft-cli")
    main(str(Path(sys.argv[1]).resolve()))
