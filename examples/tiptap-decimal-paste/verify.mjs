import assert from 'node:assert/strict'
import { Parser } from 'commonmark'
import { chromium } from 'playwright-core'

const baseUrl = process.argv[2] ?? 'http://127.0.0.1:4187'
const policy = process.argv[3] ?? 'decimal'
const chromePath = process.env.CHROME_PATH
assert.ok(chromePath, 'Set CHROME_PATH to a Chrome or Chromium executable')
const browser = await chromium.launch({ executablePath: chromePath })
const page = await browser.newPage()
const pageErrors = []
page.on('pageerror', error => pageErrors.push(error.message))
const editor = page.getByRole('textbox', { name: 'Document' })
const parser = new Parser()

async function open() {
  const response = await page.goto(baseUrl)
  assert.equal(response?.status(), 200)
  await editor.locator(':scope > p').nth(1).click()
}

async function paste(plain, html) {
  await editor.evaluate((target, data) => {
    const clipboardData = new DataTransfer()
    clipboardData.setData('text/plain', data.plain)
    if (data.html) clipboardData.setData('text/html', data.html)
    target.dispatchEvent(new ClipboardEvent('paste', {
      bubbles: true, cancelable: true, clipboardData,
    }))
  }, { plain, html })
}

async function blocks() {
  return editor.locator(':scope > *').evaluateAll(nodes =>
    nodes.map(node => [node.tagName, node.textContent]),
  )
}

async function markdownTypes() {
  const doc = parser.parse(await page.locator('#markdown').textContent())
  const result = []
  for (let node = doc.firstChild; node; node = node.next) result.push(node.type)
  return result
}

try {
  for (const [first, second, type] of [
    ['a. first', 'b. second', 'a'],
    ['i. first', 'ii. second', 'i'],
  ]) {
    await open()
    await paste(`${first}\n${second}`)
    if (policy === 'stock') {
      assert.equal(await editor.locator(':scope > ol').getAttribute('type'), type)
    } else {
      assert.deepEqual(await blocks(), [
        ['P', 'Before'], ['P', first], ['P', second], ['P', 'After'],
      ], `Expected literal paragraphs for ${type} markers`)
      assert.deepEqual(await markdownTypes(), ['paragraph', 'paragraph', 'paragraph', 'paragraph'])
    }
  }

  await open()
  await paste('7. first\n8. second')
  assert.deepEqual(await blocks(), [['P', 'Before'], ['OL', 'firstsecond'], ['P', 'After']])
  assert.equal(await editor.locator('ol').getAttribute('start'), '7')
  assert.deepEqual(await markdownTypes(), ['paragraph', 'list', 'paragraph'])
  await page.keyboard.press('ControlOrMeta+z')
  assert.deepEqual(await blocks(), [['P', 'Before'], ['P', ''], ['P', 'After']])

  await paste('first\nsecond', '<ol type="a"><li><p><strong>first</strong></p></li><li><p>second</p></li></ol>')
  const rich = editor.locator(':scope > ol')
  assert.equal(await rich.getAttribute('type'), 'a')
  assert.equal(await rich.locator('strong').textContent(), 'first')
  await page.keyboard.press('ControlOrMeta+z')
  assert.deepEqual(await blocks(), [['P', 'Before'], ['P', ''], ['P', 'After']])

  await paste('ordinary line')
  assert.deepEqual(await blocks(), [['P', 'Before'], ['P', 'ordinary line'], ['P', 'After']])

  if (policy === 'decimal') {
    await open()
    await page.keyboard.type('```')
    await page.keyboard.press('Space')
    assert.equal(await editor.locator('pre code').count(), 1)
    await paste('7. first\n8. second')
    assert.equal(await editor.locator('pre code').textContent(), '7. first\n8. second')
    assert.equal(await editor.locator('ol').count(), 0)
    assert.deepEqual(await markdownTypes(), ['paragraph', 'code_block', 'paragraph'])
  }
  assert.deepEqual(pageErrors, [])
  console.log(`Passed ${policy} clipboard checks in Chromium ${browser.version()}`)
} finally {
  await browser.close()
}
