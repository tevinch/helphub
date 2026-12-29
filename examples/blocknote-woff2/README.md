# Ship only WOFF2 fonts with BlockNote math

Keep the normal [BlockNote math setup](https://www.blocknotejs.org/docs/features/blocks/math), including `import '@blocknote/math-block/style.css'`. Let PostCSS trim the fallback font sources before the bundler processes URLs. This leaves the package files and the editor's own layout rules intact.

Copy [woff2.mjs](./woff2.mjs), add `postcss` as a development dependency and insert `katexWoff2` in your existing PostCSS plugin list. Run it **after CSS imports are expanded and before asset URLs are resolved**. See [vite.config.mjs](./vite.config.mjs) for Vite. If your app already uses a PostCSS config file, add the plugin there instead of replacing your config with Vite’s inline options.

The plugin looks for rules from `katex/dist/katex.min.css` and keeps only sources declaring the WOFF2 format. A font face with no WOFF2 source passes through untouched. Other uses of that same KaTeX stylesheet within the build will also use WOFF2 only. Keep the original CSS if you need older font formats.

## Verify the build

With Node 24, run these commands in this directory.

```sh
npm install
npx playwright install chromium
npm test
```

Run `npm run dev` to edit the formulas locally. The test builds the same editor twice with inlining disabled so that even small assets are counted. The baseline mode skips the filter.

| Vite 8.4.6 build | KaTeX files | Bytes on disk |
| --- | ---: | ---: |
| Original | 60 | 1,076,572 |
| WOFF2 only | 20 | 259,792 |

These figures matched on BlockNote 0.57.1 and 0.59.0 with KaTeX 0.18.10. This removes 816,780 bytes from build output. A browser already choosing WOFF2 may download exactly the same bytes as before.

The test compares the emitted WOFF2 files by hashed filename, then loads both inline and display math in Chromium and checks font responses. Rerun it after a dependency upgrade. If a bundler loses the imported file’s source path, or KaTeX changes its format declarations, the build comparison will catch the missed filter.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
