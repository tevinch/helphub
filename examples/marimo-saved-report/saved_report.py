"""Export a trusted marimo 0.26.1 notebook from an existing session snapshot."""

import argparse
import json
from importlib.metadata import version
from pathlib import Path

import nbformat

if version("marimo") != "0.26.1":
    raise SystemExit("This example uses marimo 0.26.1 internals. Check the version.")

from marimo._convert.ipynb.from_ir import convert_from_ir_to_ipynb
from marimo._export._session_cache import get_script_metadata_hash
from marimo._session.notebook import load_notebook
from marimo._session.state.serialize import deserialize_session, get_session_cache_file
from marimo._utils.code import hash_code


def export(source: Path, destination: Path, order: str) -> None:
    if not source.is_file() or source.suffix != ".py" or destination.suffix != ".ipynb":
        raise ValueError("Use an existing .py notebook and a new .ipynb file.")
    source = source.resolve()
    cache = get_session_cache_file(source)
    saved = json.loads(cache.read_text(encoding="utf-8"))
    if saved["version"] != "1" or saved["metadata"]["marimo_version"] != "0.26.1":
        raise ValueError("Expected a v1 session saved by marimo 0.26.1.")
    if saved["metadata"]["script_metadata_hash"] != get_script_metadata_hash(source):
        raise ValueError("Script metadata has changed.")

    app = load_notebook(source).app
    by_hash = {}
    for cell in app.cell_manager.cell_data():
        if not cell.code or cell.cell is None or cell.config.disabled:
            raise ValueError("This example needs nonempty, enabled, valid cells.")
        key = hash_code(cell.code)
        if key in by_hash:
            raise ValueError("Duplicate cell source makes output matching ambiguous.")
        by_hash[key] = cell.cell_id
    if set(app.graph.cells) != set(by_hash.values()):
        raise ValueError("Could not build the full dependency graph.")

    records = saved["cells"]
    if len(records) != len(by_hash) or {c["code_hash"] for c in records} != set(by_hash):
        raise ValueError("Stale or incomplete session. Check the saved cell sources.")
    for record in records:
        outputs = record["outputs"]
        if len(outputs) != 1 or outputs[0]["type"] != "data" or not outputs[0]["data"]:
            raise ValueError("Missing, unsupported or failed cell output.")
        for item in outputs + record["console"]:
            if "code" in item and hash_code(item["code"]) != record["code_hash"]:
                raise ValueError("Output belongs to an earlier source.")
        if any(item.get("mimetype") == "text/password" for item in record["console"]):
            raise ValueError("Cannot export password prompts.")

    view = deserialize_session(saved, by_hash)
    text = convert_from_ir_to_ipynb(app, sort_mode=order, session_view=view)
    notebook = nbformat.reads(text, as_version=4)
    nbformat.validate(notebook)
    if not any(cell.get("outputs") for cell in notebook.cells):
        raise ValueError("No saved code outputs made it into the report.")
    with destination.open("x", encoding="utf-8") as stream:
        stream.write(text)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("destination", type=Path)
    parser.add_argument("--order", choices=["topological", "top-down"], default="topological")
    args = parser.parse_args()
    try:
        export(args.source, args.destination, args.order)
    except (OSError, KeyError, TypeError, ValueError) as error:
        parser.error(str(error))
