# Give an Agenda task’s time range its own sidebar row

This Obsidian CSS snippet keeps the full time range, recurrence icon and details icon together beneath the title of a timed TaskNotes task. The visible attachment links and custom fields move to the next row. Its selectors apply to Agenda task cards in the right sidebar.

## Enable the snippet

1. In desktop Obsidian, open **Settings → Appearance → CSS snippets**, then choose **Open snippets folder**.
2. Save **agenda-sidebar.css** there. Back in Settings, click **Reload snippets** and switch on **agenda-sidebar**.
3. Open **TaskNotes: Open Agenda View** from the command palette and move the Agenda tab into the right sidebar. Open a scheduled task with a duration, then check its row.

For a quick check, create a task scheduled for 11:30 with a 120-minute estimate. Give it a daily recurrence, a few words of details, a linked attachment and a custom property. Include the attachment and custom property in the Agenda view’s displayed properties. The task should have its title first, the 11:30–13:30 range and indicators below, then the attachment and property. You can toggle the snippet off to restore the original layout.

The example was checked on macOS with Obsidian 1.15.1 and TaskNotes 5.2.0 at right-sidebar widths of 300, 350 and 400 pixels. At all three widths the time and both indicators occupied one row, and a linked note and a custom field occupied the next. The linked note opened. The same Agenda in the main pane kept its original layout, and toggling the snippet off restored the original sidebar measurements. This targets TaskNotes' timed task cards; external calendar feeds can render different markup.

[Obsidian CSS snippets](https://obsidian.md/help/snippets) · [TaskNotes Agenda view](https://tasknotes.dev/obsidian/views/agenda-view/)

## Optional coffee

This example is free. If it saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
