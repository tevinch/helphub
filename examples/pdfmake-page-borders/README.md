# Close a pdfmake table on each page in one layout

For a Node report with one outer-box table, you can add the missing bottom strokes after pdfmake has placed the rows. This keeps the original table intact, including automatic page breaks and the repeated header.

## Run the example

Use Node 24.22.3 or a compatible release. From this directory, run

```sh
npm ci --ignore-scripts
node box.cjs
```

Open `products.pdf`. The sample has 60 products on two A4 pages. The first page closes just below Item-41. The second page begins with the header and Item-42, and keeps the original border below Item-60. The script creates a new file and refuses to overwrite it.

## Use the same approach in your report

[box.cjs](box.cjs) keeps `headerRows: 1`, `dontBreakRows: true`, and 0.5 pt rules at the top, under the header, at the end of the table and on both sides. Use a dedicated stroke color for this table. Set up your normal server fonts and resource policies first. The example’s `configureExample()` restricts access to the bundled Roboto files and is meant for the standalone demo.

1. Pass your fresh document definition to `render(dd)`. It calls `createPdf` once with [page buffering](https://pdfmake.github.io/docs/0.3/options/) enabled.
2. Before reading the final bytes, `missingEdges` finds the two sides on each table page and checks that their endpoints agree. It skips pages without the table and borders that already close the box. For this layout, the center of the closing stroke sits half a line width above the ends of the sides.
3. The code calls [PDFKit’s switchToPage](https://pdfkit.org/docs/getting_started.html) for each open edge, draws a single stroke, then returns the buffer from the same output object. No row slicing, height estimates or second layout are needed.

**Version constraint.** The measured page items come from [the private `_pdfMakePages` field](https://github.com/bpampuch/pdfmake/blob/0.3.16/src/Renderer.js). The example checks for pdfmake 0.3.16. Review the geometry and run the tests before changing versions. Page buffering increases peak memory. The checks count layout passes and make no timing guarantee.

The detector assumes a single table with paired, solid, vertical outer sides in a reserved color, uniform line widths and no internal vertical rules. Keep other drawings in different colors. This example covers ordinary text rows that fit on one page. Spans, split rows, multiple tables sharing a color, custom rotations and tagged documents are outside its scope.

## Check the PDFs

In a Python 3.12 virtual environment, run

```sh
python -m pip install pdfplumber==0.11.11
python verify.py
```

The [fixture generator](fixtures.cjs) counts actual layout attempts in the test process. [The verifier](verify.py) reads 15 PDFs from a temporary directory. It compares controls with two independent renders for 1, 41, 42, 60 and 120 rows. It checks the original text, row order, repeated headers, stroke positions, color and width, page count, final border and absence of extra rules. The 120-row case has variable row heights, a cover page and a separate notes page.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
