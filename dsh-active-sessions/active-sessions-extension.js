// Browser-side Active sessions section for the forked Workspace browser.
// This block is concatenated into client.js before the plugin exports by
// patch-client.mjs. It shares the module scope with the stock browser code.

/**
 * A virtual workspace above the regular Workspaces section.
 *
 * It lists chats that are running, waiting for the user, or carrying an
 * unread completion/explicit unread mark. Rows reuse the stock Session row so
 * status dots, hover cards, menus, renaming, pinning and opening behave the
 * same way as in the Workspaces list. Rows stay clickable while the section
 * is rendered; the section hides itself when nothing is active.
 */
function ActiveSessions({
  wide,
  usePanelInfo,
  useSessions,
  useSessionStatus,
  useSessionAccess,
  useWorkspaces,
  open,
  requestSessionRename,
  renderSlot,
  renderFactorySlot,
  useContextMenu,
  useContextMenuOpener,
  useHostInfo,
  searching,
  t,
}) {
  const list = useSessions(state => state)
  const statuses = useSessionStatus(state => state)
  const archivedSessionIds = useWorkspaces(state => state.archivedSessionIds)
  const pinnedSessionIds = useWorkspaces(state => state.pinnedSessionIds)
  const panelActive = usePanelInfo(info => info.activePanelId !== null)
  const home = useHostInfo(info => info.home)
  const rows = (0, react.useMemo)(() => {
    if (!wide || searching) return []
    const derived = deriveFlat(
      list,
      list.ids,
      { pinnedSessionIds, archivedSessionIds, archivedFilter: 'default' },
      statuses,
    )
    const active = derived.filter(node => !node.blank && (
      node.running
      || node.runningSubagentCount > 0
      || node.pendingInteraction !== undefined
      || node.completed
    ))
    // Running and waiting-for-user chats lead; unread completions follow.
    // Each band is newest first.
    const rank = node => (node.running || node.runningSubagentCount > 0 || node.pendingInteraction !== undefined) ? 0 : 1
    return active.slice().sort((left, right) => rank(left) - rank(right) || right.updatedAt - left.updatedAt)
  }, [wide, searching, list, statuses, archivedSessionIds, pinnedSessionIds])
  if (!wide || searching) return null
  const now = Date.now()
  const currentId = panelActive ? undefined : currentRowSessionId(list)
  return (0, react_jsx_runtime.jsxs)('div', {
    className: clsx(WorkspaceBrowser_module_css_default.treeBody),
    style: {
      flex: 'none',
      minHeight: 0,
      maxHeight: 'min(45cqh, 360px)',
      marginBottom: '6px',
      borderBottom: '1px solid var(--dsw-alias-border-l1)',
    },
    'data-active-sessions': '',
    children: [
      (0, react_jsx_runtime.jsxs)('div', {
        className: clsx(WorkspaceBrowser_module_css_default.sectionHeader),
        style: { justifyContent: 'flex-start' },
        'data-active-sessions-header': '',
        children: [
          (0, react_jsx_runtime.jsx)('span', {
            className: clsx(WorkspaceBrowser_module_css_default.sectionLabel, WorkspaceBrowser_module_css_default.wide),
            style: { maxWidth: '100%' },
            children: t('activeSessions.title'),
          }),
          (0, react_jsx_runtime.jsx)('span', { style: { flex: 1 } }),
          (0, react_jsx_runtime.jsx)('span', {
            style: {
              paddingInlineEnd: '4px',
              color: 'var(--dsw-alias-label-tertiary)',
              fontSize: '11px',
            },
            'aria-hidden': 'true',
            children: String(rows.length),
          }),
        ],
      }),
      rows.length === 0
        ? (0, react_jsx_runtime.jsx)('div', {
          role: 'status',
          style: {
            padding: '6px 12px',
            color: 'var(--dsw-alias-label-tertiary)',
            fontSize: '12px',
            lineHeight: '18px',
          },
          children: t('activeSessions.empty'),
        })
        : (0, react_jsx_runtime.jsx)('div', {
          role: 'tree',
          'aria-label': t('activeSessions.title'),
          className: clsx(WorkspaceBrowser_module_css_default.wide),
          style: {
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            scrollbarGutter: 'stable',
            paddingBottom: '4px',
          },
          children: (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.HoverCardGroup, {
            className: clsx(WorkspaceBrowser_module_css_default.wide, WorkspaceBrowser_module_css_default.flatList),
            children: rows.map(node => (0, react_jsx_runtime.jsx)(SessionNodeItem, {
              node,
              currentId,
              now,
              onOpen: open,
              onRenameRequest: requestSessionRename,
              renderSlot,
              renderFactorySlot,
              useContextMenu,
              useContextMenuOpener,
              useSessionAccess,
              home,
              t,
            }, node.id)),
          }),
        }),
    ],
  })
}
