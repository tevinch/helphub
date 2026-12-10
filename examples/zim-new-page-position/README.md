# Keep neighboring pages visible in Zim’s Page Index

When Zim follows a page, the selected row can end up against the bottom edge of the index. **Page Index Context** asks the tree to leave about two rows below it when more entries follow. It also leaves space above a row at the top so a new subpage’s parent stays visible. Page names, ordering and note contents stay the same.

## Install

1. Save [pageposition.py](pageposition.py) in your Zim user plugins directory. On Linux and macOS the default is `~/.local/share/zim/plugins/`. If you set `XDG_DATA_HOME`, use its `zim/plugins/` subdirectory. Create the folder if needed.
2. Restart Zim. Enable **Page Index** and **Page Index Context** under **Edit → Preferences → Plugins**. In the Page Index settings, keep **Automatically expand sections on open page** enabled if you want the index to follow your navigation.
3. Right-click a page in a long index and choose **New Sub Page**. Save a child and check that its parent remains visible. For a journal entry, choose a date from the Journal calendar, type a line and save it. If the calendar shares the left pane with the Page Index, switch back to the index.

The plugin uses the height of a row in your theme. Rows already away from the edges keep their position. At the beginning or end of the whole tree, GTK can only show the neighbors that exist. Scroll the index as usual between page changes. Disable **Page Index Context** in Preferences to restore the built-in behavior.

On Zim 0.77.2 with GTK 3.24.52, a newly created child had two rows above it, including its parent. A new journal page that previously sat at the bottom showed the next two dated entries after saving and switching back from the calendar. With automatic expansion disabled, opening another page left the index at its previous scroll position.

[Zim’s plugin directory instructions](https://github.com/zim-desktop-wiki/zim-desktop-wiki/blob/0.77.2/PLUGIN_WRITING.md) · [Built-in Page Index](https://github.com/zim-desktop-wiki/zim-desktop-wiki/blob/0.77.2/zim/plugins/pageindex/__init__.py)
## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
