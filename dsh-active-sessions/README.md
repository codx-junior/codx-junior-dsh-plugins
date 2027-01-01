# Active sessions

![Active sessions social card](../docs/social/active-sessions.png)

A profile bundle that adds an **Active sessions** section to the left sidebar,
between the New session button and the Workspaces section.

It always shows its header while the sidebar is expanded and no search is open.
The list contains chats that are:

- running, including a running subagent;
- waiting for your approval, plan review, or answer; or
- carrying an unread completion or an explicit unread mark.

Running and waiting chats lead, newest first; unread completions follow, also
newest first. Rows reuse the stock Session row, so status dots, hover cards,
the context menu, renaming, pinning, and opening behave like the Workspaces
list. Active chats are still present in their regular Workspace groups.

When no chat is active, the section keeps its header and shows a short empty
state. The section is hidden while the sidebar is collapsed or a session search
is open.

## Screenshot

<img src="../docs/screenshots/active-sessions.png" alt="Active sessions section in the left sidebar" width="400">

*Screenshot with example chat titles.*

## Implementation

This bundle is a fork of the installed
`@deepseek-ai/dsh-client-ui-workspace` browser plugin. Its
`cordis.patch.yml` disables the stock `ui-workspace` row and inserts this
bundle's row in its place. `client.orig.js` is the stock client bundle the
fork starts from; `patch-client.mjs` regenerates `client.js` from it and
`active-sessions-extension.js`.

Re-run `node patch-client.mjs` after changing the extension. After a DSH
upgrade that changes the installed Workspace browser, first copy the installed
`@deepseek-ai/dsh-client-ui-workspace/lib/client.js` over `client.orig.js`,
then run the script; it fails loudly if an expected patch anchor is missing.
Recompose the profile after regenerating the bundle.

## Files

- `index.js` — Host half; carries the live Workspace navigation config.
- `client.js` — generated browser plugin (stock Workspace browser plus the
  Active sessions section).
- `client.orig.js` — the stock browser bundle the fork starts from.
- `active-sessions-extension.js` — browser-side Active sessions component.
- `patch-client.mjs` — regenerates `client.js`.
- `cordis.patch.yml` — disables `ui-workspace` and inserts this bundle.

Because the patch disables the stock row, turn **Active sessions** off in
Plugins to restore the stock Workspaces browser.
