# Cloud servers

![Cloud servers social card](../docs/social/cloud-servers.png)

A DSH UI plugin that brings codx-cloud-engine servers into the right sidebar.

## Usage

Open **Cloud servers** from the right sidebar guide or the add control in the
right sidebar. Each server is a rounded card with an app icon, status pill,
server name, app, IP address, and an SSH command when the engine reports SSH
as public. App icons come from the cloud engine's app catalog; apps without a
catalog logo use a monogram fallback. Select **Copy SSH** to copy the command.

The list starts with a **Cloud provider** card that opens
`https://cloud.codx-junior.ai` in its own right-sidebar tab. Opening the
provider again reveals that tab instead of creating duplicates, and a restored
provider tab reloads its URL from the Host configuration. The provider
sign-in page sends `X-Frame-Options: DENY`, so the tab includes a note and a
visible **Open in a new tab** fallback. The header's external-link button
opens the same provider URL in a new browser tab.

## Screenshot

<img src="../docs/screenshots/cloud-servers.png" alt="Cloud servers in the right sidebar" width="600">

*Screenshot with example server data.*

## Session links

A DSH session can open a server UI by writing a Markdown file-style link to
`.cloud-server-ui/<server-id-or-name>`, for example:

```markdown
[Open Playwright UI](.cloud-server-ui/98)
```

The path is a link token, not a real workspace file. The Cloud servers plugin
claims file addresses ending in that token before the stock file viewer, while
ordinary file links still open their files. The link accepts the numeric server
id or the exact server name. The plugin registers a system prompt section that
describes this format to sessions, and the engine's `list_servers` tool supplies
the ids and names. The link opens a Server UI tab in the right sidebar.

## Server actions

Each server card has a **Manage** button with:

- **Start** — power on an off server.
- **Stop** — graceful shutdown.
- **Restart** — power cycle (graceful shutdown, then a fresh start).
- **Remove** — delete the server and its root disk. Volumes survive.

Remove opens an inline confirmation with **Cancel** and **Remove server**. The
Host action route also requires `confirm: true`, so a remove request without
confirmation is rejected before it reaches the engine. The Manage panel shows
the action in progress and any engine error. After an action finishes, the
server list refreshes.

Servers with a UI URL show **Open UI**. Selecting it opens a server UI tab in
the right sidebar with the page in an iframe. When a server offers more than
one UI URL, the tab shows a selector for each entry. The toolbar's external
link opens the same page in a new browser tab, which is the fallback for pages
that refuse to be embedded.

UI URLs come from the app's base hostname, deployment usage output, app
description, and install log. App website and documentation links appear in the
expanded Install log section. For example, Playwright servers prefer the app's
base-domain custom UI and keep the direct Desktop (noVNC) URL as another choice.
Base-domain URLs use the server's public DNS hostname, including the
`<name>.vm.codx-junior.ai` form for servers created with a short name. A failed
app installation can still leave its base UI reachable, so its base URL remains
available and the card's app status explains the state. Playwright Desktop also
keeps its standard noVNC path when the deployment usage output is missing.

Each app row has a collapsed **Install log & credentials** section. Expanding
it loads the latest deployment's usage output, the install log, extracted
passwords/tokens/usernames, and app links. The browser requests that data only
when the section is opened, and the list response does not carry the full logs.
The Host does read app deployment data during a list refresh to derive UI URLs
and caches it briefly; the section's **Refresh log** action forces a fresh read.

Each **Open UI** creates an independent **Server UI** tab, so several server
UIs can stay open in different right-sidebar tabs. Switching back to Cloud
servers keeps the embedded pages mounted. Selecting **Open UI** for a server
again opens another Server UI tab; close the tabs you no longer need.

The refresh button, and the right sidebar's refresh shortcut while the Cloud
servers tab is focused, read the current server list again.

## Credential and configuration

The Host reads the engine with the `MCP_ENGINE_TOKEN` credential; the same
credential already used by the shipped cloud-engine MCP bundle. The token is
never sent to the browser. The browser calls the authenticated
`GET /api/cloud-servers/list` route for the compact server list and
`GET /api/cloud-servers/app?serverId=...` only when an Install log section is
opened. The list route carries derived UI URLs, not raw logs or credentials.
App deployment data is cached on the Host for up to about a minute; the list
refresh and the per-log refresh reread it.

