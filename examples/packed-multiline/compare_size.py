"""Compare the byte lengths of complete standalone HTML documents."""
import argparse

import numpy as np
from bokeh.embed import file_html
from bokeh.models import ColumnDataSource
from bokeh.plotting import figure
from bokeh.resources import INLINE

from example import packed_paths


def html_bytes(x, y, representation):
    source = ColumnDataSource({"path_id": np.arange(len(x), dtype=np.int32)})
    plot = figure(width=600, height=350)
    if representation == "flat buffers":
        plot.multi_line(xs=packed_paths(x), ys=packed_paths(y), source=source)
    else:
        as_rows = np.ndarray.tolist if representation == "Python lists" else list
        source.data.update(xs=as_rows(x), ys=as_rows(y))
        plot.multi_line(xs="xs", ys="ys", source=source)
    return len(file_html(plot, INLINE, "Data").encode("utf-8"))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--paths", type=int, default=10_000)
    args = parser.parse_args()
    if args.paths < 1:
        parser.error("--paths must be positive")
    start = np.linspace(0, 10, args.paths)
    for vertices in (2, 4):
        offsets = np.arange(vertices) * 0.1
        x = start[:, None] + offsets
        y = np.sin(start)[:, None] + offsets
        for encoding in ("Python lists", "row arrays", "flat buffers"):
            print(f"{vertices} vertices, {encoding}: {html_bytes(x, y, encoding):,} bytes", flush=True)
