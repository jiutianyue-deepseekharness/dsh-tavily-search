/**
 * Tavily search provider for the DSH web seam, plus a local key pool.
 *
 * Registers the `tavily` search provider with `ctx.web`, keeps one credential
 * record per API key in the DSH credential store, rotates keys when a search
 * fails on a key-level error, and serves a loopback-only JSON admin route that
 * the companion settings page uses to list, add, and remove keys and to read
 * each key's remaining plan quota.
 *
 * @module @jiutianyue-deepseekharness/dsh-tavily-search
 */

import { randomUUID } from 'node:crypto'

/** Credential-record scope; also the admin route's first path segment. */
const SCOPE = 'tavily-search'
/** Every key record is `<scope>/key-<random>`; the `id` half must stay lowercase. */
const RECORD_PREFIX = `${SCOPE}/key-`
/** The web-seam provider id; `web.searchProvider` selects this value. */
const PROVIDER_ID = 'tavily'
/** Admin JSON endpoints the settings page calls, same-origin from the Web GUI. */
const ROUTE_PREFIX = `/${SCOPE}/admin`
const SEARCH_ENDPOINT = 'https://api.tavily.com/search'
const USAGE_ENDPOINT = 'https://api.tavily.com/usage'
const SEARCH_TIMEOUT_MS = 30_000
const USAGE_TIMEOUT_MS = 20_000
const SEARCH_DEPTH = 'basic'
const DEFAULT_MAX_RESULTS = 5
const TAVILY_MAX_RESULTS = 20
/** Query the settings page's test button runs when the user leaves the field empty. */
const DEFAULT_TEST_QUERY = 'Tavily search API'
const MAX_TEST_QUERY_LENGTH = 200
const MAX_BODY_BYTES = 16 * 1024
const MAX_ATTEMPTS = 3
const ENV_KEY_ID = 'env'

/** Services this plugin cannot work without: `ctx.web` is where the provider registers. */
export const inject = ['web']

/**
 * Register the search provider and the admin route.
 * @param ctx - owning Host plugin context.
 */
