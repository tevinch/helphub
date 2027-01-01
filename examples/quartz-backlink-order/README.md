# Sort Quartz backlinks by the title readers see

If [long backlink lists](https://github.com/jackyzha0/quartz/issues/2822) look grouped by folder, an Explorer comparator won’t reach them. The [Backlinks component](https://github.com/quartz-community/backlinks/blob/v1.0.4/src/components/Backlinks.tsx) filters its incoming files and renders their titles in the order it receives. Its documented [configuration](https://github.com/jackyzha0/quartz/blob/v5.6.0/docs/plugins/Backlinks.md) has a setting for empty lists.

For a static site, you can sort the generated lists after Quartz builds. This keeps the stock component and its filtering, including the choice to hide unlisted notes. Visitors get the sorted order in the HTML with no extra JavaScript.

## Add a build step

Copy this directory to `tools/quartz-backlink-order` inside your Quartz project, outside the content folder. Use Node 22.22+ and npm 10.9.2+ as for Quartz 5.6. Run from your project root:

```sh
npm ci --prefix tools/quartz-backlink-order --ignore-scripts
npm test --prefix tools/quartz-backlink-order
npx quartz build && node tools/quartz-backlink-order/order.mjs public asc en
```

Deploy the resulting `public` directory. For descending order use `desc`. The last argument is the collation locale, for example `fr` or `en-US`. If your site already has a custom build command, keep it and run the last Node command against its output directory. Give the script only a disposable generated directory, as it edits HTML files in place. Run it after every build, before compression or deployment. A live preview rebuild can replace the sorted pages.

## What changes

[order.mjs](order.mjs) looks for Quartz 5.6’s Backlinks component marker and a list ID beginning with `backlinks-list-`. It uses the visible link text, including decoded entities, with case- and accent-insensitive comparison and numeric ordering. Room 2 comes before Room 10. Ties keep their original order even in descending mode.

Each item moves together with its entire original HTML. For example, `../z/two` titled Apple moves ahead of `../a/one` titled Zebra. The link still points to `../z/two`. The script leaves other lists, the overflow marker and empty messages in place. It does not change the search index or add a plugin option. A theme or plugin that changes those markup markers may need a different selector.

## Verification

[verify.mjs](verify.mjs) renders Backlinks 1.0.4 with Preact and checks both directions, equal titles, numbers, special characters, unlisted and unrelated pages, an empty list, repeated runs and unchanged surrounding HTML. A separate local Quartz 5.6.0 build with six Markdown notes on Node 24.22.3 changed only the town page. The second ascending run changed zero pages, and descending restored the original two-link page byte for byte.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
