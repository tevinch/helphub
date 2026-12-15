# Insert several PDF backgrounds after the current Xournal++ page

Suppose your notebook shows PDF pages 1, 2, 3 and 4, with notes on each. You need three clean pages after the second one. Save this sequence in a text file, or use [order.txt](order.txt).

```text
4 2 4
```

The new order is **1, 2, 4, 2, 4, 3, 4**. The three inserts use the PDF backgrounds without copying any ink. The notes on the original pages 3 and 4 move with them to positions 6 and 7.

## Install and try it on a copy

1. Save your notebook and keep a backup. Check that its linked PDF contains the pages you want. If you edited the PDF outside Xournal++, reopen the notebook first so it sees the new pages.
2. Put [plugin.ini](PdfOrder/plugin.ini) and [main.lua](PdfOrder/main.lua) together under `plugins/PdfOrder/` in your Xournal++ configuration folder. On a regular Linux install the default path is `~/.config/xournalpp/plugins/PdfOrder/`. See the [plugin guide](https://xournalpp.github.io/guide/plugins/plugins/) for other installations.
3. Restart Xournal++. Look for **PdfOrder** in the Plugin manager. If disabled, enable it and restart.
4. Check that adding a normal page uses a plain template or copies the current background without opening a picker. If your new-page template prompts for a PDF or image each time, switch to a plain template first. The plugin leaves that preference alone.
5. Select the notebook page to insert after. Choose **Insert PDF pages from a list…** in the plugin menu, pick the text file and check the insertion point and order before choosing **Insert**. The view moves to the first insert. Save the new version when satisfied.

## Page numbers and limits

Use physical page positions in the loaded PDF, starting at 1. These can differ from printed labels and from the page numbers in your notebook. Separate numbers with spaces or line breaks. Repeats are welcome. The limit is 100 positions and 4 KiB per list. The list is read as text only.

The plugin checks the whole list with `app.getPageLabel` before adding any pages. Try `1 99 2` with a four-page PDF and the document should stay unchanged. For each valid entry it uses the [Xournal++ Lua API](https://github.com/xournalpp/xournalpp/blob/v1.3.8/plugins/luapi_application.def.lua) to insert a new page, select it and set its PDF background by absolute number. Each insert is a separate action. If the app interrupts a batch, check the pages already inserted before retrying. The plugin never saves the notebook or edits the source PDF.

## Check the result

In a scripted test with Xournal++ 1.3.8 on macOS, I used four differently sized pages marked with four notes. The file chooser and Cancel were exercised in the app. The test called the Insert callback directly for each batch. After the first list, I inserted `3 1` after the new third page. I saved the notebook, reopened it through Xournal++'s PDF export and checked the result.

- The backgrounds were 1, 2, 4, 3, 1, 2, 4, 3, 4 with the corresponding page sizes.
- Notes remained only at positions 1, 2, 8 and 9.
- An out-of-range list between the two runs added no pages.

I also exercised the file chooser and clicked **Insert** using scripted input in the desktop app. In that run, adding the same list after page 1 of the seven-page notebook produced ten pages. The export retained all four original notes.

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
