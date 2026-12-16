# Separate versioned MDX trees from one TypeScript program

For a workspace where one `tsconfig.docs.json` covers all the packages, resolve the source files together. Each [TypeDoc entry point](https://typedoc.org/api/interfaces/DocumentationEntryPoint.html) carries its TypeScript program. Pass just one entry at a time to the converter to build independent projects, then render them sequentially with the Markdown plugin.

## Try the fixture

Use Node 24 in a fresh directory containing `check.mjs` and `render.mjs`.

```sh
npm init -y
npm install --save-dev --save-exact typedoc@0.28.20 typedoc-plugin-markdown@4.14.1 typescript@6.0.3
node check.mjs
```

The check creates a temporary workspace and removes it on exit. With Node 24.24.0, 23 packages shared a single program and produced 69 MDX pages. Each package defines an interface named `Item` with different documentation. The check reads back those descriptions, function links and source URLs, verifies the page lists and adjacent guides and metadata, and compares the first, middle and last packages byte for byte with separate TypeDoc CLI runs. These comparisons start extra processes only in the test. The fixture uses a fixed source URL template in place of a Git remote.

## Adapt a build loop

Keep the existing package discovery. Collect entries and destinations first, then call the helper once from the workspace root. For example, given `packages` with trusted folder names and numeric major versions:

```js
import { mkdtemp } from 'node:fs/promises'
import { join } from 'node:path'
import { render } from './render.mjs'

const stage = await mkdtemp('docs-stage-')
const targets = packages.map(({ dir, major }) => ({
  entry: join('packages', dir, 'src', 'index.ts'),
  out: join(stage, dir, 'v' + major, 'api'),
}))
await render(targets, {
  options: 'typedoc.base.config.ts',
  tsconfig: 'tsconfig.docs.json',
})
```

Keep `typedoc-plugin-markdown`, `readme: "none"`, `entryFileName: "index.mdx"`, `fileExtension: ".mdx"` and the other shared settings in your base config. The fixture shows a JSON equivalent. After a successful run, use the staged `<dir>/v<major>/api` directories in your normal docs assembly. Keep the existing guide, version metadata and frontmatter steps separate. The helper refuses existing API directories, so a failed run can leave partial output only in the fresh staging tree when used as shown.

## Limits

- This example targets TypeDoc 0.28.20, one `resolve` config with explicit file entries, one Markdown output and a separate type check. It requires `skipErrorChecking: true` and docs-only emit. Calling the converter directly skips compiler diagnostics and JS emit. Run your usual type check before rendering.
- [Application.initializeRepositories](https://typedoc.org/api/classes/Application.html#initializerepositories) prepares source links for each entry. The converter and renderer share mutable state, so keep the loop sequential. Check any additional plugins for state they retain across renders.
- Separate projects do not automatically link symbols across packages. If your packages require distinct compiler options, split them into compatible batches. Compare representative outputs before switching a real build.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
