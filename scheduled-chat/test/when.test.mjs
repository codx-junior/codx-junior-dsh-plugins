import assert from 'node:assert/strict'
import test from 'node:test'
import { normalizeClockTime, normalizeWeekdays, parseDelay, timingFrom } from '../when.js'

test('parseDelay reads compact and spaced durations', () => {
  assert.equal(parseDelay('30m', 'after'), 1_800)
  assert.equal(parseDelay('1h', 'after'), 3_600)
  assert.equal(parseDelay('1h30m', 'after'), 5_400)
  assert.equal(parseDelay('2d', 'every'), 172_800)
  assert.equal(parseDelay(' 90 s ', 'after'), 90)
  assert.equal(parseDelay('1h 30m', 'every'), 5_400)
})

test('parseDelay rejects malformed and empty durations with the field name', () => {
  for (const value of ['', '   ', '1', '1x', '1h30', '1.5h', 'h', '1 hour', '1h-bad']) {
    assert.throws(() => parseDelay(value, 'every'), /every /, `expected ${JSON.stringify(value)} to be rejected`)
  }
})

test('normalizeClockTime accepts HH:mm and HH:mm:ss', () => {
  assert.equal(normalizeClockTime('9:05'), '09:05:00')
  assert.equal(normalizeClockTime('09:05:30'), '09:05:30')
  assert.equal(normalizeClockTime(' 23:59 '), '23:59:00')
  for (const value of ['', '24:00', '12:60', '12:00:60', 'noon', '9']) {
    assert.throws(() => normalizeClockTime(value), /schedule\.time/)
  }
})

test('normalizeWeekdays sorts, deduplicates, and rejects invalid days', () => {
  assert.deepEqual(normalizeWeekdays(['WE', 'MO', 'WE']), [1, 3])
  assert.deepEqual(normalizeWeekdays(['su', 'fr']), [5, 7])
  for (const value of [[], ['XX'], 'MO']) {
    assert.throws(() => normalizeWeekdays(value), /schedule\.weekdays/)
  }
})

test('timingFrom builds one-off and fixed-rate schedules', () => {
  assert.deepEqual(timingFrom({ kind: 'after', after: '5m' }), {
    timing: { kind: 'after', after_seconds: 300 },
    echo: { kind: 'after', afterSeconds: 300 }
  })
  assert.deepEqual(timingFrom({ kind: 'at', at: ' 2027-01-15T09:00:00+01:00 ' }), {
    timing: { kind: 'at', at: '2027-01-15T09:00:00+01:00' },
    echo: { kind: 'at', at: '2027-01-15T09:00:00+01:00' }
  })
  assert.deepEqual(timingFrom({ kind: 'every', every: '2h' }), {
    timing: { kind: 'every', every_seconds: 7_200 },
    echo: { kind: 'every', everySeconds: 7_200 }
  })
  assert.throws(() => timingFrom({ kind: 'every', every: '30s' }), /at least 1 minute/)
})

test('timingFrom maps daily, weekdays, and weekly calendar schedules', () => {
  assert.deepEqual(timingFrom({ kind: 'daily', time: '9:05', time_zone: 'Europe/Madrid' }), {
    timing: { kind: 'daily', daily: { time: '09:05:00', time_zone: 'Europe/Madrid' } },
    echo: { kind: 'daily', time: '09:05:00', timeZone: 'Europe/Madrid' }
  })
  assert.deepEqual(timingFrom({ kind: 'weekdays', time: '09:00', time_zone: 'UTC' }), {
    timing: { kind: 'weekly', weekly: { time: '09:00:00', time_zone: 'UTC', weekdays: [1, 2, 3, 4, 5] } },
    echo: { kind: 'weekdays', time: '09:00:00', timeZone: 'UTC' }
  })
  assert.deepEqual(timingFrom({
    kind: 'weekly',
    time: '09:00:00',
    time_zone: 'Europe/Madrid',
    weekdays: ['WE', 'MO', 'WE']
  }), {
    timing: { kind: 'weekly', weekly: { time: '09:00:00', time_zone: 'Europe/Madrid', weekdays: [1, 3] } },
    echo: { kind: 'weekly', time: '09:00:00', timeZone: 'Europe/Madrid', weekdays: ['MO', 'WE'] }
  })
})

test('timingFrom rejects unknown or incomplete schedules', () => {
  assert.throws(() => timingFrom({ kind: 'sometimes' }), /schedule\.kind/)
  assert.throws(() => timingFrom({ kind: 'daily', time: '09:00' }), /schedule\.time_zone/)
  assert.throws(() => timingFrom({ kind: 'weekly', time: '09:00', time_zone: 'UTC' }), /schedule\.weekdays/)
  assert.throws(() => timingFrom(null), /schedule must be an object/)
})
