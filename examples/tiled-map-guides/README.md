# A different visual grid for each Tiled map

Open the two `.tmj` files in Tiled and switch between their tabs. **metatiles** has a line every 4 × 4 tiles. **screens** has a line every 12 × 8 tiles, starting two tiles from the top and left. Both use 16 px tiles. The spawn point stays at (106, 70) in both maps.

The orange lines come from a locked **Image Layer** above the level. The map stores its image, offsets, visibility and repeat settings. You can hide the layer with its eye icon. Tiled's own grid, painting and snapping keep their usual settings.

## Set this up in your map

1. Choose your spacing in pixels. For a 12 × 8 tile screen at 16 px per tile, that's 192 × 128 px. In a copy of `screens.svg`, set the width, height, viewBox and path extents to your dimensions. The image draws only the top and left edges so adjoining cells share one boundary.
2. In Tiled add an **Image Layer** above the art, choose the SVG and enable **Repeat X** and **Repeat Y** in Properties. Lock the layer so you can keep editing the layers below. Save the map.
3. To allow a camera border, change the **Horizontal Offset** and **Vertical Offset** of the guide layer alone. Two 16 px tiles means 32 px in each direction. The level art and object coordinates stay put.
4. For the map export below, add a Boolean custom property named `layoutGuide` to the guide layer and set it to true. Both samples already have it.

## Export a game copy

A normal JSON export includes image layers. This Tiled command writes a separate JSON map and skips only image layers explicitly marked `layoutGuide = true`. From this directory, with `tiled` on your path, run:

```sh
tiled --evaluate export-level.js screens.tmj screens-game.tmj
```

Choose a new output name for each run. Keep your editable map as the source. For a PNG, Tiled's rasterizer can omit the layer by name:

```sh
tmxrasterizer --hide-layer "Layout guide" screens.tmj screens.png
```

Checked with Tiled 1.12.2 on finite orthogonal maps. The rendered lines repeat at the expected X and Y coordinates in both maps. The game exports keep the spawn and omit the guide. [Tiled image layers](https://doc.mapeditor.org/en/stable/manual/layers/#image-layers)

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
