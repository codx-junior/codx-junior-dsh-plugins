/**
 * Host-side reads from codx-cloud-engine.
 *
 * The browser never receives the cloud-engine token: this module is only
 * imported by the Host half, and the Client asks for a small, derived view of
 * the visible servers through an authenticated DSH route.
 */

import { setTimeout as delay } from 'node:timers/promises'

const REQUEST_TIMEOUT_MS = 20_000
const MAX_PAGES = 20
const MAX_SERVERS = 500
const ENRICH_CONCURRENCY = 4
const APP_LOGO_TIMEOUT_MS = 5_000
const ACTION_REQUEST_TIMEOUT_MS = 60_000
const ACTION_POLL_INTERVAL_MS = 500
const ACTION_WAIT_MS = 30_000

const ACTION_SPECS = {
  start: { method: 'POST', path: '/actions/poweron', body: {} },
  stop: { method: 'POST', path: '/actions/shutdown', body: {} },
  restart: { method: 'POST', path: '/actions/power_cycle', body: {} },
  remove: { method: 'DELETE', path: '', body: undefined },
}

/** Strong labels that may point at a UI even on another hostname. */
const STRONG_UI_LABELS = /^(url|ui|web ui|user interface|custom ui|app|control panel|dashboard|desktop|desktop \(novnc\)|novnc)$/i
/** Looser labels that describe a UI when the URL is on the server's own hostname. */
const UI_LABEL_HINT = /(?:^|[\s:(])(?:ui|web ui|user interface|website|panel|portal|console|dashboard|desktop|novnc|control panel|custom ui|home|login)(?:[\s:),-]|$)/i
/** Labels whose value can be a password, token, or similar connection secret. */
const CREDENTIAL_LABEL = /(?:^|\s)(?:password|passwd|passphrase|token|api key|secret|setup key|username|user name|login)$/i
/** A query, path, or fragment part carrying a credential. */
const SENSITIVE_URL_PART = /(token|secret|password|passwd|passphrase|pwd|api[_-]?key|access[_-]?key|auth|signature|session|(?:^|[_-])key(?:[_-]|$))/i

export class CloudEngineError extends Error {
  constructor(code, message, status) {
    super(message)
    this.name = 'CloudEngineError'
    this.code = code
    this.status = status
  }
}

/** Validate and normalize the engine's API base URL. */
export function normalizeApiBase(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error('The cloud engine API base URL is empty.')
  }
  const url = new URL(value.trim())
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error('The cloud engine API base URL must use http or https.')
  }
  if (url.username !== '' || url.password !== '') {
    throw new Error('The cloud engine API base URL must not contain credentials.')
  }
  url.search = ''
  url.hash = ''
  return url.href.replace(/\/+$/, '')
}

function requestSignal(signal, timeoutMs = REQUEST_TIMEOUT_MS) {
  const timeout = AbortSignal.timeout(timeoutMs)
  return signal === undefined ? timeout : AbortSignal.any([signal, timeout])
}

async function fetchJson(fetchImpl, url, token, signal, timeoutMs = REQUEST_TIMEOUT_MS, options = {}) {
  let response
  try {
    const headers = {
      accept: 'application/json',
      authorization: `Bearer ${token}`,
    }
    if (options.body !== undefined) headers['content-type'] = 'application/json'
    response = await fetchImpl(url, {
      method: options.method ?? 'GET',
      headers,
      ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
      redirect: 'error',
      signal: requestSignal(signal, timeoutMs),
    })
  } catch (error) {
    if (error instanceof Error && (error.name === 'AbortError' || error.name === 'TimeoutError')) throw error
    throw new CloudEngineError('engine/unreachable', 'Could not reach the cloud engine.', 502)
  }

  const text = await response.text()
  let payload
  try {
    payload = text === '' ? {} : JSON.parse(text)
  } catch (_error) {
    payload = undefined
  }
  if (!response.ok) {
    const code = typeof payload?.error?.code === 'string' ? payload.error.code : 'engine/http'
    const message = typeof payload?.error?.message === 'string'
      ? payload.error.message
      : `The cloud engine returned HTTP ${response.status}.`
    throw new CloudEngineError(code, message, response.status)
  }
  if (payload === undefined) {
    throw new CloudEngineError('engine/invalid-response', 'The cloud engine returned a non-JSON response.', response.status)
  }
  return payload
}

