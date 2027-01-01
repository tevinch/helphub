import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Backlinks } from '@quartz-community/backlinks'
import { h } from 'preact'
import { render } from 'preact-render-to-string'

const view = Backlinks()
const page = allFiles => render(h(view, {
  cfg: { locale: 'en-US' }, fileData: { slug: 'town/hub' }, allFiles
})).replace('class="backlinks"', 'class="backlinks" data-quartz-component="Backlinks"')
const note = (slug, title) => ({ slug, frontmatter: { title }, links: ['town/hub'] })
const zebra = note('a/one', 'Zebra')
const apple = note('z/two', 'Apple & pear')
const also = note('b/three', 'Apple & pear')
const ten = note('c/ten', 'Room 10')
const two = note('x/two', 'Room 2')
const untouched = '<nav><ul><li><a href="z">Z</a></li><li><a href="a">A</a></li></ul></nav>'
const original = page([zebra, apple, also, ten, two,
  { ...note('secret', 'Hidden'), unlisted: true }, { ...note('other', 'Other'), links: [] }])
assert.match(original, /Zebra.*Apple &amp; pear/)
assert.doesNotMatch(original, /Hidden|Other/)
assert.equal(page([]), '')

const dir = await mkdtemp(join(tmpdir(), 'quartz-order-'))
try {
  await mkdir(join(dir, 'town'))
  const file = join(dir, 'town', 'hub.html')
  const empty = join(dir, 'empty.html')
  await writeFile(file, untouched + original)
  await writeFile(empty, untouched + page([]))
  const run = direction => execFileSync(process.execPath,
    [fileURLToPath(new URL('./order.mjs', import.meta.url)), dir, direction], { encoding: 'utf8' })
  assert.match(run('asc'), /reordered: 1/)
  assert.equal(await readFile(file, 'utf8'), untouched + page([apple, also, two, ten, zebra]))
  assert.match(run('asc'), /reordered: 0/)
  assert.match(run('desc'), /reordered: 1/)
  assert.equal(await readFile(file, 'utf8'), untouched + page([zebra, ten, two, apple, also]))
  assert.equal(await readFile(empty, 'utf8'), untouched)
  console.log('OK: titles, ties, numeric order, hidden pages, links and untouched markup')
} finally {
  await rm(dir, { recursive: true, force: true })
}
