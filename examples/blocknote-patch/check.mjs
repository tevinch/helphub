import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', err => errors.push(err.message))
  page.setDefaultTimeout(6000)
  await page.goto(server.resolvedUrls.local[0])
  const blocks = page.locator('code')
  const pickers = page.locator('select')
  const patch = blocks.first()
  const language = pickers.first()
  async function verify(added) {
    await patch.getByText(added, { exact: true }).waitFor()
    await blocks.nth(1).locator('.shiki').first().waitFor()
    await blocks.nth(2).locator('.shiki').first().waitFor()
    assert.deepEqual(await pickers.evaluateAll(xs => xs.map(el => el.value)),
      ['diff', 'shellscript', 'javascript', 'text'])
    const color = (code, text) => code.getByText(text, { exact: true })
      .evaluate(el => getComputedStyle(el).color)
    assert.notEqual(await color(patch, '-before'), await color(patch, added))
    assert.notEqual(await color(blocks.nth(1), 'echo'), await color(blocks.nth(1), '$HOME'))
    assert.equal(await blocks.nth(3).textContent(), 'Keep this line.')
    assert.equal(await page.getByText('Check the change before merging.').count(), 1)
  }
  await verify('+after')
  const before = await blocks.allTextContents()
  await language.selectOption('text')
  await page.waitForFunction(() => !document.querySelector('code').querySelector('.shiki'))
  assert.equal(await patch.locator('.shiki').count(), 0)
  await language.selectOption('diff')
  await pickers.nth(1).selectOption('text')
  await pickers.nth(1).selectOption('shellscript')
  await verify('+after')
  assert.deepEqual(await blocks.allTextContents(), before)
  await patch.getByText('+after', { exact: true }).click()
  await page.keyboard.press('End')
  await page.keyboard.type('ward')
  await verify('+afterward')
  await page.getByRole('button', {name: 'Save in this tab'}).click()
  await page.reload()
  await verify('+afterward')
  assert.deepEqual(await blocks.allTextContents(), [before[0] + 'ward', ...before.slice(1)])
  assert.deepEqual(errors, [])
  console.log('Patch, shell, existing code, fallback, edit and reload passed', browser.version())
} finally {
  await browser.close()
  await server.close()
}