async function listServers({ apiBase, token, signal, fetchImpl }) {
  const servers = []
  let page = 1
  for (let index = 0; index < MAX_PAGES; index += 1) {
    const url = new URL(`${apiBase}/v1/servers`)
    url.searchParams.set('page', String(page))
    url.searchParams.set('per_page', '50')
    const payload = await fetchJson(fetchImpl, url, token, signal, APP_LOGO_TIMEOUT_MS)
    if (!Array.isArray(payload.servers)) {
      throw new CloudEngineError('engine/invalid-response', 'The cloud engine did not return a server list.', 502)
    }
    servers.push(...payload.servers)
    if (servers.length >= MAX_SERVERS) break
    const next = payload.meta?.pagination?.next_page
    if (next === null || next === undefined) break
    const nextPage = Number(next)
    if (!Number.isSafeInteger(nextPage) || nextPage <= page) break
    page = nextPage
  }
  return servers.slice(0, MAX_SERVERS)
}

async function listAppLogos({ apiBase, token, signal, fetchImpl }) {
  const logos = new Map()
  let page = 1
  for (let index = 0; index < MAX_PAGES; index += 1) {
    const url = new URL(`${apiBase}/v1/apps`)
    url.searchParams.set('page', String(page))
    url.searchParams.set('per_page', '50')
    const payload = await fetchJson(fetchImpl, url, token, signal)
    if (!Array.isArray(payload.apps)) {
      throw new CloudEngineError('engine/invalid-response', 'The cloud engine did not return an app catalog.', 502)
    }
    for (const app of payload.apps) {
      if (typeof app?.id === 'string' && typeof app.logo_url === 'string' && app.logo_url !== '') {
        logos.set(app.id, app.logo_url)
      }
    }
    const next = payload.meta?.pagination?.next_page
    if (next === null || next === undefined) break
    const nextPage = Number(next)
    if (!Number.isSafeInteger(nextPage) || nextPage <= page) break
    page = nextPage
  }
  return logos
}

async function readAppLogos(deps) {
  try {
    return await listAppLogos(deps)
  } catch (error) {
    if (deps.signal?.aborted === true) throw error
    return new Map()
  }
}

function sshCommand(host, port) {
  if (typeof host !== 'string' || host === '' || !Number.isSafeInteger(port) || port <= 0) return null
  return `ssh -p ${port} root@${host}`
}

function normalizeSsh(server, payload) {
  const fallbackHost = typeof server.public_net?.ipv4?.ip === 'string' ? server.public_net.ipv4.ip : null
  const host = typeof payload?.host === 'string' && payload.host !== '' ? payload.host : fallbackHost
  const port = Number.isSafeInteger(payload?.ssh_port) && payload.ssh_port > 0 ? payload.ssh_port : null
  const isPublic = payload?.ssh_public === true
  return {
    public: isPublic,
    host,
    port,
    user: 'root',
    command: isPublic ? sshCommand(host, port) : null,
    keyCount: Array.isArray(payload?.ssh_keys) ? payload.ssh_keys.length : 0,
  }
}

/**
 * The ssh_keys endpoint is authoritative for public access. If that read fails
 * (for example, a token that can list servers but cannot read one server's SSH
 * state), keep the card useful by falling back to the edge SSH port label.
 */
