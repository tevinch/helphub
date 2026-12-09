from pathlib import Path

import numpy as np
from bokeh.io import save
from bokeh.models import ColumnDataSource, CustomJSTransform
from bokeh.plotting import figure
from bokeh.resources import INLINE
from bokeh.transform import transform


def packed_paths(coordinates):
    """Look up each fixed-width path by its row number in the flat buffer."""
    rows = np.asarray(coordinates, dtype=np.float64)
    if rows.ndim != 2 or rows.shape[1] < 2:
        raise ValueError("Expected a rectangular array with at least two vertices per path")
    unpack = CustomJSTransform(
        args={"packed": rows.ravel(), "width": rows.shape[1]},
        v_func="""
        const values = new Float64Array(packed.buffer, packed.byteOffset, packed.length)
        return Array.from(xs, (row) => values.subarray(row * width, (row + 1) * width))
        """,
    )
    return transform("path_id", unpack)


def make_plot(x, y, labels):
    if x.shape != y.shape or len(x) != len(labels):
        raise ValueError("Provide matching coordinate arrays and one label per path")
    paths = ColumnDataSource(
        data={"path_id": np.arange(len(x), dtype=np.int32), "label": labels},
        name="paths",
    )
    plot = figure(width=600, height=350, tools="tap,hover,reset", tooltips=[("Path", "@label")])
    plot.multi_line(
        xs=packed_paths(x), ys=packed_paths(y), source=paths,
        line_width=5, color="navy", selection_color="firebrick",
    )
    return plot


if __name__ == "__main__":
    x = np.array([[0, 1, 2, 3], [5, 6, 7, 8]], dtype=float)
    y = np.array([[0, 1, 0, 1], [0, 1, 0, 1]], dtype=float)
    save(make_plot(x, y, ["West", "East"]), filename=Path("paths.html"),
         resources=INLINE, title="Packed multiline paths")
