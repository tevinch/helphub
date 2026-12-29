# Hide Colors without rebuilding the BlockNote menu

A document can keep its text and background colors even if the drag handle menu hides the color picker. The checkbox in this demo turns the picker back on without changing the editor schema or recreating the editor.

## Use it in an existing editor

Copy [menu.jsx](./menu.jsx). Mount one [side menu controller](https://www.blocknotejs.org/docs/react/components/side-menu) inside your view and pass a boolean from your settings.

```jsx
<BlockNoteView editor={editor} editable={canEdit} sideMenu={false}>
  <ConfiguredSideMenu showColors={settings.showBlockColors} />
</BlockNoteView>
```

`sideMenu={false}` prevents a second, unfiltered menu from appearing. Keep any unrelated toolbar or slash menu children you already use. The setting only affects this menu. Enforce editing permissions independently.

With the setting off, `FilteredMenu` renders the original `DragHandleMenu` under a local `ComponentsContext`. Its dropdown receives the default items. The filter walks React fragments and skips only elements whose type is `BlockColorsItem`. It keeps the other children, their order and their labels. Restoring the original context inside the dropdown leaves nested menus alone.

## Try it

With Node 24, run `npm install` and `npm run dev`. The demo starts with red text. Turn on Colors, change the text to blue in the drag handle menu and turn Colors off again. The paragraph should stay blue. The table menu still offers header actions.

For a repeatable check, run `npx playwright install chromium` and `npm test`. The browser test changes the color twice, toggles a table header, deletes a separate draft block and verifies read-only behavior.

This uses exported components and depends on how BlockNote currently renders its defaults. It worked with the Mantine view in BlockNote 0.58.0 and 0.59.0. Rerun the check after upgrading. If the item moves inside a different component or two copies of `@blocknote/react` supply different component identities, Colors could reappear. A keyed list from the library would avoid that dependency.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
