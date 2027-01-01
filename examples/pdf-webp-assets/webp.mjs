import sharp from 'sharp'

async function convert(bytes, maxWidth) {
  if (!(bytes instanceof Uint8Array)) throw new TypeError('Expected WebP bytes')
  const image = sharp(bytes, { limitInputPixels: 25_000_000 })
  const meta = await image.metadata()
  if (meta.format !== 'webp') throw new TypeError('Expected a WebP asset')
  if ((meta.pages ?? 1) > 1) {
    throw new Error('Animated WebP: choose a still frame before exporting')
  }
  // Apply EXIF orientation first. Never enlarge the original.
  return image.autoOrient().resize({ width: maxWidth, withoutEnlargement: true })
    .png().toBuffer()
}

// One instance per export. A key names one immutable asset at one output size.
export function webpAssets() {
  const pending = new Map()
  return function asset(key, maxWidth, load) {
    if (!Number.isSafeInteger(maxWidth) || maxWidth < 1) {
      throw new TypeError('maxWidth must be a positive integer')
    }
    if (typeof key !== 'string' || !key) throw new TypeError('Expected an asset ID')
    const id = JSON.stringify([key, maxWidth])
    if (!pending.has(id)) {
      const task = Promise.resolve().then(load).then(bytes => convert(bytes, maxWidth))
      pending.set(id, task)
      task.catch(() => pending.delete(id))
    }
    return pending.get(id)
  }
}