function fallbackSsh(server, error) {
  const host = typeof server.public_net?.ipv4?.ip === 'string' ? server.public_net.ipv4.ip : null
  const labelPort = Number(server.labels?.['cj.io/ssh-port'])
  const port = Number.isSafeInteger(labelPort) && labelPort > 0 ? labelPort : null
  const isPublic = port !== null && host !== null
  return {
    public: isPublic,
    host,
    port,
    user: 'root',
    command: isPublic ? sshCommand(host, port) : null,
    keyCount: null,
    warning: error instanceof Error ? error.message : String(error),
  }
}

async function readSsh(server, { apiBase, token, signal, fetchImpl }) {
  try {
    const payload = await fetchJson(
      fetchImpl,
      `${apiBase}/v1/servers/${encodeURIComponent(String(server.id))}/ssh_keys`,
      token,
      signal,
    )
    return normalizeSsh(server, payload)
  } catch (error) {
    if (signal?.aborted === true) throw error
    return fallbackSsh(server, error)
  }
}

/** Read one server's app metadata, retained deployments, usage output, and install logs. */
export async function fetchServerApp({ apiBase, token, serverId, signal, fetchImpl = fetch }) {
  return fetchJson(
    fetchImpl,
    `${apiBase}/v1/servers/${encodeURIComponent(String(serverId))}/app`,
    token,
    signal,
  )
}

async function readApp(server, { apiBase, token, signal, fetchImpl }) {
  if (server.app === null || server.app === undefined) return undefined
  try {
    return await fetchServerApp({ apiBase, token, serverId: server.id, signal, fetchImpl })
  } catch (error) {
    if (signal?.aborted === true) throw error
    return undefined
  }
}

const ACTION_ACTIVE_STATUSES = new Set(['running', 'pending', 'starting', 'queued', 'stopping', 'waiting'])
const ACTION_FAILED_STATUSES = new Set(['error', 'failed', 'cancelled', 'canceled'])

async function waitForAction({ apiBase, token, action, signal, fetchImpl, deadline }) {
  let current = action
  while (current !== null && typeof current === 'object'
    && ACTION_ACTIVE_STATUSES.has(current.status)
    && typeof current.id !== 'undefined'
    && Date.now() < deadline) {
    await delay(
      ACTION_POLL_INTERVAL_MS,
      undefined,
      signal === undefined ? undefined : { signal },
    )
    const payload = await fetchJson(
      fetchImpl,
      `${apiBase}/v1/actions/${encodeURIComponent(String(current.id))}`,
      token,
      signal,
    )
    current = payload?.action ?? payload
  }
  return current
}

/** Run a server lifecycle action and follow its engine action until it settles or waits long enough. */
export async function performServerAction({
  apiBase,
  token,
  serverId,
  action,
  signal,
  fetchImpl = fetch,
}) {
  const spec = ACTION_SPECS[action]
  if (spec === undefined) {
    throw new CloudEngineError('engine/invalid-action', 'Unknown server action.', 400)
  }
  const payload = await fetchJson(
    fetchImpl,
    `${apiBase}/v1/servers/${encodeURIComponent(String(serverId))}${spec.path}`,
    token,
    signal,
    ACTION_REQUEST_TIMEOUT_MS,
    { method: spec.method, body: spec.body },
  )
  let current = payload?.action ?? payload
  if (current !== null && typeof current === 'object'
    && ACTION_ACTIVE_STATUSES.has(current.status)
    && typeof current.id !== 'undefined') {
    current = await waitForAction({
      apiBase,
      token,
      action: current,
      signal,
      fetchImpl,
      deadline: Date.now() + ACTION_WAIT_MS,
    })
  }
  if (current !== null && typeof current === 'object' && ACTION_FAILED_STATUSES.has(current.status)) {
    const raw = current.error
    const message = typeof raw === 'string'
      ? raw
      : (typeof raw?.message === 'string' ? raw.message : 'The server action failed.')
    throw new CloudEngineError('engine/action-failed', message, 502)
  }
  return current
}

