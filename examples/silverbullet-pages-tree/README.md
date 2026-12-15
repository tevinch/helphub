# Browse just the pages in a SilverBullet space

Keep images, PDFs and other attachments beside your notes. This sidebar builds a tree from indexed pages alone. A folder appears if it leads to a visible page. An empty folder or one containing only attachments drops out.

## Open the page tree

1. Create a page named `Library/Pages Only` and paste the raw Markdown from [Pages Only.md](Pages%20Only.md), including the Space Lua fence. If you sync files directly, put the file in the space’s `Library` folder instead.
2. Once that page is available, run **System: Reload**. Open the command palette and choose **Navigate: Pages Only**.
3. Expand a folder with **Right**, move with **Up** or **Down**, and press **Enter** to open a note. If the folder is itself a page, use **Enter** for the page and **Right** for its children.
4. Run **Navigate: Tree** whenever you want the normal file view back. Remove the library page you added and reload to uninstall the command.

## What changes

The [custom view](https://github.com/silverbulletmd/silverbullet/blob/3.0.1/docs/Reference/API/view.md) takes its rows from `index.pages()`. It uses the page paths for nesting and filters them with SilverBullet’s fuzzy search. It sorts by name and shows up to 500 filtered matches. You can adjust `presentation.limit` for larger searches.

This is a separate navigation view. It excludes the Library and skips pages marked with `pageDecoration.hide` or `pageDecoration.tree.hide`. It also reads `[hide: true]` on a page or ancestor in the standard nested list in `Library/Space Tree Outline`. It leaves manual ordering, icons and file operations to the built-in tree. The [view API](https://github.com/silverbulletmd/silverbullet/blob/3.0.1/docs/Reference/API/view.md) is experimental, so check the snippet again after upgrades.

## Check it in a mixed folder

Try a folder with a note and an attached image. The note should be present in **Pages Only**, the image absent even when you search for its filename. Both should appear again in **Tree**.

In a browser check with SilverBullet 3.0.1, the sidebar omitted root and nested attachments and respected hidden entries. Keyboard navigation opened the 202nd page of a folder and the 235th with a filter. Switching back to the built-in tree opened the original text attachment. The space files and outline were unchanged.

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
