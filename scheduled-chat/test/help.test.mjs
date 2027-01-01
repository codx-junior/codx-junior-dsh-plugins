import assert from 'node:assert/strict'
import test from 'node:test'
import { helpText } from '../help.js'

test('helpText explains schedules, destinations, and management', () => {
  const text = helpText()
  for (const expected of [
    '/schedule-help',
    'Every workday',
    'Every Monday',
    'fresh chat',
    'reusable chat',
    'daily:',
    'weekdays:',
    'weekly:',
    'One new conversation',
    'A new conversation on every run',
    'Automation tasks',
    'After a restart',
    'latest missed occurrence',
    'Automation tasks editor',
    'built-in Schedule tools'
  ]) {
    assert.match(text, new RegExp(expected.replace(/[()/]/g, '\\$&')), `expected help to mention ${expected}`)
  }
})

test('helpText includes the current project and selectable projects', () => {
  const text = helpText({
    projects: [
      { title: 'Website', path: '/work/website' },
      { title: 'API', path: '/work/api' }
    ],
    currentProject: { title: 'Website', path: '/work/website' }
  })
  assert.match(text, /This conversation's project: "Website" \(\/work\/website\)\./)
  assert.match(text, /Projects you can name: "Website" \(\/work\/website\), "API" \(\/work\/api\)\./)
})
