# Combine script URLs from Pandoc defaults

If two defaults files both define `variables.js`, the later file supplies the value seen by your HTML template. You can keep both profiles and the template as written. Generate one extra defaults file that contains their script URLs in order.

## Build the document

For example, these two profiles supply different assets.

`navigation.yaml`

```yaml
variables:
  js: [nav.js]
css: [file1.css, file2.css]
```

`audio.yaml`

```yaml
variables:
  js: [audio.js]
css: [file3.css, file4.css]
```

Save [script-list.lua](script-list.lua) next to your build command. Run both commands from the directory where you normally run Pandoc. Use a distinct name for the generated file.

```sh
pandoc lua script-list.lua navigation.yaml audio.yaml > combined-scripts.yaml &&
  pandoc -d navigation.yaml -d audio.yaml -d combined-scripts.yaml \
    --standalone --template=page.html article.md -o article.html
```

The first command uses Pandoc’s own defaults parser and writes JSON, which Pandoc accepts as YAML. For these profiles the entire output is `{"variables":{"js":["nav.js","audio.js"]}}`. The second command applies that single setting after the two original files. Regenerate it whenever a profile changes, keeping the profile order the same in both commands.

In a custom HTML template, use the script loop where the tags belong. The following `page.html` places them in the document head.

```html
<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Example</title>
  $for(css)$<link rel="stylesheet" href="$css$">$endfor$
  $for(js)$<script defer src="$js$"></script>$endfor$
</head>
<body>$body$</body>
</html>
```

The generated page references `nav.js`, then `audio.js`, and links all four stylesheets in profile order. Supply your own `article.md` and assets. Relative URLs in the HTML are resolved by the browser from the output document's location.

## Composition rules

- Each named profile contributes its effective `js` string or list. Pandoc resolves its nested `defaults:` first. If an outer profile replaces a nested script list, that profile contributes the replacement.
- URL order and duplicates are preserved. An empty list contributes zero URLs. If none of the profiles defines `js`, the overlay leaves the template’s document-metadata fallback available.
- The original files still supply CSS, includes and other variables. Their usual precedence and defaults-relative include paths stay in effect. Pass explicit file paths if your profiles live outside the usual Pandoc defaults search path.
- Put `-V js=extra.js` after the overlay to append one URL. A later `--variable-json='js=["only.js"]'` replaces the list. With just one defaults file and one extra script, `pandoc -d navigation.yaml -V js=audio.js …` already appends it.

## Verify the output

Run the checks with Pandoc on your path and Python 3 installed.

```sh
python3 verify.py
```

The check builds standalone HTML in a temporary directory and reads back the script tags, stylesheet links, an included fragment and the document body. It also reproduces the original two-file override. Tested with Pandoc 3.14. [Pandoc defaults](https://pandoc.org/MANUAL.html#defaults-files) · [Pandoc Lua option parser](https://pandoc.org/lua-filters.html#pandoc.cli.parse_options)

## Optional coffee

If this saved you some time and you’d like to buy me a coffee, thank you. It’s entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
