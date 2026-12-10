# Align rows across sibling grids in D2

Give corresponding cells the same height. The two labeled containers remain separate, and the connections between their rows can run horizontally. For example, add these declarations to [layers.d2](./layers.d2) to share the known height of the first row. The other two rows in this diagram already have matching natural heights.

```d2
vars: {sharedTop: 160}
draft.source.height: ${sharedTop}
release.source.height: ${sharedTop}
```

Use shared widths for corresponding columns in vertically stacked groups. D2 calculates sizes within each individual grid. Reusing a variable across grids works when the intended size is known. [D2 grid diagrams](https://d2lang.com/tour/grid-diagrams/) · [Variables and substitutions](https://d2lang.com/tour/vars/)

## Let label sizes choose the heights

With D2 0.11.0 on your path and Python 3.9 or later, run these commands in this folder. Write the generated source beside the input diagram so relative imports keep working. Choose a separate output filename.

```sh
python3 align_tracks.py layers.d2 --layout=dagre \
  --row draft.source release.source \
  --row draft.review release.review \
  --row draft.publish release.publish > aligned.d2
d2 --layout=dagre aligned.d2 aligned.svg
```

The helper renders the original diagram, measures the actual rectangular nodes and emits ordinary D2 with the largest measured height in each row applied to every member. It renders the adjusted diagram again to check that the centers line up. Rerun the command on your original source when labels change. Substitute `--layout=elk` in both commands to use ELK. For columns, list the corresponding nodes in each `--column` and it matches widths.

This example targets single-board diagrams with rectangular nodes and unquoted dotted IDs such as `draft.review`. The sibling grids need matching gaps, starting positions and header spacing. The measurements use the SVG group classes emitted by D2 0.11.0. The helper reports an error if it cannot identify a requested rectangle or the final centers still differ.

## Verify the SVG

```sh
python3 test_tracks.py -v
```

The check renders rows with a tall first cell, rows with a changed multiline label in the other group, and transposed columns. For each case it checks both Dagre and ELK, verifies the group and edge labels survive, and reads the endpoints of the two connecting lines from the final SVG. In the original row example the second and third pairs of centers differ by 116 units. In the adjusted SVG both connectors have zero vertical displacement.

## Optional coffee

This example is free. If it saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
