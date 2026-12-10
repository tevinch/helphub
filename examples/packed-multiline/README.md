# Smaller standalone Bokeh charts with fixed-width paths

A chart with thousands of short paths can spend more bytes describing each NumPy array than storing its vertices. This example writes the x and y coordinates as two contiguous float64 buffers. A small Bokeh transform maps the IDs in a regular data source to views over those buffers. Each source row still represents one path, so a tap selects that row and a tooltip can read its label.

## Choosing a version

This example targets Bokeh 3.10.2. A maintainer reports native rectangular NumPy input on the 4.0 development branch. The published `4.0.0.dev11` wheel still raises `RuntimeError: Columns need to be 1D` for `p.multi_line(xs=xs, ys=ys)` with two `(2, 3)` float64 arrays. The development-branch result and the 3.10.2 example apply to different builds. [Upstream example and measurements](https://github.com/bokeh/bokeh/issues/15774#issuecomment-7559807951)

Install Bokeh and NumPy, then run:

```sh
python -m pip install bokeh==3.10.2 numpy
python example.py
```

The example requires Python 3.12 or newer. Open `paths.html` in a browser. Hover over either zigzag to see its label. Click West, then East to move the selection. The example stores the Bokeh library inside the HTML so it can be opened offline.

Use x and y arrays with shape `(number_of_paths, vertices_per_path)` and one metadata row per path. The transform uses the original `path_id` as an index. Keep those IDs associated with their coordinates when rearranging rows. Converting the Bokeh array to a native `Float64Array` view before calling `subarray` retains the slice boundaries without copying the buffer. This example targets a static chart and rectangular arrays; ragged paths require offsets for each row.

## Rendering checks

In Firefox 159, the exported chart displayed two separate zigzags. Hovering showed West and East, and clicking each in turn selected source row 0 then row 1. A second fixture with negative coordinates also included the interior vertices in its automatic axis ranges. The headless Chromium check stalled during canvas rendering on this machine with both the packed chart and an ordinary MultiLine. The complete interaction check covers Firefox.

## File size

Run `python compare_size.py --paths 100000` to reproduce the comparison below, or use a smaller number for a quick check. The script prints the byte length of each standalone document.

The table gives the size in bytes of complete inline HTML documents on Bokeh 3.10.2, with 100,000 float64 paths, a shared int32 row-ID column and no string labels. Each vertex used the same synthetic coordinates across the three encodings.

| Vertices per path | Python lists | One NumPy array per path per axis | Two flat buffers |
| --- | ---: | ---: | ---: |
| 2 | 9,530,779 | 31,806,352 | 5,074,776 |
| 4 | 17,053,386 | 36,485,500 | 8,678,000 |

These sizes cover the saved file. Rendering still allocates per-path data and indexes in the browser. A sufficiently large export can still reach the browser’s string or memory limit. For two-point paths, Bokeh's Segment glyph is a simpler option.

[Bokeh transform reference](https://docs.bokeh.org/en/latest/docs/reference/models/transforms.html#bokeh.models.CustomJSTransform)

## Optional coffee

If this saved you time, you're welcome to buy me a coffee. It's entirely optional.

- **USDC / SOL · Solana** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
