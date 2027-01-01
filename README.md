# codx-junior DSH plugins

DeepSeek Harness (DSH) plugins maintained by codx-junior.

<p align="center">
  <img src="./docs/hero.png" alt="DSH plugins — seven add-ons for DeepSeek Harness" width="960">
</p>

## Plugins

| Plugin | Package | Summary |
| --- | --- | --- |
| [Site assistant](./site-assistant/) | `@local/site-assistant` | Token-gated, chat-only DSH editor at `/dsh/editor`, with the full DSH interface at `/dsh/admin`. |
| [Agent live dashboard](./agent-live-dashboard/) | `@local/agent-live-dashboard` | Live roadmap, activity, errors, and files for every agentic turn, shown in the right Sidebar and delivered as an HTML file. |
| [Cloud servers](./cj-cloud-servers/) | `@local/cj-cloud-servers` | Cloud engine servers as cards in the right Sidebar, with UI tabs, install logs, SSH commands, and start/stop/restart/remove controls. |
| [Active sessions](./dsh-active-sessions/) | `@local/dsh-active-sessions` | An Active sessions section above Workspaces for running, waiting, and unread chats. |
| [Files plus](./dsh-files-plus/) | `@local/dsh-files-plus` | A Files sidebar that shows hidden entries and adds text editing, file creation, and deletion. |
| [Body Shop themes](./dsh-body-shop-themes/) | `@local/dsh-body-shop-themes` | Six Body Shop colour themes with a picker under Settings → Body Shop. |
| [Scheduled chat tasks](./scheduled-chat/) | `@local/scheduled-chat` | One-off and recurring chat instructions, including fresh or reusable chats in chosen projects. |

## Gallery

Click a card to open the plugin README.

<table>
  <tr>
    <td width="50%" align="center"><a href="./site-assistant/"><img src="./docs/social/site-assistant.png" alt="Site assistant" width="440"></a></td>
    <td width="50%" align="center"><a href="./agent-live-dashboard/"><img src="./docs/social/agent-live-dashboard.png" alt="Agent live dashboard" width="440"></a></td>
  </tr>
  <tr>
    <td width="50%" align="center"><a href="./cj-cloud-servers/"><img src="./docs/social/cloud-servers.png" alt="Cloud servers" width="440"></a></td>
    <td width="50%" align="center"><a href="./dsh-active-sessions/"><img src="./docs/social/active-sessions.png" alt="Active sessions" width="440"></a></td>
  </tr>
  <tr>
    <td width="50%" align="center"><a href="./dsh-files-plus/"><img src="./docs/social/files-plus.png" alt="Files plus" width="440"></a></td>
    <td width="50%" align="center"><a href="./dsh-body-shop-themes/"><img src="./docs/social/body-shop-themes.png" alt="Body Shop themes" width="440"></a></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><a href="./scheduled-chat/"><img src="./docs/social/scheduled-chat.png" alt="Scheduled chat tasks" width="440"></a></td>
  </tr>
</table>

## Site assistant

[Site assistant](./site-assistant/) is a DSH bundle for exposing a workspace
to people who do not need the full Harness interface.

- The Host half serves DSH's normal index at `/dsh/editor` and `/dsh/admin`,
  protects both paths with the existing DSH browser sign-in, and accepts the
  DSH launch token through a small sign-in form or a `?token=` link. It
  exchanges the token through DSH's own launch-token handler and sets the
  normal DSH cookie.
- The Client half is active only at `/dsh/editor`. It replaces the shipped
  conversation and sidebar with a compact assistant header, a recent-
  conversation sidebar, **New chat**, **History**, and **Admin** controls,
  while `/dsh/admin` keeps the full DSH interface.
- The editor hides the model, permission, plan, activity, and agent-preset
  controls inside its own composer. The profile's model, sandbox, and approval
  settings remain in effect.
- The interface ships with English, Chinese, and Spanish strings.

The plugin does not claim `/`; in this deployment the public website is served
there by a separate website bundle. See the
[Site assistant README](./site-assistant/README.md) for routes, token sign-in,
behavior, and limitations.

## Agent live dashboard

[Agent live dashboard](./agent-live-dashboard/) projects each agentic turn into
a live HTML dashboard with a roadmap, current work, activity, errors, and files.

- The Host half writes
  `.dsh/live-dashboards/<session>/agent-live-dashboard-turn-<n>.html` and keeps
  it current as tool calls, plan updates, and results commit.
- The generated HTML is self-contained, theme-aware, and is recorded as a
  delivery through `deliverables/presented`.
- On desktop it opens in the right Sidebar as **Live dashboard**. A compact
  progress strip above the composer opens it again after the tab is closed.
- The roadmap follows the agent's `todo_write` plan; without one, the tool calls
  the agent actually performed become the roadmap.

See the [Agent live dashboard README](./agent-live-dashboard/README.md) for
behavior, file locations, and configuration.

