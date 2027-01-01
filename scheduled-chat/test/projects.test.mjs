import assert from 'node:assert/strict'
import test from 'node:test'
import { formatProjectChoices, matchProjects, projectForPath, resolveProject } from '../projects.js'

const workspaces = [
  { id: 'w1', title: 'Website', path: '/work/website' },
  { id: 'w2', title: 'API', path: '/work/api' },
  { id: 'w3', title: 'Website', path: '/work/website-2' }
]

test('matchProjects prefers exact matches and otherwise compares case-insensitively', () => {
  assert.deepEqual(matchProjects(workspaces, 'API').map(project => project.id), ['w2'])
  assert.deepEqual(matchProjects(workspaces, 'w2').map(project => project.id), ['w2'])
  assert.deepEqual(matchProjects(workspaces, '/work/api').map(project => project.id), ['w2'])
  assert.deepEqual(matchProjects(workspaces, 'api').map(project => project.id), ['w2'])
  assert.deepEqual(matchProjects(workspaces, 'website').map(project => project.id), ['w1', 'w3'])
  assert.deepEqual(matchProjects(workspaces, 'Website').map(project => project.id), ['w1', 'w3'])
  assert.deepEqual(matchProjects(workspaces, 'missing'), [])
})

test('projectForPath describes registered and unregistered directories', () => {
  assert.deepEqual(projectForPath(workspaces, '/work/api'), { title: 'API', path: '/work/api' })
  assert.deepEqual(projectForPath(workspaces, '/work/other'), { path: '/work/other' })
  assert.equal(projectForPath(workspaces, undefined), undefined)
})

test('resolveProject resolves a unique title and a directory', async () => {
  const registry = {
    list: () => workspaces,
    resolveByPath: async () => undefined
  }
  assert.deepEqual(await resolveProject(registry, 'API'), { title: 'API', path: '/work/api' })
  assert.deepEqual(await resolveProject(registry, '/work/website'), {
    title: 'Website',
    path: '/work/website'
  })
})

test('resolveProject resolves an absolute path through the registry', async () => {
  const registry = {
    list: () => workspaces,
    resolveByPath: async path => path === '/tmp/link'
      ? { title: 'Website', path: '/work/website' }
      : undefined
  }
  assert.deepEqual(await resolveProject(registry, '/tmp/link'), {
    title: 'Website',
    path: '/work/website'
  })
})

test('resolveProject rejects ambiguous, unknown, and non-path names', async () => {
  const registry = {
    list: () => workspaces,
    resolveByPath: async () => undefined
  }
  await assert.rejects(() => resolveProject(registry, 'Website'), /ambiguous.*"Website" \(\/work\/website\)/)
  await assert.rejects(() => resolveProject(registry, 'Missing'), /not found.*"API" \(\/work\/api\)/)
  await assert.rejects(() => resolveProject(undefined, 'API'), /Project lookup is unavailable/)
})

test('resolveProject turns a missing absolute path into the friendly project list', async () => {
  const registry = {
    list: () => workspaces,
    resolveByPath: async () => {
      const error = new Error('ENOENT: no such file or directory')
      error.code = 'ENOENT'
      throw error
    }
  }
  await assert.rejects(() => resolveProject(registry, '/tmp/missing'), /not found.*"API" \(\/work\/api\)/)
})

test('resolveProject does not hide unrelated lookup failures', async () => {
  const registry = {
    list: () => workspaces,
    resolveByPath: async () => {
      const error = new Error('permission denied')
      error.code = 'EACCES'
      throw error
    }
  }
  await assert.rejects(() => resolveProject(registry, '/tmp/private'), /permission denied/)
})

test('resolveProject falls back to an absolute path without a registry', async () => {
  assert.deepEqual(await resolveProject(undefined, '/tmp/project'), {
    title: 'project',
    path: '/tmp/project'
  })
})

test('formatProjectChoices bounds the project list', () => {
  assert.equal(formatProjectChoices([]), 'No projects are registered')
  assert.match(formatProjectChoices(workspaces, 2), /"Website" \(\/work\/website\).*and 1 more/s)
})
