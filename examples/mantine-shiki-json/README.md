# Use one Shiki theme for JSON source and a Mantine tree

Share a loaded Shiki highlighter between Mantine’s [CodeHighlight adapter](https://mantine.dev/code-highlight/getting-started/) and an interactive [JsonViewer](https://mantine.dev/code-highlight/json-viewer/). The viewer still owns expansion, keyboard navigation and selection.

Copy `ShikiJsonViewer.jsx`, `palette.mjs` and `viewer.css`. Load the JSON grammar and your chosen themes once. Use the same highlighter that you pass to `createShikiAdapter`. See `main.jsx` for a complete setup.

```jsx
<ShikiJsonViewer highlighter={highlighter} theme="catppuccin-latte"
  value={data} withChevrons />
```

The wrapper calls [codeToTokens](https://shiki.style/guide/install) on a short, fixed JSON object. It reads colors at positions inside the key, string, number, boolean, null and opening brace. This handles themes that give quotes a separate color. A small stylesheet connects these colors to the tree once. Switching themes requires no hand-picked hex values.

Each tree part gets one color. A theme that distinguishes nested keys, escape sequences or individual punctuation marks may show more detail in the source. The stylesheet uses the viewer’s `data-value-type` attributes from Mantine 9.9.2. Recheck the selectors after upgrading.

## Run

With Node 24 in this folder, run

```sh
npm install --ignore-scripts
npx playwright install chromium
npm test
npm run dev
```

Open `details`, switch from Latte to Mocha, then edit `unit` in the source. The branch stays open. If the JSON becomes incomplete, the tree keeps the last valid value and displays a warning.

The Chromium test compares the computed tree colors and background with the actual CodeHighlight output in both themes. It also checks mouse and keyboard expansion, draft recovery and a custom CSS class. Tested with Mantine 9.9.2, Shiki 4.8.2 and React 19.3.1.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
