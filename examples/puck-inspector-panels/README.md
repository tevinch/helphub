# Switch right panels without mixing Puck’s field tabs

Select **Oak**, then switch between **Inspector** and **Interactions**. Inspector keeps Puck’s breadcrumb and its native **Content** and **Layout** tabs. Interactions has a separate heading and an editable **On click** field. Switching back returns to the selected field tab.

## Run the example

In a React 19 app with TypeScript, install `npm install @puckeditor/core@0.24.3`. Copy [Editor.tsx](./Editor.tsx), [RightPanels.tsx](./RightPanels.tsx) and [right-panels.css](./right-panels.css) into one folder and render `<Editor />`. The example imports Puck’s stylesheet. If your app already imports one, keep just one copy.

1. Select **Oak** inside the group. Edit **Card title** under **Content** and **Spacing** under **Layout**.
2. Open **Interactions**. The heading uses the revised title. Edit **On click**, then return to **Inspector**. **Layout** should still be selected.
3. Resize the right panel, close and reopen it, and select **Ash**. Its **On click** field is read-only. Return to **Inspector** and click **Group** in the breadcrumb to select the parent.
4. Choose **Publish** to see the document below the editor. This demo only shows a local snapshot. The three edits belong to the first card and the other card retains its original values.

## How the two levels stay separate

Puck gives every `FieldTab` inside one `Puck.Fields` the same selection state, including tabs registered inside [`overrides.fields`](https://puckeditor.com/docs/editor/api-reference/overrides/fields). Reserve those tabs for the component’s `renderFields`. The outer switch uses two ordinary buttons with `aria-pressed` and local React state. Selecting a different card resets that switch by keying it to the card ID.

The field override keeps rendering `children`, even when Inspector is hidden. That keeps Content and Layout registered. The separate panel renders Puck’s own `fields.action`, so edits and field permissions still go through Puck. In your own config, change the component type, title and action field names to match your block. Leave the action field out of its `renderFields` to avoid rendering it twice.

## Where the workaround depends on Puck’s layout

Puck 0.24.2 and 0.24.3 render the breadcrumb and the field tab bar above the override. To put the switch above both, the example inserts one empty mount before the desktop fields section and renders into it through a React portal. The CSS hides just the adjacent section while Interactions is open. No Puck elements are moved. The mount is removed on unmount.

This placement depends on the desktop section having a heading followed by the fields form’s container. It also uses CSS `:has()` and Puck’s 638px breakpoint. The mobile **Fields** panel shows the action inline. If you move Fields to the left rail or change Puck versions, check the layout assumptions in `RightPanels.tsx` before adopting it. The default right sidebar is the target here.

Checked in Chromium with React 19.3.1 and both Puck versions, using a standalone React app. The checks covered keyboard switches, resize from 289 to 379 pixels, hiding and reopening the sidebar, parent selection, read-only fields and the complete published document. At a 390px viewport the mobile Fields panel could edit the action, and the change survived a return to the desktop layout.

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
