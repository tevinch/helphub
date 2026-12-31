# Move and resize a selection in React-Grid-Layout

For a dashboard with lots of tiles, you can give [GridLayout](https://github.com/react-grid-layout/react-grid-layout/tree/3.1.0) one temporary item for a whole selection. This lets the grid drag and resize a **single rectangle**. The saved layout still has one record per tile.

## Try it

Use Node 24 and React-Grid-Layout 3.1.0.

```sh
npm install
npm run dev
```

Type a note in A. Check A and B, then drag either tile down a few rows. Both follow the pointer. Resize the lower-right corner, then clear the selection. The note survives and you can move A independently. The readout shows committed grid coordinates.

## How it works

1. [group.js](group.js) finds the selection bounds. It refuses a group containing a locked tile or enclosing an unselected tile. Try checking only A and C.
2. [main.jsx](main.jsx) replaces the selected layout entries and their matching React children with one entry and one child keyed `__selection__`. Its members use percentage positions inside that rectangle. This keeps live movement in the grid’s own drag path.
3. On `onDragStop` or `onResizeStop`, read the **final** rectangle from the callback layout and apply `selection.unpack(next)` to get the flat layout. Dragging preserves offsets. Resizing snaps each shared edge once so adjacent tiles agree on the boundary. The minimum size leaves at least one cell for every interval, including gaps.

This uses a fixed 12-column grid, zero margins, the southeast resize handle and `noCompactor` with `preventCollision: true`. The whole selection reserves space, including holes. Reserve the group key and keep editable state above the grid because changing parents remounts the tile contents. This example assumes a one-cell minimum for individual items and no other size constraints. For dashboards with custom minimums or maximums, validate those before committing a group resize.

## Browser check

```sh
npx playwright install chromium
npm test
```

The test checks the preview before release, repeated drags, an uneven resize, the grid edge, a pinned tile, selection changes and a final individual move.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