## Cloud servers

[Cloud servers](./cj-cloud-servers/) brings codx-cloud-engine servers into the
right Sidebar as cards showing the app, status, IP address, SSH command, and
app links.

- **Open UI** embeds a server UI in its own right-Sidebar tab; each open tab is
  independent, and the header link opens the page in a new browser tab when
  embedding is refused.
- Each card has **Start**, **Stop**, **Restart**, and **Remove** actions, with
  inline confirmation for removal, plus a collapsed **Install log &
  credentials** section loaded on demand.
- A session can open a server UI by linking to
  `.cloud-server-ui/<server-id-or-name>`; the plugin registers a system prompt
  section describing that link format.
- The Host reads the engine with the existing `MCP_ENGINE_TOKEN` credential and
  serves authenticated list, app-log, and action routes; the API token is never
  sent to the browser.

See the [Cloud servers README](./cj-cloud-servers/README.md) for URL discovery,
route details, configuration fields, and limitations.

## Active sessions

[Active sessions](./dsh-active-sessions/) adds an **Active sessions** section to
the left Sidebar, between New session and Workspaces.

It lists chats that are running (including a running subagent), waiting for an
approval, plan review, or answer, or carrying an unread completion or unread
mark. Running and waiting chats lead, newest first, followed by unread
completions. Rows reuse the stock Session row, so the status dot, hover card,
context menu, renaming, pinning, and opening work as usual.

The bundle is a fork of the stock Workspace browser. Its patch disables the
stock `ui-workspace` row and inserts its own row in its place; turn **Active
sessions** off in Plugins to restore the stock Workspaces browser. See the
[Active sessions README](./dsh-active-sessions/README.md) for implementation
and regeneration details.

## Files plus

[Files plus](./dsh-files-plus/) replaces the stock **Files** sidebar with one
that shows hidden entries by default and adds file editing:

- Right-click a file for **Edit file** or **Delete file**, and a directory for
  **New file…** or **New folder…**.
- The browser editor handles UTF-8 text and saves, creates, and deletes through
  authenticated owner-only Host routes guarded by version checks.
- The Host resolves the Session workspace root, rejects targets outside it, and
  applies the Session's filesystem sandbox policy, so read-only Sessions reject
  saves.

The bundle forks the stock Files sidebar and disables its `ui-sidebar-files`
row. Turn **Files plus** off in Plugins to restore the stock sidebar. See the
[Files plus README](./dsh-files-plus/README.md) for routes, limitations, and
regeneration.

## Body Shop themes

[Body Shop themes](./dsh-body-shop-themes/) adds six colour themes from the DSH
Body Shop studies: **Native**, **DSH Boy**, **DSH/OS**, **Cockpit**, **Riot**,
and **Starry Night**. Pick one in **Settings → Body Shop**.

Each theme is a token layer over the built-in appearance. Four also change the
font-family tokens; the themes do not rearrange the layout. Selecting a theme
saves it for every browser connected to the Host and temporarily sets the
matching light or dark Appearance; **Follow DSH appearance** removes the theme
and restores the previous Appearance setting. Disable the plugin in Plugins to
return to plain appearance without losing the saved choice.

See the [Body Shop themes README](./dsh-body-shop-themes/README.md) for how the
themes interact with Appearance and fonts.

## Scheduled chat tasks

[Scheduled chat tasks](./scheduled-chat/) lets an agent schedule a one-off or
repeating instruction for later. It registers the `schedule_chat_task` model
tool and the `/schedule-help` slash command, and delegates storage, timing, and
delivery to DSH's built-in Schedule service.

- Tasks appear in **Automation tasks** and deliver to the current chat, to one
  reusable new chat, or to a fresh chat on every run; new chats can target a
  registered project.
- Schedules accept a delay, an absolute time, a fixed interval, or daily,
  weekday, and weekly times. Wall-clock schedules require an explicit time zone.
- Turning the plugin off removes its tool and command, but existing tasks remain
  active and are managed in **Automation tasks**.

See the [Scheduled chat tasks README](./scheduled-chat/README.md) for the full
schedule and destination reference and development commands.

## Install

Each plugin directory is a standard DSH bundle with its own `package.json` and
`cordis.patch.yml`.

1. Clone this repository.
2. In DSH, open **Plugins** > **Add plugin** and select a plugin directory, or
   install that absolute directory through the plugin manager for the target
   profile.
3. Enable the bundle. **Active sessions** and **Files plus** replace stock
   sidebar sections by disabling the stock rows; turn them off in Plugins to
   restore the built-in views.
4. For **Site assistant**, use `/dsh/editor` for the simplified view and
   `/dsh/admin` for the full DSH view.

The Site assistant manifest declares compatibility with DSH `^0.3.0-rc.2`; the
other plugins declare `^0.3.0-rc.3`. See each plugin's `package.json` for its
manifest and configuration.