function safeUiUrl(raw) {
  if (typeof raw !== 'string') return null
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
    if (url.username !== '' || url.password !== '') return null
    for (const key of url.searchParams.keys()) {
      if (SENSITIVE_URL_PART.test(key)) return null
    }
    if (SENSITIVE_URL_PART.test(url.pathname)) return null
    if (url.hash !== '' && SENSITIVE_URL_PART.test(url.hash)) return null
    return url.href
  } catch (_error) {
    return null
  }
}

function appMetaOf(server, appDetails) {
  const fromList = server.app !== null && server.app !== undefined ? server.app : {}
  const fromDetails = appDetails?.app !== null && appDetails?.app !== undefined ? appDetails.app : {}
  // The list is the current server row; the app payload can be cached briefly.
  return { ...fromDetails, ...fromList }
}

function deploymentListOf(appDetails) {
  if (Array.isArray(appDetails?.deployments) && appDetails.deployments.length > 0) return appDetails.deployments
  if (Array.isArray(appDetails?.app?.deployments)) return appDetails.app.deployments
  return []
}

function usageTextsOf(server, appDetails, appMeta) {
  const texts = new Set()
  const add = text => {
    if (typeof text === 'string' && text.trim() !== '') texts.add(text)
  }
  add(server.app?.deployment?.usage)
  add(appMeta?.deployment?.usage)
  for (const deployment of deploymentListOf(appDetails)) add(deployment.usage)
  return [...texts]
}

function labelFromPrefix(prefix, fallback) {
  const cleaned = String(prefix ?? '')
    .replace(/^\s*\[[^\]]*\]\s*/, '')
    .replace(/[\s:*\-–—]+$/, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (cleaned === '') return fallback
  return cleaned.length > 60 ? `${cleaned.slice(0, 57)}…` : cleaned
}

function eachUrlInText(text, visit) {
  if (typeof text !== 'string' || text === '') return
  for (const line of text.split(/\r?\n/)) {
    const matcher = /https?:\/\/[^\s<>"')\]]+/g
    let match
    let previousEnd = 0
    while ((match = matcher.exec(line)) !== null) {
      visit(match[0].replace(/[),.;]+$/, ''), line.slice(previousEnd, match.index))
      previousEnd = matcher.lastIndex
    }
  }
}

function isRootUrl(url) {
  try {
    const parsed = new URL(url)
    return parsed.pathname === '/' && parsed.search === ''
  } catch (_error) {
    return false
  }
}

function publicHostnameOf(server) {
  const dns = typeof server.public_net?.ipv4?.dns_ptr === 'string'
    ? server.public_net.ipv4.dns_ptr.trim().replace(/\.$/, '')
    : ''
  if (dns !== '') return dns
  return typeof server.name === 'string' ? server.name.trim() : ''
}

/**
 * Extract the machine's UI candidates from its app metadata, deployment usage,
 * app description, and install logs. Logs are scanned on the Host; only the
 * derived URL list travels to the browser.
 */
