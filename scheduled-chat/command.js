import { helpText } from './help.js'
import { projectForPath } from './projects.js'

/**
 * Register the global `/schedule-help` command on a commands-enabled scope.
 * @param {object} scope - Context that resolves `commands` and optional `workspaceRegistry`.
 * @returns {() => void} The command registration disposer.
 */
export function registerHelpCommand(scope) {
  return scope.commands.register({
    name: 'schedule-help',
    description: 'Explain scheduled chat tasks',
    recordInput: false,
    handler: (invocation) => {
      const workspaces = scope.get('workspaceRegistry')?.list() ?? []
      const currentProject = projectForPath(workspaces, invocation.agent.session.header.cwd)
      return {
        kind: 'success',
        text: helpText({
          projects: workspaces.map(workspace => ({ title: workspace.title, path: workspace.path })),
          currentProject
        })
      }
    }
  })
}
