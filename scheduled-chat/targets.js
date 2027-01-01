import { projectForPath, resolveProject } from './projects.js'

/** Supported destination choices. */
export const TARGET_CHOICES = ['this_chat', 'new_chat', 'new_chat_each_run']

/**
 * Resolve the tool destination into a Schedule target request and result summary.
 * @param {object} input - Destination inputs.
 * @param {string} [input.target] - `this_chat`, `new_chat`, or `new_chat_each_run`.
 * @param {string | undefined} input.project - Project query for new chats.
 * @param {string | undefined} input.cwd - Current conversation directory.
 * @param {string} input.sessionId - Current conversation id.
 * @param {object | undefined} input.workspaceRegistry - Optional Workspace service.
 * @param {string | undefined} input.agentPreset - Preset for created conversations.
 * @returns {Promise<{ request: object, echo: object }>} Schedule target and result summary.
 */
export async function resolveTarget({
  target = 'this_chat',
  project: projectQuery,
  cwd,
  sessionId,
  workspaceRegistry,
  agentPreset
}) {
  if (!TARGET_CHOICES.includes(target)) {
    throw new Error(`target must be one of ${TARGET_CHOICES.join(', ')}.`)
  }

  if (target === 'this_chat') {
    if (projectQuery !== undefined) {
      throw new Error('project requires target new_chat or new_chat_each_run.')
    }
    return {
      request: { kind: 'session', sessionId },
      echo: { kind: 'this_chat', sessionId }
    }
  }

  const workspaces = workspaceRegistry?.list() ?? []
  const project = projectQuery === undefined
    ? projectForPath(workspaces, cwd)
    : await resolveProject(workspaceRegistry, projectQuery)

  const create = {}
  if (project?.path !== undefined) create.cwd = project.path
  if (agentPreset !== undefined) create.agentPreset = agentPreset

  return {
    request: {
      kind: target === 'new_chat' ? 'new_once' : 'new',
      create
    },
    echo: project === undefined
      ? { kind: target }
      : { kind: target, project }
  }
}