export function extractUiUrls(server, appDetails) {
  const found = new Map()
  const appMeta = appMetaOf(server, appDetails)
  const serverHosts = new Set()
  if (typeof server.name === 'string' && server.name.trim() !== '') serverHosts.add(server.name.trim().toLowerCase())
  const publicHostname = publicHostnameOf(server)
  if (publicHostname !== '') serverHosts.add(publicHostname.toLowerCase())
  const add = (prefix, raw, options = {}) => {
    const url = safeUiUrl(raw)
    if (url === null || found.has(url)) return
    let sameHost = false
    try {
      sameHost = serverHosts.has(new URL(url).hostname.toLowerCase())
    } catch (_error) {
      sameHost = false
    }
    const rawLabel = labelFromPrefix(prefix, '')
    const strongLabel = STRONG_UI_LABELS.test(rawLabel)
    const labelHint = UI_LABEL_HINT.test(rawLabel)
    if (!sameHost) {
      if (options.allowOffHost !== true || !strongLabel) return
    } else if (options.requireHint === true) {
      if (rawLabel === '') {
        if (options.allowBare !== true) return
      } else if (!strongLabel && !labelHint) {
        return
      }
    }
    found.set(url, { label: rawLabel === '' ? (options.fallbackLabel ?? 'URL') : rawLabel, url })
  }

  const addTextUrls = (text, options) => {
    eachUrlInText(text, (raw, prefix) => add(prefix, raw, options))
  }

  // Usage output is the engine's canonical summary. A labelled URL may point
  // at another hostname, for example a custom UI domain.
  for (const usage of usageTextsOf(server, appDetails, appMeta)) {
    addTextUrls(usage, {
      fallbackLabel: 'URL',
      allowOffHost: true,
      allowBare: true,
      requireHint: true,
    })
  }

  // The engine routes an app through its public hostname. A failed app install
  // can still leave its base UI reachable, so keep the base URL available and
  // let the card's app status explain the state.
  if (appMeta.port !== null && appMeta.port !== undefined && publicHostname !== '') {
    add('App', `https://${publicHostname}/`, { fallbackLabel: 'App', requireHint: true })
    // Playwright Desktop's noVNC path is part of the app itself. Keep the
    // direct desktop reachable even when the install usage output is missing.
    if (appMeta.id === 'playwright-desktop') {
      add('Desktop (noVNC)', `https://${publicHostname}/vnc/vnc.html?autoconnect=true&resize=scale`, {
        fallbackLabel: 'Desktop (noVNC)',
        requireHint: true,
      })
    }
  }

  // App metadata and description links stay useful, but only a URL on this
  // server is a candidate for the embedded UI.
  add('App website', appMeta.website, { fallbackLabel: 'App website', requireHint: true })
  add('App documentation', appMeta.documentation, { fallbackLabel: 'App documentation', requireHint: true })
  addTextUrls(appMeta.description, {
    fallbackLabel: 'App description',
    allowBare: true,
    requireHint: true,
  })

  // Install logs contain shell noise and package mirrors. Keep only URLs on
  // the server's own hostname so they describe this machine's app.
  for (const deployment of deploymentListOf(appDetails)) {
    addTextUrls(deployment.log, {
      fallbackLabel: 'Install log',
      allowBare: true,
      requireHint: true,
    })
    if (deployment.output !== deployment.log) {
      addTextUrls(deployment.output, {
        fallbackLabel: 'Install log',
        allowBare: true,
        requireHint: true,
      })
    }
  }

  return [...found.values()]
}

function preferredUiUrl(urls) {
  if (urls.length === 0) return undefined
  return urls.find(entry => /^(url|ui|web ui|user interface|custom ui|app)$/i.test(entry.label))
    ?? urls.find(entry => /^(control panel|dashboard|website)$/i.test(entry.label))
    ?? urls.find(entry => isRootUrl(entry.url))
    ?? urls.find(entry => /desktop|novnc/i.test(entry.label))
    ?? urls[0]
}

/** Build the compact server shape sent to the browser. */
export function buildServerView(server, ssh, appDetails, appLogos) {
  const urls = extractUiUrls(server, appDetails)
  const primary = preferredUiUrl(urls)
  const ordered = primary === undefined
    ? urls
    : [primary, ...urls.filter(entry => entry !== primary)]
  const app = appMetaOf(server, appDetails)
  const catalogLogo = typeof app.id === 'string' && appLogos instanceof Map
    ? appLogos.get(app.id)
    : undefined
  const logoUrl = typeof app.logo_url === 'string' && app.logo_url !== ''
    ? app.logo_url
    : (typeof catalogLogo === 'string' && catalogLogo !== '' ? catalogLogo : null)
  return {
    id: server.id,
    name: server.name,
    status: server.status,
    ipv4: typeof server.public_net?.ipv4?.ip === 'string' ? server.public_net.ipv4.ip : null,
    app: app.id === undefined && app.name === undefined
      ? null
      : {
          id: typeof app.id === 'string' ? app.id : null,
          name: typeof app.name === 'string' ? app.name : null,
          status: typeof app.status === 'string' ? app.status : null,
          ready: app.ready === true,
          logoUrl,
        },
    ssh,
    ui: {
      urls: ordered,
      primaryUrl: primary?.url ?? null,
      primaryLabel: primary?.label ?? null,
    },
  }
}

