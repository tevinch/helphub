# Enlarge article text in Obsidian Web Clipper Reader

You can keep your normal browser zoom and hide the chapter list, or stay at half zoom and make just the article text larger. The Reader size buttons still work.

## Set it up

1. In Web Clipper settings, go to **Reader → Typography → Base font size**. Try 24 to start.
2. Scroll down to **Advanced → Custom CSS**. Append [reader.css](reader.css) below your existing rules. The first rule multiplies the base size. The second hides the chapter list on the left. Leave out the second rule if you use that list.
3. Pick a multiplier from the table below. Give the extension a moment to save. If the article is already open, leave Reader, reload the original page and reopen Reader.
4. Open Reader’s settings on the article and try the smaller and larger text buttons. The control still displays the base size, so the maximum shown is 24.

| Browser zoom | Multiplier | Paragraph at base 24 | One step smaller |
| --- | --- | --- | --- |
| 100% | `1.5` | 36 CSS px | 34.5 CSS px |
| 50% | `2` | 48 CSS px | 46 CSS px |

These are two choices. The snippet does not detect zoom. To use the second row, change `* 1.5` to `* 2`. At half zoom, 48 CSS pixels look about as large as 24 at normal zoom. This rule replaces Reader’s small viewport-based adjustment for the article text.

## Undo or adjust

Remove just the outline rule to bring the chapter list back. Remove both rules to restore Reader’s usual sizing. Reload the article and reopen Reader after changing the CSS.

I checked [Web Clipper 1.8.6](https://github.com/obsidianmd/obsidian-clipper/releases/tag/1.8.6) in Chromium on a sample article. Both sizes in each row matched the paragraph’s computed style. A separate letter-spacing rule survived, the toolbar control stayed at 16 CSS pixels, and exiting Reader restored the original page’s 17 CSS pixel text at its previous zoom. The selectors and `--font-text-size` are specific to this Reader implementation. If a later version changes them, remove the snippet and check the defaults first.

## Optional coffee

If this helped you read more comfortably, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
