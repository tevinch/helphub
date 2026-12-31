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
  const tile = id => page.locator('[data-item="' + id + '"]')
  const pick = id => page.getByRole('checkbox', { name: id, exact: true }).check()
  const coords = async () => JSON.parse(await page.locator('pre').textContent())
    .map(({ x, y, w, h }) => [x, y, w, h])
  const box = async id => {
    const { x, y, width, height } = await tile(id).boundingBox()
    const base = await page.locator('.react-grid-layout').boundingBox()
    return [(x - base.x) / 80, (y - base.y) / 60, width / 80, height / 60]
  }
  async function drag(handle, dx, dy, during) {
    const { x, y, width, height } = await handle.boundingBox()
    const startX = x + Math.min(width / 2, 18)
    const startY = y + Math.min(height / 2, 16)
    await page.mouse.move(startX, startY)
    await page.mouse.down()
    await page.mouse.move(startX + 80 * dx, startY + 60 * dy, { steps: 12 })
    if (during) await during()
    await page.mouse.up()
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() =>
      requestAnimationFrame(() => Promise.all(document.getAnimations().map(a => a.finished)).then(resolve)))))
  }

  const note = page.getByRole('textbox', { name: 'Note' })
  await note.fill('Unsaved text')
  await pick('A')
  await page.getByRole('checkbox', { name: 'C', exact: true }).click()
  assert.match(await page.getByRole('status').innerText(), /Another tile/)
  await pick('B')
  assert.equal(await page.getByRole('checkbox', { name: 'Pinned' }).isDisabled(), true)
  const before = await coords()
  await drag(tile('B'), 2, 2, async () => {
    assert.deepEqual(await coords(), before)
    assert.deepEqual(await box('A'), [2, 2, 2, 2])
    assert.deepEqual(await box('B'), [4, 2, 2, 2])
  })
  const others = [[4, 0, 2, 2], [8, 0, 2, 2]]
  assert.deepEqual(await coords(), [[2, 2, 2, 2], [4, 2, 2, 2], ...others])
  await drag(tile('A'), 1, 1)
  assert.deepEqual(await coords(), [[3, 3, 2, 2], [5, 3, 2, 2], ...others])
  const corner = page.locator('.group > .react-resizable-handle-se')
  await drag(corner, 3, 1)
  assert.deepEqual(await coords(), [[3, 3, 4, 3], [7, 3, 3, 3], ...others])
  await drag(tile('B'), 3, 0)
  assert.deepEqual(await coords(), [[5, 3, 4, 3], [9, 3, 3, 3], ...others])
  await drag(tile('A'), 0, -3)
  const after = await coords()
  assert.ok(after[0][1] >= 2)
  assert.deepEqual(after.slice(2), others)
  assert.deepEqual(await box('A'), after[0])
  assert.deepEqual(await box('B'), after[1])
  await page.getByText('Clear selection').click()
  assert.deepEqual(await coords(), after)
  assert.equal(await note.inputValue(), 'Unsaved text')
  await drag(tile('A'), -1, 1)
  assert.deepEqual(await coords(), [[4, after[0][1] + 1, 4, 3], after[1], ...others])
  assert.deepEqual(errors, [])
  console.log(browser.version(), 'Group preview, moves, resize, boundaries and individual move passed')
} finally {
  await browser?.close()
  await server.close()
}
