# Import a CSV as an editable draw.io table

Convert a parts list, inventory, or drawing-label worksheet into a native draw.io table. After import, each cell can be edited on the canvas, and the table tools can insert or remove rows and columns.

## Import a table

1. Save the worksheet from Excel as **CSV UTF-8**, or use the included [parts.csv](parts.csv).
2. Run this command with Python 3. No extra packages are required.

   ```sh
   python3 csv_to_table.py parts.csv parts.drawio
   ```

3. In an existing drawing, choose **File → Import From → Device** and open `parts.drawio`. You can also open that file on its own.
4. Double-click a cell to edit its label. Select a cell, then expand **Table** in the **Arrange** panel to insert a row or column. Save the drawing as usual.

For an Excel export that uses semicolons, add `--delimiter ";"`. The first CSV row becomes the first table row. The converter accepts UTF-8 with or without a byte-order mark, quoted commas, double quotes, multiline fields, and empty cells. Every record must have the same number of fields. For long text, drag the row or column border to make room.

The generated table is a snapshot of the CSV text. Excel formulas, styling, and merged cells are outside the CSV format. The table stays editable in the drawing after import. In a browser check with draw.io 32.8.0, the drawing kept its original note, an edited cell, and an inserted row after saving and reopening.

[Native table controls](https://www.drawio.com/docs/manual/shapes/tables/) · [Import into an existing diagram](https://www.drawio.com/docs/manual/import/)

## Run the converter tests

```sh
python3 -m unittest -v test_csv_to_table
```

## Optional coffee

If this saved you some time and you’d like to buy me a coffee, thank you. It’s entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
