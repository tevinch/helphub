"""Run the toy notebook once, then verify exports and refusal cases."""

import json
import subprocess
import sys
import tempfile
from pathlib import Path

import nbformat

HERE = Path(__file__).resolve().parent


def exercise(work: Path) -> None:
    def run(*args, expect_error=""):
        result = subprocess.run(
            [sys.executable, *args], cwd=work, capture_output=True, text=True
        )
        if expect_error:
            assert result.returncode != 0 and expect_error in result.stderr, result
        else:
            assert result.returncode == 0, result

    source = work / "report.py"
    original = (HERE / source.name).read_bytes()
    source.write_bytes(original)
    run("-m", "marimo", "export", "session", source.name, "--no-sandbox")
    log = work / "runs.txt"
    assert log.read_text().splitlines() == ["trained"]
    cache = work / "__marimo__" / "session" / "report.py.json"
    before = cache.read_bytes()
    command = (HERE / "saved_report.py", source.name)
    run(*command, "sorted.ipynb")
    run(*command, "document.ipynb", "--order", "top-down")
    assert cache.read_bytes() == before and source.read_bytes() == original

    def inspect(name, sorted_order):
        notebook = nbformat.read(work / name, as_version=4)
        nbformat.validate(notebook)
        assert notebook.metadata.marimo.app_config.width == "medium"
        cells = notebook.cells
        assert len(cells) == 5
        markdown, = (c for c in cells if c.cell_type == "markdown")
        assert markdown.source == "# Trial results"
        training, = (c for c in cells if "score = 0.75" in c.source)
        value, = (c for c in cells if c.source == "score * 100")
        rich, = (c for c in cells if "mo.Html(" in c.source)
        assert (cells.index(training) < cells.index(value)) == sorted_order
        assert [(o.name, o.text.strip()) for o in training.outputs] == [
            ("stdout", "training complete"), ("stderr", "example warning")
        ]
        assert "75.0" in value.outputs[0].data["text/html"]
        assert rich.outputs[0].data["text/html"] == "<b>Score 0.75</b>"
        assert rich.metadata.jupyter.source_hidden and "remove-input" in rich.metadata.tags
        if not sorted_order:
            assert cells[0] == markdown and cells[1] == value

    inspect("sorted.ipynb", True)
    inspect("document.ipynb", False)
    saved_report = (work / "sorted.ipynb").read_bytes()
    run(*command, "sorted.ipynb", expect_error="Errno 17")
    assert (work / "sorted.ipynb").read_bytes() == saved_report

    # Session IDs and list position are not a reliable join key.
    data = json.loads(before)
    data["cells"].reverse()
    for i, row in enumerate(data["cells"]):
        row["id"] = f"old-{i}"
    cache.write_text(json.dumps(data))
    run(*command, "reordered.ipynb")
    inspect("reordered.ipynb", True)
    cache.write_bytes(before)

    def reject(reason):
        run(*command, "invalid.ipynb", expect_error=reason)
        assert not (work / "invalid.ipynb").exists()

    source.write_bytes(original.replace(b"0.75", b"0.80"))
    reject("Stale or incomplete")
    source.write_bytes(original.replace(b"score * 100", b"score * 100\n    # edit"))
    reject("Stale or incomplete")
    source.write_bytes(original.replace(b"score * 100", b'import marimo as mo'))
    reject("Duplicate cell source")
    source.write_bytes(original.replace(b"@app.cell\n", b"@app.cell(disabled=True)\n", 1))
    reject("enabled")
    source.write_bytes(original)
    data = json.loads(before)
    data["metadata"]["script_metadata_hash"] = "old"
    cache.write_text(json.dumps(data))
    reject("metadata has changed")
    data = json.loads(before)
    data["cells"][1]["outputs"].clear()
    cache.write_text(json.dumps(data))
    reject("Missing")
    data["cells"].pop()
    cache.write_text(json.dumps(data))
    reject("Stale or incomplete")
    cache.unlink()
    reject("Errno 2")
    assert log.read_text().splitlines() == ["trained"]


with tempfile.TemporaryDirectory() as directory:
    exercise(Path(directory))
print("One run, three validated reports, unsafe exports refused.")
