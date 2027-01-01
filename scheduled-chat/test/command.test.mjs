import assert from 'node:assert/strict'
import test from 'node:test'
import { registerHelpCommand } from '../command.js'

test('registerHelpCommand registers /schedule-help and renders the handler result', () => {
  const workspaces = [
    { title: 'Website', path: '/work/website' },
    { title: 'API', path: '/work/api' }
  ]
  let definition
  const scope = {
    commands: {
      register(value) {
        definition = value
        return () => {}
      }
    },
    get(name) {
      return name === 'workspaceRegistry' ? { list: () => workspaces } : undefined
    }
  }

  const dispose = registerHelpCommand(scope)
  assert.equal(definition.name, 'schedule-help')
  assert.equal(definition.description, 'Explain scheduled chat tasks')
  assert.equal(definition.recordInput, false)

  const result = definition.handler({
    agent: { session: { header: { cwd: '/work/website' } } }
  })
  assert.equal(result.kind, 'success')
  assert.match(result.text, /This conversation's project: "Website" \(\/work\/website\)\./)
  assert.match(result.text, /Projects you can name: "Website" \(\/work\/website\), "API" \(\/work\/api\)\./)
  assert.equal(typeof dispose, 'function')
})
