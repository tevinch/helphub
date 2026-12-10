# Keep a live dataframe table beside the marimo editor

A second browser window can show the rows of a dataframe while you edit the transformation in the first. Both windows use the same local marimo kernel. The table can occupy the width of the reader window and scroll horizontally through additional columns.

1. Install the example dependencies and start the editor.

   ```sh
   python -m pip install "marimo==0.26.1" "pandas==3.1.2"
   python -m marimo edit explore.py
   ```

2. Run the notebook in the first tab. The last cell displays the filtered table. Duplicate the editor tab in the same browser, then drag the duplicate into its own window. Leave it connected as a **reader** and scroll to **Station readings**. The two windows can be sized and scrolled independently.
3. In the reader, the first row is **Site 35**. Turn to page 2 for **Site 40** through **Site 42**. Scroll horizontally to see **channel_25**.
4. In the original editor, change `minimum = 36` to `minimum = 42` and run that cell with **Shift+Enter**. The reader now shows **Site 41** and **Site 42**. Change the minimum to 23 and rerun. The first page starts with **Site 22** and the next page starts with **Site 27**. Leave the same reader open throughout.

For your own notebook, set `app = marimo.App(width="full")` and add a cell whose final expression is `mo.ui.table(your_dataframe, page_size=25)`. The width setting applies to the notebook in both windows. The example uses only that cell for visible output, so the reader has a dedicated table to inspect. In a notebook with other outputs, park the reader at the table you need. Transformations take effect when marimo executes the changed cell and its dependents.

The example uses 42 synthetic stations and 25 measurement columns. A two-tab Firefox check on marimo 0.26.1 exercised both filter changes, paging and the last column. At window widths of 850 and 1,440 pixels, the table viewport grew from 632 to 1,193 pixels.

[marimo's release introducing live reader tabs](https://github.com/marimo-team/marimo/releases/tag/0.23.9) · [Table widget reference](https://docs.marimo.io/api/inputs/table/)

## Optional coffee

If this example saved you some time and you'd like to buy me a coffee, a contribution is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
