# Read long attachment names in TaskNotes

When two filenames begin with the same project name, the distinguishing part often gets hidden by an ellipsis. Let the filename wrap inside its current column. This keeps the attachment controls beside it and also works with long names that have no spaces.

## Use the snippet

1. In Obsidian, open **Settings → Appearance → CSS snippets** and use the folder icon to open the snippets directory.
2. Save [attachment-names.css](attachment-names.css) there as a plain CSS file. Return to Appearance, refresh the list and enable **attachment-names**.
3. Create a task, expand the additional fields if needed, and attach two files that share a long prefix. The final characters should be visible before you save. Save the task and reopen it for editing. The complete names are now clickable.

To revert, switch the snippet off. It leaves the files, links and task properties alone. The change is limited to the attachment list inside TaskNotes dialogs. Other fields keep their current width.

## Check the two kinds of labels

The [attachment field](https://github.com/callumalpass/tasknotes/blob/5.2.0/src/modals/taskModalAttachments.ts) uses a span for a pending import and a button for an existing file. Both have the class `.task-attachment-name`. The button needs enough height for multiple lines as well.

In Obsidian 1.15.1 with TaskNotes 5.2.0 on macOS, I used windows 510, 690 and 1150 pixels wide and these files:

- `RegionalReviewOfAccessibilityAndTypographyBeforePublication-Revision-A.txt`
- `RegionalReviewOfAccessibilityAndTypographyBeforePublication-Revision-B.txt`

At 510 pixels both names fit on three lines each in both dialogs. Saving, reopening and saving again preserved the two links and file contents.

## Widen the two-pane dialog

To make more room for all the fields, append this rule to the same snippet. Change `1200px` to your preferred width.

```css
@media (min-width: 900px) {
  .tasknotes-plugin.minimalist-task-modal.split-layout-enabled > .modal {
    --tn-modal-split-width: 1200px;
  }
}
```

TaskNotes 5.2.0 uses this variable for the expanded two-pane create and edit dialogs. It still limits the dialog to the available space. In a 1440 px window the edit dialog grew from 960 to 1200 px. The left pane grew from 502 to 628 px, enough to fit each name above on two lines. The single-column layout at 690 and 510 px stayed the same. To go back to the original width, remove just this block.

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
