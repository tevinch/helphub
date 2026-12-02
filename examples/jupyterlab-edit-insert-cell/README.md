# Add Insert Cell Below to JupyterLab's Edit menu

JupyterLab already provides the `notebook:insert-cell-below` command. You can put it in **Edit** through Main Menu settings.

1. Open **Settings → Settings Editor → JSON Settings Editor**. In the Advanced Settings Editor tab, select **Main Menu**.
2. Add the setting below to **User Preferences**. If your preferences already contain a `jp-mainmenu-edit` entry, add the new item to its existing `items` array and keep the rest of your preferences. If that command is already in `items`, update that entry.
3. Click **Save User Settings** and reload JupyterLab. Select a notebook cell and choose **Edit → Insert Cell Below**. A blank code cell appears immediately after the selected cell.

```json
{
  "menus": [
    {
      "id": "jp-mainmenu-edit",
      "items": [
        { "command": "notebook:insert-cell-below", "rank": 5.5 }
      ]
    }
  ]
}
```

[Download or copy the JSON](main-menu.json). On JupyterLab 4.6.6, rank `5.5` puts the item after the clipboard commands at rank 5 and before **Delete Cell** at rank 6. The settings merge with the stock menu, so you only need to supply the entry you want to add. To undo the customization, remove that entry, save and reload.

Checked in JupyterLab 4.6.6 with Chrome. In a notebook with existing content, the menu command inserted blank cells below two different selections. The original cells and their outputs were still present after saving and reopening.

[JupyterLab menu customization](https://jupyterlab.readthedocs.io/en/stable/user/interface_customization.html#menu-bar) · [JupyterLab 4.6.6 notebook menu defaults](https://github.com/jupyterlab/jupyterlab/blob/v4.6.6/packages/notebook-extension/schema/tracker.json#L22-L68)

## Optional coffee

If this example saved you some time and you'd like to buy me a coffee, a contribution is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
