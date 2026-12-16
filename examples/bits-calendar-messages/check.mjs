import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const server = await preview({ preview: { port: 0, host: '127.0.0.1' } })
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', e => { errors.push(e.message); console.error(e) })
  await page.goto(server.resolvedUrls.local[0])
  page.setDefaultTimeout(3000)
  const cell = (kind, n) => page.locator(`#${kind} [data-test="2026-11-${String(n).padStart(2, '0')}"]`)
  await cell('single', 10).waitFor()
  await page.evaluate(() => {
    window.messages = []
    new MutationObserver(records => {
      for (const { target, addedNodes } of records) {
        if (target.closest?.('[aria-live]')) {
          for (const node of addedNodes) window.messages.push([target.ariaLive, node.textContent])
        }
      }
    }).observe(document.body, { childList: true, subtree: true })
  })
  const additions = []
  async function step(kind, n, text, value, keyboard = false) {
    if (keyboard) await cell(kind, n).press('Enter')
    else await cell(kind, n).click({ force: n === 9 })
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))))
    const actual = await page.evaluate(() => window.messages)
    const state = await page.locator(`#${kind} .value`).textContent()
    console.log(kind, n, state, actual.at(-1))
    if (text) additions.push(['polite', text])
    assert.deepEqual(actual, additions)
    assert.equal(state, value)
  }
  assert.equal(await cell('single', 9).isDisabled(), true)
  await step('single', 9, null, '-')
  await step('single', 10, 'Chosen date: 10 November 2026', '2026-11-10', true)
  await step('single', 10, 'Selection cleared.', '-')
  for (const [first, second] of [[11, 14], [14, 11]]) {
    await step('range', first, `Chosen date: ${first} November 2026`, `2026-11-${first} / -`)
    await step('range', second, 'From 11 November 2026 until 14 November 2026', '2026-11-11 / 2026-11-14')
    await step('range', 14, 'Selection cleared.', '- / -')
  }
  await page.getByRole('checkbox').check()
  await step('single', 13, 'Day chosen: November 13, 2026', '2026-11-13')
  await step('single', 13, 'Selected date is now empty.', '-')
  assert.equal(await page.locator('[data-bits-announcer]').count(), 1)
  assert.deepEqual(errors, [])
  console.log('Passed', browser.version(), additions.length, 'messages')
} finally {
  await browser.close()
  await server.close()
}
