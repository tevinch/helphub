# Jump to the right collaborator in Tiptap

Two tabs can have the same display name and color. Use the numeric key from `provider.awareness.getStates()` for each avatar. It identifies one connection for its lifetime.

## Run the example

Run `npm install` and `npm start`. Open **http://127.0.0.1:8000/?start** once to create a 55-paragraph document. Open **http://127.0.0.1:8000/** in two more tabs in the same browser. All three are named Sam. Select text near the top in one peer and near the bottom in the other. Return to the first tab and click each Sam button. The editor centers the corresponding paragraph. Closing a peer removes its button. The example uses an in-browser channel with no server or account.

## Use it with a provider

`caret.js` contains two independent pieces.

- Pass `caretOptions(provider, profile)` to `CollaborationCaret.configure()` on each client to attach `data-peer-caret` and `data-peer-selection` to its rendered decorations. If you subsequently call `editor.commands.updateUser()`, include `peerId: provider.awareness.clientID` again, because that command replaces the user object.
- Give `revealPeer(editor, provider.awareness, clientId, scrollContainer)` the numeric key from the clicked avatar. It resolves the remote Yjs position against the viewer’s current document before scrolling. The editor’s local selection stays in place. If the peer has blurred the editor, the function uses its most recent selection for the shared field. A peer that has never placed a cursor has no position to show.

This example shares one root field (`default`). For a provider sharing multiple editor fields, look up `lastSelection[field]` for the field you intend to reveal. A raw `cursor` alone does not identify a field. A client ID is temporary and changes on reconnect.

Checked with Tiptap 3.35.2, y-tiptap 3.3.2 and three browser tabs. Two peers shared their name and color. Each rendered its own selection and caret, the three jumps reached paragraphs 7, 45 and 7, and disconnecting one peer removed only its button.

[CollaborationCaret settings](https://tiptap.dev/docs/editor/extensions/functionality/collaboration-caret) · [Yjs awareness](https://docs.yjs.dev/getting-started/adding-awareness)

## Optional coffee

This example is free. If it saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
