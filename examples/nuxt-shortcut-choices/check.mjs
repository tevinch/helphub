import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  const page = await browser.newPage()
  page.setDefaultTimeout(12000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(server.resolvedUrls.local[0])
  const button = page.getByRole('button', { name: 'Strikethrough' })
  await button.hover()
  const tip = page.getByRole('tooltip')
  await tip.waitFor()
  assert.equal(await tip.innerText(), 'Strikethrough, Ctrl + Shift + S or Ctrl + Shift + X')
  assert.equal(await button.getAttribute('aria-keyshortcuts'), 'Control+Shift+S Control+Shift+X')
  const keys = page.locator('kbd:visible')
  assert.deepEqual(await keys.allInnerTexts(), ['CTRL', 'SHIFT', 'S', 'CTRL', 'SHIFT', 'X'])
  const editor = page.locator('[contenteditable="true"]')
  const copy = page.locator('[contenteditable="false"].ProseMirror')
  const model = page.locator('pre')
  await editor.click()
  await editor.locator('p').evaluate(p => getSelection().collapse(p.firstChild, 5))
  for (let i = 0; i < 5; i++) await page.keyboard.press('Shift+ArrowRight')
  const selected = () => page.evaluate(() => window.getSelection().toString())
  assert.equal(await selected(), 'draft')
  const plain = '<p>Keep draft text.</p>'
  const marked = '<p>Keep <s>draft</s> text.</p>'
  for (const key of ['s', 'x']) {
    await page.keyboard.press('Control+Shift+' + key)
    assert.equal(await page.locator('output').textContent(), 'Ctrl + Shift + ' + key.toUpperCase())
    assert.equal(await model.textContent(), marked)
    assert.equal(await selected(), 'draft')
    assert.equal(await copy.locator('s').textContent(), 'draft')
    await page.keyboard.press('Control+Shift+' + key)
    assert.equal(await model.textContent(), plain)
  }
  await button.click()
  assert.equal(await model.textContent(), marked)
  await copy.dispatchEvent('keydown', { key: 'X', ctrlKey: true, shiftKey: true })
  await copy.click()
  await page.keyboard.press('Control+Shift+x')
  assert.equal(await model.textContent(), marked)
  const other = page.getByLabel('Other input')
  await other.fill('Notes')
  await page.keyboard.press('Control+Shift+s')
  assert.equal(await model.textContent(), marked)
  assert.equal(await other.inputValue(), 'Notes')
  assert.deepEqual(errors, [])
  console.log(browser.version(), 'Tooltip, both key bindings, button and untouched copy passed')
} finally {
  await browser?.close()
  await server.close()
}
