import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.setDefaultTimeout(4000)

  for (const rtl of [false, true]) {
    const dir = rtl ? 'rtl' : 'ltr'
    const side = rtl ? 'e' : 'w'
    const more = page.locator('.ck-toolbar__grouped-dropdown > button')
    const panel = page.locator('.ck-toolbar__grouped-dropdown > .ck-dropdown__panel')
    const heading = page.locator('.ck-heading-dropdown > button')
    const editor = page.locator('#editor')

    for (const mode of ['default', 'early', 'late']) {
      const baseline = mode === 'default'
      await page.goto(server.resolvedUrls.local[0] + '?' + (rtl ? 'rtl&' : '') + mode)
      await more.waitFor()
      if (mode === 'late') await page.locator('#apply').click()
      assert.equal(await editor.getAttribute('dir'), dir)
      await heading.click()
      const headingPanel = page.locator('.ck-heading-dropdown > .ck-dropdown__panel-visible')
      await headingPanel.waitFor()
      assert.ok((await headingPanel.boundingBox()).y > (await heading.boundingBox()).y)
      await page.keyboard.press('Escape')
      await headingPanel.waitFor({ state: 'hidden' })

      for (const word of ['First', 'Second']) {
        await editor.focus()
        // Select just the word regardless of platform word-break conventions.
        await editor.locator('p').filter({ hasText: word }).evaluate((p, word) => {
          const text = p.firstChild
          window.getSelection().setBaseAndExtent(text, 0, text, word.length)
        }, word)
        await page.waitForFunction(word => window.getSelection().toString() === word, word)
        await more.click()
        await panel.waitFor()
        const position = (baseline ? 's' : 'n') + side
        assert.ok((await panel.getAttribute('class')).includes('panel_' + position))
        const button = await more.boundingBox()
        const box = await panel.boundingBox()
        if (baseline) assert.ok(box.y > button.y)
        else assert.ok(box.y + box.height <= button.y + 3)
        const bold = panel.getByRole('button', { name: rtl ? 'عريض' : 'Bold', exact: true })
        await bold.click()
        await editor.locator('strong').filter({ hasText: word }).waitFor()
        assert.deepEqual(await editor.locator('p').allTextContents(), ['First paragraph.', 'Second paragraph.'])
        console.log(dir, mode, word, position, 'button y', button.y, 'panel y', box.y)
        if (word === 'First') {
          await page.locator('#size').click()
          await more.waitFor({ state: 'detached' })
          await page.locator('#size').click()
          await more.waitFor()
        }
      }
      assert.deepEqual(await editor.locator('strong').allTextContents(), ['First', 'Second'])
    }
  }
  assert.deepEqual(errors, [])
  console.log('Passed', browser.version())
} finally {
  await browser.close()
  await server.close()
}
