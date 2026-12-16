# Give each Nuxt UI tree item its own context actions

Use one [UContextMenu](https://ui.nuxt.com/docs/components/context-menu) around the [tree](https://ui.nuxt.com/docs/components/tree). The row under the pointer can be different from the selection. Keep them separate so a right-click on a sibling leaves the current selection alone.

## Try the example

With Node 24, run these commands in this directory.

```sh
npm install
npx playwright install chromium
npm run build
npm run check
npx vite preview
```

Select **Start**, then right-click the indented **Review** and set it as the initial state. The selection stays on `start` and the initial state becomes `review`. Press Arrow Down, then Shift+F10 to open the menu on the second **Review**. Run that action and the initial state becomes `other`. A branch offers Collapse or Expand instead.

## Adapt it

Copy the pattern in [App.vue](App.vue). Inside an existing Nuxt UI app, keep your own `UApp` and data.

- Give each item a unique, stable ID suitable for a class token, such as `step-17`. Reserve the `state-key-` prefix. Pass the ID to `get-key` and append a marker through the documented item `class` field. The example creates decorated rows without writing to the input. Use the ID to access your own store if you need the original object.
- Put a plain element around `UTree` inside the menu trigger. Resolve the closest tree item in a bubbling `contextmenu` listener on `UTree`. That handler runs before the event reaches the trigger. Stop propagation on disabled or empty hits. On a valid row let the trigger open the menu at the pointer.
- Build the actions from the resolved item. Do not use the previously selected item to choose which record to change. The example restores focus to the invoking row. If an action deletes that row, choose a surviving focus target instead.

No tree slots are replaced. This uses the v4.13.3 default renderer where the class and `role="treeitem"` appear on the same element. Recheck that assumption if you replace the renderer or upgrade. This covers a normal, non-virtualized tree in a Vue client build. The pointer handler also records a touch target before long press, but the checks cover a mouse and keyboard only.

[check.mjs](check.mjs) exercises the production build, including the two same-named leaves, a branch icon, disabled states, menu actions, Escape, focus restoration, keyboard expansion and subsequent selection. It checks roles and selection state in the browser. Screen-reader behavior still needs testing on the target platform.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
