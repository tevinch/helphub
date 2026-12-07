# View source in bat with the project's tab width

If a tab-indented line looks out of alignment beside a space-indented line, try `bat --tabs=2 path/to/file` for a two-column project. To pick the width from each file's project, use the single-file viewer below. It leaves source files untouched and uses your usual bat colors, layout and pager.

## Try it

Install [bat](https://github.com/sharkdp/bat) and put its `bat` executable on your PATH. With Python 3.10 or later, install the [EditorConfig Python core](https://github.com/editorconfig/editorconfig-core-py) in a virtual environment. Run these commands from this example directory:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install EditorConfig==0.17.1
.venv/bin/python view.py path/to/file
```

For a small demonstration, create these files in a new directory and view the result in a terminal:

```sh
mkdir tab-demo
printf 'root = true\n[*.txt]\nindent_size = 2\n' > tab-demo/.editorconfig
printf 'a\tb\n  b\n' > tab-demo/columns.txt
.venv/bin/python view.py tab-demo/columns.txt
```

Both `b` characters appear in column 3. With `bat --tabs=4 tab-demo/columns.txt`, the first appears in column 5 and the second stays in column 3.

## Choosing the width

The EditorConfig core matches the file against sections in its directory and ancestors, including glob rules, nested overrides and `root = true`. Its effective `tab_width` inherits a numeric `indent_size` when a separate tab width is absent. If both properties are set, `tab_width` controls literal tabs. When the core returns no positive numeric width, the viewer leaves the choice to bat.

```sh
.venv/bin/python view.py --tabs=8 path/to/file
.venv/bin/python view.py --tabs=0 path/to/file
.venv/bin/python view.py --no-editorconfig path/to/file
```

An explicit width bypasses the lookup. Zero passes literal tabs through to the terminal. The viewer takes one named file, so it can select a width independently for each invocation. For a pipeline, bat may pass the input through unchanged; the alignment example above uses terminal output.

## Check the result

With bat 0.27.0, Python 3.12 and EditorConfig 0.17.1, run `.venv/bin/python test_view.py -v` on macOS or Linux. The tests capture real terminal output for matching and unmatched files, a nested override, distinct indentation and tab widths, an explicit width, and raw tabs. They also compare the input bytes after each invocation.

## Optional coffee

If this saved you some time and you’d like to buy me a coffee, thank you. It’s entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
