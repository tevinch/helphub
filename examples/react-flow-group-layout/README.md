# Resize React Flow groups when the root changes

Click a node to move it to the center, with its incoming neighbors on the left and outgoing neighbors on the right. Each group's dimensions come from the children in the current layout, so the groups can grow, shrink or disappear while the canvas stays mounted.

## Run locally

Use Node.js 20 or later and Python 3. The example uses `@xyflow/react@13.0.3`.

```sh
npm ci --ignore-scripts
npm run build
npm start
```

Open `http://127.0.0.1:8080`. Click **item_1**, then **item_11**, then **root**. Repeat the sequence. You can also click any other record to see how the layout handles a side with no neighbors.

## Rebuild the group and its children together

React Flow positions a node with `parentId` relative to that parent's top-left corner with the default node origin. Each group starts its first child at the padding offset, advances by that child's height plus the gap, then uses the final child's bottom edge plus the bottom padding as the group height. The group's `style.width` and `style.height` set its visible box. The center node has no `parentId`. [Example layout](./layout.js) · [Sub Flows](https://reactflow.dev/learn/layouting/sub-flows) · [Node reference](https://reactflow.dev/api-reference/types/node)

Use the same input layout to produce the nodes and edges for a given root. When the root changes, pass React Flow a fresh layout with the same record IDs and the new `parentId`, `position` and `style` values. Keep the source graph separate from the rendered node list, so a measured group size from the previous root cannot feed back into the next layout. `expandParent` controls expansion while dragging. [React Flow props](https://reactflow.dev/api-reference/react-flow)

To diagnose a stale layout, inspect each group's style and the children that currently name it as their parent. Check that the styled height includes the largest child `position.y + height` plus bottom padding. If a layout library gives you absolute positions, subtract the new group's origin from each child's position before assigning its `parentId`. The demo supplies known child dimensions. When content determines a child's size, use its current measured dimensions as layout inputs after measurement. [Measurement hook](https://reactflow.dev/api-reference/hooks/use-nodes-initialized)

## Reproduce a stale group size

Temporarily replace `const height = y - gap + padding` in `layout.js` with `const height = id === 'group-parents' ? 188 : 64`. Rebuild, reload, then click **item_1**. The left group retains its original 188 px height even though it now has one child, and the right group stays at 64 px with two children. Restore the original line and rebuild. The same click now gives the left and right groups heights of 64 px and 126 px. Clicking **item_11** removes the empty left group entirely.

## Optional coffee

If this example saved you some time and you'd like to buy me a coffee, a contribution is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
