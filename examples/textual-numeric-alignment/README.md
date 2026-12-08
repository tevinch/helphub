# Right-align numbers in a Textual DataTable

Pass a Rich `Text` object with `justify="right"` for each numeric cell. Keep text labels as ordinary strings. Textual already supports this through its [cell justification API](https://textual.textualize.io/widgets/data_table/#styling-and-justifying-cells).

```python
from rich.text import Text

table.add_row(label, Text(str(number), justify="right"))
```

The complete `main.py` example displays positive integers, zero, a negative integer and an empty cell for `None`. It uses automatic column widths:

```text
string    number
A              1
AB            12
ABC          123
ABCD        1234
ABCDE      12345
Zero           0
Negative     -12
Missing
```

Create an environment and run:

```sh
python -m venv .venv
# Activate .venv for your shell, then:
python -m pip install -r requirements.txt
python main.py
```

Use the arrow keys to move through the table. Close it with Ctrl+C.

The display conversion stores `Text` cells in this example. If your application also sorts numerically, keep the original numeric values separately and provide a numeric sort key; sorting the displayed strings can give a different order. No sorting behavior is added here.

Validation: Python 3.12.4, Textual 8.2.8 and Rich 15.0.0. Run `python -m unittest -v` to check rendered numeric alignment, unchanged label alignment, zero, negative and missing values, keyboard navigation, and terminal resizing. This is a scripted headless Textual check.

This usage example addresses [the numeric alignment question](https://github.com/Textualize/textual/discussions/6814). It leaves the widget's default formatting unchanged.

## Optional coffee

The example is free to use. If it saves you time, a coffee is entirely optional:

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