export async function apply(ctx) {
  const pool = { keys: [], cursor: 0 }
  /** Last activation report from the browser half; diagnostics only. */
  let clientReport = null
  const clientLog = []

  /**
   * The credential service is not a hard dependency at activation: this plugin
   * starts as soon as `ctx.web` exists, which can be before `credentials` mounts.
   * Resolving it per use keeps the key pool working whenever the store arrives.
   * @returns the mounted credential provider, if any.
   */
  function credentialsOf() {
    return ctx.get('credentials')
  }

  /** Read every stored key record; malformed or foreign records are skipped. */
  async function readStoredKeys() {
    const credentials = credentialsOf()
    if (credentials === undefined) return []
    let entries
    try {
      entries = await credentials.listRecords()
    } catch (error) {
      ctx.logger.warn('tavily-search: cannot list credential records')
      ctx.logger.warn(error)
      return []
    }
    const keys = []
    for (const entry of entries) {
      const recordKey = String(entry.key)
      if (!recordKey.startsWith(RECORD_PREFIX)) continue
      let record
      try {
        record = await credentials.readRecord(recordKey)
      } catch {
        continue
      }
      if (record === undefined || record.kind !== 'grant') continue
      const payload = record.payload !== null && typeof record.payload === 'object' ? record.payload : {}
      const value = typeof payload.key === 'string' ? payload.key.trim() : ''
      if (value === '') continue
      keys.push({
        id: recordKey.slice(SCOPE.length + 1),
        key: value,
        label: typeof payload.label === 'string' ? payload.label : '',
        createdAt: typeof payload.createdAt === 'string' ? payload.createdAt : '',
        origin: 'store',
      })
    }
    // Stable rotation order: oldest first, then id.
    keys.sort((left, right) => {
      if (left.createdAt !== right.createdAt) return left.createdAt < right.createdAt ? -1 : 1
      return left.id < right.id ? -1 : left.id > right.id ? 1 : 0
    })
    return keys
  }

  /** An environment key is the fallback only while the pool stores none. */
  function environmentKey() {
    const value = (process.env.TAVILY_API_KEY ?? '').trim()
    return value === '' ? undefined : value
  }

  /** Rebuild the in-memory pool from the credential store (or the environment). */
  async function refreshPool() {
    const stored = await readStoredKeys()
    if (stored.length > 0) {
      pool.keys = stored
      pool.cursor = pool.keys.length === 0 ? 0 : pool.cursor % pool.keys.length
      return pool.keys
    }
    const fallback = environmentKey()
    pool.keys = fallback === undefined
      ? []
      : [{ id: ENV_KEY_ID, key: fallback, label: 'TAVILY_API_KEY', createdAt: '', origin: 'env' }]
    pool.cursor = 0
    return pool.keys
  }

  await refreshPool()

  // The store may mount after this plugin; refresh the pool again when it does.
  ctx.inject(['credentials'], (child) => {
    child.effect(() => {
      void refreshPool()
      return () => {}
    }, 'tavily-search: credential store available')
  })

  ctx.logger.info(
    'tavily-search: %d key(s) available%s',
    pool.keys.length,
    credentialsOf() === undefined ? ' (credential store not mounted yet)' : '',
  )

  /** The seam's search provider: one Tavily query per call, rotating on failure. */
  const provider = {
    id: PROVIDER_ID,
    title: 'Tavily',
    description: {
      en: 'Tavily search API. Each search is billed against the plan of the key that serves it; the key pool rotates on quota and authentication failures.',
      zh: 'Tavily 搜索 API。每次搜索计入所服务密钥的套餐额度；遇到额度或鉴权失败时，密钥池会自动换用下一个密钥。',
    },
    available() {
      // Claim availability while a key can still arrive: with the credential
      // store mounted the page can add one without a restart, and search() then
      // reports the actionable "no key yet" failure instead of the seam's
      // generic WEB_PROVIDER_CONFIGURED_UNAVAILABLE.
      return pool.keys.length > 0 || credentialsOf() !== undefined
    },
    async ready() {
      if (pool.keys.length > 0) return true
      await refreshPool()
      return pool.keys.length > 0 || credentialsOf() !== undefined
    },
    async search(request, signal) {
      if (pool.keys.length === 0) await refreshPool()
      if (pool.keys.length === 0) {
        throw new Error(
          'Tavily 搜索未配置 API 密钥：请打开「插件 → 已安装插件 → Tavily 搜索 → 配置 Tavily 搜索」添加密钥，或设置环境变量 TAVILY_API_KEY。\n'
          + 'Tavily search has no API key: add one under Plugins → Installed plugins → Tavily search → Configure, or set TAVILY_API_KEY.',
        )
      }
      const maxResults = normalizeMaxResults(request.maxResults)
      const attempts = Math.min(pool.keys.length, MAX_ATTEMPTS)
      let lastError
      for (let attempt = 0; attempt < attempts; attempt += 1) {
        const index = (pool.cursor + attempt) % pool.keys.length
        const entry = pool.keys[index]
        try {
          const result = await callSearch(entry.key, request.query, maxResults, signal)
          pool.cursor = (index + 1) % pool.keys.length
          return result
        } catch (error) {
          lastError = error
          if (!isRotatable(error)) break
          ctx.logger.warn('tavily-search: key "%s" failed (%s), trying the next key', entry.id, describeError(error))
        }
      }
      throw lastError
    },
  }

  ctx.web.registerSearchProvider(provider)

  // The admin route is optional: a composition without a Web server keeps the
  // search provider and simply has no management page data source.
  ctx.inject(['webServer'], (webCtx) => {
    webCtx.effect(
      () => webCtx.webServer.register({ kind: 'prefix', path: ROUTE_PREFIX, handler: handleAdminRequest }),
      'tavily-search: admin route',
    )
  })

  /** Route one admin request; every response is JSON. */
  async function handleAdminRequest(req, res) {
    try {
      if (!isLoopbackRequest(req)) {
        sendJson(res, 403, { error: 'forbidden', message: 'The Tavily admin API only answers loopback requests.' })
        return
      }
      const url = new URL(req.url ?? '/', 'http://localhost')
      const path = url.pathname.slice(ROUTE_PREFIX.length) || '/'
      const method = (req.method ?? 'GET').toUpperCase()

      if (method === 'GET' && (path === '/' || path === '/state')) {
        // Re-read the store first: a key edited outside the page (another
        // session, or the store file itself) must show up on Refresh.
        await refreshPool()
        sendJson(res, 200, statePayload())
        return
      }
      if (method === 'GET' && path === '/health') {
        sendJson(res, 200, { ok: true, keys: pool.keys.length })
        return
      }
      if (method !== 'POST') {
        sendJson(res, 405, { error: 'method-not-allowed', message: `Unsupported method ${method} for ${path}.` })
        return
      }
      if (!isSameOrigin(req)) {
        sendJson(res, 403, { error: 'cross-origin', message: 'Cross-origin writes are refused.' })
        return
      }
      if (path === '/keys') {
        const body = await readJsonBody(req)
        const addedId = await addKey(body.label, body.key)
        sendJson(res, 200, { ...statePayload(), addedId })
        return
      }
      if (path === '/keys/delete') {
        const body = await readJsonBody(req)
        await removeKey(body.id)
        sendJson(res, 200, statePayload())
        return
      }
      if (path === '/quota') {
        const body = await readJsonBody(req)
        const ids = typeof body.id === 'string' && body.id !== '' ? [body.id] : undefined
        sendJson(res, 200, await quotaPayload(ids))
        return
      }
      if (path === '/test') {
        // A live round trip: one real Tavily search through one key, reported
        // with its latency so the page can show the key actually working.
        const body = await readJsonBody(req)
        sendJson(res, 200, await testSearch(body.id, body.query))
        return
      }
      if (path === '/hello') {
        // The browser half reports its activation and slot registrations here so
        // `state` can show whether the page is live (and why it is not). The user
        // agent separates a real browser page from a test harness that replays the
        // same payloads.
        const body = await readJsonBody(req)
        const entryCount = (value) => (typeof value === 'number' && Number.isFinite(value) ? value : null)
        clientReport = {
          at: new Date().toISOString(),
          ok: body.ok === true,
          stage: typeof body.stage === 'string' ? body.stage.slice(0, 80) : '',
          message: typeof body.message === 'string' ? body.message.slice(0, 500) : '',
          slots: Array.isArray(body.slots)
            ? body.slots.filter(item => typeof item === 'string').slice(0, 8)
            : [],
          userAgent: String(req.headers['user-agent'] ?? '').slice(0, 200),
          href: typeof body.href === 'string' ? body.href.slice(0, 300) : '',
          boot: typeof body.boot === 'string' ? body.boot.slice(0, 40) : '',
          entries: {
            items: entryCount(body.entries?.items),
            panels: entryCount(body.entries?.panels),
            mains: entryCount(body.entries?.mains),
          },
        }
        clientLog.push({ at: clientReport.at, ok: clientReport.ok, stage: clientReport.stage, boot: clientReport.boot, ua: clientReport.userAgent.slice(0, 60) })
        if (clientLog.length > 8) clientLog.shift()
        sendJson(res, 200, { ok: true })
        return
      }
      sendJson(res, 404, { error: 'not-found', message: `Unknown admin endpoint ${path}.` })
    } catch (error) {
      const status = typeof error?.status === 'number' ? error.status : 500
      if (status >= 500) {
        ctx.logger.warn('tavily-search: admin request failed')
        ctx.logger.warn(error)
      }
      sendJson(res, status, {
        error: typeof error?.code === 'string' ? error.code : 'internal',
        message: describeError(error),
      })
    }
  }

  /** The state the settings page renders: masked keys only, never a value. */
  function statePayload() {
    return {
      provider: { id: PROVIDER_ID, title: 'Tavily', registered: true },
      endpoints: { search: SEARCH_ENDPOINT, usage: USAGE_ENDPOINT },
      credentialStore: credentialsOf() !== undefined,
      environment: {
        configured: environmentKey() !== undefined,
        active: pool.keys.some(entry => entry.origin === 'env'),
      },
      client: clientReport,
      clientLog,
      keys: pool.keys.map(entry => ({
        id: entry.id,
        label: entry.label,
        masked: maskKey(entry.key),
        origin: entry.origin,
        createdAt: entry.createdAt,
      })),
      // The key the next real search would use; the page marks its row.
      activeId: pool.keys.length === 0 ? null : pool.keys[pool.cursor % pool.keys.length].id,
      checkedAt: new Date().toISOString(),
    }
  }

  /** Add one key record; duplicates and malformed values are refused. */
  async function addKey(rawLabel, rawKey) {
    const credentials = credentialsOf()
    if (credentials === undefined) throw failure(503, 'credentials-unavailable', 'The credential store is not mounted.')
    const value = typeof rawKey === 'string' ? rawKey.trim() : ''
    if (value.length < 16 || /\s/.test(value)) {
      throw failure(400, 'invalid-key', 'A Tavily key is at least 16 characters long and contains no spaces.')
    }
    if (pool.keys.some(entry => entry.origin === 'store' && entry.key === value)) {
      throw failure(409, 'duplicate-key', 'This key is already in the pool.')
    }
    const id = `key-${randomUUID().replace(/-/g, '').slice(0, 10)}`
    const label = typeof rawLabel === 'string' ? rawLabel.trim().slice(0, 60) : ''
    const createdAt = new Date().toISOString()
    await credentials.modifyRecord(`${SCOPE}/${id}`, async current => {
      if (current !== undefined) return undefined
      return { kind: 'grant', payload: { key: value, label, createdAt } }
    })
    await refreshPool()
    return id
  }

  /** Remove one key record. The environment fallback is not deletable. */
  async function removeKey(rawId) {
    const credentials = credentialsOf()
    if (credentials === undefined) throw failure(503, 'credentials-unavailable', 'The credential store is not mounted.')
    if (typeof rawId !== 'string' || !/^key-[a-z0-9]+$/.test(rawId)) {
      throw failure(400, 'invalid-id', 'Unknown key id.')
    }
    await credentials.deleteRecord(`${SCOPE}/${rawId}`)
    await refreshPool()
  }

  /** Query the Tavily usage endpoint for the whole pool or one key. */
  async function quotaPayload(ids) {
    const targets = ids === undefined ? pool.keys : pool.keys.filter(entry => ids.includes(entry.id))
    const results = await Promise.all(targets.map(entry => quotaFor(entry)))
    return { checkedAt: new Date().toISOString(), results }
  }

  /** One key's remaining plan quota, from `GET https://api.tavily.com/usage`. */
  async function quotaFor(entry) {
    const base = { id: entry.id, label: entry.label, masked: maskKey(entry.key) }
    try {
      const response = await timedFetch(
        USAGE_ENDPOINT,
        { method: 'GET', headers: { accept: 'application/json', authorization: `Bearer ${entry.key}` } },
        undefined,
        USAGE_TIMEOUT_MS,
      )
      if (response.status === 401 || response.status === 403) {
        return { ...base, ok: false, error: 'invalid-key' }
      }
      if (!response.ok) {
        return { ...base, ok: false, error: `HTTP ${response.status}` }
      }
      const body = await response.json()
      const keyInfo = body !== null && typeof body.key === 'object' && body.key !== null ? body.key : {}
      const account = body !== null && typeof body.account === 'object' && body.account !== null ? body.account : {}
      const planUsage = finiteOrNull(account.plan_usage)
      const planLimit = finiteOrNull(account.plan_limit)
      const keyUsage = finiteOrNull(keyInfo.usage)
      const keyLimit = finiteOrNull(keyInfo.limit)
      const remaining = planLimit !== null && planUsage !== null
        ? Math.max(planLimit - planUsage, 0)
        : keyLimit !== null && keyUsage !== null
          ? Math.max(keyLimit - keyUsage, 0)
          : null
      return {
        ...base,
        ok: true,
        plan: typeof account.current_plan === 'string' ? account.current_plan : null,
        planUsage,
        planLimit,
        keyUsage,
        keyLimit,
        remaining,
      }
    } catch (error) {
      return { ...base, ok: false, error: describeError(error) }
    }
  }

  /**
   * Run one real search through a chosen key and report the round trip.
   *
   * The page uses this to answer "is this key actually working?": one billed
   * request, its latency, and the first sources. Nothing rotates here — a
   * failure is the answer, not a reason to try the next key.
   */
  async function testSearch(rawId, rawQuery) {
    if (pool.keys.length === 0) await refreshPool()
    const query = typeof rawQuery === 'string' && rawQuery.trim() !== ''
      ? rawQuery.trim().slice(0, MAX_TEST_QUERY_LENGTH)
      : DEFAULT_TEST_QUERY
    const checkedAt = new Date().toISOString()
    if (pool.keys.length === 0) return { ok: false, checkedAt, query, error: 'no-key' }
    const activeIndex = pool.cursor % pool.keys.length
    const index = typeof rawId === 'string' && rawId !== ''
      ? pool.keys.findIndex(entry => entry.id === rawId)
      : activeIndex
    if (index < 0) return { ok: false, checkedAt, query, error: 'unknown-key' }
    const entry = pool.keys[index]
    const key = { id: entry.id, label: entry.label, masked: maskKey(entry.key), origin: entry.origin }
    const active = index === activeIndex
    const startedAt = Date.now()
    try {
      const result = await callSearch(entry.key, query, DEFAULT_MAX_RESULTS)
      return {
        ok: true,
        checkedAt,
        query,
        key,
        active,
        ms: Date.now() - startedAt,
        count: result.sources.length,
        contentLength: typeof result.content === 'string' ? result.content.length : 0,
        sources: result.sources.slice(0, 3).map(source => ({
          url: source.url,
          ...(typeof source.title === 'string' ? { title: source.title } : {}),
        })),
      }
    } catch (error) {
      return {
        ok: false,
        checkedAt,
        query,
        key,
        active,
        ms: Date.now() - startedAt,
        error: describeError(error),
        code: typeof error?.code === 'string' ? error.code : 'test-failed',
        rotatable: isRotatable(error),
      }
    }
  }
}

