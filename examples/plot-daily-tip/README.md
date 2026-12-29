# Select the right day on a dense Observable Plot chart

With two pixels between days, moving vertically can make `pointerX` switch to an adjacent day. A target 242 pixels above the cursor still contributes 2.42 pixels to the distance calculation.

Give each day the same pointer height (`py`), then place the visible tip (`y`) at the dot or at the top of the frame for a missing rate. Both positions in [tip.js](tip.js) are computed in pixels after Plot builds the scales. No placeholder value enters the y domain.

## Use it

Load `tip.js` after Observable Plot, with `Plot` available on the page. This example uses one point per x, numeric rates and `null` for missing values.

```js
const rows = Array.from({length: 61}, (_, i) => ({
  x: i + 1,
  paid: [4, 7, 0, 1][i % 4],
  cpa: [60, null, 0, 85][i % 4]
}));
const title = d => `D${d.x} · ${d.paid} paid · ${d.cpa ?? "N/A"}`;
document.body.append(Plot.plot({
  width: 196, height: 318, margin: 38,
  x: {domain: [1, 61], ticks: 4},
  y: {domain: [0, 100]},
  marks: [
    Plot.lineY(rows, {x: "x", y: "cpa"}),
    Plot.dot(rows, {x: "x", y: "cpa", r: 5}),
    dailyTip(rows, title)
  ]
}));
```

At SVG coordinates `(40, 280)`, D2 shows seven events and N/A at the top. Two pixels to the right, D3 shows zero at the bottom. The line still breaks at D2. Distinct x positions are essential. Days that project to the same x remain ambiguous.

## Check it in Chromium and Firefox

From this folder, using Node 24 and npm, run the [browser checks](verify.cjs).

```sh
npm install --ignore-scripts
npx playwright install chromium firefox
node verify.cjs
```

Each browser checks 654 hover positions across five charts, including the four-day example, 31 and 61 days, changed dimensions and a data-driven domain. The checks compare the selected row, rendered text, position and data marks. Two controls show why moving the targets with the dots can select a neighboring day and why fixing every tip to the top loses the zero point.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
