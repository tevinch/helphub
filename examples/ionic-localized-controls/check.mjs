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
  const button = name => page.getByRole('button', { name, exact: true })
  const input = page.getByRole('textbox')
  const field = page.locator('ion-input')
  const sheet = page.locator('ion-modal')
  const size = () => sheet.evaluate(el => el.getCurrentBreakpoint())
  const open = async () => {
    await button('Open filters').click()
    await input.waitFor()
  }
  await open()
  assert.equal(await size(), 0.5)
  await button('Resize sheet').press('Enter')
  await page.waitForFunction(async () => await document.querySelector('ion-modal').getCurrentBreakpoint() === 1)
  await button('Resize sheet').click()
  await page.waitForFunction(async () => await document.querySelector('ion-modal').getCurrentBreakpoint() === 0.5)
  for (const label of ['Clear filter', 'Clear search filter']) {
    await input.fill('ink')
    assert.equal(await page.locator('output').textContent(), 'ink')
    if (label === 'Clear search filter') await button('Change wording').click()
    await button(label).press('Enter')
    await page.waitForFunction(() => document.querySelector('input').value === '')
    assert.equal(await page.locator('output').textContent(), '')
    assert.equal(await input.evaluate(el => el === document.activeElement), true)
    assert.equal(await button(label).count(), 0)
  }
  await input.fill('retain')
  for (const key of ['readonly', 'disabled']) {
    await field.evaluate((el, k) => el.setAttribute(k, ''), key)
    await button('Clear search filter').waitFor({ state: 'hidden' })
    assert.equal(await input.inputValue(), 'retain')
    await field.evaluate((el, k) => el.removeAttribute(k), key)
    await button('Clear search filter').waitFor()
  }
  assert.equal(await button('reset').count(), 0)
  assert.equal(await sheet.locator('[part="handle"]').count(), 0)
  await button('Close filters').click()
  await input.waitFor({ state: 'hidden' })
  await open()
  await button('Resize sheet containing filters').waitFor()
  assert.equal(await input.inputValue(), 'retain')
  await button('Clear search filter').click()
  assert.equal(await input.inputValue(), '')
  assert.deepEqual(errors, [])
  console.log('Passed sheet cycle, changing accessible names, focus, model, read-only, disabled, reopen', browser.version())
} finally {
  await browser?.close()
  await server.close()
}
