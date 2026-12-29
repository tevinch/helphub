import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(new URL('./index.html', import.meta.url).href)
  const css = (locator, property = 'backgroundColor') =>
    locator.evaluate((el, key) => getComputedStyle(el)[key], property)
  const click = name => page.getByRole('button', { name }).click()
  const col = page.locator('.tabulator-col[tabulator-field="fruit"]')
  const first = page.locator('.tabulator-row').first()
  const second = page.locator('.tabulator-row').nth(1)
  const table = page.locator('.tabulator')
  await col.click()
  await first.getByText('Apples').click()
  await page.mouse.move(1, 1)
  const sameRow = await first.elementHandle()
  const read = () => Promise.all([
    css(table), css(table, 'borderTopColor'), css(col), css(col, 'color'),
    css(first), css(second), css(first.locator('.tabulator-cell').first(), 'color')
  ])
  const baseline = await read()
  await click('Original')
  assert.deepEqual(await read(), baseline)
  const sheet = await page.locator('link[rel=stylesheet]').elementHandle()

  for (let n = 0; n < 2; n++) {
    await click('Night')
    assert.deepEqual(await read(), [
      'rgb(18, 30, 50)', 'rgb(103, 127, 155)', 'rgb(32, 50, 80)', 'rgb(211, 228, 254)',
      'rgb(37, 84, 105)', 'rgb(33, 48, 71)', 'rgb(235, 242, 249)'
    ])
    assert.equal(await css(page.locator('.tabulator-row').nth(2)), 'rgb(23, 38, 58)')
    assert.equal(await css(second.locator('.tabulator-cell').first(), 'borderRightColor'), 'rgb(103, 127, 155)')
    await col.hover()
    assert.notEqual(await css(col), 'rgb(32, 50, 80)')
    await second.hover()
    assert.equal(await css(second), 'rgb(51, 73, 103)')
    await first.hover()
    assert.equal(await css(first), 'rgb(50, 110, 132)')
    await click('Change header only')
    const partial = baseline.slice()
    partial[2] = 'rgb(255, 223, 148)'
    assert.deepEqual(await read(), partial)
    await click('Original')
    assert.deepEqual(await read(), baseline)
    assert.equal(await col.getAttribute('aria-sort'), 'ascending')
    assert.equal(await first.getByText('Apples').count(), 1)
    assert(await sameRow.evaluate(row => row.isConnected && row.classList.contains('tabulator-selected')))
    assert(await sheet.evaluate(link => link.isConnected && document.styleSheets[0] === link.sheet))
  }
  assert.deepEqual(errors, [])
  console.log('Sort, selection, hover, local override and restoration passed in Chromium', browser.version())
} finally {
  await browser.close()
}
