"""Convert a percent-format script into two new files and check the cell contents."""

import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import jupytext


def cell_text(cells):
    return [(cell["cell_type"], "".join(cell["source"])) for cell in cells]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("script", type=Path, help="a .py notebook in percent format")
    script = parser.parse_args().script
    if script.suffix != ".py" or not script.is_file():
        parser.error("Choose an existing .py notebook.")

    original = jupytext.read(script, fmt="py:percent")
    output = Path(tempfile.mkdtemp(prefix="notebook-copy-", dir="."))
    try:
        ipynb = output / script.with_suffix(".ipynb").name
        subprocess.run(
            [sys.executable, "-m", "jupytext", "--from", "py:percent",
             "--to", "ipynb", str(script.resolve()), "-o", str(ipynb)],
            check=True,
        )
        notebook = jupytext.read(ipynb)
        returned = output / script.name
        jupytext.write(notebook, returned, fmt="py:percent")
        written_cells = json.loads(ipynb.read_text(encoding="utf-8"))["cells"]
        expected = cell_text(original.cells)
        if cell_text(written_cells) != expected:
            raise ValueError("The .ipynb cells differ from the source notebook.")
        if cell_text(jupytext.read(returned, fmt="py:percent").cells) != expected:
            raise ValueError("The returned script's cells differ from the source.")
    except BaseException:
        shutil.rmtree(output)
        raise

    print(f"Checked {len(expected)} cells. Open {output.name}/{returned.name} in Lab.")


if __name__ == "__main__":
    main()
