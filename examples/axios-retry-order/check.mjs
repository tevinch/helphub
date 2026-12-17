import assert from 'node:assert/strict'
import { once } from 'node:events'
import http from 'node:http'
import axios from 'axios'
import axiosRetry from 'axios-retry'

async function check(statuses, mode) {
  const events = []
  const received = []
  const header = 'X-Revision'
  const server = http.createServer((req, res) => {
    const value = req.headers[header.toLowerCase()]
    events.push('server:' + value)
    const status = statuses[received.length] ?? 500
    received.push(value)
    res.writeHead(status, { Connection: 'close' })
    res.end(String(status))
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  try {
    const client = axios.create({
      baseURL: 'http://127.0.0.1:' + server.address().port,
      proxy: false,
      timeout: 5000
    })
    let revision = 1
    axiosRetry(client, {
      retries: 2,
      async onRetry(count) {
        await new Promise(resolve => setImmediate(resolve))
        revision = count + 1
        events.push('ready:' + revision)
      }
    })
    client.interceptors.request.use(config => {
      events.push('before:' + (config.headers.get(header) ?? '-'))
      if (mode !== 'fill' || !config.headers.has(header)) {
        config.headers.set(header, String(revision))
      }
      return config
    }, undefined, { runWhen: () => mode !== 'once' || revision === 1 })

    const status = await client.get('/').then(
      res => res.status,
      err => err.response?.status
    )
    assert.equal(status, statuses.at(-1))
    const expected = []
    for (let i = 0; i < statuses.length; i++) {
      if (i > 0) expected.push('ready:' + (i + 1))
      if (!i || mode !== 'once') {
        expected.push('before:' + (i === 0 ? '-' : mode === 'set' ? i : 1))
      }
      expected.push('server:' + (mode === 'set' ? i + 1 : 1))
    }
    assert.deepEqual(events, expected)
    assert.deepEqual(received, statuses.map((_, i) => String(mode === 'set' ? i + 1 : 1)))
    console.log(mode, status, events.join('  '))
  } finally {
    server.close()
    await once(server, 'close')
  }
}

for (const mode of ['set', 'fill', 'once']) await check([503, 503, 200], mode)
await check([503, 503, 503], 'set')
await check([404], 'set')
await check([200], 'set')
await check([503, 503, 200], 'set')
