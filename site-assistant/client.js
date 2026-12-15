window.__ModuleLoader__.load({
  id: '@local/site-assistant',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useRef, useState } = React

    const NS = 'siteAssistant'

    const en = {
      'app.title': 'Site assistant',
      'app.subtitle': 'Workspace: {name}',
      'app.connecting': 'Connecting to your workspace…',
      'app.loadingShort': 'Starting…',
      'app.noWorkspaceShort': 'No workspace connected',
      'empty.title': 'Start a conversation',
      'empty.body': 'Ask about your website, and the assistant will work in the connected workspace.',
      'empty.noWorkspace': 'No workspace is connected yet. Open Admin to connect one.',
      'intro.title': 'How can I help with your website?',
      'intro.body': 'Ask in plain language. For example: “Check the pricing page for broken links.”',
      'actions.newChat': 'New chat',
      'actions.history': 'History',
      'actions.admin': 'Admin',
      'actions.adminHint': 'Open the full DSH view in a new tab',
      'actions.closeHistory': 'Close conversation history',
      'actions.showHistory': 'Show conversation history',
      'actions.hideHistory': 'Hide conversation history',
      'error.newChat': 'Could not start a new conversation. Please try again.',
      'error.chatUnavailable': 'The conversation view is unavailable. Open Admin for the full DSH view.',
      'error.dismiss': 'Dismiss error',
      'history.title': 'Conversations',
      'history.empty': 'No conversations yet.',
      'history.aria': 'Conversation history',
      'history.untitled': 'Untitled conversation',
    }

    const zh = {
      'app.title': '站点助手',
      'app.subtitle': '工作区：{name}',
      'app.connecting': '正在连接工作区…',
      'app.loadingShort': '正在启动…',
      'app.noWorkspaceShort': '未连接工作区',
      'empty.title': '开始对话',
      'empty.body': '向助手提问你的网站问题，它会在已连接的工作区中处理。',
      'empty.noWorkspace': '还没有连接工作区。打开管理视图进行连接。',
      'intro.title': '我能为你的网站做些什么？',
      'intro.body': '直接用日常语言提问。例如：“检查定价页面有没有失效链接。”',
      'actions.newChat': '新对话',
      'actions.history': '历史',
      'actions.admin': '管理',
      'actions.adminHint': '在新标签页中打开完整的 DSH 视图',
      'actions.closeHistory': '关闭对话历史',
      'actions.showHistory': '显示对话历史',
      'actions.hideHistory': '隐藏对话历史',
      'error.newChat': '无法开始新对话。请重试。',
      'error.chatUnavailable': '对话视图不可用。打开管理视图以使用完整的 DSH 界面。',
      'error.dismiss': '关闭错误提示',
      'history.title': '对话',
      'history.empty': '还没有对话。',
      'history.aria': '对话历史',
      'history.untitled': '未命名对话',
    }

    const es = {
      'app.title': 'Asistente del sitio',
      'app.subtitle': 'Espacio de trabajo: {name}',
      'app.connecting': 'Conectando con tu espacio de trabajo…',
      'app.loadingShort': 'Iniciando…',
      'app.noWorkspaceShort': 'No hay ningún espacio de trabajo conectado',
      'empty.title': 'Inicia una conversación',
      'empty.body': 'Pregunta sobre tu sitio web y el asistente trabajará en el espacio de trabajo conectado.',
      'empty.noWorkspace': 'Aún no hay ningún espacio de trabajo conectado. Abre Admin para conectar uno.',
      'intro.title': '¿Cómo puedo ayudarte con tu sitio web?',
      'intro.body': 'Pregunta en lenguaje natural. Por ejemplo: «Revisa si hay enlaces rotos en la página de precios».',
      'actions.newChat': 'Nuevo chat',
      'actions.history': 'Historial',
      'actions.admin': 'Admin',
      'actions.adminHint': 'Abre la vista completa de DSH en una nueva pestaña',
      'actions.closeHistory': 'Cerrar historial de conversaciones',
      'actions.showHistory': 'Mostrar historial de conversaciones',
      'actions.hideHistory': 'Ocultar historial de conversaciones',
      'error.newChat': 'No se pudo iniciar una nueva conversación. Inténtalo de nuevo.',
      'error.chatUnavailable': 'La vista de conversación no está disponible. Abre Admin para ver la interfaz completa de DSH.',
      'error.dismiss': 'Descartar error',
      'history.title': 'Conversaciones',
      'history.empty': 'Aún no hay conversaciones.',
      'history.aria': 'Historial de conversaciones',
      'history.untitled': 'Conversación sin título',
    }

    const CSS = `
.dsh-site-assistant__main {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  width: 100%;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.5;
}

.dsh-site-assistant__sidebar {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: var(--dsw-specific-sidebar-fill);
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.5;
}

.dsh-site-assistant__main *,
.dsh-site-assistant__sidebar * {
  box-sizing: border-box;
}

.dsh-site-assistant__header {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  padding: 10px 20px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
}

.dsh-site-assistant__brand {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.dsh-site-assistant__logo {
  display: block;
  flex: none;
}

.dsh-site-assistant__brandText {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.dsh-site-assistant__title {
  margin: 0;
  overflow: hidden;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.25;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-site-assistant__subtitle {
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 1.3;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-site-assistant__actions {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.dsh-site-assistant__button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 32px;
  padding: 0 12px;
  border: 0.5px solid transparent;
  border-radius: 999px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 1;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
}

.dsh-site-assistant__button:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
}

.dsh-site-assistant__button--primary {
  border-color: transparent;
  background: var(--dsw-alias-brand-primary);
  color: var(--dsw-alias-bg-base);
  font-weight: 500;
}

.dsh-site-assistant__button--primary:hover:not(:disabled) {
  background: var(--dsw-alias-brand-primary);
  opacity: 0.86;
}

.dsh-site-assistant__button--secondary {
  border-color: var(--dsw-alias-border-l2);
  background: transparent;
}

.dsh-site-assistant__button--ghost {
  color: var(--dsw-alias-label-secondary);
}

.dsh-site-assistant__button--ghost:hover:not(:disabled) {
  color: var(--dsw-alias-label-primary);
}

.dsh-site-assistant__button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.dsh-site-assistant__button:focus-visible,
.dsh-site-assistant__iconButton:focus-visible,
.dsh-site-assistant__railButton:focus-visible,
.dsh-site-assistant__historyItem:focus-visible,
.dsh-site-assistant__errorClose:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}

.dsh-site-assistant__iconButton {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
}

.dsh-site-assistant__iconButton:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
  color: var(--dsw-alias-label-primary);
}

.dsh-site-assistant__error {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
  margin: 8px 20px 0;
  padding: 8px 12px;
  border: 0.5px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, transparent);
  color: var(--dsw-alias-state-error-primary);
  font-size: 13px;
}

.dsh-site-assistant__errorText {
  flex: 1;
  min-width: 0;
}

.dsh-site-assistant__errorClose {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
}

.dsh-site-assistant__errorClose:hover {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent);
}

.dsh-site-assistant__chat {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

.dsh-site-assistant__chat [data-slot='conversation.input.model'],
.dsh-site-assistant__chat [data-slot='conversation.input.permission'],
.dsh-site-assistant__chat [data-slot='conversation.input.plan'],
.dsh-site-assistant__chat [data-slot='conversation.input.activity'],
.dsh-site-assistant__chat [data-slot='conversation.input.left'] {
  display: none !important;
}

.dsh-site-assistant__center {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 24px;
  color: var(--dsw-alias-label-secondary);
  text-align: center;
}

.dsh-site-assistant__spinner {
  width: 20px;
  height: 20px;
  border: 2px solid color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);
  border-top-color: var(--dsw-alias-label-primary);
  border-radius: 50%;
  animation: dsh-site-assistant-spin 0.8s linear infinite;
}

@keyframes dsh-site-assistant-spin {
  to {
    transform: rotate(360deg);
  }
}

.dsh-site-assistant__empty {
  display: flex;
  width: min(460px, 100%);
  flex-direction: column;
  gap: 10px;
  padding: 24px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: 16px;
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 12px 32px color-mix(in srgb, var(--dsw-alias-label-primary) 10%, transparent);
  color: var(--dsw-alias-label-primary);
  text-align: left;
}

.dsh-site-assistant__emptyTitle {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.3;
}

.dsh-site-assistant__emptyBody {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 14px;
}

.dsh-site-assistant__emptyActions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
}

.dsh-site-assistant__hint {
  position: absolute;
  top: clamp(48px, 18vh, 160px);
  left: 50%;
  z-index: 1;
  width: min(440px, calc(100% - 32px));
  padding: 16px 18px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: 14px;
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 10px 28px color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
  color: var(--dsw-alias-label-primary);
  pointer-events: none;
  text-align: center;
  transform: translateX(-50%);
}

.dsh-site-assistant__hintTitle {
  margin: 0 0 4px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
}

.dsh-site-assistant__hintBody {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 1.5;
}

.dsh-site-assistant__sidebarHeader {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px 8px;
}

.dsh-site-assistant__sidebarTitle {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.3;
}

.dsh-site-assistant__sidebarNewChat {
  flex: none;
  align-self: stretch;
  justify-content: center;
  margin: 0 12px 8px;
}

.dsh-site-assistant__sidebarError {
  flex: none;
  margin: 0 12px 8px;
  color: var(--dsw-alias-state-error-primary);
  font-size: 12px;
  line-height: 1.4;
}

.dsh-site-assistant__history {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-height: 0;
  overflow-y: auto;
  padding: 4px 8px 16px;
}

.dsh-site-assistant__historyEmpty {
  margin: 8px 8px 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
}

.dsh-site-assistant__historyItem {
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 2px;
  padding: 9px 10px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.dsh-site-assistant__historyItem:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
}

.dsh-site-assistant__historyItem[aria-current='true'] {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent);
}

.dsh-site-assistant__historyTitle {
  overflow: hidden;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.35;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-site-assistant__historyMeta {
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 1.3;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-site-assistant__sidebarRail {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  height: 100%;
  padding: 10px 0;
}

.dsh-site-assistant__railButton {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}

.dsh-site-assistant__railButton:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
  color: var(--dsw-alias-label-primary);
}

@media (max-width: 640px) {
  .dsh-site-assistant__header {
    padding: 8px 12px;
  }

  .dsh-site-assistant__subtitle {
    display: none;
  }

  .dsh-site-assistant__actions {
    width: 100%;
    justify-content: space-between;
  }

  .dsh-site-assistant__error {
    margin: 8px 12px 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dsh-site-assistant__spinner {
    animation: none;
  }
}
`

    function EmptyControl() {
      return null
    }

    function BrandMark() {
      return h('svg', {
        className: 'dsh-site-assistant__logo',
        width: 28,
        height: 28,
        viewBox: '0 0 36 36',
        fill: 'none',
        'aria-hidden': true,
        focusable: 'false',
      },
      h('rect', { x: 4.5, y: 5, width: 27, height: 20, rx: 5, fill: '#3f7ef4' }),
      h('path', { d: 'M11.5 23.8h8L13 31.2c-.4.5-1.5.1-1.5-.6v-6.8Z', fill: '#3f7ef4' }),
      h('path', { d: 'M18 9.4l1.55 4.55 4.55 1.55-4.55 1.55L18 21.6l-1.55-4.55L11.9 15.5l4.55-1.55L18 9.4Z', fill: '#fff' }))
    }

    function RailIcon() {
      return h('svg', {
        width: 18,
        height: 18,
        viewBox: '0 0 18 18',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.5,
        strokeLinecap: 'round',
        'aria-hidden': true,
      },
      h('path', { d: 'M3 4.5h12' }),
      h('path', { d: 'M3 9h12' }),
      h('path', { d: 'M3 13.5h12' }))
    }

    function formatWhen(timestamp) {
      if (!timestamp) return ''
      const date = new Date(timestamp)
      if (Number.isNaN(date.getTime())) return ''
      const language = typeof document === 'undefined'
        ? undefined
        : document.documentElement.lang || undefined
      try {
        if (date.toDateString() === new Date().toDateString()) {
          return new Intl.DateTimeFormat(language, { hour: 'numeric', minute: '2-digit' }).format(date)
        }
        return new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric' }).format(date)
      } catch {
        return date.toLocaleDateString()
      }
    }

    function deriveSimpleState(sessions, workspaces) {
      const loading = sessions.phase !== 'ready' || workspaces.phase !== 'ready'

      let current
      for (const id of sessions.ids) {
        const row = sessions.byId[id]
        if (row && (row.retainedBy?.mainView ?? 0) > 0) {
          current = row
          break
        }
      }

      const archived = new Set(workspaces.archivedSessionIds)
      const history = sessions.ids
        .map(id => sessions.byId[id])
        .filter(row => row
          && !row.blank
          && !archived.has(row.id)
          && row.origin !== 'subagent'
          && row.origin !== 'side')
        .slice(0, 30)

      const currentWorkspace = current === undefined
        ? undefined
        : workspaces.items.find(item => item.sessionIds.includes(current.id))
      const fallbackWorkspace = workspaces.items[0]
      const workspace = currentWorkspace ?? fallbackWorkspace
      const canStartNewBase = !loading
        && workspaces.items.length > 0
        && !(current !== undefined && current.blank)

      return { loading, current, history, currentWorkspace, fallbackWorkspace, workspace, canStartNewBase }
    }

    function useSimpleData(useSessions, useWorkspaces) {
      const sessions = useSessions(state => state)
      const workspaces = useWorkspaces(state => state)
      return deriveSimpleState(sessions, workspaces)
    }

    function SimpleMain(props) {
      const {
        useSessions,
        useWorkspaces,
        useMediaQuery,
        renderFactorySlot,
        openWorkspace,
        toggleSidebar,
        t,
      } = props

      const data = useSimpleData(useSessions, useWorkspaces)
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState('')
      const narrow = useMediaQuery('(max-width: 1023px)')
      const canStartNew = !busy && data.canStartNewBase

      const startNewChat = async () => {
        setError('')
        const target = data.currentWorkspace?.workspaceId ?? data.fallbackWorkspace?.workspaceId
        if (target === undefined) {
          setError(t('empty.noWorkspace'))
          return
        }
        setBusy(true)
        try {
          await openWorkspace(target)
        } catch (reason) {
          console.warn('site-assistant: new chat failed', reason)
          setError(t('error.newChat'))
        } finally {
          setBusy(false)
        }
      }

      const subtitle = data.loading
        ? t('app.loadingShort')
        : data.workspace === undefined
          ? t('app.noWorkspaceShort')
          : t('app.subtitle', { name: data.workspace.title })

      const errorBanner = error === ''
        ? null
        : h('div', { className: 'dsh-site-assistant__error', role: 'alert' },
            h('span', { className: 'dsh-site-assistant__errorText' }, error),
            h('button', {
              type: 'button',
              className: 'dsh-site-assistant__errorClose',
              'aria-label': t('error.dismiss'),
              onClick: () => { setError('') },
            }, '×'))

      let mainContent
      if (data.loading) {
        mainContent = h('div', { className: 'dsh-site-assistant__center', role: 'status' },
          h('span', { className: 'dsh-site-assistant__spinner', 'aria-hidden': true }),
          h('span', null, t('app.connecting')))
      } else if (data.current === undefined) {
        const hasWorkspace = data.workspace !== undefined
        mainContent = h('div', { className: 'dsh-site-assistant__center' },
          h('div', { className: 'dsh-site-assistant__empty' },
            h('h2', { className: 'dsh-site-assistant__emptyTitle' }, t('empty.title')),
            h('p', { className: 'dsh-site-assistant__emptyBody' },
              t(hasWorkspace ? 'empty.body' : 'empty.noWorkspace')),
            h('div', { className: 'dsh-site-assistant__emptyActions' },
              h('button', {
                type: 'button',
                className: 'dsh-site-assistant__button dsh-site-assistant__button--primary',
                disabled: !canStartNew,
                onClick: startNewChat,
              }, t('actions.newChat')),
              h('a', {
                className: 'dsh-site-assistant__button dsh-site-assistant__button--secondary',
                href: '/dsh/admin',
                target: '_blank',
                rel: 'noopener noreferrer',
              }, t('actions.admin')))))
      } else {
        const blankHint = data.current.blank
          ? h('div', { className: 'dsh-site-assistant__hint' },
              h('p', { className: 'dsh-site-assistant__hintTitle' }, t('intro.title')),
              h('p', { className: 'dsh-site-assistant__hintBody' }, t('intro.body')))
          : null
        mainContent = h('div', { className: 'dsh-site-assistant__chat' },
          renderFactorySlot('conversation.content', {
            variant: 'embedded',
            phase: 'active',
            hero: false,
            onWorkspaceSelected: openWorkspace,
          }, {
            fallback: h('div', { className: 'dsh-site-assistant__center' },
              h('p', { className: 'dsh-site-assistant__emptyBody' }, t('error.chatUnavailable'))),
          }),
          blankHint)
      }

      const header = h('header', { className: 'dsh-site-assistant__header' },
        h('div', { className: 'dsh-site-assistant__brand' },
          h(BrandMark),
          h('div', { className: 'dsh-site-assistant__brandText' },
            h('h1', { className: 'dsh-site-assistant__title' }, t('app.title')),
            h('div', { className: 'dsh-site-assistant__subtitle', title: subtitle }, subtitle))),
        h('div', { className: 'dsh-site-assistant__actions' },
          narrow
              ? h('button', {
                id: 'dsh-site-assistant-history-trigger',
                type: 'button',
                className: 'dsh-site-assistant__button dsh-site-assistant__button--ghost',
                'aria-controls': 'dsh-site-assistant-history',
                onClick: toggleSidebar,
              }, t('actions.history'))
            : null,
          h('button', {
            type: 'button',
            className: 'dsh-site-assistant__button dsh-site-assistant__button--primary',
            disabled: !canStartNew,
            onClick: startNewChat,
          }, t('actions.newChat')),
          h('a', {
            className: 'dsh-site-assistant__button dsh-site-assistant__button--ghost',
            href: '/dsh/admin',
            target: '_blank',
            rel: 'noopener noreferrer',
            title: t('actions.adminHint'),
          }, t('actions.admin'))))

      return h('main', { className: 'dsh-site-assistant__main' },
        header,
        errorBanner,
        mainContent)
    }

    function SimpleSidebar(props) {
      const {
        useSessions,
        useWorkspaces,
        collapsed,
        drawer,
        openSession,
        openWorkspace,
        toggleSidebar,
        t,
      } = props

      const data = useSimpleData(useSessions, useWorkspaces)
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState('')
      const wasOpenByTrigger = useRef(false)
      const canStartNew = !busy && data.canStartNewBase
      const drawerOpen = drawer && !collapsed

      useEffect(() => {
        if (!drawerOpen) return undefined
        wasOpenByTrigger.current = true
        const onKeyDown = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            toggleSidebar()
            return
          }
          if (event.key !== 'Tab') return
          const root = document.getElementById('dsh-site-assistant-history')
          if (root === null) return
          const focusable = [...root.querySelectorAll(
            'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          )].filter(element => element instanceof HTMLElement && element.offsetParent !== null)
          if (focusable.length === 0) return
          const first = focusable[0]
          const last = focusable[focusable.length - 1]
          const active = document.activeElement
          if (event.shiftKey) {
            if (active === first || !root.contains(active)) {
              event.preventDefault()
              last.focus()
            }
          } else if (active === last) {
            event.preventDefault()
            first.focus()
          }
        }
        document.addEventListener('keydown', onKeyDown)
        return () => {
          document.removeEventListener('keydown', onKeyDown)
          if (!wasOpenByTrigger.current) return
          wasOpenByTrigger.current = false
          const trigger = document.getElementById('dsh-site-assistant-history-trigger')
          if (trigger instanceof HTMLElement && trigger.offsetParent !== null) trigger.focus()
        }
      }, [drawerOpen, toggleSidebar])

      const startNewChat = async () => {
        setError('')
        const target = data.currentWorkspace?.workspaceId ?? data.fallbackWorkspace?.workspaceId
        if (target === undefined) {
          setError(t('empty.noWorkspace'))
          return
        }
        setBusy(true)
        try {
          await openWorkspace(target)
        } catch (reason) {
          console.warn('site-assistant: new chat failed', reason)
          setError(t('error.newChat'))
        } finally {
          setBusy(false)
        }
      }

      if (collapsed) {
        return h('div', {
          id: 'dsh-site-assistant-history',
          className: 'dsh-site-assistant__sidebarRail',
        },
          h('button', {
            type: 'button',
            className: 'dsh-site-assistant__railButton',
            'aria-label': t('actions.showHistory'),
            title: t('actions.showHistory'),
            onClick: toggleSidebar,
          }, h(RailIcon)))
      }

      const drawerProps = drawerOpen
        ? { role: 'dialog', 'aria-modal': 'true', tabIndex: -1 }
        : {}
      return h('aside', Object.assign({
        id: 'dsh-site-assistant-history',
        className: 'dsh-site-assistant__sidebar',
        'aria-label': t('history.aria'),
      }, drawerProps),
        h('div', { className: 'dsh-site-assistant__sidebarHeader' },
          h('h2', { className: 'dsh-site-assistant__sidebarTitle' }, t('history.title')),
          h('button', {
            type: 'button',
            className: 'dsh-site-assistant__iconButton',
            'aria-label': drawerOpen ? t('actions.closeHistory') : t('actions.hideHistory'),
            title: drawerOpen ? t('actions.closeHistory') : t('actions.hideHistory'),
            autoFocus: drawerOpen,
            onClick: toggleSidebar,
          }, drawerOpen
            ? '×'
            : h('svg', {
                width: 16,
                height: 16,
                viewBox: '0 0 16 16',
                fill: 'none',
                stroke: 'currentColor',
                strokeWidth: 1.5,
                strokeLinecap: 'round',
                strokeLinejoin: 'round',
                'aria-hidden': true,
              },
                h('path', { d: 'M10 3.5L5.5 8l4.5 4.5' })))),
        h('button', {
          type: 'button',
          className: 'dsh-site-assistant__button dsh-site-assistant__button--primary dsh-site-assistant__sidebarNewChat',
          disabled: !canStartNew,
          onClick: startNewChat,
        }, t('actions.newChat')),
        error === ''
          ? null
          : h('p', { className: 'dsh-site-assistant__sidebarError', role: 'alert' }, error),
        data.loading
          ? h('p', { className: 'dsh-site-assistant__historyEmpty' }, t('app.connecting'))
          : h('nav', { className: 'dsh-site-assistant__history', 'aria-label': t('history.aria') },
              data.history.length === 0
                ? h('p', { className: 'dsh-site-assistant__historyEmpty' }, t('history.empty'))
                : data.history.map(row => h('button', {
                    key: row.id,
                    type: 'button',
                    className: 'dsh-site-assistant__historyItem',
                    'aria-current': row.id === data.current?.id ? 'true' : undefined,
                    onClick: () => { openSession(row.id) },
                  },
                    h('span', { className: 'dsh-site-assistant__historyTitle' },
                      row.displayTitle || t('history.untitled')),
                    h('span', { className: 'dsh-site-assistant__historyMeta' }, formatWhen(row.updatedAt))))))
    }

    function apply(ctx) {
      if (typeof window === 'undefined' || typeof document === 'undefined') return

      const pathname = window.location.pathname
      if (pathname !== '/dsh/editor') return

      document.getElementById('dsh-site-assistant-style')?.remove()
      const style = document.createElement('style')
      style.id = 'dsh-site-assistant-style'
      style.textContent = CSS
      document.head.appendChild(style)

      ctx.effect(() => () => {
        if (style.isConnected) style.remove()
      }, 'site-assistant: simple view styles')

      ctx.effect(
        () => ctx.locale.register(NS, { en, zh, es }),
        'site-assistant: dictionaries',
      )

      ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: 'conversation',
        priority: -1,
        locale: NS,
        inject: () => ({
          openWorkspace: (workspaceId, adopt) => ctx.uiWorkspace.openWorkspace(workspaceId, adopt),
          toggleSidebar: () => { ctx.layout.toggleSidebar() },
        }),
      }, SimpleMain))

      ctx.slots.inject('sidebar', () => ctx.slots.register({
        name: 'sidebar',
        priority: -1,
        locale: NS,
        inject: () => ({
          openSession: sessionId => ctx.uiWorkspace.openSession(sessionId),
          openWorkspace: (workspaceId, adopt) => ctx.uiWorkspace.openWorkspace(workspaceId, adopt),
          toggleSidebar: () => { ctx.layout.toggleSidebar() },
        }),
      }, SimpleSidebar))

      // Keep the frame's own compact controls out of the simplified shell.
      // The standard view returns when the plugin unloads.
      ctx.slots.inject('shell.leading', () => ctx.slots.register({
        name: 'shell.leading',
        priority: -1,
      }, EmptyControl))
    }

    return {
      inject: ['slots', 'locale', 'uiWorkspace', 'layout', 'uiResponsive'],
      apply,
    }
  },
})
