import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  const page = await browser.newPage()
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(server.resolvedUrls.local[0])
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  const input = (name) => page.getByLabel(name, { exact: true })
  const group = (name) => page.getByRole('group', { name })
  const save = () => click('Save')
  const check = async (name, count) => {
    assert.equal(await group(name).getByRole('alert').count(), count)
  }

  await save()
  await page.getByText('2 translation issues in description').waitFor()
  assert.equal(await page.locator('pre').textContent(), '')
  await check('title', 0)
  await check('caption', 0)
  await group('title').getByText('German needs at least 3 characters.').waitFor()
  await group('caption').getByText('French needs at least 4 characters.').waitFor()
  await click('Edit description')
  for (const lang of ['German', 'French']) {
    assert.equal(await input(lang).getAttribute('aria-invalid'), 'true')
  }
  const popover = page.locator('[popover]')
  await popover.getByText('German needs at least 3 characters.').waitFor()
  await popover.getByText('French needs at least 4 characters.').waitFor()
  await input('German').fill('Hallo')
  await page.getByText('1 translation issue in description').waitFor()
  assert.equal(await input('German').getAttribute('aria-invalid'), 'false')
  assert.equal(await input('French').inputValue(), 'Oui')
  assert.equal(await input('French').getAttribute('aria-invalid'), 'true')
  await click('Done')
  await save()
  assert.equal(await page.locator('pre').textContent(), '')
  await click('Edit description')
  assert.equal(await input('German').inputValue(), 'Hallo')
  await input('French').fill('Bonjour')
  await click('Done')
  await input('title German').fill('Mond')
  await input('caption French').fill('Maison')
  await save()
  await page.locator('pre').filter({ hasText: 'Bonjour' }).waitFor()
  assert.equal(await page.getByRole('alert').count(), 0)
  assert.deepEqual(JSON.parse(await page.locator('pre').textContent()), {
    description: { de: 'Hallo', fr: 'Bonjour' },
    title: { de: 'Mond', fr: 'Lune' },
    caption: { de: 'Haus', fr: 'Maison' },
  })
  assert.deepEqual(errors, [])
  console.log('Passed in Chromium', browser.version())
} finally {
  await browser?.close()
  await server.close()
}
