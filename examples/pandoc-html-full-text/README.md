# Keep text outside `<main>` in Pandoc

When converting a newsletter to plain text, Pandoc’s HTML reader can keep only the content inside `<main>` or a div-like element with `role="main"`. To include the surrounding text, disable the reader’s `native_divs` extension for that conversion.

```sh
pandoc -f html-native_divs -t plain --wrap=none newsletter.html
```

```text
Welcome to the workshop.

We meet at noon.

Read the agenda.

Bring your draft.
```

The command reads the original HTML as-is. Pandoc flattens div-like wrappers throughout the input, so their IDs, classes, and other wrapper attributes are unavailable as native Divs. Use this recipe when you need the text and can give up that wrapper structure. [Pandoc User’s Guide](https://pandoc.org/MANUAL.html#raw-htmltex)

Scripted checks with Pandoc 3.14 on macOS arm64 covered the default reader’s omission, `<main>`, uppercase `<MAIN>`, `role="main"`, paragraph order, links and emphasis in HTML output, and unchanged source bytes. If you have Python 3, rerun them with `python3 check.py`.

## Optional coffee

If this saved you time, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
