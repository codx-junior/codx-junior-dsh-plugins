# Agent live dashboard

`@local/agent-live-dashboard` turns every agentic turn into a live, self-contained HTML progress dashboard inside the DeepSeek Harness right Sidebar.

![Agent live dashboard social card](../docs/social/agent-live-dashboard.png)

## What it does

- Folds `turn/start`, `todo/write`, `tool/call`, `tool/result`, `assistant/message`, `deliverables/presented`, and `turn/end` through a session projection.
- Writes `.dsh/live-dashboards/<session>/agent-live-dashboard-turn-<n>.html` in the session's working directory after the first real work event and rewrites it as the run advances.
- Shows the roadmap, current tool call or thinking step, newest-first activity, failed tool calls, and produced files. The roadmap follows the agent's `todo_write` plan; calls before the first plan and after the plan work appear under "Initial work" and "Other work".
- Registers **Live dashboard** as a right Sidebar page. On desktop it opens automatically when a turn starts doing work, and a compact progress strip above the composer reopens it after the tab is closed.
- Records the generated HTML through `deliverables/presented`, so it appears with the other delivered files at the end of the turn.
- Supports light and dark themes inside the generated page and its right-Sidebar tab.
- Adds a short model-guidance note asking agents to keep `todo_write` current on multi-step work (only when `todo_write` is available).

## Screenshot

<img src="../docs/screenshots/agent-live-dashboard.png" alt="Generated agent live dashboard" width="320">

*A generated dashboard for one turn, showing the current step and roadmap.*

## Use it

1. Install the `agent-live-dashboard` directory in DSH Plugins, or install its absolute path with the plugin manager.
2. Run any agentic task. The first successful tool call or plan update starts the dashboard.
3. Leave the **Live dashboard** tab open to watch updates. Close it freely; the progress strip above the composer opens it again.
4. At the end of the turn, the HTML artifact appears under **Delivered files**. The file itself is at:

   ```
   <session cwd>/.dsh/live-dashboards/<session id>/agent-live-dashboard-turn-<turn>.html
   ```

The standalone file is a snapshot of the latest generated content. Inside the DSH right Sidebar it is live: each projection update is sent into the page without reloading the tab.

## Behavior details

| Area | Behavior |
| --- | --- |
| Dashboard scope | One dashboard per turn. A new user turn starts a new HTML file; earlier files remain. |
| Start condition | A turn needs at least one non-`todo_write` tool call or a `todo_write` plan. Pure chat turns do not create a dashboard. |
| Auto-open | The right Sidebar tab opens for the active session when the window is at least 769px wide. Narrow windows use the progress strip to open it manually. |
| Progress | With a `todo_write` plan, the ring, bar, and note all report the share of plan items marked complete. Without a plan, the ring is indeterminate while running and becomes complete when the turn completes. The Calls stat is separate. |
| Steps | Roadmap steps are the actual tool calls assigned to that phase; the newest sixteen calls per phase are kept and the phase shows the total. |
| Tokens | Sum of uncached input and output tokens reported by assistant messages; cache reads are excluded. |
| Errors | Failed `tool/result` calls and a failed turn are retained with their message. The newest failure is marked "Needs attention" until a later success or the end of the turn. |
| Files | Files come from `write`, `edit`, `apply_patch`, and `deliverables/presented`. The generated dashboard itself appears once its delivery event is recorded. |
| Subagents | They are ordinary sessions, so they get their own dashboard files and deliveries; the Sidebar shows the selected session's dashboard. |
| Windows | These paths apply to the Host filesystem. Access through the DSH workspace uses the same working directory as the session. |

## Configuration

The bundle patch inserts one row, `agent-live-dashboard`, with these optional values read from the row config:

| Field | Default | Meaning |
| --- | --- | --- |
| `writeFiles` | `true` | Write the self-contained HTML artifact. |
| `deliver` | `true` | Append `deliverables/presented` for the generated HTML. |
| `guidance` | `true` | Add the short `todo_write` guidance section to the system prompt. |
| `debounceMs` | `160` | Delay before queued file writes, clamped to 0–5000 ms. |

The optional values have no schema UI; set them in `cordis.patch.yml` if you need to turn a behavior off.

## Compatibility

Declared against DSH `^0.3.0-rc.3`. It uses the session projection registry, the Host filesystem and working-directory services, the right-Sidebar tab registry, the Client slot API, and the theme selector hook. It has no npm dependencies and makes no network requests.

## Verification

`test/model.test.mjs` checks the event fold, HTML generation, error handling, theme support, and the embedded-data boundary. `test/client.test.mjs` checks the Client registrations and the once-per-turn auto-open behavior. Run both from this directory:

```sh
node --test test/model.test.mjs test/client.test.mjs
```
