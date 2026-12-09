# Increase the gap between paragraphs in MarkText

Open **Preferences → Theme → Custom CSS** in MarkText 0.24.0. You can also find the setting by searching Preferences for `customCss`. Append this rule below any CSS you already have, then click outside the text box to apply it.

```css
.mu-container > p.mu-paragraph + p.mu-paragraph {
  margin-block-start: 1.5em;
}
```

The rule adds space above a top-level paragraph when the preceding block is also a paragraph. Change `1.5em` to taste. Wrapped lines keep the editor’s line height. Paragraphs inside lists or quotes keep their existing layout. This changes the writing view for documents opened in this installation. Your Markdown files need no extra blank lines or space characters.

## Try it on a note

1. Open [sample.md](sample.md) in MarkText. Look at the first three paragraphs, the wrapped lines in the middle paragraph, and the two list items.
2. Add the rule from [paragraphs.css](paragraphs.css). Compare the two gaps between the first three paragraphs. The spacing immediately after the headings and between the list items should stay the same.
3. Edit the last paragraph, save the note, and reopen it. The normal Markdown paragraph boundaries and your edit remain. To restore your previous appearance, remove just the added rule from Custom CSS.

Checked in the packaged macOS version of MarkText 0.24.0 using a temporary profile. Both paragraph gaps in the sample increased from 8 to 24 CSS pixels with this profile’s font settings. The wrapped paragraph kept its 25.6-pixel line height. An existing custom style and the new gaps survived a restart, and the saved Markdown differed only by the text added to the last paragraph. [MarkText preference reference](https://github.com/marktext/marktext/blob/v0.24.0/packages/website/content/docs/end-user/PREFERENCES.md)

## Optional coffee

The example is free to use. If it saves you time, a coffee is entirely optional:

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
