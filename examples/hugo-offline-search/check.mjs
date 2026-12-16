import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const root = new URL('public/', import.meta.url)
const meta = JSON.parse(await readFile(new URL('_search/meta.json', root)))
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(5000)
  const requests = []
  page.on('request', req => requests.push(new URL(req.url()).pathname.split('/').pop()))
  page.on('pageerror', e => console.error(e.message))
  const base = process.env.TEST_URL || root.href
  await page.goto(base + 'guide/start/index.html')
  assert.ok(requests.includes('manual.js'))
  assert.ok(!requests.includes('meta.json.js'))

  async function lookup(word) {
    await page.getByRole('searchbox').fill(word)
    await page.getByRole('button').click()
    await page.getByRole('status').filter({ hasText: /^Showing / }).waitFor()
  }
  await lookup('sandpaper')
  const link = page.getByRole('link', { name: /Polish/ })
  assert.equal(await link.count(), 1)
  const count = requests.length
  await lookup('sandpaper')
  assert.equal(requests.length, count)
  await lookup('footplate')
  assert.equal(await page.getByRole('link', { name: /Assemble/ }).count(), 1)
  await lookup('zzzzz')
  assert.equal(await page.getByRole('link').count(), 0)
  await lookup('sandpaper')
  assert.equal(requests.filter(p => p === 'meta.json.js').length, 1)
  assert.ok(!requests.some(p => p.endsWith('.json')))
  if (meta.chunks?.length) assert.ok(requests.some(p => /^c_.*\.json\.js$/.test(p)))
  await link.click()
  await page.waitForURL('**/guide/end/index.html#polish')
  assert.equal(await page.locator(':target').textContent(), 'Polish')
  console.log(browser.version(), new URL(base).protocol, requests, '→ Polish')
} finally {
  await browser.close()
}
