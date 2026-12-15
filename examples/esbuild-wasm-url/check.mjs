import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { skikoURL } from './skiko-url.mjs'

// (module (func (export "value") (result i32) i32.const N)), for N = 1 or 2
const wasm = n => Buffer.from([
  0,97,115,109,1,0,0,0, 1,5,1,96,0,1,127, 3,2,1,0,
  7,9,1,5,118,97,108,117,101,0,0, 10,6,1,4,0,65,n,11,
])
const dir = await mkdtemp(join(await realpath(tmpdir()), 'wasm-url-'))
const glue = join(dir, 'generated', 'a.mjs')
const binary = join(dir, 'generated', 'skiko.wasm')
const js = 'export const u = new URL("skiko.wasm", import.meta.url).href;'
const settings = {
  absWorkingDir: dir, entryPoints: ['main.mjs'], bundle: true, format: 'esm',
  outdir: 'out', entryNames: 'js/[name]-[hash]', assetNames: 'assets/[name]-[hash]',
  outExtension: { '.js': '.mjs' }, loader: { '.wasm': 'file' },
  minify: true, metafile: true, logLevel: 'silent',
}

async function release() {
  const { metafile } = await build({ ...settings, plugins: [skikoURL(glue)] })
  const files = Object.keys(metafile.outputs)
  assert.equal(files.length, 2)
  const entry = files.find(f => f.endsWith('.mjs'))
  const asset = files.find(f => f.endsWith('.wasm'))
  assert.match(basename(entry), /^main-\w+\.mjs$/)
  assert.match(basename(asset), /^skiko-\w+\.wasm$/)
  console.log(entry, asset)
  return { entry, asset }
}

async function run({ entry, asset }, n) {
  const url = pathToFileURL(join(dir, entry))
  url.searchParams.set('load', String(n))
  const { u, other } = await import(url.href)
  assert.equal(u, pathToFileURL(join(dir, asset)).href)
  assert.equal(other, new URL('skiko.wasm', url).href)
  const bytes = await readFile(new URL(u))
  assert.deepEqual(bytes, wasm(n))
  const { instance } = await WebAssembly.instantiate(bytes)
  assert.equal(instance.exports.value(), n)
}

try {
  await mkdir(join(dir, 'generated'))
  await writeFile(glue, js)
  await writeFile(join(dir, 'main.mjs'),
    'export { u } from "./generated/a.mjs"; export const other = new URL("skiko.wasm", import.meta.url).href;')
  await writeFile(binary, wasm(1))
  const baseline = await build(settings)
  assert.equal(Object.keys(baseline.metafile.outputs).some(f => f.endsWith('.wasm')), false)
  const first = await release()
  await writeFile(binary, wasm(2))
  const second = await release()
  assert.notEqual(first.entry, second.entry)
  assert.notEqual(first.asset, second.asset)
  assert.deepEqual(await release(), second)
  await run(first, 1)
  await run(second, 2)
  assert.equal(await readFile(glue, 'utf8'), js)
  await assert.rejects(build({ ...settings, plugins: [skikoURL(binary)] }), /never loaded/)
  for (const changed of [js.replace('skiko', 'renamed'), js + '\n// ' + js]) {
    await writeFile(glue, changed)
    await assert.rejects(release(), /Review the generated module/)
  }
  console.log('Both releases loaded their own Wasm. Scope and template checks passed.')
} finally {
  await rm(dir, { recursive: true, force: true })
}
