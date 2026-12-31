# Keep Markdown All in One’s TOC links working in Pandoc

Keep the extension’s GitHub mode and change how Pandoc reads Markdown.

```json
{
  "markdown.extension.toc.slugifyMode": "github",
  "markdown.extension.toc.updateOnSave": true
}
```

```sh
pandoc --from=markdown+gfm_auto_identifiers --to=html5 --standalone after.md -o article.html
```

Open `article.html` and follow **1. Opening Files**. The link has the target `#1-opening-files`. The default Pandoc Markdown reader would strip the leading number from the heading ID.

Keep `auto_identifiers` enabled. Adding `gfm_auto_identifiers` changes the rules for creating IDs. Disabling `auto_identifiers` as well removed the generated IDs in this test.

| Heading | Plain `markdown` | `markdown+gfm_auto_identifiers` |
|---|---|---|
| Key Binding | key-binding | key-binding |
| 1. Opening Files | opening-files | 1-opening-files |
| Key Binding (second occurrence) | key-binding-1 | key-binding-1 |
| 2. File.Name & More | file.name-more | 2-filename--more |
| 123 | section | 123 |

## Reproduce the check

1. In a blank Markdown document, leave two blank lines above the headings from [before.md](before.md). Put the cursor on the first line and run **Markdown All in One: Create Table of Contents**.
2. Save, append `## 3. New Topic` at the end, and save again. Compare with [after.md](after.md).
3. In this folder run `python3 verify.py` with Pandoc on your path. It renders both saved examples with both readers, checks that the original mismatch is present, and compares each link to the corresponding heading ID in HTML.

The snapshots came from a scripted VS Code 1.91.1 session with Markdown All in One 3.6.3. Pandoc 3.15 matched all six links before the edit and all seven afterward. The check expects these particular headings and no other internal links.

Changing a published ID can break outside links. If those IDs have to stay stable, keep the original reader and use Pandoc’s own `--standalone --toc` for the published document. Leave out the extension’s list in that build to avoid two tables of contents. Check explicit IDs, inline markup and non-ASCII headings separately.

See [the extension’s settings](https://github.com/yzhang-gh/vscode-markdown#supported-settings) and [Pandoc’s identifier rules](https://pandoc.org/MANUAL.html#extension-gfm_auto_identifiers).

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