`GET /api/cloud-servers/config` independently supplies the configured provider
URL, so the provider controls work even when the engine cannot be reached.

`POST /api/cloud-servers/action` performs the management actions. It is
owner-authenticated and accepts a JSON body with `serverId`, `action` (`start`,
`stop`, `restart`, or `remove`), and `confirm: true` for removal. The Host waits
for the engine action, then clears the list and app caches so the following
refresh reads fresh state.

The plugin row accepts these optional configuration fields. Plugin Manager does
not expose a form for them; set them manually on the `cj-cloud-servers` row in
the profile patch.

| Field | Default | Purpose |
| --- | --- | --- |
| `apiBase` | `https://cloud.codx-junior.ai` | Base URL of the cloud engine API. |
| `providerUrl` | Origin of `apiBase` (`https://cloud.codx-junior.ai` by default) | URL opened by the Cloud provider card and header link. |
| `credentialRef` | `MCP_ENGINE_TOKEN` | DSH credential reference holding the API token. |
| `cacheTtlMs` | `30000` | How long the Host reuses a successful server list. |

## Limitations

- Management is limited to start, stop (graceful), restart (power cycle), and
  remove. It does not create servers or edit app settings. These actions need a
  read-write token and, for user-role keys, the matching linked restart,
  shutdown, or delete permission; failures are shown in the card.
- If an engine action outlives the Host's completion wait, the card reports an
  in-progress or timeout result; refresh again after the engine settles.
- A server only shows an SSH command when the engine's SSH state says SSH is
  public. A server with no authorized engine SSH key is shown with a note and
  its SSH port instead; authorize a key in the engine to expose it.
- UI URLs come from the app's base hostname, metadata, deployment usage, app
  description, and install logs. A URL on the server's own hostname needs a
  UI-like label, and an off-host usage URL is accepted only for an explicit
  URL/UI label. Credential-bearing URLs are excluded from the UI selector, and
  custom routes are not discovered separately.
- Some embedded UIs ask for their own login. For example, Playwright Desktop's
  noVNC page asks for the VNC password from the engine's deployment usage; the
  expanded Install log & credentials section shows the extracted password.
- Embedded pages are not sandboxed. Desktop and noVNC pages receive
  `clipboard-read`, `clipboard-write`, and fullscreen permissions; other UIs
  receive `clipboard-write` and fullscreen. Only embed servers you trust.
- An `http` UI URL cannot be embedded from an `https` DSH page; the tab shows a
  notice and opens it in a new browser tab instead.
- The cloud provider console may refuse to embed because its sign-in page
  sends `X-Frame-Options: DENY`. Its right-sidebar tab shows a note and its
  toolbar can open the console in a new browser tab, using the browser's
  existing `cloud.codx-junior.ai` session.
- If the engine's `ssh_keys` read fails, the Host falls back to the
  `cj.io/ssh-port` label and marks the SSH command as unverified in the list.
- Usage output and install logs can contain passwords, API tokens, one-time
  launch URLs, and other secrets. The UI selector filters credential-bearing
  URLs, and raw logs, usage output, and extracted credentials reach the browser
  only when the section is opened. The Host still reads and briefly caches
  those logs to derive URLs. Secrets shown in the expanded section are visible
  to the authenticated DSH owner and in any shared Session; treat shared
  Sessions accordingly.
- The Install log section shows the latest deployment. URLs are collected from
  all retained deployment usage and logs, but credentials are extracted from
  the current usage, the latest log, and the app description. Detected values
  are best-effort and should be confirmed against the raw output.
- URLs from install logs and descriptions are kept only when they point at the
  server's own hostname and look UI-related, so package mirrors and unrelated
  docs links do not become UI choices. Explicit URL/UI labels in usage output
  may point at another hostname.
- DSH saves Server UI tabs but not their navigation parameters across a page
  reload, so a restored Server UI tab shows the empty state until a server is
  chosen again.
- A session-link tab resolves its server from the link token, so it survives a
  page reload. A link whose server cannot be resolved because the engine or
  token is unavailable shows an error with retry and Cloud servers actions.
- Each open Server UI stays live while its tab is mounted, so many tabs keep
  their iframe or noVNC connections open. Close tabs you no longer need.
- The list is fetched on demand; it does not poll.
- Turning the plugin off removes the Cloud servers tab, the server UI tab type,
  and the Host routes.
