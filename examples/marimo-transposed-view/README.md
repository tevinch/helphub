# Preview a transposed DataFrame in marimo

Use the **Transpose preview** switch to swap the displayed axes of a mixed-dtype DataFrame. The display reads individual values by position. The source DataFrame remains the input to later cells, so operations such as summing its nullable integer column keep their original dtype and values.

The preview is a read-only notebook output with row and column headings. Positional labels keep rows and columns with duplicate names distinguishable. The sample shows four rows and sixteen columns from the source in both orientations. The summary above the table reports the visible source range. Scroll sideways in the ordinary view to see the wide table.

## Run the example

Use Python 3.12 or newer. In this directory, run:

```sh
python -m venv .venv
```

Activate the environment on macOS or Linux with `source .venv/bin/activate`. Then run:

```sh
python -m pip install -r requirements.txt
python -m marimo edit notebook.py
```

In PowerShell, you can use the environment directly:

```powershell
./.venv/Scripts/python.exe -m pip install -r requirements.txt
./.venv/Scripts/python.exe -m marimo edit notebook.py
```

Run all cells, flip the switch, and flip it back. The duplicate **batch** labels and their distinct values stay visible in both layouts. The total reads the original nullable-integer column, so it stays 32 and includes the last source row outside the preview.

## Use it in your notebook

Copy [preview.py](preview.py) into your notebook directory. Pass your source frame to `frame_table` and render the resulting HTML with `mo.Html` in a cell that reads your switch's `.value`. Set `max_rows` and `max_columns` to bound the work. The same source slice is shown on either axis. The helper formats missing values with an em dash and escapes every displayed value and label.

This option lives in a notebook output. Keep using the original DataFrame for analysis and use the editor's usual file settings for workspace downloads. The preview has no export controls.

[marimo switch](https://docs.marimo.io/api/inputs/switch/) · [marimo HTML output](https://docs.marimo.io/api/html/)

## Optional coffee

If this example saved you some time and you'd like to buy me a coffee, a contribution is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
