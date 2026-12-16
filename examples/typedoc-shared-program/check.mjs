import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { render } from './render.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const cli = fileURLToPath(new URL('../bin/typedoc', import.meta.resolve('typedoc')))
const folder = await mkdtemp(join(here, 'doc-test-'))
const before = process.cwd()
const save = async (path, text) => {
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, text)
}
const read = file => readFile(file, 'utf8')
const asJson = (path, value) => save(path, JSON.stringify(value))

try {
  process.chdir(folder)
  await asJson('tsconfig.docs.json', {
    compilerOptions: { target: 'ES2022', strict: true, types: [] },
    include: ['packages/*/src/**/*'],
  })
  await asJson('typedoc.json', {
    plugin: ['typedoc-plugin-markdown'],
    readme: 'none', entryFileName: 'index.mdx', fileExtension: '.mdx',
    skipErrorChecking: true, sanitizeComments: true,
    excludePrivate: true, excludeInternal: true, gitRevision: 'main',
    disableGit: true, sourceLinkTemplate: 'https://example.org/tree/{gitRevision}/{path}#L{line}',
  })
  const targets = []
  for (let i = 1; i <= 23; ++i) {
    const pkg = 'pkg-' + i
    const version = 1 + i % 4
    const dir = 'packages/' + pkg
    const entry = dir + '/src/index.ts'
    const base = 'content/docs/' + pkg + '/v' + version
    await asJson(dir + '/package.json', { name: pkg, version: version + '.0.0' })
    await save(entry, [
      '/** Item in package ' + i + '. */',
      'export interface Item { id: number }',
      '/** Accept an {@link Item}. */',
      'export function show' + i + '(item: Item): number { return item.id }',
      '/** @internal */',
      'export const hidden = 0',
    ].join('\n'))
    await save(base + '/overview.mdx', '# Keep ' + pkg)
    await save(base + '/meta.json', '{"pages":["overview","api"]}')
    targets.push({ entry, out: base + '/api' })
  }
  const options = { options: 'typedoc.json', tsconfig: 'tsconfig.docs.json' }
  assert.deepEqual(await render(targets, options), { count: 23, programs: 1 })

  for (const [index, { entry, out }] of targets.entries()) {
    const n = index + 1
    const base = dirname(out)
    assert.equal(await read(base + '/overview.mdx'), '# Keep pkg-' + n)
    assert.equal(await read(base + '/meta.json'), '{"pages":["overview","api"]}')
    const pages = (await readdir(out, { recursive: true })).filter(p => p.endsWith('.mdx')).sort()
    assert.deepEqual(pages, ['functions/show' + n + '.mdx', 'index.mdx', 'interfaces/Item.mdx'])
    assert.match(await read(join(out, 'index.mdx')), new RegExp('show' + n + '\\.mdx'))
    assert.match(await read(join(out, 'interfaces/Item.mdx')), new RegExp('Item in package ' + n + '\\.'))
    const page = await read(join(out, pages[0]))
    assert.match(page, /Item\.mdx/)
    assert.match(page, /https:\/\/example\.org\/tree\/main\//)
    if ([1, 12, 23].includes(n)) {
      const ref = 'reference-' + n
      execFileSync(process.execPath, [cli, '--options', options.options, '--tsconfig',
        options.tsconfig, '--entryPoints', entry, '--out', ref])
      for (const page of pages) assert.equal(await read(join(out, page)), await read(join(ref, page)))
    }
  }
  await assert.rejects(render(targets, options), { code: 'EEXIST' })
  console.log('23 package trees, 1 shared program, 69 MDX pages, 3 matching CLI runs')
} finally {
  process.chdir(before)
  await rm(folder, { recursive: true, force: true })
}
