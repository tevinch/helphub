import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createElement as h } from 'react'
import { Document, Page, Image, renderToBuffer } from '@react-pdf/renderer'
import sharp from 'sharp'
import { webpAssets } from './webp.mjs'

const input = Buffer.alloc(80 * 40 * 4)
for (let y = 0; y < 40; y++) {
  for (let x = 0; x < 40; x++) {
    input.set([255, 0, 0, 255], (80 * y + x) * 4)
  }
}
const bytes = await sharp(input, { raw: { width: 80, height: 40, channels: 4 } })
  .webp({ lossless: true }).toBuffer()
const animated = await sharp(Buffer.from([255,0,0,255,0,255,0,255]), {
  raw: { width: 1, height: 2, pageHeight: 1, channels: 4 }
}).webp({ lossless: true, delay: [100, 100] }).toBuffer()

let loads = 0
const asset = webpAssets()
const load = async () => { loads++; return bytes }
const [one, two] = await Promise.all([asset('logo', 40, load), asset('logo', 40, load)])
assert.equal(loads, 1)
assert.equal(one, two)
assert.equal((await sharp(one).metadata()).width, 40)
assert.equal((await sharp(await asset('logo', 60, load)).metadata()).width, 60)
assert.equal(loads, 2)
await assert.rejects(asset('icon', 40, () => animated), /choose a still frame/)
await assert.rejects(asset('icon', 40, () => one), /Expected a WebP/)
assert.deepEqual(await asset('icon', 40, () => new Uint8Array(bytes)), one)

const page = h(Page, { size: [40, 40], style: { backgroundColor: '#0000ff' } },
  h(Image, { src: one, style: { width: 40, height: 20 } }),
  h(Image, { src: two, style: { width: 40, height: 20 } }))
const pdf = await renderToBuffer(h(Document, null, page))
assert.equal(pdf.subarray(0, 5).toString(), '%PDF-')
const raster = execFileSync('pdftoppm', ['-singlefile', '-r', '144', '-png', '-'], { input: pdf })
const { data, info } = await sharp(raster).removeAlpha().raw().toBuffer({ resolveWithObject: true })
assert.equal(info.width, 80)
assert.equal(info.height, 80)
function pixel(x, y) {
  const p = (y * info.width + x) * 3
  return Array.from(data.subarray(p, p + 3))
}
for (const y of [20, 60]) {
  assert.deepEqual(pixel(20, y), [255, 0, 0])
  assert.deepEqual(pixel(60, y), [0, 0, 255])
}
console.log('Verified repeated WebP images on a blue PDF page, transparency, size, retry and animation rejection')
