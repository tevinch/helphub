# Keep a web address visible in a printed Trilium note

Trilium’s **Text** link can show either a page name or the address. For a note you plan to print or share as an image, enter the URL in both fields. You can do this for individual links while keeping descriptive titles elsewhere in the same note.

1. In a text note, place the cursor where the link belongs and open the link dialog from the toolbar, or use **Ctrl+K** (**Cmd+K** on macOS).
2. Choose **Web page**. Enter the full URL under **Address (URL)**, then put that same URL in **Link title**. This also works if Trilium has already filled the title with the page name.
3. Select **Text**, then **Insert link**. For an existing text link, place the cursor within it, open the link dialog, change **Link title** and choose **Save link**.
4. Open the note menu and select **Print/export to PDF…**. The printed page and a screenshot of the note will both show the URL as text.

## Example

| Address (URL) | Link title | What the reader sees |
| --- | --- | --- |
| `https://github.com/TriliumNext` | `https://github.com/TriliumNext` | https://github.com/TriliumNext |
| `https://github.com/TriliumNext` | `Project home` | Project home |

In Trilium Notes 0.108.0 on macOS, these two links kept the same destination after reopening the note. The desktop print preview produced a one-page PDF with the full address on the first line and **Project home** on the second. To use addresses by default, turn off **Options → Text Notes → Features → Automatically retrieve titles for text links**, then leave **Link title** empty for new links.

[Trilium’s external link guide](https://github.com/TriliumNext/Trilium/blob/v0.108.0/docs/User%20Guide/User%20Guide/Note%20Types/Text/Links/External%20links.md)

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
