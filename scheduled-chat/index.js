import { defineTool } from '@deepseek-ai/dsh-tools'
import { delegationDepthOf } from '@deepseek-ai/dsh-subagent'
import { registerHelpCommand } from './command.js'
import { TARGET_CHOICES, resolveTarget } from './targets.js'
import { timingFrom } from './when.js'

/** Plugin name registered with the Loader. */
export const name = 'scheduled-chat'

/** Host services this plugin consumes. */
export const inject = ['tools', 'schedule']

const WEEKDAY_CODES = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU']

const SCHEDULE_INPUT_SCHEMA = {
  required: true,
  oneOf: [
    {
      type: 'object',
      additionalProperties: false,
      properties: {
        kind: { type: 'string', required: true, const: 'after' },
        after: {
          type: 'string',
          required: true,
          description: "Duration from now using s, m, h, and d units, such as '30m', '1h', or '1h30m'."
        }
      }
    },
    {
      type: 'object',
      additionalProperties: false,
      properties: {
        kind: { type: 'string', required: true, const: 'at' },
        at: {
          type: 'string',
          required: true,
          description: "Absolute time with an explicit Z or numeric offset, such as '2027-01-15T09:00:00+01:00'. "
            + "Build it from the user's wall-clock time only when their time zone is explicit or unambiguous in context; "
            + 'otherwise ask before scheduling.'
        }
      }
    },
    {
      type: 'object',
      additionalProperties: false,
      properties: {
        kind: { type: 'string', required: true, const: 'every' },
        every: {
          type: 'string',
          required: true,
          description: "Fixed interval of at least one minute, using s, m, h, and d units, such as '2h' or '90m'."
        }
      }
    },
    {
      type: 'object',
      additionalProperties: false,
      properties: {
        kind: { type: 'string', required: true, const: 'daily' },
        time: {
          type: 'string',
          required: true,
          description: 'Local 24-hour time such as 09:00 or 09:30:00.'
        },
        time_zone: {
          type: 'string',
          required: true,
          description: 'Explicit IANA time zone such as Europe/Madrid, or UTC.'
        }
      }
    },
    {
      type: 'object',
      additionalProperties: false,
      properties: {
        kind: { type: 'string', required: true, const: 'weekdays' },
        time: {
          type: 'string',
          required: true,
          description: 'Local 24-hour time such as 09:00 or 09:30:00.'
        },
        time_zone: {
          type: 'string',
          required: true,
          description: 'Explicit IANA time zone such as Europe/Madrid, or UTC.'
        }
      }
    },
    {
      type: 'object',
      additionalProperties: false,
      properties: {
        kind: { type: 'string', required: true, const: 'weekly' },
        time: {
          type: 'string',
          required: true,
          description: 'Local 24-hour time such as 09:00 or 09:30:00.'
        },
        time_zone: {
          type: 'string',
          required: true,
          description: 'Explicit IANA time zone such as Europe/Madrid, or UTC.'
        },
        weekdays: {
          type: 'array',
          required: true,
          items: { type: 'string', enum: WEEKDAY_CODES },
          description: 'One or more weekdays such as ["MO", "WE"].'
        }
      }
    }
  ]
}

const SCHEDULE_ECHO_SCHEMA = {
  oneOf: [
    {
      type: 'object',
      additionalProperties: false,
      properties: {
        kind: { type: 'string', required: true, const: 'after' },
        afterSeconds: { type: 'integer', required: true }
      }
    },
    {
      type: 'object',
      additionalProperties: false,
      properties: {
        kind: { type: 'string', required: true, const: 'at' },
        at: { type: 'string', required: true }
      }
    },
    {
      type: 'object',
      additionalProperties: false,
      properties: {
        kind: { type: 'string', required: true, const: 'every' },
        everySeconds: { type: 'integer', required: true }
      }
    },
    {
      type: 'object',
      additionalProperties: false,
      properties: {
        kind: { type: 'string', required: true, const: 'daily' },
        time: { type: 'string', required: true },
        timeZone: { type: 'string', required: true }
      }
    },
    {
      type: 'object',
      additionalProperties: false,
      properties: {
        kind: { type: 'string', required: true, const: 'weekdays' },
        time: { type: 'string', required: true },
        timeZone: { type: 'string', required: true }
      }
    },
    {
      type: 'object',
      additionalProperties: false,
      properties: {
        kind: { type: 'string', required: true, const: 'weekly' },
        time: { type: 'string', required: true },
        timeZone: { type: 'string', required: true },
        weekdays: { type: 'array', required: true, items: { type: 'string', enum: WEEKDAY_CODES } }
      }
    }
  ]
}

