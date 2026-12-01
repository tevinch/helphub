# Change six sort priorities in a Vega chart

Store the sort keys in one Vega signal. Give each comparator slot its own indexed reference to that signal, so moving a key to the front also moves its sort direction. This keeps all remaining keys available as tiebreakers without declaring a separate named signal for each slot.

## Run the example

From this directory, start a local server with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local example](http://127.0.0.1:8000/). Select **Batch**, **Quarter**, then **Channel** to change the priority. You can Tab to any button and use Enter or Space to select it. The chart rearranges the rows and keeps each bar's value. The page loads Vega 6.4.0 from jsDelivr with a pinned integrity hash.

## Use it with your data

[chart.js](chart.js) defines one `sortKeys` signal with six `{ field, label, order }` entries. Each part of the comparator is an array of scalar signal references.

```js
const slots = property => Array.from({ length: 6 }, (_, index) => ({
  signal: `sortKeys[${index}].${property}`,
}));
const sort = { field: slots('field'), order: slots('order') };
```

For an existing `sortFields` and `sortOrders` pair, use references like `{ signal: 'sortFields[0]' }` and `{ signal: 'sortOrders[0]' }` instead. Update the arrays together before calling `runAsync()`. When the arrays contain fixed fields, set the slot count when building the spec. A single `{ signal: 'sortFields' }` in `sort.field` is treated as one comparator slot in Vega 6.4.0. [Compare parameters](https://vega.github.io/vega/docs/types/#Compare) · [Expressions](https://vega.github.io/vega/docs/expressions/)

Assign the comparator to a `collect` transform when downstream code needs rows in sorted order. For a band scale with one bar per record, use the same comparator on a `window` transform to calculate `row_number`, then sort the scale domain by that rank. Use a unique record ID for the domain field. The explicit domain sort makes the visible order update with the ranks. [Collect](https://vega.github.io/vega/docs/transforms/collect/) · [Window](https://vega.github.io/vega/docs/transforms/window/) · [Scale domains](https://vega.github.io/vega/docs/scales/#domain)

## Check the chart

The check uses Node.js 20 or newer, `tar`, and Microsoft Edge. Set `BROWSER_CHANNEL=chrome` to use an installed Chrome instead.

```sh
npm install --prefix .check --no-save --package-lock=false playwright@1.65.1
PLAYWRIGHT_MODULE="$PWD/.check/node_modules/playwright" node check.cjs
```

The check verifies the official npm archive and serves its Vega 6.4.0 bundle to a separate browser session. It compares actual SVG bar positions through eight mouse and keyboard activations, checks that each bar keeps its value and width, and exercises a control that uses one array reference per comparator property.

## Optional coffee

If this saved you time, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
