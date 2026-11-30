# Keep labeled heatmap cells interactive in Vega-Lite

In a layered heatmap, text over a cell can take the pointer event that normally shows the cell tooltip. Add a transparent rectangle layer above the text, sharing the same cell data and x/y encodings. Put the tooltip on that top layer so the same cell responds over the number and the surrounding color.

Run this from the example directory with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local example](http://127.0.0.1:8000/). Use the Canvas and SVG links to switch renderers. Hover over `8` and then over the colored area beside it. Both locations show West and load 8. Click or tap `8`, then `3`. The report below the chart changes from `Selected West (8)` to `Selected East (3)`. The page loads the pinned Vega libraries from jsDelivr.

## Use the pattern in your chart

Copy `heatmap.json` or add its third layer after the text in your own spec. Share the same data and cell encodings with the visible rectangles. The last layer has a fill with `fillOpacity: 0`, which keeps its hit area while leaving the color and text visible. `aria: false` keeps the duplicate rectangles out of the accessibility tree. Move the tooltip fields from the visible rectangles to the transparent layer. [Vega-Lite layers](https://vega.github.io/vega-lite/docs/layer.html) · [Vega-Lite tooltips](https://vega.github.io/vega-lite/docs/tooltip.html)

The top layer receives the interaction and carries the cell datum. If a JavaScript handler checks the old mark name, point it at `cellTargets_marks`, the compiled name for the named layer in this example. `index.html` listens for `click` and `touchend` on the Vega view and updates the report using that datum. [Vega View event handling](https://vega.github.io/vega/docs/api/view/#event-handling)

Browser checks with Vega-Lite 6.5.0, Vega 6.4.0, and Vega Embed 7.4.0 exercised mouse hover, click, and emulated touchscreen taps in Chromium with both renderers. Screenshots of the charts before interaction matched the two-layer baseline. The touch report uses `touchend` because Canvas delivered the cell datum there and supplied an empty item on the tap-generated `click` in the test.

## Optional coffee

If this saved you time, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
