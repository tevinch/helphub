# Keep literal quotes in Gum tables

`gum table` reads quoted CSV fields even when you choose a tab separator. A bare double quote at the start of a field begins a quoted cell. Encode each field before sending it to Gum so a description such as `"quoted" start` reaches the table intact.

The examples use Python 3.9+, Gum 2.0.2, and Jujutsu 0.47.1. The converter uses the Python standard library.

## Show Jujutsu history

In Bash or Zsh, set `example` to the directory containing `jj-log.template` and `rows_to_csv.py`. Run this from a Jujutsu repository.

```sh
example=/path/to/gum-literal-tsv
set -o pipefail

jj --no-pager --color=never log --no-graph -r 'root()..@' \
  -T "$(cat "$example/jj-log.template")" |
  python3 "$example/rows_to_csv.py" jj |
  gum table --separator=, --print
```

The template emits one JSON array per revision with the change ID and the first line of the description. JSON keeps each description together even if it contains a tab. The converter reads those arrays and writes comma-separated CSV with a header. You can substitute another revset for `root()..@` without changing the template. [Jujutsu template reference](https://docs.jj-vcs.dev/v0.47.1/templates/)

A tab in a description may display as whitespace or a continuation line in Gum. The input CSV retains the tab. To pick a row and use its original field values, save the converter output to a file and run `gum table --separator=, --file table.csv` in a terminal. Parse the selected row on standard output as CSV. [Gum table implementation](https://github.com/charmbracelet/gum/blob/v2.0.2/table/command.go)

## Convert plain TSV already on hand

This mode expects a header and the same number of tab-separated fields on every line. It accepts UTF-8 input with LF or CRLF line endings and preserves empty cells. Use the Jujutsu template above if the source fields can themselves contain tabs.

```sh
printf 'Item\tStatus\n"quoted" start\tready\nsay "hi"\tdone\nnext\t\n' |
  python3 "$example/rows_to_csv.py" tsv |
  gum table --separator=, --print
```

Rows remain in the input order. Both kinds of double quotes appear as entered, and the last status cell remains empty. Run `python3 -m unittest -v` in the example directory to verify the conversion.

## Optional coffee

If this saved you time, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
