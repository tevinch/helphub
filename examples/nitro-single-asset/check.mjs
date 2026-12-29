import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

const resolve = createRequire(import.meta.url).resolve
const cli = join(dirname(resolve('nitro/package.json')), 'dist/cli/index.mjs')
const expected = readFileSync(resolve('z3-solver/build/z3-built.js'))
const keep = readFileSync('public/keep.txt')
const host = '127.0.0.1'
const scratch = mkdtempSync(join(tmpdir(), 'asset-check-'))
const env = { ...process.env, TMPDIR: scratch, TEMP: scratch, TMP: scratch, NITRO_HOST: host, HOST: host }

async function checkServer(mode) {
  const socket = createServer().listen(0, host)
  await once(socket, 'listening')
  const port = String(socket.address().port)
  await new Promise((done) => socket.close(done))
  const args = mode === 'dev'
    ? [cli, 'dev', '--host=' + host, '--port=' + port]
    : ['.output/server/index.mjs']
  const child = spawn(process.execPath, args, {
    env: { ...env, PORT: port, NITRO_PORT: port },
    stdio: 'inherit',
  })
  const exited = once(child, 'exit')
  const get = (name) => fetch(`http://${host}:${port}/${name}`, {
    redirect: 'error', signal: AbortSignal.timeout(5000),
  })

  try {
    let ready = false
    for (let i = 0; i < 150; i++) {
      assert.equal(child.exitCode, null, mode + ' exited early')
      const res = await get('keep.txt').catch(() => null)
      if (res?.ok) {
        assert.ok(Buffer.from(await res.arrayBuffer()).equals(keep))
        ready = true
        break
      }
      await delay(100)
    }
    assert.ok(ready, mode + ' failed to serve keep.txt')
    const script = await get('z3-built.js')
    assert.equal(script.status, 200)
    const type = script.headers.get('content-type')
    assert.match(type, /^(text|application)\/javascript\b/i)
    assert.ok(Buffer.from(await script.arrayBuffer()).equals(expected))
    for (const name of ['node.js', 'browser.js', 'z3-built.wasm', 'z3-built.js.bak', 'z3-built.js.map']) {
      const res = await get(name)
      assert.equal(res.status, 404, name)
      await res.body?.cancel()
    }
    console.log(mode, expected.length, 'bytes,', type, 'and five 404 responses')
  } finally {
    child.kill()
    const force = setTimeout(() => child.kill('SIGKILL'), 3000)
    await exited
    clearTimeout(force)
  }
}

try {
  await checkServer('dev')
  const build = () => execFileSync(process.execPath, [cli, 'build'], { env, stdio: 'inherit' })
  build()
  writeFileSync('.output/public/z3-built.js.bak', 'stale')
  build()
  assert.deepEqual(readdirSync('.output/public').sort(), ['keep.txt', 'z3-built.js'])
  assert.ok(readFileSync('.output/public/z3-built.js').equals(expected))
  await checkServer('production')
  assert.ok(readFileSync('public/keep.txt').equals(keep))
} finally {
  rmSync(scratch, { recursive: true, force: true })
}
