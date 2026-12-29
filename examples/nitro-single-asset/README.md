# Serve one package file at the root of a Nitro app

To serve `/z3-built.js`, give [publicAssets](https://nitro.build/docs/assets) a directory containing only that file. Nitro reads the directory directly in development and copies its contents into `.output/public` during a build.

`nitro.config.mjs` resolves the installed file without importing it. Every config load creates a fresh temporary directory, copies the JS there and mounts it at `/`. An existing `public/` directory still works. There is no filename filter to keep in sync across the two modes.

## Use in a project

Merge the staging code, asset entry and cleanup hook into your Nitro config. Keep any other asset entries and existing hooks. Make sure no other public file or route already claims `/z3-built.js`. Restart dev after changing the package version so Nitro reads a fresh copy.

The host needs a writable temporary directory. Nitro’s close hook removes the generated directory. An abrupt exit can leave a temporary directory behind, but the next launch always creates a new one.

Only the JavaScript file is served in this example. The separate `z3-built.wasm` is intentionally absent. If your app expects it alongside the script, add a second explicit copy inside the same `try` block and update the one-file test accordingly.

```js
copyFileSync(resolve('z3-solver/build/z3-built.wasm'), join(dir, 'z3-built.wasm'))
```

Serving files is one part of a browser integration. The example does not execute the script, initialize Z3 or configure its runtime.

## Verify

In this example folder, use Node 24 with Nitro 3.0.26122300 and z3-solver 5.5.0.

```sh
npm install --ignore-scripts
npm test
npm run dev
```

The test starts local development and production servers and requests the JS over HTTP. It compares all 359,365 bytes with the installed package, checks the JavaScript content type, and verifies that `keep.txt` remains available. It expects 404 for `node.js`, `browser.js`, the WASM file, and the `.bak` and `.map` variants of the script. It builds twice with a stale backup in the first output and checks that only the two expected assets remain.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
