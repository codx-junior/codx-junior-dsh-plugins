/**
 * Host half of Cloud servers.
 *
 * Registers authenticated, owner-only routes that read codx-cloud-engine with
 * the profile's MCP_ENGINE_TOKEN credential. The token never leaves the Host.
 * The server list carries app-derived UI URLs; the larger install logs and
 * extracted credentials are read only when the user opens a log section.
 */

import {
  CloudEngineError,
  buildInstallLogView,
  createCatalogCache,
  fetchCloudServers,
  fetchServerApp,
  normalizeApiBase,
  performServerAction,
} from './engine.js'

export const name = 'cj-cloud-servers'
export const inject = ['connection', 'credentials']

const LIST_ROUTE = '/api/cloud-servers/list'
const APP_ROUTE = '/api/cloud-servers/app'
const CONFIG_ROUTE = '/api/cloud-servers/config'
const ACTION_ROUTE = '/api/cloud-servers/action'
const DEFAULT_API_BASE = 'https://cloud.codx-junior.ai'
const DEFAULT_CREDENTIAL_REF = 'MCP_ENGINE_TOKEN'
const SERVER_ACTIONS = new Set(['start', 'stop', 'restart', 'remove'])
const SERVER_UI_LINK_PROMPT = [
  'Cloud engine server UIs:',
  'To open a cloud-engine server UI in the Cloud servers right-sidebar panel, write a Markdown file-style link whose destination is `.cloud-server-ui/<server-id-or-name>`, for example `[Open Playwright UI](.cloud-server-ui/98)`.',
  'Put it in a Markdown link, not inline code.',
  'This is a link token, not a workspace file; the Cloud servers plugin claims it before the file viewer.',
  'Use the numeric server id or the exact server name from the cloud-engine server list (the engine `list_servers` tool when available).',
  'Use the server\u2019s https URL only for an ordinary browser link.',
  'This works while the Cloud servers plugin is enabled.',
].join(' ')

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  })
}

function errorBody(error) {
  if (error instanceof CloudEngineError) {
    if (error.status === 401) {
      return {
        code: 'cloud-servers/unauthorized',
        message: 'The cloud engine rejected the saved token. Check the MCP_ENGINE_TOKEN credential.',
      }
    }
    if (error.status === 403) {
      return {
        code: 'cloud-servers/forbidden',
        message: 'The saved token is not allowed to perform that cloud engine operation.',
      }
    }
    return { code: error.code, message: error.message }
  }
  if (error instanceof Error && (error.name === 'AbortError' || error.name === 'TimeoutError')) {
    return { code: 'cloud-servers/timeout', message: 'The cloud engine did not answer in time.' }
  }
  return {
    code: 'cloud-servers/internal',
    message: error instanceof Error ? error.message : String(error),
  }
}

function errorStatus(error) {
  if (error instanceof CloudEngineError) return 502
  if (error instanceof Error && (error.name === 'AbortError' || error.name === 'TimeoutError')) return 504
  return 500
}

