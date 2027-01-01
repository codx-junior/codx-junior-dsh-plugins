// Regenerate client.js from the installed Workspace browser client bundle plus
// active-sessions-extension.js. The fork keeps the stock browser intact and
// renders the Active sessions section immediately above its Workspaces header.
import { readFile, writeFile } from 'node:fs/promises'

const source = await readFile(new URL('./client.orig.js', import.meta.url), 'utf8')
const extension = await readFile(new URL('./active-sessions-extension.js', import.meta.url), 'utf8')

function replaceOnce(text, search, replacement, label) {
  const first = text.indexOf(search)
  if (first === -1) throw new Error(`patch-client: missing ${label}`)
  if (text.indexOf(search, first + search.length) !== -1) {
    throw new Error(`patch-client: ${label} occurs more than once`)
  }
  return text.slice(0, first) + replacement + text.slice(first + search.length)
}

let patched = replaceOnce(
  source,
  'window.__ModuleLoader__.load({id:`@deepseek-ai/dsh-client-ui-workspace`',
  'window.__ModuleLoader__.load({id:`@local/dsh-active-sessions`',
  'module id',
)

// Render the section as the first child of the browser root, before the
// Workspaces section header, so it sits below the sidebar panels and stays
// fixed while the workspace list scrolls.
patched = replaceOnce(
  patched,
  'children:[(0,react_jsx_runtime.jsxs)(`div`,{className:clsx(WorkspaceBrowser_module_css_default.sectionHeader,wide&&searchSpacingMotionEnabled&&WorkspaceBrowser_module_css_default.searchSpacingMotion),"data-sidebar-workspace-header":``,children:[',
  'children:[(0,react_jsx_runtime.jsx)(ActiveSessions,{wide,usePanelInfo,useSessions,useSessionStatus,useSessionAccess,useWorkspaces,open,requestSessionRename,renderSlot,renderFactorySlot,useContextMenu,useContextMenuOpener,useHostInfo,searching:normalizedQuery!==``,t}),(0,react_jsx_runtime.jsxs)(`div`,{className:clsx(WorkspaceBrowser_module_css_default.sectionHeader,wide&&searchSpacingMotionEnabled&&WorkspaceBrowser_module_css_default.searchSpacingMotion),"data-sidebar-workspace-header":``,children:[',
  'active sessions insertion',
)

const activeSessionsCopy = {
  en: ['Active sessions', 'No active sessions'],
  zh: ['活动会话', '没有活动会话'],
  ja: ['アクティブなセッション', 'アクティブなセッションはありません'],
  es: ['Sesiones activas', 'No hay sesiones activas'],
  fr: ['Sessions actives', 'Aucune session active'],
  de: ['Aktive Sitzungen', 'Keine aktiven Sitzungen'],
  ru: ['Активные сеансы', 'Нет активных сеансов'],
  pt: ['Sessões ativas', 'Nenhuma sessão ativa'],
}
for (const [locale, [title, empty]] of Object.entries(activeSessionsCopy)) {
  patched = replaceOnce(
    patched,
    `const ${locale}={`,
    `const ${locale}={"activeSessions.title":\`${title}\`,"activeSessions.empty":\`${empty}\`,`,
    `${locale} dictionary`,
  )
}

patched = replaceOnce(
  patched,
  'exports.apply=apply;exports.inject=inject;return module.exports}',
  `${extension}\nexports.apply=apply;exports.inject=inject;return module.exports}`,
  'export footer',
)

await writeFile(new URL('./client.js', import.meta.url), patched)
console.log(`patch-client: wrote ${patched.length} bytes`)
