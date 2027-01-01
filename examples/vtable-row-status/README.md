# Show valid-only row totals in a VTable pivot

A subtotal can contain just one record. Counting distinct values in that record cannot tell you which direction VTable is totaling. Instead, inspect the row and column header roles in the aggregation rule’s `formatFun`. By this point the callback receives the cell coordinates and the table.

[The example](pivot.js) uses the built-in sum for details, column totals and intersections. For a row summary with an ordinary column, it uses the cell’s source rows to sum only numeric sales marked valid. The grid uses VTable’s built-in subtotal and grand-total nodes.

## Run the browser demo

Use Node.js and npm in a fresh directory containing these files.

```sh
npm install --no-save --ignore-scripts @visactor/vtable@1.26.9
```

Open [index.html](index.html) in a browser. The Q1 detail in East/A is 140, including a draft of 40. The East subtotal for Q1 is 100. West has only one draft, so its Q1 detail is 90 and its Q1 subtotal is 0. The intersection of the two grand totals includes all 280.

Toggle West to valid. Its Q1 subtotal becomes 90 and the Q1 grand total changes from 100 to 190. Toggle back and download the displayed matrix to check the original numbers again.

## What uses the filtered values?

This changes the displayed grid and the included JSON export, which explicitly calls `getCellValue`. The underlying Q1 sum remains 230. Sorting by raw sums, formulas, editing aggregated values, or an exporter reading raw values can therefore disagree with the display. For an application where the filtered sum must be the underlying measure, this approach is insufficient.

The example refreshes the source with `setRecords`. It assumes ordinary expanded grid headers, numeric amounts and original records with a status field. Custom summary nodes or collapsed hierarchies may have different roles. Inspect `getCellHeaderPaths` before using this with another layout. This uses the role strings from VTable 1.26.9 and should be checked again on upgrade.

## Check after an upgrade

Run these commands in the same folder with Python 3.12.

```sh
python -m pip install playwright==1.66.1
python -m playwright install chromium
python verify.py
```

[The browser check](verify.py) exercises both status changes, three downloads, the singleton, the crossed totals and the unchanged raw sum. Set `CHROMIUM_PATH` to use a specific local Chromium executable.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
