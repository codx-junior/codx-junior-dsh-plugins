import { formatProjectChoices } from './projects.js'

/**
 * Describe the schedule options, destinations, and management surface.
 * @param {{ projects?: { title: string, path: string }[], currentProject?: { title?: string, path: string } }} [context]
 * @returns {string} Help text for the `/schedule-help` command.
 */
export function helpText({ projects = [], currentProject } = {}) {
  const lines = [
    'Scheduled chat tasks (/schedule-help)',
    '',
    'Ask the agent in chat to schedule a message or a task for later, including repeating schedules.',
    '',
    'Examples:',
    '  In 1 hour, post here: The deployment is ready.',
    '  Every workday at 09:00 Europe/Madrid, create a fresh chat in the "Website" project and summarize open pull requests.',
    '  Every Monday at 09:00 Europe/Madrid, continue the weekly review in one reusable chat in the "Website" project.',
    '  Every 2 hours, check the build in this chat.',
    '',
    'Schedules:',
    '  after: 30m, 1h, 1h30m, 2d',
    '  at: a date-time with an explicit offset',
    '  every: a fixed interval of at least 1 minute',
    '  daily: every day at a local time',
    '  weekdays: Monday to Friday at a local time',
    '  weekly: chosen days (MO, TU, WE, TH, FR, SA, SU) at a local time',
    'Daily, weekdays, and weekly schedules need a local time and an explicit time zone. The agent asks when the zone is unclear.',
    '',
    'Destinations:',
    '  This conversation',
    '  One new conversation, reused on later runs',
    '  A new conversation on every run',
    "New conversations use this conversation's preset and project by default. Name another project to place them there. Ask for a fresh chat each run or one reused chat; the agent asks when the choice is unclear. One task has one destination; schedule one task per chat or project.",
    '',
    'The task instructions are delivered when it runs. Include the exact message to post and the work the agent should do.',
    'Created tasks appear in Automation tasks, where you can pause, run now, edit, or delete them.',
    'DSH must be running to deliver tasks. After a restart, an overdue one-off task is delivered, and a recurring task delivers only its latest missed occurrence.',
    "For monthly or other advanced rules, ask the agent to use DSH's built-in Schedule tools (RRULE). The Automation tasks editor also accepts Cron."
  ]

  if (currentProject !== undefined) {
    lines.push('', `This conversation's project: ${projectLabel(currentProject)}.`)
  }
  lines.push(`Projects you can name: ${formatProjectChoices(projects)}.`)
  return lines.join('\n')
}

const projectLabel = project => project.title === undefined
  ? project.path
  : `${JSON.stringify(project.title)} (${project.path})`
