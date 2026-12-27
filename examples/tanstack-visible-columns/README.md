# Keep at least one data column in a TanStack Table picker

With Name, City, Role and a fixed Actions column, hiding all optional columns can leave two rows of identical View labels. Locking Name solves that but prevents someone from choosing City alone.

This example lets the reader choose which data column stays visible. It works with TanStack Table Core 9.3.8. All the logic lives in the application.

## Try it

Use Node 24 in this directory.

```sh
npm ci --ignore-scripts
npm test
npm run dev
```

Open the local URL. Hide Name and the picker protects Role. Show City and Role becomes available to hide. Hide Role, then choose **Keep minimum**. The table still shows Leeds and Lima. **Show all** brings back all three data columns.

## Where the rule belongs

1. [table.js](./table.js) supplies a writable visibility atom and routes `onColumnVisibilityChange` through one guard. This covers `toggleVisibility`, group changes, `toggleAllColumnsVisible(false)` and `setColumnVisibility`. Pass saved preferences through the same guard before rendering.
2. [minimum.js](./minimum.js) counts hideable **leaf** columns. Use `meta: { utility: true }` to exclude a hideable utility column. Locked columns keep their previous visibility, including any deliberately hidden ones. This choice makes the minimum a count of adjustable data fields. A permanently visible data column does not count here either.
3. [index.html](./index.html) uses the same set of leaves to disable the last checked boxes. Unchecked data columns stay available. The table's own `getCanHide()` continues to express its configured permission. It has no knowledge of this application rule.

The bulk operation keeps requested visible columns first, then already visible choices in leaf order. If a saved layout starts below the minimum, it fills the remaining slots from other eligible columns. Set `minimum: 2` in `makeTable` to protect two, or `0` for no minimum. If there are too few eligible leaves, all of them stay visible.

The example assumes fixed columns, order and permissions. Rebuild the policy and normalize the current state whenever those change. A direct write to the backing atom would bypass the guard. A visibility preference is not an access control.

See the [v9 visibility guide](https://tanstack.com/table/latest/docs/framework/react/guide/column-visibility) for the same table options with React.

## Checks

Five Node tests check actual row cells and picker state, group and bulk changes, reset, saved preferences, locked leaves, optional utilities and disabled hiding. In scripted Chromium 159 and Firefox 159 runs, mouse and keyboard changes kept both rows aligned with the selected headers. Removing the update guard caused three of the five Node tests to fail.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
