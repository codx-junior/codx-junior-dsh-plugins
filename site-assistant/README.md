# Site assistant

![Site assistant social card](../docs/social/site-assistant.png)

This bundle provides the two token-gated DSH views:

- **`/dsh/editor`** shows the simplified, chat-only editor. Its **Admin** button
  opens the full DSH view in a new tab.
- **`/dsh/admin`** shows the full DSH interface with the normal sidebar,
  settings, tools, and navigation.

The public website at `/` is separate and is served by the
`@local/dsh-website-demo` bundle (or directly by nginx, if that optional route
is installed). Opening the website does not require the DSH token.

## Token access

Visiting either DSH path without a valid browser sign-in shows a small token
form. Submit the DSH launch token there, or open the path with the token in its
query string:

- `/dsh/editor?token=<token>`
- `/dsh/admin?token=<token>`

The form is submitted back to the same path. The host half exchanges the token
through DSH's own launch-token handler, receives the normal DSH cookie, and
redirects to the clean path. The token is not stored by this plugin. After
sign-in, the cookie works for both views and the regular DSH API; the existing
DSH logout and login-management behavior remains in charge.

A successful sign-in redirects to the clean path without the token. While DSH
serves the public root, signing in at `/` with an old launch-token link still
works and lands on the public website; use either DSH path above to reach the
application. If nginx serves the public site directly, use the `/dsh/...` token
links instead, because `/` no longer reaches DSH's token handler.

## Routing details

- The host half registers one anonymous prefix route at `/dsh` and checks the
  browser credential itself. Protected views are served only after DSH's own
  browser authentication accepts the cookie.
- The DSH index is rendered for the authenticated peer and its `<base>` is
  changed from `./` to `/`, so assets and API calls use the origin root. This
  keeps the DSH views working while their browser URLs live under `/dsh/...`.
- `/dsh` and trailing-slash forms redirect to the clean editor/admin path.
- Old `/admin` links redirect to `/dsh/admin`.
- The simplified client view attaches only at `/dsh/editor`; at `/dsh/admin` the
  standard DSH application runs without the simplified shell.

## What the simplified view contains

- A site-assistant header with the connected workspace name.
- The existing DSH conversation, message composer, attachments, model replies,
  tool activity, and approval/question prompts.
- A compact conversation sidebar listing recent non-blank sessions. Choosing
  one opens the same DSH session that the full view uses.
- **New chat** starts a session in the current workspace.
- **Admin** opens `/dsh/admin` in a new tab.
- At widths below 1024px, **History** toggles the conversation sidebar: it is
  a drawer on phones and a column between 768px and 1023px. On wider screens
  the sidebar stays visible beside the conversation.

For a less intimidating composer, the simplified view hides the model,
permission, plan, activity, and agent-preset picker slots with styles scoped to
its own conversation container. The styling applies only inside the simplified
conversation; `/dsh/admin` keeps all of those controls, and the simplified
styles never reach it. Hiding a picker changes only the simplified composer;
the profile's model, sandbox, and approval settings remain in effect.

## What stays the same

The plugin changes presentation and entry routes, not authority. The workspace,
session logs, model selection, sandbox, approval policy, credentials, and DSH
token remain owned by DSH. The token is the security boundary: anyone who has
it, or who has a signed-in browser, can read and act in the workspace. Use a
dedicated DSH home and a dedicated workspace for a newbie-facing deployment,
and share the tokenized link only with intended users.

The standard view at `/dsh/admin` is served by reusing DSH's authenticated HTML
index, so it remains in step with the installed DSH version's client boot graph.
The simplified view uses DSH's own conversation content factory instead of
reimplementing chat transport or session state.
