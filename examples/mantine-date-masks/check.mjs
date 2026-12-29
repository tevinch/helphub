import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  const page = await browser.newPage()
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(server.resolvedUrls.local[0])
  const field = (label) => page.getByLabel(label, { exact: true })
  async function type(label, digits, display) {
    const input = field(label)
    await input.selectText()
    await input.press('Backspace')
    await input.pressSequentially(digits)
    assert.equal(await input.inputValue(), display)
  }
  const save = () => page.getByText('Save', { exact: true }).click()
  const output = () => page.locator('output').textContent()
  const saved = () => page.locator('pre').textContent()
  await type('MM/YYYY', '122025', '12/2025')
  await type('MM/YY', '0225', '02/25')
  await type('DD/MM/YY', '290225', '29/02/25')
  await save()
  assert.equal(await saved(), '')
  await page.getByText('Enter a valid calendar date').waitFor()
  await type('DD/MM/YY', '290224', '29/02/24')
  assert.equal(await output(), 'DD/MM/YY → 2024-02-29')
  await type('DD/MM/YYYY', '05042026', '05/04/2026')
  await type('YYYY', '2029', '2029')
  await field('YYYY').press('Backspace')
  assert.equal(await output(), 'YYYY → null')
  await save()
  assert.equal(await saved(), '')
  await type('YYYY', '2028', '2028')
  await save()
  const expected = {
    'MM/YYYY': '2025-12-01', 'MM/YY': '2025-02-01', 'DD/MM/YY': '2024-02-29',
    YYYY: '2028-01-01', 'DD/MM/YYYY': '2026-04-05', reference: '2024-01-01',
  }
  assert.deepEqual(JSON.parse(await saved()), expected)
  assert.ok(await field('Disabled year').isDisabled())
  assert.equal(await field('Reference year').isEditable(), false)
  await field('Reference year').selectText()
  await field('Reference year').press('Backspace')
  assert.equal(await field('Reference year').inputValue(), '2024')
  await field('MM/YY').selectText()
  await field('MM/YY').press('Backspace')
  await save()
  assert.deepEqual(JSON.parse(await saved()), { ...expected, 'MM/YY': '' })
  await page.getByText('Reset', { exact: true }).click()
  assert.equal(await field('YYYY').inputValue(), '2026')
  assert.equal(await field('MM/YYYY').inputValue(), '')
  assert.deepEqual(errors, [])
  console.log('Passed in Chromium', browser.version())
} finally {
  await browser?.close()
  await server.close()
}
