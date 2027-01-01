const UNIT_SECONDS = {
  s: 1,
  m: 60,
  h: 3_600,
  d: 86_400
}

const DURATION_TOKEN = /(\d+)([smhd])/g
const DURATION_HELP = "Use whole numbers followed by s, m, h, or d, such as '30m', '1h', or '1h30m'."

const WEEKDAY_CODES = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU']
const WEEKDAY_NUMBERS = {
  MO: 1,
  TU: 2,
  WE: 3,
  TH: 4,
  FR: 5,
  SA: 6,
  SU: 7
}

const CLOCK_TIME = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/

/**
 * Parse a compact duration into a positive number of seconds.
 * @param {string} value - A duration such as `30m`, `1h`, `1h30m`, or `2d`.
 * @param {string} [label] - Field name used in diagnostics.
 * @returns {number} The duration in seconds.
 */
export function parseDelay(value, label = 'duration') {
  if (typeof value !== 'string') throw new Error(`${label} must be a duration string. ${DURATION_HELP}`)

  const text = value.toLowerCase().replace(/\s+/g, '')
  if (text.length === 0) throw new Error(`${label} must be a non-empty duration. ${DURATION_HELP}`)

  let seconds = 0
  let position = 0
  for (const match of text.matchAll(DURATION_TOKEN)) {
    if (match.index !== position) break
    const count = Number(match[1])
    const unitSeconds = UNIT_SECONDS[match[2]]
    if (!Number.isSafeInteger(count) || count <= 0 || unitSeconds === undefined) {
      throw new Error(`${label} is not a valid duration. ${DURATION_HELP}`)
    }
    seconds += count * unitSeconds
    if (!Number.isSafeInteger(seconds)) throw new Error(`${label} is too large. ${DURATION_HELP}`)
    position = match.index + match[0].length
  }

  if (position !== text.length) throw new Error(`${label} is not a valid duration. ${DURATION_HELP}`)
  if (seconds <= 0) throw new Error(`${label} must be greater than zero seconds. ${DURATION_HELP}`)
  return seconds
}

/**
 * Normalize a local 24-hour clock time to the form required by the Schedule service.
 * @param {string} value - `HH:mm` or `HH:mm:ss`.
 * @returns {string} `HH:mm:ss`.
 */
export function normalizeClockTime(value) {
  if (typeof value !== 'string') throw new Error('schedule.time must use HH:mm or HH:mm:ss in 24-hour time.')
  const match = CLOCK_TIME.exec(value.trim())
  if (match === null) throw new Error('schedule.time must use HH:mm or HH:mm:ss in 24-hour time.')

  const hour = Number(match[1])
  const minute = Number(match[2])
  const second = match[3] === undefined ? 0 : Number(match[3])
  if (hour > 23 || minute > 59 || second > 59) {
    throw new Error('schedule.time must be a valid 24-hour time between 00:00:00 and 23:59:59.')
  }
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
}

/**
 * Normalize a non-empty set of RFC weekday codes to ISO weekday numbers.
 * @param {unknown} value - Array such as `['MO', 'WE']`.
 * @returns {number[]} Unique ascending ISO weekday numbers.
 */
export function normalizeWeekdays(value) {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error('schedule.weekdays must be a non-empty array of MO, TU, WE, TH, FR, SA, or SU.')
  }

  const days = new Set()
  for (const item of value) {
    const code = typeof item === 'string' ? item.trim().toUpperCase() : ''
    const number = WEEKDAY_NUMBERS[code]
    if (number === undefined) {
      throw new Error('schedule.weekdays must use MO, TU, WE, TH, FR, SA, or SU.')
    }
    days.add(number)
  }
  return [...days].sort((a, b) => a - b)
}

/**
 * Turn one tool schedule selector into a Schedule service timing request and a compact echo.
 * @param {unknown} schedule - Selected one-of schedule object.
 * @returns {{ timing: object, echo: object }} The service request and result summary.
 */
export function timingFrom(schedule) {
  if (schedule === null || typeof schedule !== 'object' || Array.isArray(schedule)) {
    throw new Error('schedule must be an object with a kind.')
  }

  switch (schedule.kind) {
    case 'after': {
      const afterSeconds = parseDelay(requiredString(schedule.after, 'schedule.after', 'a duration'), 'after')
      return {
        timing: { kind: 'after', after_seconds: afterSeconds },
        echo: { kind: 'after', afterSeconds }
      }
    }
    case 'at': {
      const at = requiredString(schedule.at, 'schedule.at', 'an ISO date-time with an explicit offset')
      return {
        timing: { kind: 'at', at },
        echo: { kind: 'at', at }
      }
    }
    case 'every': {
      const everySeconds = parseDelay(requiredString(schedule.every, 'schedule.every', 'a duration'), 'every')
      if (everySeconds < 60) {
        throw new Error("every must be at least 1 minute. Use '1m', '2h', or similar.")
      }
      return {
        timing: { kind: 'every', every_seconds: everySeconds },
        echo: { kind: 'every', everySeconds }
      }
    }
    case 'daily':
    case 'weekdays':
    case 'weekly': {
      const time = normalizeClockTime(requiredString(schedule.time, 'schedule.time', 'a local time'))
      const timeZone = requiredString(schedule.time_zone, 'schedule.time_zone', 'an IANA time zone')

      if (schedule.kind === 'daily') {
        return {
          timing: { kind: 'daily', daily: { time, time_zone: timeZone } },
          echo: { kind: 'daily', time, timeZone }
        }
      }
      if (schedule.kind === 'weekdays') {
        return {
          timing: { kind: 'weekly', weekly: { time, time_zone: timeZone, weekdays: [1, 2, 3, 4, 5] } },
          echo: { kind: 'weekdays', time, timeZone }
        }
      }

      const weekdays = normalizeWeekdays(schedule.weekdays)
      return {
        timing: { kind: 'weekly', weekly: { time, time_zone: timeZone, weekdays } },
        echo: {
          kind: 'weekly',
          time,
          timeZone,
          weekdays: weekdays.map(number => WEEKDAY_CODES[number - 1])
        }
      }
    }
    default:
      throw new Error('schedule.kind must be after, at, every, daily, weekdays, or weekly.')
  }
}

/**
 * Read one required non-empty string field.
 * @param {unknown} value - Candidate value.
 * @param {string} name - Field path.
 * @param {string} expectation - Human-readable field description.
 * @returns {string} Trimmed value.
 */
function requiredString(value, name, expectation) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`${name} must be ${expectation}.`)
  }
  return value.trim()
}
