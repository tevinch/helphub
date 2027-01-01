# Share transparent WebP assets across React-pdf pages

The Node renderer can receive a PNG buffer directly. Prepare each distinct WebP at the width it needs on the page, and share the conversion promise for every repeated placement. Await it before rendering so an unsupported animation fails the export with a useful message.

```js
import { readFile } from 'node:fs/promises'
import { createElement as h } from 'react'
import { Document, Image, Page, renderToBuffer } from '@react-pdf/renderer'
import { webpAssets } from './webp.mjs'

const asset = webpAssets() // new cache per job
const logo = await asset('brand-v3', 240, () => readFile('logo.webp'))
const page = () => h(Page, {}, h(Image, { src: logo, style: { width: 120 } }))
const pdf = await renderToBuffer(h(Document, {}, page(), page()))
```

The key identifies immutable bytes. At 144 pixels per inch, 120 PDF points call for 240 pixels. Repeated calls with the same key and pixel width share one load and one conversion, including concurrent calls. A smaller source keeps its original resolution. A failed load can be retried.

## Source adapters

Pass loaders that return a Node Buffer or Uint8Array. For a stream or remote response, apply your normal trust and byte limits upstream. These snippets assume bounded application assets.

```js
import { buffer } from 'node:stream/consumers'

const fromBytes = bytes => () => bytes
const fromStream = stream => () => buffer(stream)
const fromDataURI = uri => () => {
  const prefix = 'data:image/webp;base64,'
  if (!uri.startsWith(prefix)) throw new Error('Expected base64 WebP')
  return Buffer.from(uri.slice(prefix.length), 'base64')
}
const fromResponse = response => async () => {
  if (!response.ok) throw new Error('Asset unavailable')
  return new Uint8Array(await response.arrayBuffer())
}
```

[webp.mjs](webp.mjs) checks Sharp metadata, rejects multiple frames, honors orientation and preserves alpha. This still needs Sharp and a decode for every distinct key and size. The cache retains the PNGs until the job is released. For many unique assets, bound concurrency and consider generating reusable sized PNG variants when you publish the assets. This is a Node adapter for [React-pdf Image](https://react-pdf.org/components#image). Browser and edge runtimes are outside this example.

## Check

Use Node 24 and install Poppler’s `pdftoppm` on PATH for the test. Run `npm install --ignore-scripts` then `npm test`. The check creates a transparent WebP, renders two placements on a blue PDF page, rasterizes that page in memory and checks the pixels on both sides of each image. It also checks concurrent loads, resizing, rejection of animated input and retry. Tested with @react-pdf/renderer 4.9.2 and Sharp 0.35.6.
## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
