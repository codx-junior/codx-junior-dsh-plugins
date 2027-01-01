/**
 * Host half of the Files plus bundle: authenticated owner-only routes that
 * create folders and write, create, and delete workspace files through the
 * composed filesystem.
 * The browser client calls these from the Files context menu and editor.
 */

import { randomUUID } from 'node:crypto'

/** Plugin name registered with the Loader. */
export const name = 'files-plus'

/** Host services this plugin consumes. */
export const inject = ['connection', 'workspaceFiles', 'fs', 'sandboxPolicy']

const ROUTE_PREFIX = '/api/workspace-files-plus/'
const OPERATIONS = ['write', 'create', 'delete', 'mkdir']
const MAX_CONTENT_BYTES = 5 * 1024 * 1024

class FilesPlusError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'FilesPlusError'
    this.code = code
  }
}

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
  if (error !== null && typeof error === 'object' && typeof error.code === 'string') {
    return {
      code: error.code,
      message: typeof error.message === 'string' && error.message !== '' ? error.message : 'The file operation failed.',
    }
  }
  return {
    code: 'files-plus/internal',
    message: error instanceof Error ? error.message : String(error),
  }
}

function checkContent(content) {
  if (typeof content !== 'string') {
    throw new FilesPlusError('files-plus/bad-request', 'File content must be text.')
  }
  if (Buffer.byteLength(content, 'utf8') > MAX_CONTENT_BYTES) {
    throw new FilesPlusError('files-plus/too-large', 'The file is too large for the browser editor.')
  }
}

function policyFor(ctx, sessionId, scope) {
  const session = ctx.get('sessions')?.get(sessionId)
  if (session !== undefined) return ctx.sandboxPolicy.resolve({ session })
  const deployment = ctx.sandboxPolicy.resolve()
  return { ...deployment, workspaceRoot: scope.workspaceRoot }
}

async function resolveTarget(ctx, sessionId, path, signal) {
  if (typeof sessionId !== 'string' || sessionId === '') {
    throw new FilesPlusError('files-plus/bad-request', 'A session id is required.')
  }
  if (typeof path !== 'string' || path === '' || path.includes('\0')) {
    throw new FilesPlusError('files-plus/bad-request', 'A file path is required.')
  }
  const scope = await ctx.workspaceFiles.scopeOf(sessionId, signal)
  if (scope === undefined) {
    throw new FilesPlusError('files-plus/unknown-session', 'No Session has that identity.')
  }
  const root = await ctx.fs.resolve(scope.workspaceRoot, { signal })
  const target = await ctx.fs.resolve(path, { cwd: scope.workspaceRoot, signal })
  if (target.targetKey === root.targetKey) {
    throw new FilesPlusError('files-plus/not-regular-file', 'The workspace root is not a file.')
  }
  if (!ctx.fs.contains(root, target)) {
    throw new FilesPlusError('files-plus/outside-workspace', 'The path is outside the Session workspace.')
  }
  return { scope, target }
}

async function execute(ctx, operation, payload, signal) {
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new FilesPlusError('files-plus/bad-request', 'A JSON object body is required.')
  }
  const { scope, target } = await resolveTarget(ctx, payload.sessionId, payload.path, signal)
  const policy = policyFor(ctx, payload.sessionId, scope)
  if (operation === 'write') {
    checkContent(payload.content)
    if (typeof payload.expectedVersion !== 'string' || payload.expectedVersion === '') {
      throw new FilesPlusError('files-plus/bad-request', 'An expected file version is required.')
    }
    const outcome = await ctx.fs.writeText(
      target,
      payload.content,
      { kind: 'replaceIfVersion', version: payload.expectedVersion },
      signal,
      policy,
    )
    return { operation: outcome.operation, version: outcome.version }
  }
  if (operation === 'create') {
    const content = payload.content === undefined ? '' : payload.content
    checkContent(content)
    const outcome = await ctx.fs.writeText(target, content, { kind: 'createIfAbsent' }, signal, policy)
    return { operation: outcome.operation, version: outcome.version }
  }
  if (operation === 'delete') {
    if (typeof payload.expectedVersion !== 'string' || payload.expectedVersion === '') {
      throw new FilesPlusError('files-plus/bad-request', 'An expected file version is required.')
    }
    await ctx.fs.deleteFile(target, { version: payload.expectedVersion }, signal, policy)
    return { deleted: true }
  }
  if (operation === 'mkdir') {
    const existing = await ctx.fs.stat(target, signal)
    if (existing !== undefined) {
      throw new FilesPlusError(
        'files-plus/already-exists',
        existing.type === 'directory'
          ? 'A folder with that path already exists.'
          : 'A file with that path already exists.',
      )
    }
    // The filesystem contract has no mkdir primitive. Writing a unique child
    // creates the missing parent directory, and deleting the child leaves an
    // empty directory behind.
    const placeholder = await ctx.fs.resolve(`.dsh-mkdir-${randomUUID()}`, {
      cwd: target.displayPath,
      signal,
    })
    const outcome = await ctx.fs.writeText(placeholder, '', { kind: 'createIfAbsent' }, signal, policy)
    try {
      await ctx.fs.deleteFile(placeholder, { version: outcome.version }, signal, policy)
    } catch (error) {
      throw new FilesPlusError(
        'files-plus/mkdir-incomplete',
        `The folder was created, but its temporary marker could not be removed: ${error instanceof Error ? error.message : String(error)}`,
      )
    }
    return { created: true }
  }
  throw new FilesPlusError('files-plus/bad-request', 'Unknown file operation.')
}

async function handle(ctx, operation, request) {
  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: { code: 'files-plus/method-not-allowed', message: 'Only POST is supported.' } }, 405)
  }
  let payload
  try {
    payload = await request.json()
  } catch (_error) {
    return jsonResponse({ ok: false, error: { code: 'files-plus/bad-request', message: 'The request body is not valid JSON.' } }, 400)
  }
  try {
    const value = await execute(ctx, operation, payload, request.signal)
    return jsonResponse({ ok: true, value })
  } catch (error) {
    return jsonResponse({ ok: false, error: errorBody(error) })
  }
}

/** @param ctx - Host context carrying Connection, the workspace files scope, and the filesystem. */
export function apply(ctx) {
  for (const operation of OPERATIONS) {
    ctx.effect(() => ctx.connection.fetch.register({
      path: ROUTE_PREFIX + operation,
      methods: ['POST'],
      requestBody: 'buffered',
      fetch: request => handle(ctx, operation, request),
    }), `files-plus: ${operation} route`)
  }
}
