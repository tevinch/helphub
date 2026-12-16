import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => { errors.push(error.message); console.error(error) })
  page.setDefaultTimeout(3500)
  await page.goto(server.resolvedUrls.local[0])

  const tree = page.getByRole('tree', { name: 'States' })
  const row = id => tree.locator('.state-key-' + id)
  const menu = page.getByRole('menu')
  const action = page.getByRole('menuitem')
  const right = { button: 'right' }
  const text = id => page.locator('#' + id).textContent()
  async function focused(id) {
    await page.waitForFunction(id => document.activeElement?.classList.contains('state-key-' + id), id)
  }
  async function checkResult(id) {
    await menu.waitFor({ state: 'hidden' })
    await focused(id)
    assert.equal(await text('initial'), id)
    assert.equal(await text('selection'), 'start')
    assert.equal(await row('start').getAttribute('aria-selected'), 'true')
    assert.equal(await row('draft').getAttribute('aria-expanded'), 'true')
    console.log('Initial', id, 'selected', await text('selection'))
  }

  await tree.waitFor()
  assert.equal(await tree.getByRole('treeitem').count(), 5)
  assert.equal(await tree.getByRole('treeitem', { name: 'Review', exact: true }).count(), 2)
  assert.equal(await row('review').getAttribute('aria-level'), '2')
  assert.equal(await row('locked').isDisabled(), true)
  await row('start').click()
  assert.equal(await text('selection'), 'start')
  await row('review').getByText('Review').click(right)
  assert.equal(await action.textContent(), 'Set Review as initial state')
  await action.click()
  await checkResult('review')

  // The second Review has the same label and a different key.
  await page.keyboard.press('ArrowDown')
  await focused('other')
  await page.keyboard.press('Shift+F10')
  await action.waitFor()
  assert.equal(await action.textContent(), 'Set Review as initial state')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await checkResult('other')

  await row('draft').locator('svg').first().click(right)
  assert.equal(await action.textContent(), 'Collapse Draft')
  await page.keyboard.press('Escape')
  await menu.waitFor({ state: 'hidden' })
  await focused('draft')
  assert.equal(await text('initial'), 'other')
  await page.keyboard.press('ArrowLeft')
  await row('start').waitFor({ state: 'hidden' })
  assert.equal(await row('draft').getAttribute('aria-expanded'), 'false')
  await page.keyboard.press('ArrowRight')
  await row('start').waitFor()
  assert.equal(await row('draft').getAttribute('aria-expanded'), 'true')

  await row('draft').click(right)
  await action.click()
  await row('start').waitFor({ state: 'hidden' })
  await focused('draft')
  await row('draft').click(right)
  assert.equal(await action.textContent(), 'Expand Draft')
  await action.click()
  await row('start').waitFor()
  await focused('draft')
  assert.equal(await text('initial'), 'other')
  assert.equal(await text('selection'), 'start')

  await row('locked').click({ ...right, force: true })
  await page.evaluate(() => new Promise(requestAnimationFrame))
  assert.equal(await menu.count(), 0)
  await page.getByRole('heading').click(right)
  assert.equal(await menu.count(), 0)
  await page.getByRole('checkbox').check()
  assert.equal(await row('review').isDisabled(), true)
  await row('review').click({ ...right, force: true })
  assert.equal(await menu.count(), 0)
  await page.getByRole('checkbox').uncheck()
  await row('start').click(right)
  await action.click()
  await checkResult('start')
  await row('other').click()
  assert.equal(await text('selection'), 'other')
  assert.equal(await text('initial'), 'start')
  assert.deepEqual(errors, [])
  console.log('Passed', browser.version())
} finally {
  await browser.close()
  await server.close()
}
