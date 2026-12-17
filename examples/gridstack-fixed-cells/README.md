# Keep GridStack cells 100 pixels wide as the panel changes

A 650 px panel has room for six 100 px columns and a 50 px strip. Let CSS reserve that strip by rounding the **grid element** down to 600 px. GridStack can then use its own responsive layout, including its usual pointer coordinates for dragging and resizing.

## Try the dashboard

Use a browser that supports [CSS round()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/round). With Node.js and npm installed, run the following in this directory and open the local address shown by Vite.

```sh
npm install --ignore-scripts
npm run dev
```

Move the slider or resize the browser. The slider changes only the outer panel width. Gold is unused space. Drag Sales one cell to the right, then pull its bottom-right handle one more cell to the right. The tile should now occupy 200 px.

## Add it to an existing layout

Give the grid its own block container with a width determined by your page layout. Keep the regular GridStack stylesheet and put any horizontal padding or borders on the outer panel.

```html
<div class="panel">
  <div class="grid-stack"></div>
</div>
```

```css
.panel { overflow-x: auto; }
.panel > .grid-stack {
  width: clamp(100px, round(down, 100%, 100px), 2400px);
}
```

```js
const grid = GridStack.init({
  cellHeight: 80,
  animate: false,
  columnOpts: { columnWidth: 100, columnMax: 24, layout: 'move' }
});
```

[GridStack's responsive options](https://gridstackjs.com/doc/html/interfaces/Responsive.html) treat `columnWidth` as a target. At the full 650 px, 14.1.1 rounds 6.5 to seven columns. Giving it 600 px makes the quotient exactly six. No application resize listener is needed.

| Panel | Grid | Columns | Unused space |
| ---: | ---: | ---: | ---: |
| 1200 px | 1200 px | 12 | 0 px |
| 1000 px | 1000 px | 10 | 0 px |
| 800 px | 800 px | 8 | 0 px |
| 650 px | 600 px | 6 | 50 px |
| 699 px | 600 px | 6 | 99 px |
| 700 px | 700 px | 7 | 0 px |

- Keep the CSS maximum equal to `columnWidth × columnMax`. Above 2400 px this example leaves the extra space empty. Below 100 px the panel scrolls horizontally for one column.
- Use grid-based sizing. Leave `breakpointForWindow` off and omit explicit breakpoints. The `move` layout preserves widget spans when they fit. GridStack can relocate tiles or reduce a span that exceeds the available columns.
- The 100 px measurement is the cell pitch. Margins inset the visible content. Turning animation off avoids transient size changes during a column switch.
- To capture the current layout, use `grid.save(true, false, undefined, grid.getColumn())`. The [browser check](./check.mjs) reloads it at the same column count. Store your application data separately.

## Verify it

```sh
npx playwright install chromium
npm test
```

The check builds the demo and compares the rounded layout with an unrounded control. It measures the grid and widgets across repeated panel resizes, drags a tile, resizes it, saves and reloads both widgets, and checks the narrow and wide limits. Tested with GridStack 14.1.1, Vite 8.4.2, Node.js 24.22.3 and Playwright 1.66.0 using Chromium 159 and Firefox 162. To run Firefox, install that browser with Playwright and set `FIREFOX=1` for the test. The example uses pixel units and a single top-level grid.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
