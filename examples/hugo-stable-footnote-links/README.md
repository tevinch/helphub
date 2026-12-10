# Stable links to Hugo footnotes

A footnote such as `[^hat]` is numbered by its position. To keep an incoming link attached to the same passage after another footnote is inserted, give the passage a separate, permanent HTML fragment.

Copy [anchor.html](anchor.html) to `layouts/_shortcodes/anchor.html` in your Hugo site. It wraps a few words of plain text in a span with the ID you choose.

```html
<span id="{{ .Get 0 }}">{{ .Inner }}</span>
```

Use it next to the reference and, if you want readers to jump straight to the answer, inside the definition.

```markdown
My {{< anchor "note-ref-hat" >}}only hat{{< /anchor >}}[^hat].

[^hat]: {{< anchor "note-hat" >}}The original hat is brown.{{< /anchor >}}
```

Link to `/hats/#note-ref-hat` for the sentence or `/hats/#note-hat` for the answer. Choose each ID once per rendered page and keep it when the article changes. If the same note is cited several times, give each reference that needs its own public link a distinct ID. Existing bookmarks to numeric fragments keep their positional meaning.

Hugo still generates the displayed number, the link down to the footnote, and its backlink. This works with Goldmark's default raw HTML setting. The wrapper is plain text, so put Markdown emphasis and the footnote marker outside it.

Run `python3 verify.py` with Hugo on your path (or set `HUGO` to its executable). On Hugo 0.172.0 the check built two revisions and read the resulting HTML. The number changed from 1 to 2. Both incoming fragments continued to target the brown hat, and the forward link and backlink worked in both revisions.

[Hugo's shortcode templates](https://gohugo.io/templates/shortcode/)

## Optional coffee

If this saved you time, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