function deploymentTime(deployment) {
  const parsed = Date.parse(deployment?.finished ?? deployment?.updated ?? deployment?.created ?? '')
  return Number.isFinite(parsed) ? parsed : 0
}

function latestDeploymentOf(app, deployments) {
  const currentId = app?.deployment?.id
  if (currentId !== undefined) {
    const current = deployments.find(deployment => deployment.id === currentId)
    if (current !== undefined) return current
  }
  if (deployments.length > 0) return [...deployments].sort((left, right) => deploymentTime(right) - deploymentTime(left))[0]
  return app?.deployment
}

function credentialValue(raw) {
  let value = String(raw ?? '').trim().replace(/[,\s]+$/, '')
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1)
  }
  return value
}

function looksLikeCredentialValue(value) {
  if (value === '' || value.length > 200) return false
  if (/\s/.test(value)) return false
  if (value.includes('://')) return false
  if (/^(?:[-._*]+|true|false|null|undefined|none|stored|hidden|redacted)$/i.test(value)) return false
  return true
}

/** Pull password/token/username lines from usage output and install logs. */
function extractCredentials(texts) {
  const found = new Map()
  const add = (label, raw) => {
    const cleanLabel = String(label ?? '').replace(/_/g, ' ').replace(/\s+/g, ' ').trim()
    if (!CREDENTIAL_LABEL.test(cleanLabel)) return
    const value = credentialValue(raw)
    if (!looksLikeCredentialValue(value)) return
    const key = `${cleanLabel.toLowerCase()}\0${value}`
    if (!found.has(key)) found.set(key, { label: cleanLabel, value })
  }
  for (const text of texts) {
    if (typeof text !== 'string' || text === '') continue
    for (const line of text.split(/\r?\n/)) {
      const colon = line.match(/^\s*(?:\[[^\]]+\]\s*)?([A-Za-z0-9][A-Za-z0-9 _().\/-]{0,60}?):\s+(.+?)\s*$/)
      if (colon !== null) add(colon[1], colon[2])
      const assignment = line.match(/^\s*(?:export\s+)?([A-Za-z][A-Za-z0-9_]{1,60})\s*=\s*(\S+)\s*$/)
      if (assignment !== null) add(assignment[1].replace(/_/g, ' '), assignment[2])
    }
  }
  return [...found.values()]
}

function extractAppLinks(app) {
  const links = new Map()
  const add = (kind, label, raw) => {
    const url = safeUiUrl(raw)
    if (url === null || links.has(url)) return
    links.set(url, { kind, label, url })
  }
  add('website', 'App website', app?.website)
  add('documentation', 'App documentation', app?.documentation)
  eachUrlInText(app?.description, raw => add('description', 'App description', raw))
  return [...links.values()]
}

/**
 * Build the optional, user-expanded install-log payload for one server. Raw
 * logs and credentials are sent only after the user opens this section.
 */
