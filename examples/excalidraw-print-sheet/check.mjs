import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cp, mkdtemp, rm } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { build, preview } from 'vite'

const dir = await mkdtemp(resolve('print-test-'))
const config = {
  configFile: false,
  logLevel: 'error',
  build: { outDir: join(dir, 'dist'), rollupOptions: { input: 'fixture.html' } }
}
await build(config)
await cp('node_modules/@excalidraw/excalidraw/dist/prod/fonts', join(dir, 'dist/fonts'), { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const server = await preview({ ...config, preview: { host: '127.0.0.1', port: 0 } })
try {
  console.log('Chromium', browser.version(), dir)
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => { errors.push(error.message); console.error(error) })
  page.setDefaultTimeout(8000)
  const url = server.resolvedUrls.local[0]
  await page.route('**/*', route => {
    const target = route.request().url()
    if (target.startsWith(url) || target.startsWith('file:')) return route.continue()
    errors.push(target)
    return route.abort()
  })
  await page.goto(url + 'fixture.html')
  await page.waitForFunction(() => window.makeExport !== undefined)
  const files = []
  for (const wide of [true, false]) {
    for (const format of ['svg', 'png']) {
      const data = await page.evaluate(([wide, format]) => window.makeExport(wide, format), [wide, format])
      const name = (wide ? 'wide.' : 'tall.') + format
      files.push({ name, mimeType: 'image/' + (format === 'svg' ? 'svg+xml' : 'png'), buffer: Buffer.from(data) })
      console.log(name, data.length)
    }
  }
  await page.context().setOffline(true)
  await page.goto(pathToFileURL(resolve('print-sheet.html')).href)
  const picker = page.locator('input')
  const print = page.getByRole('button', { name: 'Print' })
  assert.ok(await print.isDisabled())
  await page.evaluate(() => {
    window.printRequests = 0
    window.print = () => window.printRequests++
  })
  let requests = 0
  for (const file of files) {
    const wide = file.name.startsWith('wide')
    await picker.setInputFiles(file)
    await page.locator('main img').waitFor()
    const [w, h] = await page.locator('img').evaluate(img => [img.naturalWidth, img.naturalHeight])
    assert.equal(w > h, wide)
    for (const size of ['A4', 'Letter', 'Match drawing']) {
      await page.locator('select').selectOption({ label: size })
      await print.click()
      assert.equal(await page.evaluate(() => window.printRequests), ++requests)
      const path = join(dir, file.name + '-' + size + '.pdf')
      await page.emulateMedia({ media: 'print' })
      assert.equal(await page.locator('header').isVisible(), false)
      await page.pdf({ path, preferCSSPageSize: true })
      await page.emulateMedia({ media: 'screen' })
      let dims = size === 'A4' ? [297, 210] : [279.4, 215.9]
      if (size === 'Match drawing') dims = [297, 297 * Math.min(w, h) / Math.max(w, h)]
      checkDrawing(path, wide, ...(wide ? dims : dims.reverse()))
    }
  }
  await picker.setInputFiles({ name: 'invalid.png', mimeType: 'image/png', buffer: Buffer.from('invalid') })
  await page.getByText('Cannot open this image.', { exact: false }).waitFor()
  assert.ok(await print.isDisabled())
  assert.equal(await page.locator('main img').count(), 0)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
  await rm(join(dir, 'dist'), { recursive: true, force: true })
}

// Check the PDF itself, including the marks nearest the page edges.
function checkDrawing(path, wide, widthMM, heightMM) {
  const info = execFileSync('pdfinfo', [path], { encoding: 'utf8' })
  assert.match(info, /^Pages:\s+1$/m)
  const [, width, height] = info.match(/^Page size:\s+([\d.]+) x ([\d.]+) pts/m)
  assert.ok(Math.abs(Number(width) - widthMM * 72 / 25.4) < 2)
  assert.ok(Math.abs(Number(height) - heightMM * 72 / 25.4) < 2)

  const ppm = execFileSync('pdftoppm', ['-singlefile', '-scale-to', '680', path], { maxBuffer: 2e6 })
  const [header, cols, rows] = ppm.toString('ascii', 0, 40).match(/^P6\s+(\d+)\s+(\d+)\s+255\s/)
  const w = Number(cols)
  const h = Number(rows)
  const marks = [[], []]
  let textPixels = 0
  for (let y = 0; y < h; ++y) {
    for (let x = 0; x < w; ++x) {
      const i = header.length + (y * w + x) * 3
      const r = ppm[i], g = ppm[i + 1], b = ppm[i + 2]
      if (r > 155 && g < 80 && b < 80) marks[0].push([x, y])
      if (r < 80 && g < 130 && b > 155) marks[1].push([x, y])
      if (Math.max(r, g, b) < 120) {
        assert.ok(Math.abs(x - w / 2) < 45 && Math.abs(y - h / 2) < 45)
        textPixels++
      }
    }
  }
  assert.ok(textPixels > 40)
  for (const [n, mark] of marks.entries()) {
    assert.ok(mark.length > 3500)
    for (const axis of [0, 1]) {
      const positions = mark.map(point => point[axis])
      const min = Math.min(...positions), max = Math.max(...positions)
      assert.ok(min > 1 && max < [w, h][axis] - 2)
      assert.ok(max - min >= 67 && max - min <= 76)
      if (axis === (wide ? 0 : 1)) assert.ok(n === 0 ? max < 115 : min > 565)
    }
  }
  console.log(path.split('/').at(-1), width, height, 'pt, two intact squares and center text')
}
