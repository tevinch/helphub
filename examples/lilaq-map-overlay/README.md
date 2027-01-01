# Keep a map visible under a filled Lilaq contour

Render the contours with opaque colors, then set opacity on the **whole SVG group**. In [Lilaq 0.7.0](https://github.com/lilaq-project/lilaq/blob/v0.7.0/src/plot/contour.typ#L84-L123), filled levels overlap. At 60% opacity per fill, three overlapping shapes leave just 6.4% of the background. One group leaves 40% everywhere.

From this folder, use Typst 0.15.2 with access to the preview packages on the first run.

```sh
typst compile layer.typ layer.svg
typst compile map.typ map.pdf
```

[The layer](layer.typ) uses a 60 by 60 grid, the function `x * y` and `levels: 16`. Setting `space: rgb` on the gradient makes Typst export hex colors. On this version I got black fills when reading an SVG containing `oklab(...)` back into Typst. Interpolation in RGB changes the intermediate colors slightly.

[The composition](map.typ) wraps the contents of that single Typst-generated SVG in a group. Replace the line placement with your own map, for example `#place(top + left, image("map.png", width: 4cm))`. Use the same projected extent and aspect ratio in both layers. The example hides axes to keep the two squares aligned. Place any labels that must stay opaque outside the group. Rebuild the SVG when your data changes.

## Check the result

The optional check uses Python 3.12, `typst==0.15.2` and `Pillow==13.0.0`. Run `python verify.py`. It compares rendered pixels with the per-fill approach and checks both the line and the interior opacity across the plot. No external map is needed.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
