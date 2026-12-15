# Dim PDF pages in Firefox

Use **Brightness** to lower the glare on a white PDF, or switch on **Dark pages** for light text on a dark background. The PDF.js toolbar and the rest of the browser keep their normal colors. Both controls work while reading, including after a zoom or page change.

This is a **separate local reader** built around the [official PDF.js generic viewer](https://mozilla.github.io/pdf.js/getting_started/). It doesn't change Firefox's built-in viewer or any browser preference. It works best with text documents. Dark mode also inverts photos and changes chart colors. Use **Reset** for color-sensitive work.

## Set up once

1. Make an empty folder. Save [index.html](index.html) and [paper.css](paper.css) in it. Use the raw download for each file.
2. Download [pdfjs-6.5.438-dist.zip from Mozilla's release](https://github.com/mozilla/pdf.js/releases/tag/v6.5.438). Extract the ZIP into a subfolder named `dist`. Keep all its files together. Check these paths to avoid an extra nested folder.

   ```text
   index.html
   paper.css
   dist/
     build/pdf.mjs
     web/viewer.html
     ...other files from the release
   ```

3. In the folder containing `index.html`, run a local server. Keep your documents elsewhere.

   ```sh
   python3 -m http.server 8765 --bind 127.0.0.1
   ```

   On Windows, use `py -m http.server 8765 --bind 127.0.0.1` if your Python launcher is `py`.

4. Open [the local reader](http://127.0.0.1:8765/) in Firefox. Choose **Open PDF** and select a local file. Leave the server running while you read. Press Ctrl+C in the terminal when finished.

## Try it

Set brightness to 60% with the keyboard or the slider. Turn on **Dark pages**, zoom in, then jump to a different page. Uncheck **Dark pages** to return to dimmed paper. Choose **Reset** to restore normal colors. Settings last for the current tab session until reload.

The small stylesheet targets `#viewer .page` inside the same-origin viewer. PDF.js still supplies file selection, rendering, text selection and navigation. New pages inherit the current filter. This uses the viewer's markup and file input in 6.5.438, so check both when upgrading. The CSS only applies to screen media. It cannot recolor specific objects or choose text and background colors independently.

## What I checked

In a scripted Firefox 162.0 run with the official 6.5.438 build, a white area measured RGB (255, 255, 255) at full brightness, (153, 153, 153) at 60%, and (0, 0, 0) in dark mode. The text remained visible after zooming and navigating to page 3. The zoom button image stayed identical, a second file kept the dimmed setting, and Reset restored full brightness. I also checked a 375-pixel viewport. The source PDF's checksum stayed the same.

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
