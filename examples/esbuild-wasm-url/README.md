# Keep a hashed Wasm file and its ES module in sync

If the only thing that changes is `skiko.wasm`, the JavaScript URL also needs to change. Put the binary in esbuild’s import graph **before** it names the outputs.

If you control the source, this is the whole change in the module next to the binary.

```js
import wasmPath from "./skiko.wasm"
export const u = new URL(wasmPath, import.meta.url).href
```

The [file loader](https://esbuild.github.io/content-types/#file) exports a path string. Keeping the URL constructor resolves that string relative to the emitted module even if the page and the bundle are in different directories.

## When the module is regenerated

For the [literal Emscripten example](https://github.com/evanw/esbuild/issues/4688), place [skiko-url.mjs](./skiko-url.mjs) next to your build script. Keep the generated `a.mjs` and `skiko.wasm` together. Run this from that directory.

```js
import { build } from 'esbuild'
import { skikoURL } from './skiko-url.mjs'

await build({
  entryPoints: ['a.mjs'],
  bundle: true,
  format: 'esm',
  outdir: 'out',
  entryNames: '[name]-[hash]',
  assetNames: 'assets/[name]-[hash]',
  loader: { '.wasm': 'file' },
  plugins: [skikoURL('a.mjs')],
})
```

The [onLoad hook](https://esbuild.github.io/plugins/#on-load) reads one selected module and changes the first argument of `new URL("skiko.wasm", import.meta.url)` in memory. You can point it at an imported file instead of the entry. Pass its path relative to the process working directory or an absolute path. Keep ESM output and use a target that supports `import.meta.url`.

- This is an exact text substitution for a known line of generated code. Check that the match is live code, outside strings and comments. If the generator changes the quotes, spacing or name, review the three constants together. The hook rejects a missing or repeated match and an existing import name.
- The loader setting applies to all Wasm imports in this build. Use it where those imports should yield file paths. Keep esbuild’s default symlink handling and put the hook before any other plugin that handles the same source.
- Publish only after the build succeeds. Serve the Wasm with `application/wasm`, keep previous asset pairs available to cached clients and update the page or manifest to reference the new entry.

## Check two releases

With Node.js and the two files from this folder in a scratch directory, run

```sh
npm install --ignore-scripts --no-save esbuild@0.28.2
node check.mjs
```

[The check](./check.mjs) creates a tiny Wasm module that exports a number. It builds a minified entry in `js/`, changes just that number and rebuilds. Both filenames must change, then stay stable on an unchanged build. It loads both entries and instantiates their respective binaries, expecting 1 and 2. It also checks the untouched source, a second module with the same expression, an unused target and template drift. This covers the literal example on Node.js 18.20.4 and esbuild 0.28.2. It does not exercise a full Compose application.

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
