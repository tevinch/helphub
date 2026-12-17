# Check when JSON Server saves your edits

With a local `db.json`, a successful POST, PUT or PATCH normally changes the file without a restart. Watching works in the opposite direction. It lets the server pick up edits to the file. It doesn't combine two versions of the document.

If you have an old copy open, save your edits separately. Pause API writes, check that the latest changes have reached disk, stop the server and reopen the file. Apply your changes to that copy before restarting. When possible, use PATCH for individual changes and keep just one writer.

## Check it without touching your data

Save [check.mjs](check.mjs) and [local.mjs](local.mjs) together in an empty directory. With Node.js 24, run the following commands there.

```sh
npm init -y
npm install --no-bin-links --ignore-scripts stable@npm:json-server@0.17.4 beta@npm:json-server@1.0.0-beta.15
node check.mjs
```

Each run starts both versions in turn in a temporary directory. The small preload in `local.mjs` binds each listener to an unused loopback port and reports it to the test. The CLI handles all the requests and file watching. The test only replaces its own temporary file.

| Step | What to look for |
| --- | --- |
| POST, PUT, PATCH | For each response, the script reads the file as soon as the client gets the headers. It then waits for matching disk and GET results before the next request. |
| Restart | The original row and the patched row both come back. |
| Edit a fresh copy | The changed title appears on GET and the second row is still present. |
| Save a stale copy | The title changes again. The second row disappears from GET and stays gone after another restart. |

On macOS with Node 24.24.0, I saw both `true` and `false` for the immediate disk check on 0.17.4. The timing can vary. A false result means the first read was early. The script still checks the final contents and will fail if they don't appear.

## Why the timing differs

- [Stable 0.17.4](https://github.com/typicode/json-server/tree/v0.17.4) uses an [asynchronous file adapter](https://github.com/typicode/json-server/blob/v0.17.4/src/cli/utils/load.js). Its [write middleware](https://github.com/typicode/json-server/blob/v0.17.4/src/server/router/write.js) starts the write and calls `next()` without waiting for completion. Use `--watch` to reload external changes.
- [1.0.0-beta.15](https://github.com/typicode/json-server/blob/v1.0.0-beta.15/src/service.ts) awaits the writes. Its [CLI](https://github.com/typicode/json-server/blob/v1.0.0-beta.15/src/bin.ts) watches by default outside production mode. The example uses `NODE_ENV=development`.

This checks serialized requests with valid JSON on a local filesystem. It doesn't test crash durability, concurrent writes, custom adapters or the SQLite-based v2 release candidate.
## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
