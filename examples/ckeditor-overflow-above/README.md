# Open CKEditor 5’s overflow menu above a bottom toolbar

When a narrow editor groups buttons under **Show more items**, the menu normally opens below the toolbar. If that toolbar sits under the document, set just the overflow dropdown to open upward. The editor still decides which buttons fit.

## Use it in your editor

Copy [overflow.js](overflow.js) into an app using the same `ckeditor5` package as your editor. Call the helper once after creation, before opening the menu.

```js
import { openOverflowAbove } from './overflow.js'

openOverflowAbove(editor.ui.view.toolbar)
```

Keep automatic grouping on. With the [standard toolbar](https://ckeditor.com/docs/ckeditor5/latest/api/module_ui_toolbar_toolbarview-ToolbarView.html#member-children), regular dropdowns like Heading sit inside the items view. The overflow dropdown is a **direct child** of the toolbar, beside the items view. Looking through `toolbar.items` misses it.

The helper visits existing children and listens for additions, including the first time a wide editor becomes narrow. It sets [panelPosition](https://ckeditor.com/docs/ckeditor5/latest/api/module_ui_dropdown_dropdownview-DropdownView.html#member-panelPosition) to `nw` for left-to-right interfaces and `ne` for right-to-left interfaces. The listener belongs to the toolbar and follows its lifetime.

These are fixed directions. Leave room above the toolbar. If you add your own dropdowns directly to `toolbar.children`, narrow the check in `setPosition` first. This example assumes only the standard overflow dropdown lives at that level. Recheck the structure after upgrading.

## Run the example

Use Node 24. The local demo uses CKEditor 5 version 49.3.1 with its GPL option. Keep your own application's license configuration.

```sh
npm install
npx playwright install chromium
npm run build
npm run check
npx vite preview
```

Select a word, click the three dots, then click Bold. Toggle the width twice and try again. Use the direction links to compare English and Arabic. Append `?default` to see the original behavior or `?late` to apply the change after the toolbar is visible.

[check.mjs](check.mjs) measures the open panel against its button, applies Bold to two different words across a resize, and checks that Heading still opens downward. It exercises both directions with the original behavior and with the helper installed at startup or after overflow appears.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
