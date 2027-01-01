import { basename, isAbsolute } from 'node:path'

/**
 * Render registered workspaces for a diagnostic or help result.
 * @param {{ title: string, path: string }[]} workspaces - Registered projects.
 * @param {number} [limit] - Maximum entries to show.
 * @returns {string} A bounded list of quoted titles and directories.
 */
export function formatProjectChoices(workspaces, limit = 20) {
  if (workspaces.length === 0) return 'No projects are registered'
  const shown = workspaces.slice(0, limit)
    .map(workspace => `${JSON.stringify(workspace.title)} (${workspace.path})`)
    .join(', ')
  return workspaces.length > limit ? `${shown}, and ${workspaces.length - limit} more` : shown
}

/**
 * Find workspace records matching a user-supplied title, id, or directory.
 * Exact matches win; otherwise title, id, and path are compared case-insensitively.
 * @param {{ id: string, title: string, path: string }[]} workspaces - Registered projects.
 * @param {string} query - Project name, id, or path.
 * @returns {{ id: string, title: string, path: string }[]} Matching projects.
 */
export function matchProjects(workspaces, query) {
  const text = query.trim()
  if (text.length === 0) return []

  const exact = workspaces.filter(workspace =>
    workspace.id === text || workspace.title === text || workspace.path === text)
  if (exact.length > 0) return exact

  const lower = text.toLowerCase()
  return workspaces.filter(workspace =>
    workspace.id.toLowerCase() === lower
    || workspace.title.toLowerCase() === lower
    || workspace.path.toLowerCase() === lower)
}

/**
 * Describe the project a conversation already runs in.
 * @param {{ title: string, path: string }[]} workspaces - Registered projects.
 * @param {string | undefined} path - Conversation working directory.
 * @returns {{ title?: string, path: string } | undefined} Project description.
 */
export function projectForPath(workspaces, path) {
  if (typeof path !== 'string' || path.length === 0) return undefined
  const workspace = workspaces.find(candidate => candidate.path === path)
  return workspace === undefined ? { path } : { title: workspace.title, path: workspace.path }
}

/**
 * Resolve an explicit project reference to a registered workspace directory.
 * @param {object | undefined} workspaceRegistry - Optional Workspace service.
 * @param {string} query - Project title, id, or directory path.
 * @returns {Promise<{ title: string, path: string }>} The project description.
 */
export async function resolveProject(workspaceRegistry, query) {
  const text = query.trim()
  if (text.length === 0) {
    throw new Error('project must be a non-empty workspace title, id, or directory path.')
  }

  if (workspaceRegistry === undefined) {
    if (isAbsolute(text)) return { title: basename(text) || text, path: text }
    throw new Error('Project lookup is unavailable. Use an absolute project directory path.')
  }

  const workspaces = workspaceRegistry.list()
  const matches = matchProjects(workspaces, text)
  if (matches.length === 1) return { title: matches[0].title, path: matches[0].path }
  if (matches.length > 1) {
    const choices = matches.map(workspace => `${JSON.stringify(workspace.title)} (${workspace.path})`).join(', ')
    throw new Error(`Project ${JSON.stringify(text)} is ambiguous. Matching projects: ${choices}. Use the directory path to choose one.`)
  }

  if (isAbsolute(text)) {
    try {
      const workspace = await workspaceRegistry.resolveByPath(text)
      if (workspace !== undefined) return { title: workspace.title, path: workspace.path }
    } catch (error) {
      const code = error instanceof Error && 'code' in error ? error.code : undefined
      if (code !== 'ENOENT' && code !== 'ENOTDIR' && code !== 'ELOOP') throw error
    }
  }

  throw new Error(`Project ${JSON.stringify(text)} was not found. ${formatProjectChoices(workspaces)}.`)
}
