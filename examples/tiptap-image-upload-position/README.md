# Keep a pasted or dropped image at its upload position

A Tiptap editor’s selection can move while an upload runs. This example puts a temporary widget at the paste selection or drop position immediately. Text edits move the widget with the surrounding document. A successful upload replaces it with an inline image at the mapped position.

## Try it

Run `npm ci` and `npm start`, then open **http://127.0.0.1:8001/**. Paste or drop a PNG between two words and type elsewhere while it waits. Check **Fail the next attempt** before a second paste or drop to try **Retry** and **Remove**. No files leave the browser. The local upload function waits briefly and reads the PNG as a data URL.

## Connect your upload function

`uploads.js` exports the two extensions for the editor. Pass it an asynchronous `upload(file, signal)` function that returns your stored image URL. Pass the signal to your upload transport if it supports cancellation. The extension ignores results whose widget has already been removed.

```js
extensions: [
  StarterKit,
  Image.configure({ inline: true }),
  ...imageUploads(upload),
]
```

The paragraph can hold an inline image between its original words. For a selected text range, the marker goes at its beginning and leaves the text in place. Dropping uses FileHandler’s position. The example accepts PNGs and consumes the matching paste event so clipboard HTML cannot insert a second copy. Pending widgets are local decorations, so saving the document only stores completed images. Reloading during an upload discards its pending state.

In Chromium on Tiptap 3.35.2, a paste containing both PNG and HTML produced one image even after editing two other paragraphs. A failed drop landed at its original word boundary on retry. Removing a pending upload suppressed its late completion, and two pasted files kept their order.

[Tiptap FileHandler](https://tiptap.dev/docs/editor/extensions/functionality/filehandler) · [ProseMirror upload example](https://prosemirror.net/examples/upload/)

## Optional coffee

This example is free. If it saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