export function buildInstallLogView(serverId, appDetails) {
  const app = appDetails?.app !== null && typeof appDetails?.app === 'object' ? appDetails.app : {}
  const deployments = deploymentListOf(appDetails)
  const latest = latestDeploymentOf(app, deployments)
  const usageTexts = new Set()
  const addUsage = text => {
    if (typeof text === 'string' && text.trim() !== '') usageTexts.add(text)
  }
  addUsage(latest?.usage)
  addUsage(app?.deployment?.usage)
  const description = typeof app.description === 'string' ? app.description : ''
  const latestUsage = typeof latest?.usage === 'string' && latest.usage !== ''
    ? latest.usage
    : (typeof app?.deployment?.usage === 'string' ? app.deployment.usage : '')
  const log = typeof latest?.log === 'string' && latest.log !== ''
    ? latest.log
    : (typeof latest?.output === 'string' ? latest.output : '')
  return {
    serverId,
    app: {
      id: typeof app.id === 'string' ? app.id : null,
      name: typeof app.name === 'string' ? app.name : null,
      category: typeof app.category === 'string' ? app.category : null,
      description,
      website: typeof app.website === 'string' ? app.website : null,
      documentation: typeof app.documentation === 'string' ? app.documentation : null,
      status: typeof app.status === 'string' ? app.status : null,
      ready: app.ready === true,
    },
    deployment: latest !== undefined && latest !== null
      ? {
          id: latest.id ?? null,
          status: typeof latest.status === 'string' ? latest.status : null,
          finished: latest.finished ?? latest.updated ?? null,
          usage: latestUsage,
          log,
        }
      : null,
    credentials: extractCredentials([...usageTexts, log, description]),
    links: extractAppLinks(app),
  }
}

async function mapLimit(items, limit, operation) {
  const results = new Array(items.length)
  let next = 0
  async function worker() {
    for (;;) {
      const index = next
      next += 1
      if (index >= items.length) return
      results[index] = await operation(items[index], index)
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
  return results
}

function statusRank(status) {
  if (status === 'running') return 0
  if (status === 'starting' || status === 'initializing') return 1
  if (status === 'off' || status === 'stopped') return 2
  return 3
}

/** Read all visible servers, their SSH state, app metadata, and UI candidates. */
export async function fetchCloudServers({
  apiBase,
  token,
  signal,
  fetchImpl = fetch,
  appDetails: cachedAppDetails = {},
  logos: cachedLogos,
}) {
  const [servers, appLogos] = await Promise.all([
    listServers({ apiBase, token, signal, fetchImpl }),
    cachedLogos instanceof Map
      ? Promise.resolve(cachedLogos)
      : readAppLogos({ apiBase, token, signal, fetchImpl }),
  ])
  const enriched = await mapLimit(
    servers,
    ENRICH_CONCURRENCY,
    async server => {
      const cached = server.app !== null && server.app !== undefined
        ? cachedAppDetails?.[String(server.id)]
        : undefined
      const [ssh, appDetails] = await Promise.all([
        readSsh(server, { apiBase, token, signal, fetchImpl }),
        cached !== undefined
          ? Promise.resolve(cached)
          : readApp(server, { apiBase, token, signal, fetchImpl }),
      ])
      return { ssh, appDetails }
    },
  )
  const appDetailsByServer = {}
  const views = servers.map((server, index) => {
    const { ssh, appDetails } = enriched[index]
    if (appDetails !== undefined) appDetailsByServer[String(server.id)] = appDetails
    return buildServerView(server, ssh, appDetails, appLogos)
  })
  views.sort((left, right) => {
    const rank = statusRank(left.status) - statusRank(right.status)
    if (rank !== 0) return rank
    return String(left.name).localeCompare(String(right.name))
  })
  return {
    value: {
      servers: views,
      fetchedAt: new Date().toISOString(),
      dashboard: `${apiBase}/dashboard`,
      engineBase: apiBase,
    },
    appDetails: appDetailsByServer,
    logos: appLogos,
  }
}

/** Small process-local cache so opening the tab repeatedly does not reread every server. */
export function createCatalogCache({ ttlMs = 30_000, now = Date.now } = {}) {
  let value
  let expiresAt = 0
  return {
    get(force = false) {
      if (force) return undefined
      if (value === undefined || now() >= expiresAt) return undefined
      return value
    },
    set(next) {
      value = next
      expiresAt = now() + ttlMs
    },
    clear() {
      value = undefined
      expiresAt = 0
    },
  }
}
