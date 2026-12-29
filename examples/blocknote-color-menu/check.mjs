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
  const menu = page.locator('.bn-drag-handle-menu:visible')
  const colors = page.getByLabel('Show Colors')
  const editable = page.getByLabel('Allow edits')
  const handle = page.locator('[data-test="dragHandle"]')
  const title = page.getByText('May orders', { exact: true })
  const openMenu = async text => {
    await page.getByText(text, { exact: true }).hover()
    await handle.click()
    await menu.waitFor()
    await menu.getByText('Delete', { exact: true }).waitFor()
  }
  const closeMenu = async () => {
    await page.keyboard.press('Escape')
    await menu.waitFor({ state: 'hidden' })
  }
  const textColor = () => title.evaluate(e => e.closest('.bn-block-content').dataset.textColor)
  await title.waitFor()
  assert.equal(await textColor(), 'red')
  assert.equal(await colors.isChecked(), false)

  for (const color of ['blue', 'green']) {
    await openMenu('May orders')
    assert.equal(await menu.getByText('Colors', { exact: true }).count(), 0)
    await closeMenu()
    await colors.check()
    await openMenu('May orders')
    await menu.getByText('Colors', { exact: true }).hover()
    await page.locator('[data-test="text-color-' + color + '"]').click()
    await colors.uncheck()
    await openMenu('May orders')
    assert.equal(await menu.getByText('Colors', { exact: true }).count(), 0)
    assert.equal(await textColor(), color)
    await closeMenu()
  }

  await openMenu('Item')
  assert.equal(await menu.getByText('Header column').count(), 1)
  await menu.getByText('Header row').click()
  await page.locator('th').getByText('Item', { exact: true }).waitFor()
  await openMenu('Draft')
  await menu.getByText('Delete', { exact: true }).click()
  await page.getByText('Draft', { exact: true }).waitFor({ state: 'detached' })
  assert.equal(await page.getByText('Pears', { exact: true }).count(), 1)
  assert.equal(await textColor(), 'green')
  await editable.uncheck()
  await title.hover()
  await handle.waitFor({ state: 'hidden' })
  assert.equal(await page.locator('.bn-editor').getAttribute('contenteditable'), 'false')
  assert.deepEqual(errors, [])
  console.log('Two color changes, table header, delete, read-only passed in Chromium', browser.version())
} finally {
  await browser?.close()
  await server.close()
}
