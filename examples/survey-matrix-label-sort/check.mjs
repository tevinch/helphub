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
  const snapshot = () => page.locator('output').evaluate(el => JSON.parse(el.textContent))
  const customers = page.locator('tbody tr td:first-child input')
  const order = () => customers.evaluateAll(nodes => nodes.map(n => n.value))
  await page.locator('tbody tr').first().waitFor()
  const initial = await snapshot()
  assert.deepEqual(await order(), ['Oak', 'Elm'])
  assert.deepEqual(initial.rows[0].extras, [1])
  assert.deepEqual(initial.rows[1].extras, [2])
  assert.equal(await page.locator('tbody input').evaluateAll(inputs =>
    inputs.length > 0 && inputs.every(n => n.disabled || n.readOnly || n.type === 'hidden')), true)

  async function sorted(button, field, direction, expected) {
    await page.getByRole('button', { name: button, exact: true }).click()
    const whole = []
    for (const skip of [0, 2]) {
      if (skip) await page.locator('button[title="Next"]').click()
      await page.waitForFunction(({ field, direction, skip, first }) => {
        const { request } = JSON.parse(document.querySelector('output').textContent)
        return request.skip === skip && request.sort[0]?.field === field &&
          request.sort[0]?.direction === direction &&
          document.querySelector('tbody td input')?.value === first
      }, { field, direction, skip, first: expected[skip] })
      const { rows, request } = await snapshot()
      assert.deepEqual(rows, initial.rows)
      assert.deepEqual(request.sort, [{ field, direction }])
      assert.equal(request.take, 2)
      whole.push(...await order())
      if (field === 'extras' && direction === 'asc' && !skip) {
        const labels = await page.locator('tbody tr td:nth-child(2)').allInnerTexts()
        assert.deepEqual(labels.map(s => s.trim()), ['Express delivery', 'Express delivery, Wrapping'])
      }
    }
    assert.deepEqual(whole, expected)
    console.log(button, whole)
    await page.locator('button[title="Previous"]').click()
  }
  await sorted('Extras A–Z', 'extras', 'asc', ['Elm', 'Fir', 'Oak', 'Ash'])
  await sorted('Extras Z–A', 'extras', 'desc', ['Oak', 'Fir', 'Elm', 'Ash'])
  await sorted('Options A–Z', 'options', 'asc', ['Oak', 'Ash', 'Elm', 'Fir'])
  await sorted('Options Z–A', 'options', 'desc', ['Elm', 'Ash', 'Oak', 'Fir'])
  await sorted('Sort by Customer', 'customer', 'asc', ['Ash', 'Elm', 'Fir', 'Oak'])
  assert.deepEqual(errors, [])
  console.log(browser.version(), 'Both pages and source values checked')
} finally {
  await browser?.close()
  await server.close()
}
