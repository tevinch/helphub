import { build } from 'esbuild'
import { readdir, readFile, writeFile } from 'node:fs/promises'

const dir = 'public/_search'
await build({
  entryPoints: ['lookup.js'],
  outfile: dir + '/manual.js',
  bundle: true,
  format: 'iife',
  minify: true
})

// Keep the original index. Each script delivers data only to its own element.
for (const file of await readdir(dir, { withFileTypes: true })) {
  if (!file.isFile() || !file.name.endsWith('.json')) continue
  const path = dir + '/' + file.name
  const data = await readFile(path, 'utf8')
  JSON.parse(data)
  await writeFile(path + '.js',
    'document.currentScript.indexData = JSON.parse(' + JSON.stringify(data) + ')\n')
}
