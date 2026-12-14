# Render two product palettes from one D2 diagram

Use this for a diagram you can import from a file. The renderer creates a small entry module that imports the drawing and a palette. The original files stay unchanged.

If a service must pass an arbitrary diagram string straight to D2 on standard input, this technique requires an extra step. The stream below contains the **entry module**, so the article and palette must already be available as imports. The checks cover the example’s layout and nested file. Board IDs, import resolution and override precedence for other diagrams need their own checks.

Put the colors in a reusable D2 map such as [palettes/light.d2](./palettes/light.d2). This example uses B1 for the connection stroke and N7 for the canvas.

```d2
B1: "#C86830"
N7: "#FAF5ED"
```

For a source that sets its layout and base theme, this is enough to render a light asset from the directory containing `diagrams/` and `palettes/`. The renderer can send the two lines on standard input.

```sh
printf '%s\n' '...@diagrams/article' 'vars.d2-config.theme-overrides: @palettes/light' |
  d2 --theme 0 - light.svg
```

### Let the site choose the theme

An article can also set its own `dark-theme`. For this case, the included wrappers use the same override map in both of the SVG's color-scheme branches. Each CLI invocation also chooses the same base theme for those two branches. A site class can now choose the asset for the reader.

```d2
...@diagrams/article
vars.d2-config.theme-overrides: @palettes/light
vars.d2-config.dark-theme-overrides: ${d2-config.theme-overrides}
```

Generate the two SVGs with D2 0.10.1 or 0.11.0. Open **preview.html** and choose **Switch diagram theme** to change between them.

```sh
d2 --theme 0 --dark-theme 0 light.d2 light.svg
d2 --theme 200 --dark-theme 200 dark.d2 dark.svg
```

The example article selects ELK, imports the workflow from a subdirectory, sets a B6 box fill, and gives one node an explicit fill. Both output files retain that layout and those colors. In this example the external palette wins for the tokens it sets. If a source sets a token **only** in `dark-theme-overrides`, include that token in your external palette too when it must stay fixed across system preferences. A complete product palette can specify every slot. [D2 theme slots](https://d2lang.com/tour/themes/#customizing-themes) · [D2 import syntax](https://d2lang.com/tour/imports/)

```sh
python3 verify.py
```

The check compiles the original drawing and both variants in a temporary directory. It compares the actual geometry against ELK and Dagre, checks the palettes in both SVG color-scheme branches and verifies the bytes of all source files.

## Optional coffee

This example is free. If it saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
