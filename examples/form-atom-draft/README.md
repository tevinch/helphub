# Keep applied filters in an atom and edits in TanStack Form

A query can recur in browser history. A stable key identifies the query, but it cannot tell you who put that query in the atom. In this example every writer publishes a fresh immutable object. The form recognizes the exact object it wrote once, even when another source later repeats the same values.

```js
import { createAtom } from '@tanstack/store'
import { openDraft } from './draft.mjs'

const applied = createAtom({ query: '', sort: 'newest' })
const desktop = openDraft(applied, { live: true, delay: 250 })
desktop.fields.query.handleChange('ink') // submits after a quiet interval
// On navigation or hydration, publish a fresh value.
applied.set({ query: 'pen', sort: 'oldest' })
desktop.close() // cancel timers, detach, unmount

const drawer = openDraft(applied, { outside: 'keep-edits' })
drawer.fields.query.handleChange('paper')
await drawer.apply() // uses handleSubmit
drawer.fields.query.handleChange('uncommitted')
drawer.discard() // query is "paper" again
drawer.close()
```

Use [draft.mjs](draft.mjs) with one mounted controller per form. Bind inputs to its fields. Wire the drawer’s Cancel action to `discard`, and have other writers update `applied`. Persist the value of that atom alone. The example has no storage dependency. A hydration read is just another external publication.

## What happens on a write

- For an echo, reset the baseline to the submitted snapshot, then replay fields that changed during the wait. The replay uses `dontRunListeners` to avoid another submission.
- For an external change, the default `follow` policy discards the draft and cancels pending local commits. With `keep-edits`, replay values that differ from the previous baseline. Fields edited back to their original value follow the source.
- The generation passed to `handleSubmit` invalidates old work after discard or an external update. An asynchronous `beforeCommit` can delay local publication. It cannot undo a request that already reached a server.

This uses [Form listeners](https://tanstack.com/form/latest/docs/framework/react/guides/listeners) in the framework-independent v1 core. It assumes a fixed set of top-level primitive fields and one in-memory atom that preserves reference identity. A transport that clones values needs an explicit origin and revision. Resetting rebuilds field metadata, so this preserves newer values and recalculates dirty state, without preserving every previous blur or validation message. Use the controller’s `apply` entry point for submission.

## Check

With Node 24, run `npm install --ignore-scripts` and `npm test`. The test mounts Form and Field APIs, holds a debounced submission open while the next character arrives, replays the same payload externally, then checks mobile Apply, discard, independent field updates and a delayed stale write. Tested with Form Core 1.33.6 and Store 0.11.3.
## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
