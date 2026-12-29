import { copyFileSync, mkdtempSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { defineConfig } from 'nitro'

const resolve = createRequire(import.meta.url).resolve
const source = resolve('z3-solver/build/z3-built.js')
const dir = mkdtempSync(join(tmpdir(), 'nitro-single-'))
const clean = () => rmSync(dir, { recursive: true, force: true })
try {
  copyFileSync(source, join(dir, 'z3-built.js'))
} catch (error) {
  clean()
  throw error
}

export default defineConfig({
  publicAssets: [{ dir, baseURL: '/' }],
  hooks: { close: clean },
})
