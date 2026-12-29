import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  const page = await browser.newPage()
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(server.resolvedUrls.local[0])
  const viewer = page.locator('[data-json-theme]')
  const code = page.locator('code')
  const style = (locator, property = 'color') =>
    locator.evaluate((node, prop) => getComputedStyle(node)[prop], property)

  async function compare(theme) {
    await page.locator(`[data-json-theme="${theme}"]`).waitFor()
    await code.locator('span[style]').first().waitFor()
    const colors = {}
    for (const [part, fragment] of Object.entries({
      key: 'label', string: 'river', number: '42', boolean: 'true', null: 'null', bracket: '{',
    })) {
      const source = code.locator('span[style]').filter({ hasText: fragment }).first()
      const preview = part === 'key' || part === 'bracket'
        ? viewer.locator(`.json-${part}`).first()
        : viewer.locator(`[data-value-type="${part}"]`).first()
      colors[part] = await style(preview)
      assert.equal(colors[part], await style(source), part)
    }
    colors.background = await style(viewer, 'backgroundColor')
    assert.equal(colors.background, await style(code, 'backgroundColor'))
    return colors
  }

  const light = await compare('catppuccin-latte')
  assert.equal(await viewer.locator('.preview-tree[role="tree"]').count(), 1)
  const details = viewer.getByRole('treeitem').filter({ hasText: 'details' })
  await details.locator('.json-toggle').click()
  await viewer.getByText('"km"').waitFor()
  await page.getByLabel('Theme').selectOption('catppuccin-mocha')
  const dark = await compare('catppuccin-mocha')
  assert.notEqual(light.key, dark.key)
  assert.notEqual(light.background, dark.background)
  assert.equal(await details.getAttribute('aria-expanded'), 'true')
  await details.press('ArrowLeft')
  await viewer.getByText('"km"').waitFor({ state: 'detached' })
  await details.press('ArrowRight')
  await viewer.getByText('"km"').waitFor()
  await page.getByRole('textbox', { name: 'JSON' }).fill('{')
  await page.getByRole('alert').waitFor()
  await viewer.getByText('"km"').waitFor()
  await page.getByRole('textbox', { name: 'JSON' }).fill('{"details":{"unit":"mi"},"count":0}')
  await viewer.getByText('"mi"').waitFor()
  assert.equal(await viewer.locator('[data-value-type="number"]').textContent(), '0')
  assert.equal(await page.getByRole('alert').count(), 0)
  assert.deepEqual(errors, [])
  console.log('Passed in Chromium', browser.version())
} finally {
  await browser?.close()
  await server.close()
}
