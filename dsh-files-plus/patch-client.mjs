// Regenerate client.js from the installed sidebar-files client bundle plus
// edit-extension.js. The forked bundle changes the default hidden-entry choice
// to shown and wraps the plugin to add edit/create/delete support.
import { readFile, writeFile } from 'node:fs/promises'

const source = await readFile(new URL('./client.orig.js', import.meta.url), 'utf8')
const extension = await readFile(new URL('./edit-extension.js', import.meta.url), 'utf8')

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
  'window.__ModuleLoader__.load({id:`@deepseek-ai/dsh-client-ui-sidebar-files`',
  'window.__ModuleLoader__.load({id:`@local/dsh-files-plus`',
  'module id',
)
patched = replaceOnce(
  patched,
  'function defaultSearchPreferences(){return{rules:defaultRules(),showHidden:false,respectGitignore:true}}',
  'function defaultSearchPreferences(){return{rules:defaultRules(),showHidden:true,respectGitignore:true}}',
  'hidden default',
)
patched = replaceOnce(
  patched,
  '"data-files-body":true,"data-files-view":resultsShown?`search`:`tree`,"aria-busy":pending,onScroll:',
  '"data-files-body":true,"data-files-view":resultsShown?`search`:`tree`,"aria-busy":pending,...getTriggerProps({kind:`directory`,value:{sessionId,path:cwd}},{tabIndex:-1}),onScroll:',
  'empty-space context menu',
)
patched = replaceOnce(
  patched,
  'const inject=[`slots`,`locale`,`sidebarRightTabs`,`sidebarRight`,`remote`,`remote.workspaceFiles`];',
  'const inject=[`slots`,`locale`,`sidebarRightTabs`,`sidebarRight`,`remote`,`remote.workspaceFiles`,`contextMenus`];',
  'inject list',
)
patched = replaceOnce(
  patched,
  'exports.apply=apply;exports.inject=inject;return module.exports}',
  `${extension}\nexports.apply=apply;exports.inject=inject;return module.exports}`,
  'export footer',
)

await writeFile(new URL('./client.js', import.meta.url), patched)
console.log(`patch-client: wrote ${patched.length} bytes`)
