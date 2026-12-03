# Arrow-key navigation for nested Inquirer menus

Use Right to open a folder, Left to go back, and Enter to choose an action. The parent menu remembers which folder you opened, so you can continue from the same place without adding a Back item to each level.

## Try it

In this directory, with Node 22.13 or later on a supported release line and npm:

```sh
npm ci
npm start
```

Press Down twice to highlight **Workspace**, then press Right twice to reach **Output**. Press Left to return to **Workspace**, with **Output** still highlighted. Press Enter to reopen it, Down to highlight **Write Markdown**, and Enter again. The demo prints `Selected: write-markdown`.

## Use it in your CLI

Copy `nested-select.mjs` and install `@inquirer/core@12.1.1`. Each row has a label and either a leaf value or a nonempty list of children. The returned value is the selected leaf's `value`.

```js
import { nestedSelect } from './nested-select.mjs';

const action = await nestedSelect({
  title: 'Workspace',
  choices: [
    {
      label: 'Export',
      children: [
        { label: 'Preview', value: 'preview' },
        { label: 'Write Markdown', value: 'write-markdown' },
      ],
    },
    { label: 'Settings', value: 'settings' },
  ],
  pageSize: 7,
  loop: false,
});

console.log(action);
```

- Up and Down move through the list. Add `disabled: true` to keep a row visible and focusable while preventing selection.
- Right opens an enabled folder. Left at the root and Right on a leaf leave the prompt open.
- Enter opens a folder or returns the value of an enabled leaf.
- The default `loop: true` lets Up and Down wrap. The optional second argument accepts an Inquirer context, such as `{ signal }` or custom terminal streams. The prompt clears each completed level before opening the next.

This is a custom prompt using [Inquirer's public hooks](https://github.com/SBoudrias/Inquirer.js/tree/main/packages/core#hooks). Use `nestedSelect` where you need folder navigation and keep the regular `select` for flat menus, including its type-to-search behavior. `npm start -- --flat` runs the regular selector shipped with the demo.

Verified in a pseudoterminal on Node 24.22.3 with Inquirer Core 12.1.1 and Select 5.3.1. The check covered opening and revisiting folders, selection, disabled rows, page boundaries, Ctrl+C, and restoration of terminal settings.

## Optional coffee

If this example saved you time and you'd like to buy me a coffee, a contribution is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