const TARGET_ECHO_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    kind: { type: 'string', required: true, enum: TARGET_CHOICES },
    sessionId: { type: 'string' },
    project: {
      type: 'object',
      additionalProperties: false,
      properties: {
        title: { type: 'string' },
        path: { type: 'string' }
      }
    }
  }
}

const TASK_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string', required: true },
    title: { type: 'string', required: true },
    scheduledAt: { type: 'string', required: true },
    status: { type: 'string', required: true, enum: ['active', 'paused', 'ended'] },
    schedule: { required: true, ...SCHEDULE_ECHO_SCHEMA },
    target: { required: true, ...TARGET_ECHO_SCHEMA }
  }
}

const TOOL_DESCRIPTION =
  'Create a scheduled task that runs an instruction once or on a repeating schedule. When it runs, the instruction is '
  + 'delivered to the target conversation as a message and the assistant carries it out. Use only at the user\'s explicit '
  + 'request. Schedules are one-off (after or at), fixed-rate (every), or calendar-based (daily, weekdays for Monday '
  + 'through Friday, or weekly with chosen weekdays). Wall-clock schedules (at, daily, weekdays, and weekly) need an '
  + 'explicit offset or time zone; ask when the zone is unclear. Delivery goes to this conversation by default; use '
  + 'target and project for new chats. One task has one destination, so create one task per chat or project. After '
  + 'creating, confirm the title, schedule, destination, and relevant time zone, and mention Automation tasks for '
  + 'management. Users can run /schedule-help for examples. Returns the task id, committed UTC time, accepted schedule, '
  + 'and destination.'

/**
 * Register the chat scheduling tool and help command.
 * @param {import('@deepseek-ai/cordis').Context} ctx - Plugin context with `tools` and `schedule`.
 */
export function apply(ctx) {
  ctx.tools.register(defineTool({
    name: 'schedule_chat_task',
    host: 'independent',
    description: TOOL_DESCRIPTION,
    parameters: {
      title: {
        type: 'string',
        required: true,
        description: 'Short task name of at most 120 characters.'
      },
      instructions: {
        type: 'string',
        required: true,
        description: 'Complete instruction for the assistant when the task runs. Include the exact text to post when a message is required.'
      },
      schedule: SCHEDULE_INPUT_SCHEMA,
      target: {
        type: 'string',
        enum: TARGET_CHOICES,
        description: 'this_chat delivers to this conversation (default). new_chat creates one new chat and reuses it on later '
          + 'runs; use it only when one new chat should be reused. new_chat_each_run creates a fresh chat for every run; use '
          + 'it for requests to create a chat each run, such as "create a chat every workday". Ask the user when a recurring '
          + 'request does not make the choice clear. New chats use this conversation\'s preset and the selected project.'
      },
      project: {
        type: 'string',
        description: 'Registered project/workspace title, id, or directory path for a new-chat target. Omit to use this conversation\'s project. '
          + 'Only valid with new_chat or new_chat_each_run. If the project is unknown, ask the user.'
      }
    },
    output: {
      schema: TASK_OUTPUT_SCHEMA,
      render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }]
    },
    async execute(args, exec) {
      const agent = exec.agent
      if (agent === undefined) throw new Error('schedule_chat_task needs an active conversation.')
      if (delegationDepthOf(agent) > 0) throw new Error('A delegated subagent cannot use schedule_chat_task.')

      const { timing, echo } = timingFrom(args.schedule)
      const targetKind = args.target ?? 'this_chat'
      const resolvedTarget = await resolveTarget({
        target: targetKind,
        project: args.project,
        cwd: agent.session.header.cwd,
        sessionId: agent.session.id,
        workspaceRegistry: ctx.get('workspaceRegistry'),
        agentPreset: targetKind === 'this_chat'
          ? undefined
          : agent.ctx.get('agentPresets')?.composedPreset(agent.ctx)
      })

      const task = await ctx.schedule.create({
        title: args.title,
        prompt: args.instructions,
        timing,
        target: resolvedTarget.request
      }, agent.session.id, exec.signal)

      return {
        id: task.id,
        title: task.title,
        scheduledAt: task.scheduledAt,
        status: task.status,
        schedule: echo,
        target: resolvedTarget.echo
      }
    },
    presentCall: args => ({
      card: 'generic',
      title: 'Schedule chat task',
      kind: 'other',
      rawInput: {
        title: args.title,
        instructions: args.instructions,
        schedule: args.schedule,
        target: args.target,
        project: args.project
      }
    })
  }))

  ctx.inject(['commands'], (scope) => {
    registerHelpCommand(scope)
  })
}
