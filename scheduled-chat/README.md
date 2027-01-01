# Scheduled chat tasks

![Scheduled chat tasks social card](../docs/social/scheduled-chat.png)

`@local/scheduled-chat` lets an agent schedule a one-off or repeating instruction for later. The plugin registers:

- `schedule_chat_task`, a model tool for creating tasks.
- `/schedule-help`, a human slash command that explains the feature and lists registered projects.

The tool delegates storage, timing, and delivery to DSH's built-in Schedule service. Created tasks appear in **Automation tasks**, deliver to their target conversation as scheduled messages, and survive Host restarts. Delivery requires the Host to be running. After a restart, an overdue one-off task is delivered when the Host checks stored tasks; a recurring task delivers only its latest missed occurrence.

## Use

Ask the agent in chat. For example:

- “In 1 hour, post here: The deployment is ready.”
- “Every workday at 09:00 Europe/Madrid, create a fresh chat in the Website project and summarize open pull requests.”
- “Every Monday at 09:00 Europe/Madrid, continue the weekly review in one reusable chat in the Website project.”
- “Every 2 hours, check the build in this chat.”

The agent calls `schedule_chat_task` with:

- `title`: a short task name.
- `instructions`: the complete instruction for the assistant when the task runs. Include the exact text to post.
- `schedule`: one of the schedule selectors below.
- `target`: where deliveries go.
- `project`: which project to use for new chats.

## Schedules

| Selector | Use |
|---|---|
| `after` | A delay such as `30m`, `1h`, `1h30m`, or `2d`. |
| `at` | An ISO 8601 date-time with an explicit offset or `Z`, such as `2027-01-15T09:00:00+01:00`. |
| `every` | A fixed interval of at least one minute, such as `2h` or `90m`. |
| `daily` | Every day at a local time. |
| `weekdays` | Monday through Friday at a local time. |
| `weekly` | Chosen weekdays at a local time; weekdays are `MO`, `TU`, `WE`, `TH`, `FR`, `SA`, and `SU`. |

Daily, weekdays, and weekly schedules require an explicit local `time` (`HH:mm` or `HH:mm:ss`) and `time_zone` (an IANA zone such as `Europe/Madrid`, or `UTC`). For an absolute `at` time or a recurring wall-clock time, the agent must not guess the user's zone: it asks when the zone is not explicit or unambiguous in context. For monthly or other advanced rules, ask the agent to use DSH's built-in Schedule tools (RRULE). The **Automation tasks** editor also accepts Cron.

## Destinations and projects

| Target | Behavior |
|---|---|
| `this_chat` | Deliver to the current conversation. This is the default. |
| `new_chat` | Create one new conversation and reuse it on later runs. |
| `new_chat_each_run` | Create a fresh conversation for every run. |

New conversations use this conversation's preset and its project by default. `project` selects another registered workspace by title, id, or directory path. If a project name is missing or ambiguous, the agent asks; an explicit registration lookup error lists the available projects. When no Workspace service is available, an absolute directory path is accepted.

For a recurring request, `new_chat_each_run` is the choice when every run should start a fresh chat, such as “create a chat every workday.” Use `new_chat` only when one new conversation should be reused. The agent asks when a recurring request does not make that choice clear.

One task has one destination. To cover multiple chats or projects, create one task per destination.

## Help command

Run `/schedule-help` in a conversation. It shows the schedule types, destination choices, limits, and the registered projects you can name, plus the current conversation's project.

## Screenshots

<img src="../docs/screenshots/scheduled-chat-help.png" alt="The /schedule-help slash command in the composer" width="900">

*The `/schedule-help` command is discoverable from the composer.*

<img src="../docs/screenshots/automation-tasks.png" alt="Automation tasks page" width="760">

*Scheduled chat tasks are managed in Automation tasks.*

## Limits

- One task has one destination; it cannot create several chats in one run.
- Calendar schedules require an explicit time zone; `at` requires an explicit offset.
- The Host must be running to deliver tasks. After a restart, an overdue one-off task is delivered when the Host checks stored tasks, and a recurring task delivers only its latest missed occurrence. Delivery records acknowledge that the instruction reached the conversation inbox, not that the assistant finished the work.
- The plugin adds only the create tool and help command. Existing tasks are managed in **Automation tasks** or with DSH's built-in Schedule tools.
- Turning the plugin off removes `schedule_chat_task` and `/schedule-help`, but existing tasks stay active and continue to deliver through the Schedule service.

## Development

```sh
node --test test/*.test.mjs
node --check index.js
node --check when.js
node --check projects.js
node --check targets.js
node --check help.js
node --check command.js
```
