# Inline multiple PlantUML diagrams on one page

PlantUML starts IDs such as `ent0001` and `part1-head` again for each drawing. Before pasting the exported SVG into an HTML page, give each occurrence its own name. This keeps fragment links, accessible names, gradients and PlantUML’s class-diagram highlighting attached to the correct figure.

## Add two figures

Use Node.js 18.20.4 or later. From this example’s directory, run:

```sh
npm ci --ignore-scripts
node prefix-svg.mjs overview < model.svg > overview.svg
node prefix-svg.mjs detail   < model.svg > detail.svg
```

Insert the contents of the two result files at their intended positions in the HTML source, keeping their `<svg>` elements. Even two copies of the same file need distinct names. Reserve the resulting `overview--` and `detail--` prefixes on that page. A publisher can use the page’s figure number, such as `fig-1`, for a deterministic name.

An entity with ID `ent0001` becomes `overview--ent0001` in the first figure. A class link’s `data-entity-1` and `data-entity-2` follow the renamed endpoints. In a sequence diagram, `part1` is a participant key shared by several elements, so the converter renames that key and its references together. Human-readable entity names stay intact.

An SVG link to `#appendix` still points to the host page if the source SVG has no element with that ID. Links from the host into a figure need the new ID, such as `#overview--ent0001`.

## Supported drawings

Use your own PlantUML SVG exports. The converter uses SVGO’s `prefixIds` plugin, preserves class names for PlantUML’s event handlers and scopes embedded styles with CSS `@scope`. Use a browser that supports CSS `@scope`. For interactive class diagrams, compose the HTML before loading the page so PlantUML receives its usual document-load event.

The browser checks cover static sequence diagrams and the interactive class-diagram script shipped with PlantUML 1.2026.10. Other embedded scripts require separate testing. In particular, interactive sequence mode creates fixed filter IDs and duplicates participant headers at runtime. The converter reports an error for that mode. To run PlantUML’s original script, embed the file as its own SVG document, for example `<object type="image/svg+xml" data="sequence.svg" aria-label="Request sequence"></object>`. For direct inline sequence markup, export with the default static settings.

An input with duplicate IDs inside a single export also produces an error because a reference to the repeated ID is ambiguous. Resolve that in the source before combining figures.

## Reproduce the browser check

With PlantUML 1.2026.10 and Chrome or Chromium installed, set `PLANTUML` to the PlantUML executable and `CHROME` to the browser executable:

```sh
PLANTUML=plantuml CHROME=/path/to/chrome npm test
```

The check renders the diagrams locally and builds an HTML page with two copies each of a class diagram and a sequence diagram. It counts duplicate IDs before and after processing, clicks a class, checks the neighboring class and link, and reads the computed styles in both copies. It also checks that the caption, local gradient, page link and sequence participant references resolve in the intended place.

[SVGO prefixIds documentation](https://svgo.dev/docs/plugins/prefixIds/) · [PlantUML’s interactive SVG behavior](https://github.com/plantuml/plantuml/blob/v1.2026.10/src/main/resources/svg/README.md)

## Optional coffee

If this saved you some time and you’d like to buy me a coffee, thank you. It’s entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
