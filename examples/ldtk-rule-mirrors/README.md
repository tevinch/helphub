# Mirror an IntGrid tile in LDtk

Open [corners.ldtk](corners.ldtk) in LDtk 1.5.3 with [markers.png](markers.png) beside it. Click **Rules** beside the **Ground** layer. In the **Orientation** group, the first rule has **X** and **Y** enabled. The four tiles across the level use the same tile from the atlas.

The first rule looks for a center cell with an orange cell to its left and a purple cell above. LDtk can also match the pattern reflected horizontally (**X**), vertically (**Y**), or both. It reflects the output tile to follow the matching pattern. Turn off **X** and the second and fourth tiles disappear. Turn **X** on again to bring them back. Press **Shift+R** to switch between the drawn tiles and their IntGrid cells.

For a tile that should *always* face the other way, even in a center-only rule, put the mirrored artwork in a second atlas cell and pick that tile as the output. The lower tile in the example uses this method. The two atlas cells contain the same asymmetric marker facing opposite directions. A rule with the same pattern on both sides cannot use a mirror match to force a particular orientation.

After saving, each generated tile is in the IntGrid layer's `autoLayerTiles` array. The four tiles across the top use source tile 0 and have `f` values 0, 1, 2 and 3 from left to right. The lower tile uses source tile 1 with `f=0` because its artwork is already mirrored.

See the [rule editor guide](https://ldtk.io/docs/general/auto-layers/auto-layer-rules/) and [tile flip fields](https://ldtk.io/docs/game-dev/json-overview/layer-instances/).

## Optional coffee

This example is free. If it saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