/** @param ctx - Host context with Connection and the credential store. */
export function apply(ctx, config = {}) {
  const apiBase = normalizeApiBase(config.apiBase ?? DEFAULT_API_BASE)
  const providerUrl = normalizeApiBase(config.providerUrl ?? new URL(apiBase).origin)
  const credentialRef = typeof config.credentialRef === 'string' && config.credentialRef !== ''
    ? config.credentialRef
    : DEFAULT_CREDENTIAL_REF
  const requestedTtl = Number(config.cacheTtlMs)
  const cacheTtlMs = Number.isFinite(requestedTtl)
    ? Math.max(0, Math.min(requestedTtl, 3_600_000))
    : 30_000
  const catalogCache = createCatalogCache({ ttlMs: cacheTtlMs })
  const appCache = createCatalogCache({ ttlMs: Math.max(cacheTtlMs, 60_000) })
  const logoCache = createCatalogCache({ ttlMs: Math.max(cacheTtlMs, 5 * 60_000) })

  async function readToken() {
    const hit = await ctx.credentials.resolve(credentialRef)
    if (hit === undefined || typeof hit.value !== 'string' || hit.value === '') return undefined
    return hit.value
  }

  function notConfigured() {
    return jsonResponse({
      ok: false,
      error: {
        code: 'cloud-servers/not-configured',
        message: `No cloud engine token is configured. Set the ${credentialRef} credential in DSH.`,
      },
      providerUrl,
    }, 503)
  }

  async function handleList(request) {
    if (request.method !== 'GET') {
      return jsonResponse({
        ok: false,
        error: { code: 'cloud-servers/method-not-allowed', message: 'Only GET is supported.' },
        providerUrl,
      }, 405)
    }
    try {
      const force = new URL(request.url).searchParams.get('refresh') === '1'
      const cached = catalogCache.get(force)
      if (cached !== undefined) return jsonResponse({ ok: true, value: cached })

      const token = await readToken()
      if (token === undefined) return notConfigured()

      const loaded = await fetchCloudServers({
        apiBase,
        token,
        signal: request.signal,
        appDetails: force ? {} : (appCache.get(false) ?? {}),
        logos: force ? undefined : logoCache.get(false),
      })
      loaded.value.providerUrl = providerUrl
      catalogCache.set(loaded.value)
      appCache.set(loaded.appDetails)
      logoCache.set(loaded.logos)
      return jsonResponse({ ok: true, value: loaded.value })
    } catch (error) {
      return jsonResponse({ ok: false, error: errorBody(error), providerUrl }, errorStatus(error))
    }
  }

  async function handleConfig(request) {
    if (request.method !== 'GET') {
      return jsonResponse({
        ok: false,
        error: { code: 'cloud-servers/method-not-allowed', message: 'Only GET is supported.' },
      }, 405)
    }
    return jsonResponse({ ok: true, value: { providerUrl } })
  }

  async function handleAction(request) {
    if (request.method !== 'POST') {
      return jsonResponse({
        ok: false,
        error: { code: 'cloud-servers/method-not-allowed', message: 'Only POST is supported.' },
      }, 405)
    }
    let payload
    try {
      payload = await request.json()
    } catch (_error) {
      return jsonResponse({
        ok: false,
        error: { code: 'cloud-servers/bad-request', message: 'The request body is not valid JSON.' },
      }, 400)
    }
    const serverId = payload !== null && typeof payload === 'object' ? payload.serverId : undefined
    const action = payload !== null && typeof payload === 'object' ? payload.action : undefined
    if ((typeof serverId !== 'string' && typeof serverId !== 'number')
      || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(String(serverId))) {
      return jsonResponse({
        ok: false,
        error: { code: 'cloud-servers/bad-request', message: 'A valid serverId is required.' },
      }, 400)
    }
    if (typeof action !== 'string' || !SERVER_ACTIONS.has(action)) {
      return jsonResponse({
        ok: false,
        error: { code: 'cloud-servers/bad-request', message: 'Unknown server action.' },
      }, 400)
    }
    if (action === 'remove' && payload.confirm !== true) {
      return jsonResponse({
        ok: false,
        error: {
          code: 'cloud-servers/confirmation-required',
          message: 'Removing a server requires explicit confirmation.',
        },
      }, 400)
    }
    try {
      const token = await readToken()
      if (token === undefined) return notConfigured()
      const result = await performServerAction({
        apiBase,
        token,
        serverId: String(serverId),
        action,
        signal: request.signal,
      })
      catalogCache.clear()
      appCache.clear()
      return jsonResponse({ ok: true, value: { action: result } })
    } catch (error) {
      return jsonResponse({ ok: false, error: errorBody(error) }, errorStatus(error))
    }
  }

  async function handleApp(request) {
    if (request.method !== 'GET') {
      return jsonResponse({
        ok: false,
        error: { code: 'cloud-servers/method-not-allowed', message: 'Only GET is supported.' },
      }, 405)
    }
    const serverId = new URL(request.url).searchParams.get('serverId')
    if (typeof serverId !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(serverId)) {
      return jsonResponse({
        ok: false,
        error: { code: 'cloud-servers/bad-request', message: 'A serverId query parameter is required.' },
      }, 400)
    }
    try {
      const force = new URL(request.url).searchParams.get('refresh') === '1'
      let cached = appCache.get(false)
      let details = force ? undefined : cached?.[serverId]
      if (details === undefined) {
        const token = await readToken()
        if (token === undefined) return notConfigured()
        details = await fetchServerApp({
          apiBase,
          token,
          serverId,
          signal: request.signal,
        })
        cached = appCache.get(false) ?? {}
        appCache.set({ ...cached, [serverId]: details })
      }
      return jsonResponse({ ok: true, value: buildInstallLogView(serverId, details) })
    } catch (error) {
      return jsonResponse({ ok: false, error: errorBody(error) }, errorStatus(error))
    }
  }

  ctx.effect(() => ctx.connection.fetch.register({
    path: LIST_ROUTE,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: handleList,
  }), 'cj-cloud-servers: list route')
  ctx.effect(() => ctx.connection.fetch.register({
    path: APP_ROUTE,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: handleApp,
  }), 'cj-cloud-servers: app log route')
  ctx.effect(() => ctx.connection.fetch.register({
    path: CONFIG_ROUTE,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: handleConfig,
  }), 'cj-cloud-servers: config route')
  ctx.effect(() => ctx.connection.fetch.register({
    path: ACTION_ROUTE,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: handleAction,
  }), 'cj-cloud-servers: action route')

  ctx.inject(['systemPrompt'], (scope) => {
    scope.effect(() => scope.systemPrompt.section({
      name: 'ui:cloud-server-ui-links',
      order: 9100,
      text: SERVER_UI_LINK_PROMPT,
      retirement: 'The Cloud servers custom-link instructions no longer apply.',
    }), 'cj-cloud-servers: session link instructions')
  })
}