/** One Tavily search request, normalized to the web seam's result shape. */
async function callSearch(apiKey, query, maxResults, signal) {
  const response = await timedFetch(
    SEARCH_ENDPOINT,
    {
      method: 'POST',
      headers: { accept: 'application/json', 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        query,
        search_depth: SEARCH_DEPTH,
        max_results: maxResults,
        include_answer: false,
        include_raw_content: false,
        topic: 'general',
      }),
    },
    signal,
    SEARCH_TIMEOUT_MS,
  )
  if (!response.ok) {
    const detail = await readErrorDetail(response)
    const suffix = detail === '' ? '' : ` (${detail})`
    throw failure(response.status, 'tavily-error', `Tavily 搜索失败：HTTP ${response.status}${suffix}`)
  }
  const body = await response.json()
  return normalizeSearch(body)
}

/** Map Tavily's results to the seam's sources, deduplicated by URL. */
function normalizeSearch(body) {
  const results = body !== null && typeof body === 'object' && Array.isArray(body.results) ? body.results : []
  const sources = []
  const seen = new Set()
  for (const item of results) {
    const url = item !== null && typeof item.url === 'string' ? item.url.trim() : ''
    if (url === '' || seen.has(url)) continue
    seen.add(url)
    const source = { url }
    const title = typeof item.title === 'string' ? item.title.trim() : ''
    if (title !== '') source.title = title
    const content = typeof item.content === 'string' ? item.content.trim() : ''
    if (content !== '') {
      source.snippet = clampText(content, 320)
      source.summary = clampText(content, 1600)
    }
    const published = typeof item.published_date === 'string' ? item.published_date.trim() : ''
    if (published !== '') source.publishedAt = published
    sources.push(source)
  }
  const answer = typeof body.answer === 'string' ? body.answer.trim() : ''
  return {
    ...(answer === '' ? {} : { content: answer }),
    sources,
    truncated: false,
  }
}

