# Save an Excalidraw drawing as a one-page PDF

If you already have a PNG, open it in desktop Chrome. Press **Ctrl+P** or **⌘P**, choose **Save as PDF**, and check all four edges in the preview before saving.

To make a new export in the free editor, open **Menu → Export image**. Select **Only selected** if you want just part of the canvas. For light lettering on a dark canvas, include **Background**. Pick **PNG** at a larger scale for a sharper print, or **SVG** to keep the shapes scalable as you resize. Keep your editable `.excalidraw` file separately.

## When the drawing gets cut off

Printing a large SVG directly can crop one end or split a tall drawing across sheets. To fit the whole image on one page, use [print-sheet.html](print-sheet.html). That single file works offline.

1. Open the file above on GitHub and use **Download raw file**. Open the saved HTML in desktop Chrome.
2. Choose your exported SVG or PNG. Check that its text, images and background look right.
3. Pick **A4** or **Letter** for standard paper. **Match drawing** trims surrounding whitespace by requesting a custom page shape. The long side is 297 mm and the short side is at least 25 mm.
4. Click **Print** and choose **Save as PDF**. Leave the scale at its default, turn off headers and footers if shown, and verify that the preview has one page. If the print dialog overrides custom sizes, use standard paper and match the preview orientation.

The sheet displays the export as an image, preserves its proportions, and leaves a small border. It makes a visual copy of a single drawing. Links and editable objects do not carry over. If a font or an image in your SVG looks different, use the PNG export. [Excalidraw+](https://plus.excalidraw.com/pricing) also offers direct PDF export for frames.

## Reproduce the check

Only the test needs Node 24 and Poppler (`pdfinfo` and `pdftoppm` on the path). Run these commands in this folder.

```sh
npm install --ignore-scripts
npx playwright install chromium
npm run check
```

[The fixture](fixture.html) uses the [Excalidraw export utilities](https://plus.excalidraw.com/docs/sdk/excalidraw/api/utils/export) from version 0.18.1 to produce 1886 × 266 and 266 × 1886 drawings in both formats. [The check](check.mjs) loads the local sheet offline, checks that the button calls print, then uses Chromium's PDF output with CSS page sizing. It renders all 12 PDFs and checks page count, dimensions, both colored squares and the marks from the center label. It also checks that an unreadable image clears the preview. The PDFs remain in a new `print-test-*` folder for inspection. System print dialogs and physical printers are outside this check.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
