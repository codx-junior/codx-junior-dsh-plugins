# Files plus

![Files plus social card](../docs/social/files-plus.png)

A profile bundle that replaces the stock **Files** sidebar with a version that:

- shows hidden entries by default (the eye in the search bar still toggles them);
- adds **Edit file** and **Delete file** to a file's context menu;
- adds **New file…** to a directory's context menu;
- opens a browser editor for UTF-8 text, with save/create/delete confirmation.

## Usage

Open **Files** in the right sidebar. Right-click a file row for **Edit file** or
**Delete file**, right-click a directory row (including the workspace root
path) for **New file…** and **New folder…**, or right-click the empty space in
the tree body to get the same two actions for the workspace root. Type a
relative path such as `src/notes.txt` or `src/components` to create in a
subdirectory. The editor reads through the existing workspace file
service and writes through three authenticated owner-only routes registered by
this bundle's Host half:

| Route | Purpose |
| --- | --- |
| `POST /api/workspace-files-plus/write` | Replace a file guarded by its current version. |
| `POST /api/workspace-files-plus/create` | Create a file, failing if it already exists. |
| `POST /api/workspace-files-plus/delete` | Delete a regular file guarded by its current version. |
| `POST /api/workspace-files-plus/mkdir` | Create a folder, failing if the path already exists. |

The Host resolves the Session's workspace root, rejects any target outside it,
and applies the Session's current filesystem sandbox policy, so a read-only
Session rejects saves. Edits and deletes
use optimistic concurrency: a change made after the editor or confirm dialog
opened rejects the operation instead of overwriting it.

## Screenshots

<img src="../docs/screenshots/files-plus.png" alt="Files plus sidebar with Edit file and Delete file actions" width="540">

*The Files sidebar with hidden entries and the file action menu.*

<img src="../docs/screenshots/files-plus-editor.png" alt="Files plus text editor" width="720">

*The browser editor, with version-checked saves.*

## Limitations

- Only UTF-8 text files are editable. The editor reads at most the first 5,000
  lines (the workspace file service's default page).
- Writing a nested path creates missing parent directories, so the New file
  and New folder dialogs can create entries in a new subdirectory. Folders
  are created through a temporary child file because the filesystem contract
  has no mkdir primitive. Folders cannot be renamed or deleted.
- The fork is generated from the installed
  `@deepseek-ai/dsh-client-ui-sidebar-files` client bundle by
  `patch-client.mjs`. Re-run it after changing `edit-extension.js` or after a
  DSH upgrade changes that bundle, then recompose the profile.

## Files

- `index.js` — Host plugin and authenticated file-operation routes.
- `client.js` — generated browser plugin (forked Files UI plus editor actions).
- `client.orig.js` — the stock client bundle the patch starts from.
- `edit-extension.js` — browser-side editor, context menus, and locale copy.
- `patch-client.mjs` — regenerates `client.js`.
- `cordis.patch.yml` — disables the stock `ui-sidebar-files` row and inserts
  this bundle's row.

Because the patch disables the stock row, turn the **Files plus** bundle off in
Plugins to restore the stock Files sidebar. Turning off only the bundle's
individual plugin row leaves the stock row disabled and removes the Files panel.
