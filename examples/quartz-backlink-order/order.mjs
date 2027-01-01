import { lstat, readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { parse } from 'parse5'

const [root, direction = 'asc', locale = 'en'] = process.argv.slice(2)
if (!root || !['asc', 'desc'].includes(direction) || !(await lstat(root)).isDirectory()) {
  throw new Error('Usage: node order.mjs public [asc|desc] [locale]')
}
const byTitle = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' })
const sign = direction === 'asc' ? 1 : -1
const attr = (node, name) => node.attrs?.find(a => a.name === name)?.value
const label = node => node.value ?? (node.childNodes ?? []).map(label).join('')

function reorder(html) {
  const edits = []
  function visit(node) {
    if (node.tagName === 'ul' && attr(node, 'id')?.startsWith('backlinks-list-') &&
        attr(node.parentNode, 'data-quartz-component') === 'Backlinks') {
      const rows = []
      for (const li of node.childNodes) {
        if (li.tagName !== 'li') continue
        const link = li.childNodes.find(n => n.tagName === 'a' && attr(n, 'href') != null)
        if (!link) continue // keep the empty message or overflow sentinel in place
        const { startOffset, endOffset } = li.sourceCodeLocation
        rows.push({ title: label(link).trim(), startOffset, endOffset })
      }
      const sorted = rows.slice().sort((a, b) => sign * byTitle.compare(a.title, b.title))
      rows.forEach((slot, i) => {
        const src = sorted[i]
        if (slot !== src) edits.push({ ...slot, text: html.slice(src.startOffset, src.endOffset) })
      })
      return
    }
    for (const child of node.childNodes ?? []) visit(child)
  }
  visit(parse(html, { sourceCodeLocationInfo: true }))
  // Walk source offsets once. Avoid reserializing the document or rebuilding URLs.
  let offset = 0
  const parts = []
  for (const edit of edits.sort((a, b) => a.startOffset - b.startOffset)) {
    parts.push(html.slice(offset, edit.startOffset), edit.text)
    offset = edit.endOffset
  }
  return parts.join('') + html.slice(offset)
}

let count = 0
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) await walk(path)
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue
    const html = await readFile(path, 'utf8')
    if (!html.includes('backlinks-list-')) continue
    const next = reorder(html)
    if (next !== html) {
      await writeFile(path, next, 'utf8')
      count++
    }
  }
}
await walk(root)
console.log('Pages reordered:', count)
