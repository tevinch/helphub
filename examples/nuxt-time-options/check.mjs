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
  const dialog = page.getByRole('dialog')
  const receipt = page.locator('output')
  const minutes = page.locator('[data-segment="minute"]')
  const save = async expected => {
    await button('Save').click()
    assert.equal(await receipt.innerText(), expected)
  }
  const choose = async (part, time) => {
    await button(part).click()
    await dialog.waitFor()
    await button(time).click()
    await dialog.waitFor({ state: 'hidden' })
  }

  await save('09:07 / 10:00 / 17:00')
  await minutes.first().click()
  await page.keyboard.type('23')
  await save('09:23 / 10:00 / 17:00')
  await button('Pick time').click()
  await dialog.waitFor()
  assert.equal(await dialog.getByRole('button').count(), 40)
  assert.equal(await button('08:00 AM').count(), 0)
  assert.equal(await button('06:15 PM').count(), 0)
  assert(await button('08:15 AM').isVisible())
  await button('01:15 PM').press('Enter')
  await dialog.waitFor({ state: 'hidden' })
  await save('13:15 / 10:00 / 17:00')

  await button('Pick start').click()
  assert(await button('17:15').isDisabled())
  await button('09:30').click()
  await dialog.waitFor({ state: 'hidden' })
  await button('Pick end').click()
  assert(await button('09:15').isDisabled())
  await button('18:00').click()
  await dialog.waitFor({ state: 'hidden' })
  await save('13:15 / 09:30 / 18:00')

  await page.getByLabel('Lock fields').check()
  for (const name of ['Pick time', 'Pick start', 'Pick end', 'Save', 'Clear']) {
    assert(await button(name).isDisabled())
  }
  await page.getByLabel('Lock fields').uncheck()
  await button('Clear').click()
  assert(await button('Save').isDisabled())
  await choose('Pick time', '08:15 AM')
  await choose('Pick start', '12:00')
  assert(await button('Save').isDisabled())
  await choose('Pick end', '15:30')
  await save('08:15 / 12:00 / 15:30')
  await minutes.first().click()
  await page.keyboard.type('02')
  await page.getByRole('heading', { name: 'Pickup' }).click()
  assert(await button('Save').isDisabled())
  await choose('Pick time', '12:00 PM')
  await save('12:00 / 12:00 / 15:30')
  await minutes.nth(1).click()
  await page.keyboard.type('34')
  await save('12:00 / 12:34 / 15:30')
  assert.deepEqual(errors, [])
  console.log('Typed, picked, bounded, locked, cleared and saved again in Chromium', browser.version())
} finally {
  await browser?.close()
  await server.close()
}
