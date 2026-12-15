import { realpathSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { dirname } from 'node:path'

// For one inspected generator template. Adjust these literals together.
const before = 'new URL("skiko.wasm", import.meta.url)'
const after = 'new URL(__skikoAsset, import.meta.url)'
const assetImport = 'import __skikoAsset from "./skiko.wasm"'

export function skikoURL(modulePath) {
  const target = realpathSync(modulePath)
  return {
    name: 'skiko-url',
    setup(build) {
      let loaded
      build.onStart(() => { loaded = false })
      build.onLoad({ filter: /\.m?js$/, namespace: 'file' }, async ({ path }) => {
        if (path !== target) return
        const js = await readFile(path, 'utf8')
        if (js.split(before).length !== 2 || js.includes('__skikoAsset')) {
          throw new Error('Review the generated module. Expected one known Wasm URL and a free import name.')
        }
        loaded = true
        return {
          loader: 'js',
          resolveDir: dirname(path),
          contents: js.replace(before, after) + '\n' + assetImport + '\n',
        }
      })
      build.onEnd(({ errors }) => {
        if (!loaded && !errors.length) {
          return { errors: [{ text: 'The selected module was never loaded. Check the path and plugin order.' }] }
        }
      })
    },
  }
}
