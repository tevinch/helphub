# Edit Veusz plot labels in Inkscape

Veusz can export labels as SVG text with a fixed width. When you enlarge the font or type a longer label in Inkscape, the letters can be squeezed into the original space. This command exports a saved Veusz page and removes the `textLength` attribute from its text elements. Inkscape can then lay out the letters at their natural widths.

## Export a page

Save your figure in Veusz. In a folder containing `export_svg.py`, run the following with Python 3.8 or later and Veusz on your path. The included `figure.vsz` is a two-page example.

```sh
python3 export_svg.py figure.vsz editable.svg
```

Open `editable.svg` in Inkscape. Select the **Text** tool, click “Trial iii,” type your new label, or change its font family and size. Save the SVG to keep editing it later. Veusz draws some equations and formatted labels as separate runs. Their individual positions still come from the plot, so a longer run can need more space beside its neighbor.

The default is page 1. Use `--page 2` for the second page. Choose a fresh output filename each time so a new export preserves any existing Inkscape edits. You can specify the Veusz executable if it is outside your path. For example, the official macOS 4.2.1 app uses this command when installed in Applications.

```sh
python3 export_svg.py figure.vsz page-two.svg --page 2 \
  --veusz /Applications/Veusz.app/Contents/MacOS/veusz.exe
```

The script uses the installed Veusz exporter with `svgtextastext=True`. Plot paths, clipping, coordinates, colors and other SVG elements come from Veusz. Keeping the fonts used in the figure installed helps the two programs agree on the initial appearance. [Veusz export options](https://veusz.github.io/docs/manual/api.html#export)

## What changes in Inkscape

With Veusz 4.2.1 and Inkscape 1.4.4, the example label started at 51.5 px wide. These measurements come from separate edits to the same starting label, saved and reopened in Inkscape. The rendered labels matched a reference export with only that label’s fixed width removed. The checks used the Inkscape command line and its UPPERCASE text extension.

| Edit to “Trial iii” | Ordinary editable export | This command |
| --- | ---: | ---: |
| Change Arial to Menlo | 52.1 px | 100.0 px |
| Set the size to 40 px | 49.7 px | 110.4 px |
| Change the text to “TRIAL III” | 51.2 px | 70.8 px |

## Run the tests

```sh
python3 -m unittest -v test_export
```

Set `VEUSZ` to the executable path for the tests if needed.

## Optional coffee

If this saved you some time and you’d like to buy me a coffee, thank you. It’s entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
