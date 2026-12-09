/**
 * Drive the plugin's admin route without the desktop app.
 *
 * The harness mounts `apply()` against a fake host context, captures the route
 * handler the plugin registers with `webServer`, and then calls `GET /state`
 * and `POST /test` the way the settings page does. That exercises the real
 * code path — credential pool, admin guards, Tavily round trip — in one process.
 *
 * Usage: node scripts/verify-test-endpoint.mjs ["optional query"]
 * The key is read from the DSH credential store on this machine.
 */

import { readFile } from 'node:fs/promises'

const CREDENTIALS = 'C:/Users/asus/.dsh/.credentials.yaml'
const PLUGIN = new URL('../index.js', import.meta.url)

const yaml = await readFile(CREDENTIALS, 'utf8')
const match = /tavily-search\/key-[0-9a-f]+:\r?\n\s+kind: grant\r?\n\s+payload:\r?\n\s+key: (\S+)/.exec(yaml)
if (match === null) {
  console.error('No Tavily key in the credential store.')
  process.exit(1)
}
const KEY = match[1]

const services = new Map()
const admin = { handler: null }

services.set('credentials', {
  listRecords: async () => [{ key: 'tavily-search/key-verify001' }],
  readRecord: async () => ({ kind: 'grant', payload: { key: KEY, label: 'verify', createdAt: '2026-01-01T00:00:00.000Z' } }),
  modifyRecord: async () => {},
  deleteRecord: async () => {},
})
services.set('webServer', {
  register: (spec) => {
    admin.handler = spec.handler
    return () => {}
  },
})

const ctx = {
  logger: { info: () => {}, warn: () => {}, error: () => {} },
  get: (name) => services.get(name),
  get webServer() { return services.get('webServer') },
  get credentials() { return services.get('credentials') },
  effect: (fn) => fn(),
  inject: (deps, cb) => {
    for (const dep of deps) if (!services.has(dep)) services.set(dep, {})
    return cb(ctx)
  },
  web: { registerSearchProvider: (provider) => services.set('searchProvider', provider) },
}

const plugin = await import(PLUGIN.href)
await plugin.apply(ctx)

if (admin.handler === null) {
  console.error('The plugin registered no admin route.')
  process.exit(1)
}

/** One admin call, shaped like the browser's same-origin request. */
async function call(method, path, body) {
  const payload = body === undefined ? '' : JSON.stringify(body)
  const req = {
    method,
    url: `/tavily-search/admin${path}`,
    headers: {
      host: '127.0.0.1:53707',
      origin: 'http://127.0.0.1:53707',
      'user-agent': 'verify-test-endpoint',
      'content-type': 'application/json',
    },
    socket: { remoteAddress: '127.0.0.1' },
    async *[Symbol.asyncIterator]() {
      if (payload !== '') yield Buffer.from(payload)
    },
  }
  const res = {
    statusCode: 0,
    body: '',
    writeHead(status) { this.statusCode = status },
    end(chunk) { this.body = String(chunk ?? '') },
  }
  await admin.handler(req, res)
  return { status: res.statusCode, json: JSON.parse(res.body) }
}

const state = await call('GET', '/state')
console.log('GET /state ->', state.status, 'keys:', state.json.keys?.length, 'activeId:', state.json.activeId)

const query = process.argv[2] ?? 'Tavily search API pricing'
const tested = await call('POST', '/test', { query })
console.log('POST /test ->', tested.status, JSON.stringify(tested.json, null, 2))

const missing = await call('POST', '/test', { id: 'key-doesnotexist' })
console.log('POST /test (unknown key) ->', missing.status, JSON.stringify(missing.json))

const provider = services.get('searchProvider')
console.log('registered provider:', provider?.id, 'available:', await provider?.available())
