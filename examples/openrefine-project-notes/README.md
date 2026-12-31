# Keep a note and a facet link in OpenRefine

Open **Notes** beside **Permalink** on a project. Write why you flagged those rows, choose **Append current permalink**, then **Save notes**. Next time, open Notes and copy the saved URL into the address bar to restore the filters.

This small [OpenRefine extension](https://openrefine.org/docs/technical-reference/writing-extensions) stores text in a separate field, `customMetadata.projectNotes`. The Open Project table still shows your original Description. It fetches the custom metadata too, so large notes can still add to the response size.

If you used the earlier version, replace the module while OpenRefine is stopped, restart and refresh the page. Copy any notes you want to keep from Description to Notes. Check the saved text before shortening Description yourself. The extension never moves or deletes the old text.

## Install on 3.10.1

1. From OpenRefine's start page, open the workspace directory. Quit OpenRefine.
2. Copy this example's `module` directory into `extensions/project-notes/` inside the workspace. You should have `extensions/project-notes/module/MOD-INF/controller.js`.
3. Start OpenRefine again and open a project. Try the steps above on a sample first.

## What the link preserves

- The button uses OpenRefine's built-in permalink for the current facet settings. It captures them **when you press the button**. There is no automatic log of edits. A link re-applies those filters to current data, so changed data can give a different result.
- The URL includes a local server address, project ID and filter values. It may stop working if the project moves. The notes travel with project metadata. Leave out sensitive information and check notes before sharing projects.
- OpenRefine writes the whole Custom Metadata object. The editor preserves other keys and checks for changes to the object just before saving. It reads the note back to confirm the write. This check cannot prevent two simultaneous writes. Use one editor at a time. If a save is uncertain, copy the draft before closing.
- The example uses the 3.10.1 project toolbar, metadata commands and permalink function. Use a recent browser with JSON reviver source support. If a number would change representation or an existing projectNotes value is not text, the editor refuses to open. Check these integration points again after an upgrade.

## Reproduce the browser check

With the extension installed in a **disposable** 3.10.1 workspace on the default port, run the following from this folder with Node 24. The test creates and leaves two sample projects.

```sh
npm install --no-save --ignore-scripts playwright@1.65.0
npx playwright install chromium
NOTES_TEST_PORT=3333 node verify.cjs
```

The check flags Oslo, filters first by team and then by city, adds a note after existing text and restarts Chromium. Opening the stored link must show the one flagged Oslo row. It checks that a 600-line note stays out of the project list cells and that the short description and nested custom data survive. It also checks canceling, clearing, project isolation and conflicts with another note or metadata edit.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
