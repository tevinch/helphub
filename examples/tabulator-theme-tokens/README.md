# Runtime colors for Tabulator 6

Use one copy of the compiled [Tabulator stylesheet](https://www.tabulator.info/docs/6.x/style/) and put a small set of color rules in a second cascade layer. The table can then change colors by inheriting custom properties. No Sass build or stylesheet swap is involved.

## Add it to a page

1. Copy [theme.css](./theme.css). Point its first line at your local or CDN copy of `tabulator.min.css`. You can also use CSS that you already compiled with custom Sass defaults.
2. Link `theme.css` **in place of** the old stylesheet link. A second, unlayered copy of Tabulator will outrank both named layers.
3. Add `data-colors` to the table container. Set tokens on the table, an ancestor or `:root`.

```html
<link rel="stylesheet" href="./theme.css">
<div id="orders" data-colors></div>
```

```css
[data-theme="night"] {
  --tabulator-header-bg: #203250;
  --tabulator-header-text: #d3e4fe;
  --tabulator-header-hover-bg: color-mix(in srgb, var(--tabulator-header-bg), white 15%);
}
```

```js
document.documentElement.dataset.theme = 'night'
document.querySelector('#orders').style.setProperty('--tabulator-header-bg', '#243b55')
```

The demo defines the full palette in [index.html](./index.html). The token names belong to this example. Tabulator 6.7.1 doesn't require any changes.

Both the header strip and individual column headers paint their own backgrounds. The adapter sets both. It keeps separate colors for alternating rows, hover, selection and hovered selection. Each missing token uses `revert-layer`, so the corresponding state keeps its compiled color. When changing a text color, set contrasting backgrounds for hover and selection too.

Keep values that refer to other tokens on the same element if you want local overrides to affect derived values. Custom properties resolve references where they are defined. An inherited hover color computed on the body won't recompute from a header token changed on a child.

## Run and verify

Run `npm install` and open `index.html` directly. Sort Fruit, select a row, then try Night, Change header only and Original. Removing `data-colors` disables the adapter for that table.

With Node 24, run `npx playwright install chromium` and `npm test`. The test opens the HTML file and checks two cycles of computed colors, pointer hover, the sorted column and the same selected row.

This targets the standard flat table and mouse hover states in modern browsers with native CSS nesting, cascade layers and `revert-layer`. Editors, popups, nested tables and range selection need their own rules. Keep the import order when adding this to an existing layer stack. Unlayered app styles can still override it.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
