# Put a table of contents inside a Trilium Markdown note

Trilium’s Outline tab follows the headings in the current note. To make a contents list travel with an exported `.md` file, insert it in the Markdown source. [Field notes](field-notes.md) is a small example exported from Trilium Notes 0.108.1.

## Generate the list

1. Open [outline.html](outline.html) on GitHub, use **Download raw file**, and open the saved file in a browser. The page works offline. It reads the text you paste and makes no network requests.
2. In a **Markdown** note in Trilium, copy the source from the editor pane. Paste it in **Markdown source** on the local page. Leave **Skip first H1 title** checked if the first heading is the document title.
3. Check the outline, then choose **Copy list**. If the browser blocks clipboard access, use Ctrl+C or ⌘C on the selected list.
4. Paste it into the note before the first section, with a blank line on either side. Let Trilium save. Choose **Note actions → Export note** and export the single note as Markdown. Open the file outside Trilium to check the list.

The tool returns only the list. To refresh it after changing headings, paste the current source into the page again and replace just the old **Contents** block. The bold title and list items don’t add headings to the outline.

## Heading formats and links

Use plain headings with one to six `#` signs followed by a space. Skipped levels nest under the nearest parent. Code between matching backtick or tilde fences is ignored. Underlined headings, inline formatting, HTML blocks and headings inside quotes or lists are outside the scope of this small helper.

The default list works as text. Turn on **Add links for GitHub-style headings** if the reader of the exported file creates matching fragments. For example, a second **Case A** becomes `#case-a-1`. Check punctuation and repeated headings in the destination reader. In Trilium use the Outline tab for navigation. The generated links target the exported file.

## Check the export

In Firefox and Trilium Notes 0.108.1, I generated three entries, saved the note and reopened it. I added a second **Case A** and a **Next steps** section, refreshed the list and exported again. The preview showed five entries. Both exports matched the Markdown source exactly, including the introductory paragraph and the fenced examples.

[Trilium’s Markdown note and export documentation](https://github.com/TriliumNext/Trilium/blob/v0.108.1/docs/User%20Guide/User%20Guide/Note%20Types/Markdown.md#exporting)

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
