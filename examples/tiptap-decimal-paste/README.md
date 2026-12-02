# Keep lettered lists literal when pasting into Tiptap

This example makes plain-text clipboard paste convert a decimal list such as `7. first` and `8. second` to an ordered list. Lettered and Roman-numeral lines stay in paragraphs. HTML clipboard content goes through Tiptap's usual rich-text paste, including existing lettered lists and formatting.

## Run it

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Open the printed URL and paste two lines into the empty paragraph between **Before** and **After**. The Markdown output below the editor updates as you edit. Try `a. first` followed by `b. second`, then undo and try `7. first` followed by `8. second`. Append `?stock=1` to try the default policy.

## Add it to your editor

Copy [decimal-ordered-list.js](decimal-ordered-list.js) and register the extended node in place of StarterKit's bundled OrderedList.

```js
extensions: [
  StarterKit.configure({ orderedList: false }),
  DecimalOrderedList,
  // Keep your other extensions here.
]
```

Merge `orderedList: false` into your existing StarterKit options. The extension uses the [ordered-list parser exported by Tiptap 3.35.1](https://github.com/ueberdosis/tiptap/blob/v3.35.1/packages/extension-list/src/ordered-list/index.ts) and handles only its decimal result. It leaves other input to the normal paste pipeline, including plain text in a code block. Use the standard `listItem` node with this sample. Markdown import has a separate tokenizer and retains its own behavior.

## Verify the paste behavior

Build the production demo, leave the preview running, and point `CHROME_PATH` to a Chrome or Chromium executable.

```sh
npm run build
npm run preview
```

```sh
CHROME_PATH=/path/to/chrome npm run verify
CHROME_PATH=/path/to/chrome npm run verify -- 'http://127.0.0.1:4187/?stock=1' stock
```

The browser check supplies plain text and HTML to the editor's paste event, then reads the rendered document and parses its Markdown output with CommonMark. It checks typed paragraphs, a decimal starting at 7, surrounding content, undo, rich HTML with bold text and plain text in a code block.

## Optional coffee

If this example saved you some time and you'd like to buy me a coffee, a contribution is entirely optional.

- **USDC / SOL · Solana** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
