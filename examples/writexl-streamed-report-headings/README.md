# Stream a writexl report with two or three heading rows

This example produces one Excel worksheet with bold text headers above typed dates and measures. Its three-row layout also merges the section titles across groups of columns. Only the heading block is assembled cell by cell.

| Layout | Rows at the top of the sheet | First data row |
| --- | --- | --- |
| Two | Column codes, then column names | 3 |
| Three | Merged section titles, column names, then column codes | 4 |

## Run the example

Install the CRAN package with `install.packages("writexl")` in R. Put the two scripts in the same folder and make sure `python3` is on your path. The Python helper uses the standard library. Use a local output folder that supports hard links and choose new filenames.

```sh
Rscript make_report.R two 20 small-two.xlsx
Rscript make_report.R three 20 small-three.xlsx
```

In the two-row sheet, A1 contains the text `CR0001`, A2 contains `Date`, and A3 is a date. In the three-row sheet, A1:G1 is the first merged title, A2 contains `Date`, A3 contains `CR0001`, and A4 is a date. The headings use bold and General. The date and measure columns keep their own number formats.

## How to use it with your table

In `make_report.R`, replace the call to `make_values()` with your typed data frame. Build a character matrix with one row per heading and one column per data field. Pass `integer()` for unmerged headings. For section titles, put one title in the leftmost cell of each group, leave the other title cells empty, and pass the group widths in display order. Adjust the `xl_col_spec()` in `write_report()` to suit your data.

The first pass calls `write_xlsx(..., constant_memory = TRUE)` with typed columns. Its normal bold column-name row and a few rows of typed missing values reserve the exact header area. Every data cell already has its final spreadsheet address. The second pass replaces the reserved rows with text using writexl's header style, streams the data XML through, and writes the optional merge ranges in the new archive. It uses a temporary workbook and space for the finished copy. The destination appears only when the archive is complete.

Use this recipe when creating a **new, single-sheet report of values**. The helper expects the plain worksheet that the companion R script creates. Existing workbooks, data tables, autofilters, images, and other worksheet overlays need their own handling.

## Readback and memory

The larger fixtures can be generated with the same commands, changing the row count. These measurements used synthetic values, R 4.5.3, writexl 2.0.1 and macOS arm64. They include staging and writing the final archive. Actual memory use depends on your column types, text and system.

| Data rows × columns | Header rows | Merged titles | Maximum RSS from macOS `time -l` |
| --- | ---: | ---: | ---: |
| 10,803 × 122 | 2 | 0 | 146 MiB |
| 18,234 × 324 | 3 | 47 | 219 MiB |

An independent workbook reader checked the row and column counts, all header texts and styles, and the dates, numeric values and formats across the first, middle and last data rows. The final worksheet XML contained exactly the expected merge ranges.

[writexl worksheet and streaming guide](https://docs.ropensci.org/writexl/articles/c-worksheets-workbooks.html) · [writexl formatting guide](https://docs.ropensci.org/writexl/articles/b-formatting.html)

## Optional coffee

If this example saved you some time and you'd like to buy me a coffee, a contribution is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
