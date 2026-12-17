import { isDeepStrictEqual } from 'node:util'
import assert from 'node:assert/strict'
import { fork } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as pause } from 'node:timers/promises'

const root = mkdtempSync(join(tmpdir(), 'watch-example-'))
const file = join(root, 'db.json')
const disk = () => JSON.parse(readFileSync(file, 'utf8'))
const save = db => writeFileSync(file, JSON.stringify(db, null, 2))
let child, url, stopped

async function until(condition) {
  const end = Date.now() + 8000
  while (Date.now() < end) {
    if (child.exitCode !== null) throw Error('CLI stopped early')
    if (await condition()) return
    await pause(50)
  }
  throw Error('Timed out waiting for listener or rows')
}

async function start(bin, flags) {
  url = undefined
  child = fork(fileURLToPath(new URL('./node_modules/' + bin, import.meta.url)),
    ['db.json', ...flags], {
      cwd: root, env: { ...process.env, NODE_ENV: 'development' },
      execArgv: ['--import', new URL('./local.mjs', import.meta.url).href],
      stdio: ['ignore', 'ignore', 'inherit', 'ipc']
    })
  stopped = new Promise(resolve => child.once('exit', resolve))
  child.on('message', ({ port }) => { url = 'http://127.0.0.1:' + port + '/posts' })
  await until(() => url)
}

async function stop() {
  if (!child) return
  child.kill()
  await stopped
  child = undefined
}

async function rows(expected) {
  await until(async () => {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(1000) })
      if (!response.ok) return false
      return isDeepStrictEqual(await response.json(), expected)
    } catch { return false } // v0 restarts the listener on an external edit
  })
}

async function run(bin, flags) {
  const seed = { posts: [{ id: '1', title: 'original' }] }
  save(seed)
  await start(bin, flags)
  await rows(seed.posts)
  let id
  for (const [method, body] of [
    ['POST', { title: 'added', extra: 1 }],
    ['PUT', { title: 'replaced', count: 0 }],
    ['PATCH', { count: 2 }],
  ]) {
    const response = await fetch(id === undefined ? url : url + '/' + id, {
      method, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body), signal: AbortSignal.timeout(5000)
    })
    assert.equal(response.status, method === 'POST' ? 201 : 200)
    const saved = disk().posts
    const result = await response.json()
    id ??= result.id
    assert.ok(id != null)
    const expected = method === 'PATCH' ? { title: 'replaced', count: 2 } : body
    assert.deepEqual(result, { ...expected, id })
    const posts = [...seed.posts, result]
    const immediate = isDeepStrictEqual(saved, posts)
    console.log(method, 'disk matched at response headers?', immediate)
    await until(() => isDeepStrictEqual(disk().posts, posts))
    await rows(posts)
  }
  const snapshot = disk()
  await stop()
  await start(bin, flags)
  await rows(snapshot.posts)
  // Allow the watcher to initialize after the CLI starts.
  await pause(400)
  snapshot.posts[0].title = 'fresh edit'
  save(snapshot)
  await rows(snapshot.posts)
  console.log('Fresh edit preserved both rows')

  seed.posts[0].title = 'stale edit'
  save(seed)
  await rows(seed.posts)
  assert.deepEqual(disk(), seed)
  await stop()
  await start(bin, flags)
  await rows(seed.posts)
  await stop()
  console.log('Stale edit left one row even after restart')
}

try {
  await run('stable/lib/cli/bin.js', ['--watch'])
  await run('beta/lib/bin.js', [])
} finally {
  await stop()
  rmSync(root, { recursive: true, force: true })
}