/** `fetch` bound to both the caller's cancellation and a hard timeout. */
async function timedFetch(url, init, outerSignal, timeoutMs) {
  const timeout = AbortSignal.timeout(timeoutMs)
  const signal = outerSignal === undefined ? timeout : AbortSignal.any([outerSignal, timeout])
  return await fetch(url, { ...init, signal })
}

/** Read a bounded error body for a diagnostic suffix; never throws. */
async function readErrorDetail(response) {
  try {
    const text = await response.text()
    return text.replace(/\s+/g, ' ').trim().slice(0, 200)
  } catch {
    return ''
  }
}

/** Normalize a requested result count into Tavily's accepted range. */
function normalizeMaxResults(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return DEFAULT_MAX_RESULTS
  return Math.min(Math.max(Math.trunc(value), 1), TAVILY_MAX_RESULTS)
}

/** Truncate text with an ellipsis so summaries stay bounded. */
function clampText(text, limit) {
  if (text.length <= limit) return text
  return `${text.slice(0, limit - 1)}…`
}

/** A stable, non-reversible display form of a key. */
function maskKey(value) {
  if (value.length <= 12) return '••••••'
  return `${value.slice(0, 9)}…${value.slice(-4)}`
}

/** Whether another key may serve the same search after this failure. */
function isRotatable(error) {
  const status = error?.status
  if (typeof status !== 'number') return true
  return status === 401 || status === 403 || status === 429 || status === 432 || status === 433 || status >= 500
}

