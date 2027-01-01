import assert from 'node:assert/strict'
import test from 'node:test'
import { resolveTarget } from '../targets.js'

const workspaces = [
  { id: 'w1', title: 'Website', path: '/work/website' },
  { id: 'w2', title: 'Current', path: '/work/current' }
]

const registry = {
  list: () => workspaces,
  resolveByPath: async () => undefined
}

test('resolveTarget keeps this_chat local and rejects a project for it', async () => {
  assert.deepEqual(await resolveTarget({
    sessionId: 'session-1',
    workspaceRegistry: registry
  }), {
    request: { kind: 'session', sessionId: 'session-1' },
    echo: { kind: 'this_chat', sessionId: 'session-1' }
  })

  await assert.rejects(() => resolveTarget({
    target: 'this_chat',
    project: 'Website',
    sessionId: 'session-1',
    workspaceRegistry: registry
  }), /project requires target new_chat or new_chat_each_run/)
})

test('resolveTarget maps new_chat to a reusable new conversation', async () => {
  assert.deepEqual(await resolveTarget({
    target: 'new_chat',
    project: 'Website',
    cwd: '/work/current',
    sessionId: 'session-1',
    workspaceRegistry: registry,
    agentPreset: 'standard'
  }), {
    request: { kind: 'new_once', create: { cwd: '/work/website', agentPreset: 'standard' } },
    echo: { kind: 'new_chat', project: { title: 'Website', path: '/work/website' } }
  })
})

test('resolveTarget maps new_chat_each_run to a fresh conversation per run', async () => {
  assert.deepEqual(await resolveTarget({
    target: 'new_chat_each_run',
    project: 'Website',
    cwd: '/work/current',
    sessionId: 'session-1',
    workspaceRegistry: registry
  }), {
    request: { kind: 'new', create: { cwd: '/work/website' } },
    echo: { kind: 'new_chat_each_run', project: { title: 'Website', path: '/work/website' } }
  })
})

test('resolveTarget defaults new chats to the current project and can omit a project', async () => {
  assert.deepEqual(await resolveTarget({
    target: 'new_chat',
    cwd: '/work/current',
    sessionId: 'session-1',
    workspaceRegistry: registry
  }), {
    request: { kind: 'new_once', create: { cwd: '/work/current' } },
    echo: { kind: 'new_chat', project: { title: 'Current', path: '/work/current' } }
  })

  assert.deepEqual(await resolveTarget({
    target: 'new_chat',
    sessionId: 'session-1'
  }), {
    request: { kind: 'new_once', create: {} },
    echo: { kind: 'new_chat' }
  })
})

test('resolveTarget rejects unknown targets', async () => {
  await assert.rejects(() => resolveTarget({
    target: 'somewhere',
    sessionId: 'session-1'
  }), /target must be one of/)
})
