import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

import { build } from 'vite'
import { readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import postcss from 'postcss'
import { katexWoff2 } from './woff2.mjs'

const foreign = '@font-face{src:url(a.woff2) format("woff2"),url(a.ttf) format("truetype")}'
const processCss = (css, from) => postcss([katexWoff2]).process(css, { from }).css
assert.equal(processCss(foreign, 'app.css'), foreign)
const onlyTtf = '@font-face{src:url(example.ttf) format("truetype")}'
assert.equal(processCss(onlyTtf, 'katex/dist/katex.min.css'), onlyTtf)

function fonts(dir) {
  const folder = join(dir, 'assets')
  const names = readdirSync(folder).filter(name => name.startsWith('KaTeX_')).sort()
  const bytes = names.reduce((sum, name) => sum + statSync(join(folder, name)).size, 0)
  console.log(dir, names.length, 'font files,', bytes, 'bytes')
  return names
}

await build({ mode: 'baseline', build: { outDir: 'baseline' }, logLevel: 'error' })
const before = fonts('baseline')
const after = fonts('dist')
for (const ext of ['.woff', '.woff2', '.ttf']) assert(before.some(name => name.endsWith(ext)))
assert.deepEqual(after, before.filter(name => name.endsWith('.woff2')))

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  const page = await browser.newPage()
  page.setDefaultTimeout(7000)
  const errors = []
  const responses = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', res => {
    if (res.request().resourceType() === 'font') responses.push([res.url(), res.status()])
  })
  await page.goto(server.resolvedUrls.local[0])
  for (const selector of ['[data-inline-content-type="math"]', '[data-content-type="mathBlock"]']) {
    await page.locator(selector + ' .katex .katex-html').waitFor({ state: 'visible' })
  }
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready
    return Array.from(document.fonts).filter(f => f.family.includes('KaTeX') && f.status === 'loaded').length
  })
  assert(loaded > 0 && responses.length > 0)
  assert(responses.every(([url, status]) => url.endsWith('.woff2') && status === 200))
  assert.deepEqual(errors, [])
  console.log('Block and inline math rendered,', loaded, 'faces loaded in Chromium', browser.version())
} finally {
  await browser?.close()
  await server.close()
}
