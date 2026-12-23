# Keep a flat item index in a responsive Swiper

With two rows, items 0 and 1 share a column. Jumping from 0 to 1 should move the selection even though the slide stays still. The same issue comes up at the end of the list, where several targets share the last scroll position.

[This example](main.js) uses Swiper Core’s [Virtual module](https://swiperjs.com/swiper-api#virtual-slides) with one slide per column. It keeps the original array and the selected item index outside Swiper. It covers horizontal, column-first layouts without looping. The Grid module stays off.

## Try it

From this directory with Node.js 24, run the following commands and open the local URL Vite prints.

```sh
npm install --ignore-scripts
npm run dev
```

1. Press **Go** to select item 7317. With the list at least 640 CSS pixels wide, it sits under 7316.
2. Narrow the list below 640 pixels. Item 7317 moves to the only row. Widen it and the same item returns to row two.
3. Jump to 9998 and press **Next** twice. Watch the outline move to 9999 and then 10000. At two rows, the last column has just one card.
4. Drag the list to the right. A swipe that changes the leading column selects its first item. **Previous** and **Next** still move by one item.

## Use it with your data

Copy [virtual-columns.js](virtual-columns.js) and the first rule from [style.css](style.css) into a project with `swiper@14.5.0`. Give the list a host whose width comes from its parent, such as `<div id="list"></div>`. Supply a nonempty array and a function that returns a fresh element for each item.

```js
import { virtualColumns } from './virtual-columns.js';

const labels = ['North', 'South', 'East', 'West', 'Central'];
const list = virtualColumns(document.querySelector('#list'), labels, label => {
  const card = document.createElement('div');
  card.textContent = label;
  return card;
});

list.goTo(3); // West
```

Use `.virtual-columns [aria-current="true"]` to style the selected card. Read `list.index` for its zero-based index or pass a fourth argument, `({ index, rows }) => { ... }`, for updates. The callback can run during setup. Call `list.destroy()` on unmount. For a different dataset, destroy the old list and create a new one.

## How the mapping works

The virtual slide values are just the offsets `0, rows, 2 * rows, …`. The renderer reads up to `rows` items starting at each requested offset. With two rows, index 7317 maps to column 3658 and row 1, both zero-based.

- Use `list.goTo(i)` where you previously passed the item index to `slideTo`. It saves `i`, calls `slideTo(Math.floor(i / rows), 0)` and applies the selection even if the scroll position didn't change.
- A `ResizeObserver` watches the host. Only a change in row count rebuilds the columns. The new `initialSlide` is computed from the saved item. Swiper handles width changes within each range.
- `cache: false` lets old cards go when they leave the virtual window. Keep persistent state in your data. The offset array and Swiper's layout calculations still scale with the column count.

The demo uses numeric `slidesPerView`, fixed-height cards and a static dataset. It doesn't implement native Grid integration, row-first filling or per-card Swiper pagination.

## Check the result

```sh
npx playwright install chromium firefox
npm test
FIREFOX=1 npm test
```

[The browser check](check.mjs) exercises the controls, resizes the viewport and drags the slider. It checks the visible labels, coordinates, selection, instance reuse and mounted card count. With 10,001 items, Chromium 159 and Firefox 159 each had at most ten cards mounted at the checkpoints. Frame rate was not measured.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
