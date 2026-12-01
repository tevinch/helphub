# Open a marimo table export in Excel

The CSV downloaded by marimo 0.26.0 stores decimal values with a point. A double-click can make Excel in a comma-decimal locale read `3.1416` as the integer 31,416, displayed as `31.416` in pt-BR. Convert the native download into an `.xlsx` with numeric and date cells, so Excel can display them with its configured separators. The workbook uses the rows and order of the download. [marimo 0.26.0](https://github.com/marimo-team/marimo/releases/tag/0.26.0) · [Excel number separators](https://support.microsoft.com/en-us/excel/change-the-character-used-to-separate-thousands-or-decimals)

1. In `mo.ui.table`, apply your filters, search, sort, or row selection. Open **Export** → **CSV options**, use the **Semicolon** separator, choose UTF-8 or UTF-8 with BOM, and download the CSV. Keep the decimal point and ISO date output. marimo exports selected rows when there is a row selection, or the current search and filter results otherwise. [marimo export behavior](https://github.com/marimo-team/marimo/blob/0.26.0/marimo/_plugins/ui/_impl/table.py#L1114-L1120)
2. Install `openpyxl` and run [csv_to_xlsx.py](csv_to_xlsx.py) beside your download.

   ```sh
   python -m pip install openpyxl==3.1.5
   python csv_to_xlsx.py table.csv table.xlsx --date date --number amount --number rate
   ```

3. Open `table.xlsx` in Excel. The `rate` is the numeric value `3.1416`, which Excel displays as `3,1416` when it uses comma decimals. The date cell displays as `31/10/2026` and remains available for date calculations and sorting.

Use the exact exported column names. `--number` parses finite decimal-point values within Excel's numeric limits. `--date` parses calendar dates in `YYYY-MM-DD` format. Other columns stay text, including identifiers such as `0007` and literal text beginning with `=`. Empty fields become blank cells. To match a different delimiter, pass `--delimiter comma` or `--delimiter tab`. If the workbook name already exists, choose a new filename. [Excel specifications and limits](https://support.microsoft.com/en-us/excel/excel-specifications-and-limits)

To reproduce the workflow, use Python 3.11 or newer and launch [table_demo.py](table_demo.py) with the following versions. [Tests](test_csv_to_xlsx.py) reload the workbook and check its values and cell types without opening Excel.

```sh
python -m pip install marimo==0.26.0 polars==1.44.2 openpyxl==3.1.5
python -m marimo run table_demo.py
python -m unittest -v
```

## Optional coffee

If this saved you some time, you're welcome to buy me a coffee. It's entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
