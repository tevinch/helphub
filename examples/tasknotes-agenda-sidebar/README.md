# Give an Agenda task’s time range its own sidebar row

This Obsidian CSS snippet keeps the full time range, recurrence icon and details icon together beneath the title of a timed TaskNotes task. The visible attachment links and custom fields move to the next row. Its selectors apply to Agenda task cards in the right sidebar.

## Enable the snippet

1. In desktop Obsidian, open **Settings → Appearance → CSS snippets**, then choose **Open snippets folder**.
2. Save **agenda-sidebar.css** there. Back in Settings, click **Reload snippets** and switch on **agenda-sidebar**.
3. Open **TaskNotes: Open Agenda View** from the command palette and move the Agenda tab into the right sidebar. Open a scheduled task with a duration, then check its row.

For a quick check, create a task scheduled for 11:30 with a 120-minute estimate. Give it a daily recurrence, a few words of details, a linked attachment and a custom property. Include the attachment and custom property in the Agenda view’s displayed properties. The task should have its title first, the 11:30–13:30 range and indicators below, then the attachment and property. You can toggle the snippet off to restore the original layout.

The example was checked on macOS with Obsidian 1.15.1 and TaskNotes 5.2.0 at right-sidebar widths of 300, 350 and 400 pixels. At all three widths the time and both indicators occupied one row, and a linked note and a custom field occupied the next. The linked note opened. The same Agenda in the main pane kept its original layout, and toggling the snippet off restored the original sidebar measurements. This targets TaskNotes' timed task cards; external calendar feeds can render different markup.

[Obsidian CSS snippets](https://obsidian.md/help/snippets) · [TaskNotes Agenda view](https://tasknotes.dev/obsidian/views/agenda-view/)

## Use the same layout in the main pane and sidebar

For both panes, switch off **agenda-sidebar** and enable [agenda-rows.css](agenda-rows.css) instead. This version uses flat selectors for TaskNotes calendar task lists. On macOS with Obsidian 1.15.1 and TaskNotes 5.2.0, the same recurring 11:30–13:30 task showed its attachment and custom field below the time and controls in both panes. A [Windows user confirmed the layout](https://github.com/callumalpass/tasknotes/discussions/2664#discussioncomment-20307350) for both new and existing Markdown tasks.

After upgrading, try the same task at your usual sidebar width with the snippet off. If the time and badges still share a line with properties, re-enable **agenda-rows**. The [same user reported needing it on 5.3.0 and 5.3.1](https://github.com/callumalpass/tasknotes/discussions/2664#discussioncomment-20959250) even after updating the default views. This is a report from one setup.

If enabling the snippet has no visible effect, temporarily add the rule below. An orange outline around the actual time means this selector matches the row. The layout can still work without this outline. If the layout is unchanged too, check that Obsidian lists and enables the `.css` file and whether the row is a Markdown task or an event from a calendar feed. Remove the diagnostic line after checking.

```css
.tn-calendar-list-time { outline: 2px dashed orange !important; }
```

## Optional coffee

This example is free. If it saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
