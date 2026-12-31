# Move an open JupyterLab tab relative to another

An extension can register two commands once. After activation the caller only needs the command registry. The widget, editor and in-memory document stay open throughout a move.

## Add the plugin

Use [tabs.js](tabs.js) in a JavaScript frontend extension you can build and install for JupyterLab 4.7.0. For example, put the file beside your existing entry module and include it in the exported plugins:

```js
import liveTabs from './tabs.js';

// Keep your existing plugin in the array.
export default [existingPlugin, liveTabs];
```

If this is your only plugin, export `liveTabs` by itself. Rebuild and reload the extension as usual. See [JupyterLab’s extension guide](https://jupyterlab.readthedocs.io/en/stable/extension/extension_dev.html). These are local commands. A registry-only caller needs someone with extension access to install them first.

## Use just the registry

Open two files named `notes.txt` and `results.txt` and run this from a caller with access to `commands` after the workspace has restored:

```js
const tabs = await commands.execute('live-tabs:list');
const source = tabs.find(t => t.path === 'notes.txt');
const target = tabs.find(t => t.path === 'results.txt');

if (source && target) {
  const moved = await commands.execute('live-tabs:move', {
    id: source.id, ref: target.id, mode: 'split-right'
  });
  console.log(moved, await commands.execute('live-tabs:list'));
}
```

Each row has an ID, label, document path (null for a widget without a document), pane, zero-based tab index and selected state. The pane is the sequence of split axes and child indexes from the root. Horizontal indexes run left to right, vertical indexes top to bottom. Use IDs from the current session. Two views can have the same path.

The modes are `split-left`, `split-right`, `split-top`, `split-bottom`, `tab-before` and `tab-after`. The result reports whether pane or tab positions changed. An unknown ID, a self-reference or an invalid mode returns false. In single-document mode the list is empty and moves return false.

For splits and cross-pane moves the plugin passes the existing widget to `shell.add`. JupyterLab’s configured placement rules still apply. Check the returned layout if you use overrides. In one tab bar the plugin computes the destination index with the source removed, then uses `insertTab` directly. This keeps A immediately after B in a row of A, B, C.

## Run the browser check

Use a disposable JupyterLab workspace with the default text editor and no open documents. The check edits the first test document and changes the layout. Create three plain text files with no trailing newline:

```sh
printf 'original a' > a.txt
printf 'original b' > b.txt
printf 'original c' > c.txt
```

From your extension test code, import `verify` from [verify.js](verify.js), wait for `app.restored`, then call `await verify(app)` after the plugin has activated. The check exercises all six modes twice. It inspects the actual split rectangles, tab order, original widget identity, editor text and dirty model. It also tries stale IDs, an unchanged order, a bad mode and single-document mode.

Tested with a local JupyterLab 4.7.0 server and scripted Chromium. The test registered the plugin in the running application. It did not build a distributable extension.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