/** A failure with an HTTP status and a machine-readable code. */
function failure(status, code, message) {
  const error = new Error(message)
  error.status = status
  error.code = code
  return error
}

/** A readable message from an unknown thrown value. */
function describeError(error) {
  if (error instanceof Error && error.message !== '') return error.message
  return String(error)
}

/** A finite number, or null for absent and non-numeric fields. */
function finiteOrNull(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

/** Send one JSON response with no caching. */
function sendJson(res, status, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body),
  })
  res.end(body)
}

/** Read a bounded JSON request body; a missing body reads as an empty object. */
async function readJsonBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY_BYTES) throw failure(413, 'body-too-large', 'Request body is too large.')
    chunks.push(chunk)
  }
  if (size === 0) return {}
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    return parsed !== null && typeof parsed === 'object' ? parsed : {}
  } catch {
    throw failure(400, 'invalid-json', 'Request body is not valid JSON.')
  }
}

/** Loopback-only guard: the admin API never answers a non-local connection. */
function isLoopbackRequest(req) {
  const address = req.socket?.remoteAddress ?? ''
  const host = String(req.headers.host ?? '').replace(/:\d+$/, '').toLowerCase()
  const loopbackAddresses = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])
  const loopbackHosts = new Set(['127.0.0.1', 'localhost', '[::1]', '::1'])
  if (!loopbackAddresses.has(address) && !address.startsWith('127.')) return false
  return loopbackHosts.has(host)
}

/** Same-origin guard for writes; an absent Origin (non-browser caller) passes. */
function isSameOrigin(req) {
  const origin = req.headers.origin
  if (typeof origin !== 'string' || origin === '') return true
  try {
    const parsed = new URL(origin)
    return parsed.host === String(req.headers.host ?? '')
  } catch {
    return false
  }
}
