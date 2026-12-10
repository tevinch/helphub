# Hide the boxed C beside New in TaskNotes

The C beside **New** is a keyboard hint. This Obsidian CSS snippet hides it in Task List toolbars. The button, its accessible name and the keyboard shortcut remain available.

1. Open **Settings → Appearance → CSS snippets** and use the folder button.
2. Save [list-toolbar-hints.css](./list-toolbar-hints.css) in that folder. Reload the snippets list and enable **list-toolbar-hints**.
3. Open a TaskNotes Task List. Click a task card to focus the list and press **C**. Enter a title and save the task. You can also click **New** to create another task.

The selector targets the keycap inside the New button. Other controls, including the shortcut hints in the creation dialog, keep their usual appearance. Disable the snippet to show C again wherever TaskNotes displays it by default.

Tested in Obsidian 1.15.1 with TaskNotes 5.2.0 on macOS. Both pressing C and clicking New created separate, saved task notes with the snippet enabled. Disabling it restored the original keycap.

[Obsidian CSS snippets](https://obsidian.md/help/snippets) · [TaskNotes toolbar source in 5.2.0](https://github.com/callumalpass/tasknotes/blob/5.2.0/src/bases/basesToolbar.ts)

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
