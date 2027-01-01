window.__ModuleLoader__.load({
  id: '@local/cj-cloud-servers',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const useCallback = React.useCallback
    const useEffect = React.useEffect
    const useRef = React.useRef
    const useState = React.useState

    const NS = 'cloudServers'
    const LIST_ID = '@local/cj-cloud-servers'
    const LIST_KIND = 'cloud-servers'
    const UI_ID = '@local/cj-cloud-servers/ui'
    const UI_KIND = 'cloud-server-ui'
    const PROVIDER_ID = '@local/cj-cloud-servers/provider'
    const PROVIDER_KIND = 'cloud-provider'
    // Browser routes are document-relative: the Web UI may be mounted under a
    // path such as /dsh/, while the Host route itself is registered at
    // /api/cloud-servers/list.
    const LIST_ROUTE = 'api/cloud-servers/list'
    const CONFIG_ROUTE = 'api/cloud-servers/config'

    const en = {
      'type.label': 'Cloud servers',
      'guide.title': 'Cloud servers',
      'guide.description': 'Open server UIs and copy SSH commands',
      subtitle: 'Servers from codx-cloud-engine',
      'provider.title': 'Cloud provider',
      'provider.subtitle': 'codx-cloud-engine console · opens in a sidebar tab',
      'provider.openExternal': 'Open cloud provider in a new tab',
      'provider.open': 'Open',
      'provider.openTab': 'Open cloud provider in a sidebar tab',
      'provider.frameNote': 'If the provider console refuses to load here, use Open in a new tab.',
      'provider.loading': 'Loading cloud provider…',
      'provider.failed': 'Could not load cloud provider: {message}',
      'provider.retry': 'Retry',
      refresh: 'Refresh servers',
      refreshing: 'Refreshing…',
      loading: 'Loading servers…',
      search: 'Search servers',
      summary: '{total} servers · {running} running',
      emptySearch: 'No servers match your search.',
      empty: 'No servers found.',
      error: 'Could not load servers: {message}',
      retry: 'Retry',
      'ssh.copy': 'Copy SSH',
      'ssh.copied': 'Copied',
      'ssh.copyFailed': 'Copy failed',
      'ssh.notPublic': 'SSH is not public. Authorize an engine SSH key on this server to expose it.',
      'ssh.notPublicPort': 'SSH is not public (port {port}). Authorize an engine SSH key on this server to expose it.',
      'ssh.unverified': 'SSH access could not be verified; this command comes from the edge port label.',
      'log.title': 'Install log & credentials',
      'log.loading': 'Loading install log…',
      'log.failed': 'Could not load install log: {message}',
      'log.retry': 'Retry',
      'log.credentials': 'Detected credentials',
      'log.links': 'App links',
      'log.usage': 'Usage output',
      'log.output': 'Install log',
      'log.empty': 'No install log is available.',
      'log.deployment': 'Latest deployment: {status} · {finished}',
      'log.refresh': 'Refresh log',
      'log.warning': 'May contain passwords and tokens. Detected values are best-effort; confirm them against the usage output and log.',
      'link.website': 'App website',
      'link.documentation': 'App documentation',
      'link.description': 'App description',
      'url.app': 'App',
      'manage.open': 'Manage',
      'manage.title': 'Server actions',
      'manage.start': 'Start',
      'manage.stop': 'Stop',
      'manage.restart': 'Restart',
      'manage.remove': 'Remove',
      'manage.starting': 'Starting…',
      'manage.stopping': 'Stopping…',
      'manage.restarting': 'Restarting…',
      'manage.removing': 'Removing…',
      'manage.cancel': 'Cancel',
      'manage.confirm': 'Remove server',
      'manage.removeWarning': 'Remove {name}? This deletes the server and its root disk. Volumes survive.',
      'manage.failed': 'Server action failed: {message}',
      'manage.done': 'Server action completed.',
      'manage.inProgress': 'The server action is still running. Refresh to see the result.',
      copy: 'Copy',
      copied: 'Copied',
      copyFailed: 'Copy failed',
      'ui.open': 'Open UI',
      'ui.title': 'Server UI',
      'ui.reload': 'Reload UI',
      'ui.openExternal': 'Open in a new tab',
      'ui.choose': 'Choose server',
      'ui.empty': 'Open a server UI from Cloud servers.',
      'ui.noUrl': 'This server has no embedded UI URL.',
      'ui.mixedContent': 'This UI uses HTTP and cannot be embedded in a secure page. Open it in a new tab.',
      'ui.loadingServer': 'Loading server UI…',
      'ui.resolveFailed': 'Could not open that server UI: {message}',
      'ui.urlSelection': 'UI page',
      'ui.frameTitle': '{name} UI',
      'status.running': 'Running',
      'status.off': 'Off',
      'status.starting': 'Starting',
      'status.stopping': 'Stopping',
      'status.initializing': 'Initializing',
      'status.deleting': 'Deleting',
      'status.error': 'Error',
      'status.unknown': 'Unknown',
      'app.status': 'app {status}',
    }

    const zh = {
      'type.label': '云服务器',
      'guide.title': '云服务器',
      'guide.description': '打开服务器界面并复制 SSH 命令',
      subtitle: '来自 codx-cloud-engine 的服务器',
      'provider.title': '云服务商',
      'provider.subtitle': 'codx-cloud-engine 控制台 · 在侧边栏标签页打开',
      'provider.openExternal': '在新标签页打开云服务商',
      'provider.open': '打开',
      'provider.openTab': '在侧边栏标签页打开云服务商',
      'provider.frameNote': '如果云服务商控制台拒绝在此加载，请使用“在新标签页打开”。',
      'provider.loading': '正在加载云服务商…',
      'provider.failed': '无法加载云服务商：{message}',
      'provider.retry': '重试',
      refresh: '刷新服务器',
      refreshing: '正在刷新…',
      loading: '正在加载服务器…',
      search: '搜索服务器',
      summary: '{total} 台服务器 · {running} 台运行中',
      emptySearch: '没有符合搜索条件的服务器。',
      empty: '未找到服务器。',
      error: '无法加载服务器：{message}',
      retry: '重试',
      'ssh.copy': '复制 SSH',
      'ssh.copied': '已复制',
      'ssh.copyFailed': '复制失败',
      'ssh.notPublic': 'SSH 未公开。请在该服务器上授权引擎 SSH 密钥以启用。',
      'ssh.notPublicPort': 'SSH 未公开（端口 {port}）。请在该服务器上授权引擎 SSH 密钥以启用。',
      'ssh.unverified': '无法验证 SSH 状态；此命令来自服务器的边缘端口标签。',
      'log.title': '安装日志与凭据',
      'log.loading': '正在加载安装日志…',
      'log.failed': '无法加载安装日志：{message}',
      'log.retry': '重试',
      'log.credentials': '检测到的凭据',
      'log.links': '应用链接',
      'log.usage': '使用信息输出',
      'log.output': '安装日志',
      'log.empty': '没有可用的安装日志。',
      'log.deployment': '最新部署：{status} · {finished}',
      'log.refresh': '刷新日志',
      'log.warning': '可能包含密码和令牌。检测结果仅供参考，请对照使用信息和日志确认。',
      'link.website': '应用网站',
      'link.documentation': '应用文档',
      'link.description': '应用描述',
      'url.app': '应用',
      'manage.open': '管理',
      'manage.title': '服务器操作',
      'manage.start': '启动',
      'manage.stop': '停止',
      'manage.restart': '重启',
      'manage.remove': '移除',
      'manage.starting': '正在启动…',
      'manage.stopping': '正在停止…',
      'manage.restarting': '正在重启…',
      'manage.removing': '正在移除…',
      'manage.cancel': '取消',
      'manage.confirm': '移除服务器',
      'manage.removeWarning': '要移除 {name} 吗？这会删除服务器及其根磁盘，数据卷会保留。',
      'manage.failed': '服务器操作失败：{message}',
      'manage.done': '服务器操作已完成。',
      'manage.inProgress': '服务器操作仍在进行中。刷新以查看结果。',
      copy: '复制',
      copied: '已复制',
      copyFailed: '复制失败',
      'ui.open': '打开界面',
      'ui.title': '服务器界面',
      'ui.reload': '刷新界面',
      'ui.openExternal': '在新标签页打开',
      'ui.choose': '选择服务器',
      'ui.empty': '请从“云服务器”打开服务器界面。',
      'ui.noUrl': '此服务器没有可嵌入的界面 URL。',
      'ui.mixedContent': '此界面使用 HTTP，无法在安全页面中嵌入。请在新标签页打开。',
      'ui.loadingServer': '正在加载服务器界面…',
      'ui.resolveFailed': '无法打开该服务器界面：{message}',
      'ui.urlSelection': '界面页面',
      'ui.frameTitle': '{name} 界面',
      'status.running': '运行中',
      'status.off': '已关闭',
      'status.starting': '启动中',
      'status.stopping': '停止中',
      'status.initializing': '初始化中',
      'status.deleting': '删除中',
      'status.error': '错误',
      'status.unknown': '未知',
      'app.status': '应用 {status}',
    }

    const css = `
.cjcs-root {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
}
.cjcs-root *, .cjcs-root *::before, .cjcs-root *::after { box-sizing: border-box; }
.cjcs-root button, .cjcs-root a, .cjcs-root input { font: inherit; }
.cjcs-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}
.cjcs-header {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 12px 12px 10px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  flex: none;
}
.cjcs-heading { flex: 1; min-width: 0; }
.cjcs-title-row { display: flex; align-items: center; gap: 7px; min-width: 0; }
.cjcs-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cjcs-subtitle {
  margin: 3px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 1.35;
}
.cjcs-header-actions { display: flex; align-items: center; gap: 4px; flex: none; }
.cjcs-icon-button {
  width: 26px;
  height: 26px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 6px;
  color: var(--dsw-alias-label-secondary);
  background: transparent;
  cursor: pointer;
  text-decoration: none;
}
.cjcs-icon-button:hover { background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); }
.cjcs-icon-button:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.cjcs-icon-button:disabled { opacity: 0.5; cursor: default; }
.cjcs-search-wrap { padding: 8px 12px 0; flex: none; }
.cjcs-search {
  width: 100%;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 6px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  padding: 5px 8px;
  font-size: 12px;
  outline: none;
}
.cjcs-search::placeholder { color: var(--dsw-alias-label-secondary); }
.cjcs-search:focus { border-color: var(--dsw-alias-brand-primary); }
.cjcs-summary {
  padding: 7px 12px 5px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  flex: none;
}
.cjcs-error {
  margin: 0 12px 8px;
  padding: 8px 9px;
  border: 1px solid var(--dsw-alias-state-error-primary);
  border-radius: 6px;
  color: var(--dsw-alias-state-error-primary);
  font-size: 11px;
  line-height: 1.4;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  flex: none;
}
.cjcs-error-text { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.cjcs-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px 10px 14px;
}
.cjcs-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
  transition: border-color 120ms ease;
}
.cjcs-card:hover { border-color: var(--dsw-alias-border-l2); }
.cjcs-card-head { display: flex; align-items: flex-start; gap: 10px; min-width: 0; }
.cjcs-card-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.cjcs-card-title-row { display: flex; align-items: flex-start; gap: 6px; min-width: 0; }
.cjcs-app-icon {
  flex: none;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
}
.cjcs-app-icon-logo { background: #f5f5f7; }
.cjcs-app-logo { display: block; width: 100%; height: 100%; padding: 5px; object-fit: contain; }
.cjcs-app-monogram { color: var(--dsw-alias-label-primary); font-size: 16px; font-weight: 600; line-height: 1; text-transform: uppercase; }
.cjcs-provider-card {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-layer-2);
  border-color: var(--dsw-alias-border-l2);
}
.cjcs-provider-card:hover { border-color: var(--dsw-alias-brand-primary); }
.cjcs-provider-card .cjcs-button { flex: none; }
.cjcs-provider-icon { flex: none; width: 40px; height: 40px; overflow: hidden; border-radius: 10px; }
.cjcs-provider-icon svg { display: block; width: 100%; height: 100%; }
.cjcs-dot { width: 7px; height: 7px; border-radius: 50%; flex: none; background: var(--dsw-alias-state-idle-primary); }
.cjcs-dot-success { background: var(--dsw-alias-state-success-primary); }
.cjcs-dot-warn { background: var(--dsw-alias-state-warn-primary); }
.cjcs-dot-error { background: var(--dsw-alias-state-error-primary); }
.cjcs-server-name {
  flex: 1;
  min-width: 0;
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.35;
  overflow-wrap: anywhere;
  word-break: break-word;
}
.cjcs-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex: none;
  padding: 1px 7px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 10px;
  line-height: 1.5;
  white-space: nowrap;
}
.cjcs-meta {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 1.35;
}
.cjcs-chip {
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 999px;
  padding: 1px 6px;
  font-size: 10px;
  color: var(--dsw-alias-label-secondary);
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cjcs-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.cjcs-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: 26px;
  padding: 3px 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 6px;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-layer-1);
  cursor: pointer;
  text-decoration: none;
  font-size: 11px;
  line-height: 1.3;
  white-space: nowrap;
}
.cjcs-button:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.cjcs-button:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.cjcs-button:disabled { opacity: 0.5; cursor: default; }
.cjcs-button-primary { color: var(--dsw-alias-brand-primary); border-color: var(--dsw-alias-border-l2); }
.cjcs-button-danger { color: var(--dsw-alias-state-error-primary); border-color: var(--dsw-alias-state-error-primary); }
.cjcs-manage {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2);
}
.cjcs-manage-actions { display: flex; flex-wrap: wrap; gap: 6px; }
.cjcs-confirm {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-top: 6px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}
.cjcs-confirm-warning { color: var(--dsw-alias-state-error-primary); font-size: 11px; line-height: 1.4; }
.cjcs-confirm-actions { display: flex; justify-content: flex-end; gap: 6px; }
.cjcs-ssh-row { display: flex; align-items: center; gap: 6px; min-width: 0; }
.cjcs-code {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 3px 6px;
  border-radius: 4px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
  font-size: 10px;
  line-height: 1.45;
}
.cjcs-ssh-note { color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.4; }
.cjcs-details {
  padding-top: 6px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}
.cjcs-details-summary {
  cursor: pointer;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 1.4;
  outline: none;
}
.cjcs-details-summary:hover,
.cjcs-details[open] > .cjcs-details-summary { color: var(--dsw-alias-label-primary); }
.cjcs-details-summary:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.cjcs-details-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  margin-top: 6px;
}
.cjcs-details-actions { display: flex; align-items: center; gap: 6px; }
.cjcs-details-section { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.cjcs-details-heading {
  margin: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 11px;
  font-weight: 600;
}
.cjcs-cred-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.cjcs-cred-row { display: flex; align-items: center; gap: 6px; min-width: 0; }
.cjcs-cred-label {
  flex: none;
  max-width: 42%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-secondary);
  font-size: 10px;
}
.cjcs-cred-value {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 3px 6px;
  border-radius: 4px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
  font-size: 10px;
  line-height: 1.45;
}
.cjcs-link-list { display: flex; flex-direction: column; gap: 3px; }
.cjcs-link {
  color: var(--dsw-alias-brand-primary);
  font-size: 11px;
  line-height: 1.4;
  text-decoration: none;
  overflow-wrap: anywhere;
}
.cjcs-link:hover { text-decoration: underline; }
.cjcs-pre {
  margin: 0;
  padding: 6px;
  max-height: 220px;
  overflow: auto;
  border-radius: 4px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
  font-size: 10px;
  line-height: 1.45;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.cjcs-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 28px 18px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  text-align: center;
  line-height: 1.45;
}
.cjcs-ui {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
}
.cjcs-ui-toolbar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 10px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  flex: none;
}
.cjcs-ui-title {
  flex: 1;
  min-width: 0;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.35;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cjcs-ui-urls {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
  padding: 6px 10px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  flex: none;
}
.cjcs-ui-urls .cjcs-button { max-width: 100%; min-width: 0; overflow: hidden; }
.cjcs-url-label {
  display: block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cjcs-ui-urls button[aria-pressed="true"] {
  background: var(--dsw-alias-bg-layer-2);
  border-color: var(--dsw-alias-border-l2);
  color: var(--dsw-alias-label-primary);
}
.cjcs-ui-note {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 6px 10px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 1.4;
}
.cjcs-ui-note > span { flex: 1; min-width: 0; }
.cjcs-ui-note .cjcs-button { flex: none; }
.cjcs-ui-frame-wrap { flex: 1; min-height: 0; background: var(--dsw-alias-bg-base); }
.cjcs-ui-frame {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
  background: var(--dsw-alias-bg-base);
}
.cjcs-tab-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`

    function CloudIcon({ size = 16, className = undefined }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 36 36',
        fill: 'none',
        className,
        'aria-hidden': true,
        focusable: false,
      },
      h('rect', {
        x: 5, y: 7, width: 26, height: 21, rx: 3,
        fill: '#eaf2ff', stroke: '#3f7ddb', strokeWidth: 1.8,
      }),
      h('path', { d: 'M5 12.2h26', stroke: '#3f7ddb', strokeWidth: 1.4 }),
      h('circle', { cx: 8.5, cy: 9.7, r: 1.05, fill: '#f6c453' }),
      h('circle', { cx: 11.8, cy: 9.7, r: 1.05, fill: '#9cc3ff' }),
      h('path', {
        d: 'M12.4 22.1h10.2a3 3 0 0 0 .3-5.98 4.7 4.7 0 0 0-9.02-1.12 3.55 3.55 0 0 0-1.48 7.1Z',
        fill: '#4f8ff7',
      }))
    }

    function RefreshIcon({ size = 14 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round',
        strokeLinejoin: 'round', 'aria-hidden': true, focusable: false,
      },
      h('path', { d: 'M20 7v5h-5' }),
      h('path', { d: 'M4 17v-5h5' }),
      h('path', { d: 'M6.1 9.2A7.5 7.5 0 0 1 19 8.2L20 12' }),
      h('path', { d: 'M17.9 14.8A7.5 7.5 0 0 1 5 15.8L4 12' }))
    }

    function ExternalIcon({ size = 14 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round',
        strokeLinejoin: 'round', 'aria-hidden': true, focusable: false,
      },
      h('path', { d: 'M13 5h6v6' }),
      h('path', { d: 'M19 5 10 14' }),
      h('path', { d: 'M19 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h4' }))
    }

    function CopyIcon({ size = 13 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round',
        strokeLinejoin: 'round', 'aria-hidden': true, focusable: false,
      },
      h('rect', { x: 9, y: 9, width: 11, height: 11, rx: 2 }),
      h('path', { d: 'M15 9V6a1 1 0 0 0-1-1H6a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h3' }))
    }

    function WindowIcon({ size = 14 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round',
        strokeLinejoin: 'round', 'aria-hidden': true, focusable: false,
      },
      h('rect', { x: 3, y: 4.5, width: 18, height: 15, rx: 2 }),
      h('path', { d: 'M3 8.5h18' }))
    }

    function ServerIcon({ size = 20 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round',
        strokeLinejoin: 'round', 'aria-hidden': true, focusable: false,
      },
      h('rect', { x: 3, y: 4, width: 18, height: 7, rx: 2 }),
      h('rect', { x: 3, y: 13, width: 18, height: 7, rx: 2 }),
      h('circle', { cx: 7, cy: 7.5, r: 0.9, fill: 'currentColor', stroke: 'none' }),
      h('circle', { cx: 7, cy: 16.5, r: 0.9, fill: 'currentColor', stroke: 'none' }),
      h('path', { d: 'M11 7.5h6M11 16.5h6' }))
    }

    function AppIcon({ server }) {
      const [failed, setFailed] = useState(false)
      const app = server.app
      const logo = typeof app?.logoUrl === 'string' && app.logoUrl !== '' ? app.logoUrl : ''
      const name = typeof app?.name === 'string' && app.name !== ''
        ? app.name
        : (typeof app?.id === 'string' ? app.id : '')
      const initial = name.trim().slice(0, 1).toUpperCase()
      useEffect(() => {
        setFailed(false)
      }, [logo])
      if (logo !== '' && !failed) {
        return h('div', { className: 'cjcs-app-icon cjcs-app-icon-logo', 'aria-hidden': true },
          h('img', {
            className: 'cjcs-app-logo',
            src: logo,
            alt: '',
            loading: 'lazy',
            referrerPolicy: 'no-referrer',
            onError: () => setFailed(true),
          }))
      }
      return h('div', { className: 'cjcs-app-icon', 'aria-hidden': true },
        initial !== '' ? h('span', { className: 'cjcs-app-monogram' }, initial) : h(ServerIcon, { size: 20 }))
    }

    function ProviderLogo({ size = 40 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 32 32', fill: 'none',
        'aria-hidden': true, focusable: false,
      },
      h('rect', { width: 32, height: 32, rx: 7, fill: '#0E0E12' }),
      h('rect', { x: 0.5, y: 0.5, width: 31, height: 31, rx: 6.5, fill: 'none', stroke: '#2E2540' }),
      h('g', { transform: 'translate(-0.786 -0.786) scale(0.126)' },
        h('path', { fill: '#DA3EDA', d: 'M75.5 30H190.5L236 75.5V189.5L190.5 235V74.5H75.5Z' }),
        h('path', { fill: '#FF4FC8', d: 'M30 75H75.5V189.5H144L189.5 235H75.5L30 189.5Z' }),
        h('g', { fill: '#F4D4FF' },
          h('rect', { x: 93, y: 136, width: 81, height: 24, rx: 12 }),
          h('circle', { cx: 111, cy: 138, r: 18 }),
          h('circle', { cx: 133, cy: 128, r: 23 }),
          h('circle', { cx: 157, cy: 138, r: 17 }))))
    }

    function ProviderCard({ t, url, onOpen }) {
      return h('div', {
        className: 'cjcs-card cjcs-provider-card',
        title: url,
      },
      h('div', { className: 'cjcs-card-head' },
        h('div', { className: 'cjcs-provider-icon' }, h(ProviderLogo, { size: 40 })),
        h('div', { className: 'cjcs-card-info' },
          h('div', { className: 'cjcs-card-title-row' },
            h('h3', { className: 'cjcs-server-name' }, t('provider.title'))),
          h('div', { className: 'cjcs-meta' }, t('provider.subtitle'))),
        h('button', {
          type: 'button',
          className: 'cjcs-button cjcs-button-primary',
          onClick: onOpen,
          title: t('provider.openTab'),
          'aria-label': t('provider.openTab'),
        }, t('provider.open'))))
    }

    function Styles() {
      return h('style', null, css)
    }

    function statusTone(status) {
      if (status === 'running') return 'success'
      if (status === 'starting' || status === 'initializing' || status === 'stopping') return 'warn'
      if (status === 'error' || status === 'failed') return 'error'
      return 'idle'
    }

    function statusLabel(t, status) {
      if (typeof status !== 'string' || status === '') return t('status.unknown')
      const key = `status.${status}`
      const label = t(key)
      return label === key ? String(status) : label
    }

    function uiUrlLabel(t, label) {
      if (label === 'App') return t('url.app')
      if (label === 'Install log') return t('log.output')
      if (label === 'App website') return t('link.website')
      if (label === 'App documentation') return t('link.documentation')
      if (label === 'App description') return t('link.description')
      return label
    }

    function linkLabel(t, link) {
      if (link?.kind === 'website') return t('link.website')
      if (link?.kind === 'documentation') return t('link.documentation')
      if (link?.kind === 'description') return t('link.description')
      return typeof link?.label === 'string' && link.label !== '' ? link.label : 'Link'
    }

    async function fetchProviderUrl(signal) {
      const response = await fetch(CONFIG_ROUTE, {
        headers: { accept: 'application/json' },
        cache: 'no-store',
        signal,
      })
      let payload
      try {
        payload = await response.json()
      } catch (_error) {
        throw new Error(`HTTP ${response.status}`)
      }
      if (!response.ok || payload?.ok !== true) {
        throw new Error(payload?.error?.message ?? `HTTP ${response.status}`)
      }
      const url = payload.value?.providerUrl
      if (typeof url !== 'string' || url === '') throw new Error('No cloud provider URL is configured.')
      return url
    }

    function serverRefFromAddress(address) {
      if (typeof address !== 'string' || !address.startsWith('dsh-resource://file/')) return undefined
      let pathname
      try {
        pathname = decodeURIComponent(new URL(address).pathname)
      } catch (_error) {
        return undefined
      }
      const match = pathname.match(/(?:^|\/)\.cloud-server-ui\/([^/]+)$/i)
      return match === null ? undefined : match[1]
    }

    async function fetchServerByRef(ref, signal) {
      const response = await fetch(LIST_ROUTE, {
        headers: { accept: 'application/json' },
        cache: 'no-store',
        signal,
      })
      let payload
      try {
        payload = await response.json()
      } catch (_error) {
        throw new Error(`HTTP ${response.status}`)
      }
      if (!response.ok || payload?.ok !== true) {
        throw new Error(payload?.error?.message ?? `HTTP ${response.status}`)
      }
      const servers = Array.isArray(payload.value?.servers) ? payload.value.servers : []
      const wanted = String(ref).toLowerCase()
      const server = servers.find(entry => String(entry.id) === String(ref)
        || (typeof entry.name === 'string' && entry.name.toLowerCase() === wanted))
      if (server === undefined) throw new Error(`Unknown server "${ref}".`)
      return server
    }

    function useCloudCatalog() {
      const [state, setState] = useState({
        servers: [],
        dashboard: null,
        providerUrl: null,
        fetchedAt: null,
        loading: true,
        refreshing: false,
        error: null,
      })
      const requestRef = useRef(0)

      const load = useCallback(async force => {
        const requestId = requestRef.current + 1
        requestRef.current = requestId
        setState(previous => ({
          ...previous,
          loading: previous.servers.length === 0,
          refreshing: true,
          error: null,
        }))
        try {
          const response = await fetch(`${LIST_ROUTE}${force ? '?refresh=1' : ''}`, {
            headers: { accept: 'application/json' },
            cache: 'no-store',
          })
          let payload
          try {
            payload = await response.json()
          } catch (_error) {
            throw new Error(`HTTP ${response.status}`)
          }
          if (requestId === requestRef.current
            && typeof payload?.providerUrl === 'string'
            && payload.providerUrl !== '') {
            setState(previous => previous.providerUrl === payload.providerUrl
              ? previous
              : { ...previous, providerUrl: payload.providerUrl })
          }
          if (!response.ok || payload?.ok !== true) {
            throw new Error(payload?.error?.message ?? `HTTP ${response.status}`)
          }
          if (requestId !== requestRef.current) return
          const value = payload.value ?? {}
          setState(previous => ({
            servers: Array.isArray(value.servers) ? value.servers : [],
            dashboard: typeof value.dashboard === 'string' ? value.dashboard : null,
            providerUrl: typeof value.providerUrl === 'string' ? value.providerUrl : previous.providerUrl,
            fetchedAt: typeof value.fetchedAt === 'string' ? value.fetchedAt : null,
            loading: false,
            refreshing: false,
            error: null,
          }))
        } catch (error) {
          if (requestId !== requestRef.current) return
          setState(previous => ({
            ...previous,
            loading: false,
            refreshing: false,
            error: error instanceof Error ? error.message : String(error),
          }))
        }
      }, [])

      useEffect(() => {
        load(false)
      }, [load])

      useEffect(() => {
        const controller = new AbortController()
        fetchProviderUrl(controller.signal)
          .then(url => {
            if (controller.signal.aborted) return
            setState(previous => previous.providerUrl === url
              ? previous
              : { ...previous, providerUrl: url })
          })
          .catch(() => {})
        return () => controller.abort()
      }, [])

      return { state, load }
    }

    function CopyButton({ value, copyLabel, copiedLabel, failedLabel }) {
      const [state, setState] = useState('idle')
      const timerRef = useRef(null)
      useEffect(() => () => {
        if (timerRef.current !== null) clearTimeout(timerRef.current)
      }, [])
      async function copy() {
        let next = 'copied'
        try {
          const clipboard = globalThis.navigator?.clipboard
          if (clipboard === undefined || typeof clipboard.writeText !== 'function') throw new Error('no clipboard')
          await clipboard.writeText(value)
        } catch (_error) {
          next = 'failed'
        }
        setState(next)
        if (timerRef.current !== null) clearTimeout(timerRef.current)
        timerRef.current = setTimeout(() => {
          timerRef.current = null
          setState('idle')
        }, 1800)
      }
      const label = state === 'copied' ? copiedLabel : state === 'failed' ? failedLabel : copyLabel
      return h(React.Fragment, null,
        h('button', {
          type: 'button',
          className: 'cjcs-button',
          title: value,
          onClick: copy,
        }, h(CopyIcon), label),
        h('span', {
          className: 'cjcs-sr-only',
          role: 'status',
          'aria-live': 'polite',
        }, state === 'idle' ? '' : label))
    }

    function InstallLogDetails({ server, t }) {
      const [state, setState] = useState({ status: 'idle', data: null, error: null })
      const load = useCallback(async force => {
        setState(previous => ({ ...previous, status: 'loading', error: null }))
        try {
          const response = await fetch(
            `api/cloud-servers/app?serverId=${encodeURIComponent(String(server.id))}${force ? '&refresh=1' : ''}`,
            { headers: { accept: 'application/json' }, cache: 'no-store' },
          )
          let payload
          try {
            payload = await response.json()
          } catch (_error) {
            throw new Error(`HTTP ${response.status}`)
          }
          if (!response.ok || payload?.ok !== true) {
            throw new Error(payload?.error?.message ?? `HTTP ${response.status}`)
          }
          setState({ status: 'loaded', data: payload.value ?? {}, error: null })
        } catch (error) {
          setState({
            status: 'error',
            data: null,
            error: error instanceof Error ? error.message : String(error),
          })
        }
      }, [server.id])

      function onToggle(event) {
        if (event.currentTarget.open && state.status === 'idle') load(false)
      }

      const data = state.data
      const deployment = data?.deployment
      const credentials = Array.isArray(data?.credentials) ? data.credentials : []
      const links = Array.isArray(data?.links) ? data.links : []
      const usage = typeof deployment?.usage === 'string' ? deployment.usage : ''
      const log = typeof deployment?.log === 'string' ? deployment.log : ''
      const deploymentSummary = typeof deployment?.status === 'string'
        ? t('log.deployment', {
            status: deployment.status,
            finished: typeof deployment.finished === 'string' ? deployment.finished : '—',
          })
        : ''
      const hasContent = credentials.length > 0 || links.length > 0 || usage !== '' || log !== ''
      const sections = []

      if (state.status === 'loading') {
        sections.push(h('span', { key: 'loading', className: 'cjcs-ssh-note' }, t('log.loading')))
      }
      if (state.status === 'error') {
        sections.push(h('div', { key: 'error', className: 'cjcs-ssh-note', role: 'alert' },
          h('span', null, t('log.failed', { message: state.error })),
          h('button', {
            type: 'button',
            className: 'cjcs-button',
            onClick: () => load(true),
          }, t('log.retry'))))
      }
      if (state.status === 'loaded') {
        sections.push(h('span', { key: 'warning', className: 'cjcs-ssh-note' }, t('log.warning')))
        if (deploymentSummary !== '') {
          sections.push(h('span', { key: 'deployment', className: 'cjcs-ssh-note' }, deploymentSummary))
        }
        sections.push(h('div', { key: 'actions', className: 'cjcs-details-actions' },
          h('button', {
            type: 'button',
            className: 'cjcs-button',
            onClick: () => load(true),
          }, t('log.refresh'))))
        if (credentials.length > 0) {
          sections.push(h('section', { key: 'credentials', className: 'cjcs-details-section' },
            h('h4', { className: 'cjcs-details-heading' }, t('log.credentials')),
            h('ul', { className: 'cjcs-cred-list' }, credentials.map((item, index) => h('li', {
              key: `${item.label ?? 'credential'}-${index}`,
              className: 'cjcs-cred-row',
            },
            h('span', { className: 'cjcs-cred-label', title: item.label ?? '' }, item.label ?? ''),
            h('code', { className: 'cjcs-cred-value', title: item.value ?? '' }, item.value ?? ''),
            h(CopyButton, {
              value: item.value ?? '',
              copyLabel: t('copy'),
              copiedLabel: t('copied'),
              failedLabel: t('copyFailed'),
            }))))))
        }
        if (links.length > 0) {
          sections.push(h('section', { key: 'links', className: 'cjcs-details-section' },
            h('h4', { className: 'cjcs-details-heading' }, t('log.links')),
            h('div', { className: 'cjcs-link-list' }, links.map((link, index) => h('a', {
              key: `${link.url ?? 'link'}-${index}`,
              className: 'cjcs-link',
              href: link.url,
              target: '_blank',
              rel: 'noreferrer',
              title: link.url,
            }, `${linkLabel(t, link)}: ${link.url}`)))))
        }
        if (usage !== '') {
          sections.push(h('section', { key: 'usage', className: 'cjcs-details-section' },
            h('h4', { className: 'cjcs-details-heading' }, t('log.usage')),
            h('pre', { className: 'cjcs-pre' }, usage)))
        }
        if (log !== '') {
          sections.push(h('section', { key: 'log', className: 'cjcs-details-section' },
            h('h4', { className: 'cjcs-details-heading' }, t('log.output')),
            h('pre', { className: 'cjcs-pre' }, log)))
        }
        if (!hasContent) {
          sections.push(h('span', { key: 'empty', className: 'cjcs-ssh-note' }, t('log.empty')))
        }
      }

      return h('details', { className: 'cjcs-details', onToggle },
        h('summary', { className: 'cjcs-details-summary', title: t('log.warning') }, t('log.title')),
        h('div', { className: 'cjcs-details-body' }, ...sections))
    }

    function ServerCard({ server, t, onOpenUi, onChanged }) {
      const app = server.app
      const ui = server.ui ?? {}
      const ssh = server.ssh ?? {}
      const hasUi = typeof ui.primaryUrl === 'string' && ui.primaryUrl !== ''
      const status = String(server.status ?? '')
      const tone = statusTone(status)
      const [managing, setManaging] = useState(false)
      const [confirmRemove, setConfirmRemove] = useState(false)
      const [busyAction, setBusyAction] = useState(null)
      const [actionError, setActionError] = useState(null)
      const [actionMessage, setActionMessage] = useState(null)
      const canStart = status === 'off' || status === 'stopped'
      const canStop = status === 'running'
      const canRestart = status === 'running'
      const busy = busyAction !== null
      const manageId = `cjcs-manage-${String(server.id)}`

      const runAction = useCallback(async action => {
        if (busyAction !== null) return
        setBusyAction(action)
        setActionError(null)
        setActionMessage(null)
        try {
          const response = await fetch('api/cloud-servers/action', {
            method: 'POST',
            headers: {
              accept: 'application/json',
              'content-type': 'application/json',
            },
            body: JSON.stringify({
              serverId: server.id,
              action,
              confirm: action === 'remove' ? true : undefined,
            }),
          })
          let payload
          try {
            payload = await response.json()
          } catch (_error) {
            throw new Error(`HTTP ${response.status}`)
          }
          if (!response.ok || payload?.ok !== true) {
            throw new Error(payload?.error?.message ?? `HTTP ${response.status}`)
          }
          const resultAction = payload.value?.action
          setActionMessage(resultAction?.status === 'success' || resultAction?.status === undefined
            ? t('manage.done')
            : t('manage.inProgress'))
          setConfirmRemove(false)
          await onChanged()
        } catch (failure) {
          setActionError(failure instanceof Error ? failure.message : String(failure))
        } finally {
          setBusyAction(null)
        }
      }, [busyAction, onChanged, server.id, t])

      const appStatus = app?.status !== null && app?.status !== undefined && app.status !== 'succeeded'
        ? t('app.status', { status: app.status })
        : null
      return h('article', { className: 'cjcs-card' },
        h('div', { className: 'cjcs-card-head' },
          h(AppIcon, { server }),
          h('div', { className: 'cjcs-card-info' },
            h('div', { className: 'cjcs-card-title-row' },
              h('h3', { className: 'cjcs-server-name', title: server.name }, server.name),
              h('span', { className: 'cjcs-status-pill' },
                h('span', {
                  className: `cjcs-dot cjcs-dot-${tone}`,
                  'aria-hidden': true,
                }),
                statusLabel(t, status))),
            h('div', { className: 'cjcs-meta' },
              app?.name !== null && app?.name !== undefined
                ? h('span', { className: 'cjcs-chip', title: app.id ?? app.name }, app.name)
                : null,
              appStatus !== null ? h('span', null, appStatus) : null,
              typeof server.ipv4 === 'string' && server.ipv4 !== ''
                ? h('span', null, server.ipv4)
                : null))),
        h('div', { className: 'cjcs-actions' },
          hasUi
            ? h('button', {
                type: 'button',
                className: 'cjcs-button cjcs-button-primary',
                onClick: () => onOpenUi(server),
                title: ui.primaryUrl,
              }, h(WindowIcon), t('ui.open'))
            : null,
          h('button', {
            type: 'button',
            className: 'cjcs-button',
            'aria-expanded': managing,
            'aria-controls': manageId,
            disabled: busy,
            onClick: () => {
              setManaging(open => !open)
              if (managing) setConfirmRemove(false)
            },
          }, t('manage.open'))),
        managing
          ? h('div', {
              className: 'cjcs-manage',
              id: manageId,
              role: 'group',
              'aria-label': t('manage.title'),
            },
            confirmRemove
              ? h('div', { className: 'cjcs-confirm' },
                  h('span', { className: 'cjcs-confirm-warning' },
                    t('manage.removeWarning', { name: server.name })),
                  h('div', { className: 'cjcs-confirm-actions' },
                    h('button', {
                      type: 'button',
                      className: 'cjcs-button',
                      disabled: busy,
                      onClick: () => setConfirmRemove(false),
                    }, t('manage.cancel')),
                    h('button', {
                      type: 'button',
                      className: 'cjcs-button cjcs-button-danger',
                      disabled: busy,
                      onClick: () => runAction('remove'),
                    }, busyAction === 'remove' ? t('manage.removing') : t('manage.confirm'))))
              : h('div', { className: 'cjcs-manage-actions' },
                  h('button', {
                    type: 'button',
                    className: 'cjcs-button',
                    disabled: busy || !canStart,
                    onClick: () => runAction('start'),
                  }, busyAction === 'start' ? t('manage.starting') : t('manage.start')),
                  h('button', {
                    type: 'button',
                    className: 'cjcs-button',
                    disabled: busy || !canStop,
                    onClick: () => runAction('stop'),
                  }, busyAction === 'stop' ? t('manage.stopping') : t('manage.stop')),
                  h('button', {
                    type: 'button',
                    className: 'cjcs-button',
                    disabled: busy || !canRestart,
                    onClick: () => runAction('restart'),
                  }, busyAction === 'restart' ? t('manage.restarting') : t('manage.restart')),
                  h('button', {
                    type: 'button',
                    className: 'cjcs-button cjcs-button-danger',
                    disabled: busy,
                    onClick: () => setConfirmRemove(true),
                  }, t('manage.remove'))),
            actionError !== null
              ? h('span', { className: 'cjcs-ssh-note', role: 'alert' },
                  t('manage.failed', { message: actionError }))
              : null,
            actionMessage !== null
              ? h('span', { className: 'cjcs-ssh-note' }, actionMessage)
              : null)
          : null,
        ssh.public === true && typeof ssh.command === 'string'
          ? h('div', { className: 'cjcs-ssh-row' },
              h('code', { className: 'cjcs-code', title: ssh.command }, ssh.command),
              h(CopyButton, {
                value: ssh.command,
                copyLabel: t('ssh.copy'),
                copiedLabel: t('ssh.copied'),
                failedLabel: t('ssh.copyFailed'),
              }))
          : h('div', { className: 'cjcs-ssh-row' },
              h('span', { className: 'cjcs-ssh-note' },
                ssh.port !== null && ssh.port !== undefined
                  ? t('ssh.notPublicPort', { port: String(ssh.port) })
                  : t('ssh.notPublic'))),
        ssh.public === true && typeof ssh.warning === 'string' && ssh.warning !== ''
          ? h('span', { className: 'cjcs-ssh-note' }, t('ssh.unverified'))
          : null,
        app !== null && app !== undefined
          ? h(InstallLogDetails, { server, t })
          : null)
    }

    function ServersBody({ useTabInfo, t }) {
      const { tab } = useTabInfo()
      const { state, load } = useCloudCatalog()
      const [query, setQuery] = useState('')
      const normalizedQuery = query.trim().toLowerCase()
      const visible = normalizedQuery === ''
        ? state.servers
        : state.servers.filter(server => {
            const fields = [
              server.name,
              server.ipv4,
              server.app?.name,
              server.app?.id,
              server.status,
            ]
            return fields.some(value => typeof value === 'string' && value.toLowerCase().includes(normalizedQuery))
          })
      const running = state.servers.filter(server => server.status === 'running').length
      const providerUrl = state.providerUrl

      useEffect(() => tab.actions.bindCommands({
        refresh: () => load(true),
      }), [tab.actions, load])

      const openUi = useCallback(server => {
        const ui = server.ui ?? {}
        if (typeof ui.primaryUrl !== 'string' || ui.primaryUrl === '') return
        const urls = Array.isArray(ui.urls) ? ui.urls : []
        const clipboardRead = server.app?.id === 'playwright-desktop'
          || urls.some(entry => /novnc|desktop/i.test(String(entry?.label ?? '')))
        tab.actions.openTab(UI_KIND, {
          params: {
            serverId: server.id,
            title: server.name,
            url: ui.primaryUrl,
            urls,
            clipboardRead,
          },
        })
      }, [tab.actions])

      const openProvider = useCallback(() => {
        if (providerUrl === null) return
        tab.actions.openTab(PROVIDER_KIND, {
          params: { url: providerUrl },
        })
      }, [providerUrl, tab.actions])

      return h('div', { className: 'cjcs-root' },
        h(Styles),
        h('header', { className: 'cjcs-header' },
          h('div', { className: 'cjcs-heading' },
            h('div', { className: 'cjcs-title-row' },
              h(CloudIcon, { size: 18 }),
              h('h2', { className: 'cjcs-title' }, t('type.label'))),
            h('p', { className: 'cjcs-subtitle' }, t('subtitle'))),
          h('div', { className: 'cjcs-header-actions' },
            providerUrl !== null
              ? h('a', {
                  className: 'cjcs-icon-button',
                  href: providerUrl,
                  target: '_blank',
                  rel: 'noreferrer',
                  title: t('provider.openExternal'),
                  'aria-label': t('provider.openExternal'),
                }, h(ExternalIcon))
              : null,
            h('button', {
              type: 'button',
              className: 'cjcs-icon-button',
              title: state.refreshing ? t('refreshing') : t('refresh'),
              'aria-label': state.refreshing ? t('refreshing') : t('refresh'),
              disabled: state.refreshing,
              onClick: () => load(true),
            }, h(RefreshIcon)))),
        h('div', { className: 'cjcs-search-wrap' },
          h('input', {
            className: 'cjcs-search',
            type: 'search',
            value: query,
            placeholder: t('search'),
            'aria-label': t('search'),
            autoComplete: 'off',
            spellCheck: false,
            onChange: event => setQuery(event.target.value),
          })),
        state.loading && state.servers.length === 0
          ? null
          : h('div', { className: 'cjcs-summary' },
              t('summary', { total: String(state.servers.length), running: String(running) }),
              state.refreshing ? ` · ${t('refreshing')}` : null),
        state.error !== null
          ? h('div', { className: 'cjcs-error', role: 'alert' },
              h('span', { className: 'cjcs-error-text' }, t('error', { message: state.error })),
              h('button', {
                type: 'button',
                className: 'cjcs-button',
                onClick: () => load(true),
              }, t('retry')))
          : null,
        h('div', { className: 'cjcs-scroll' },
          providerUrl !== null
            ? h(ProviderCard, { t, url: providerUrl, onOpen: openProvider })
            : null,
          state.loading && state.servers.length === 0
            ? h('div', { className: 'cjcs-empty', role: 'status', 'aria-live': 'polite' }, t('loading'))
            : state.servers.length === 0
              ? (state.error !== null
                  ? null
                  : h('div', { className: 'cjcs-empty', role: 'status', 'aria-live': 'polite' }, t('empty')))
              : visible.length === 0
                ? h('div', { className: 'cjcs-empty', role: 'status', 'aria-live': 'polite' }, t('emptySearch'))
                : visible.map(server => h(ServerCard, {
                    key: server.id,
                    server,
                    t,
                    onOpenUi: openUi,
                    onChanged: () => load(true),
                  }))))
    }

    function ServerUiTitle({ useTabInfo, t }) {
      const { tab } = useTabInfo()
      const params = tab.navigation.params
      const paramTitle = params !== null && typeof params === 'object' && typeof params.title === 'string' && params.title !== ''
        ? params.title
        : ''
      const ref = serverRefFromAddress(tab.navigation.address)
      const title = paramTitle !== ''
        ? paramTitle
        : (ref === undefined ? t('ui.title') : `${t('ui.title')} ${ref}`)
      return h(React.Fragment, null,
        h(WindowIcon, { size: 14 }),
        h('span', { className: 'cjcs-tab-title', title }, title))
    }

    function ServerUiBody({ useTabInfo, t }) {
      const { tab } = useTabInfo()
      const params = tab.navigation.params
      const safeParams = params !== null && typeof params === 'object' ? params : {}
      const paramTitle = typeof safeParams.title === 'string' && safeParams.title !== '' ? safeParams.title : ''
      const paramUrls = Array.isArray(safeParams.urls)
        ? safeParams.urls.filter(entry => entry !== null && typeof entry === 'object'
            && typeof entry.url === 'string' && entry.url !== '')
        : []
      const paramInitialUrl = typeof safeParams.url === 'string' && safeParams.url !== ''
        ? safeParams.url
        : paramUrls.length > 0 ? paramUrls[0].url : ''
      const resourceRef = serverRefFromAddress(tab.navigation.address)
      const [resolvedServer, setResolvedServer] = useState(null)
      const [resolving, setResolving] = useState(resourceRef !== undefined && paramInitialUrl === '')
      const [resolveError, setResolveError] = useState(null)
      const [retryCount, setRetryCount] = useState(0)
      const [selected, setSelected] = useState(paramInitialUrl)
      const [frameKey, setFrameKey] = useState(0)
      const revisionRef = useRef(tab.navigation.revision)

      useEffect(() => {
        if (revisionRef.current === tab.navigation.revision) return
        revisionRef.current = tab.navigation.revision
        if (paramInitialUrl !== '') {
          setSelected(paramInitialUrl)
          setFrameKey(key => key + 1)
        }
      }, [tab.navigation.revision, paramInitialUrl])

      useEffect(() => {
        if (paramInitialUrl !== '' || resourceRef === undefined) return undefined
        const controller = new AbortController()
        setResolving(true)
        setResolveError(null)
        fetchServerByRef(resourceRef, controller.signal)
          .then(server => {
            if (controller.signal.aborted) return
            setResolvedServer(server)
            const primary = server.ui?.primaryUrl
            if (typeof primary === 'string' && primary !== '') {
              setSelected(primary)
              setFrameKey(key => key + 1)
            }
          })
          .catch(failure => {
            if (controller.signal.aborted) return
            setResolveError(failure instanceof Error ? failure.message : String(failure))
          })
          .finally(() => {
            if (!controller.signal.aborted) setResolving(false)
          })
        return () => controller.abort()
      }, [paramInitialUrl, resourceRef, retryCount])

      const urls = paramUrls.length > 0 ? paramUrls : (resolvedServer?.ui?.urls ?? [])
      const title = paramTitle !== '' ? paramTitle : (resolvedServer?.name ?? t('ui.title'))
      const mixedContent = selected.startsWith('http://')
        && typeof window !== 'undefined'
        && window.location.protocol === 'https:'
      const clipboardRead = safeParams.clipboardRead === true
        || resolvedServer?.app?.id === 'playwright-desktop'
        || urls.some(entry => /novnc|desktop/i.test(String(entry?.label ?? '')))

      if (selected === '') {
        const message = resolving
          ? t('ui.loadingServer')
          : resolveError !== null
            ? t('ui.resolveFailed', { message: resolveError })
            : (resourceRef !== undefined || typeof safeParams.serverId !== 'undefined')
              ? t('ui.noUrl')
              : t('ui.empty')
        return h('div', { className: 'cjcs-ui' },
          h(Styles),
          h('div', { className: 'cjcs-empty' },
            h(WindowIcon, { size: 22 }),
            h('span', null, message),
            resolveError !== null
              ? h('button', {
                  type: 'button',
                  className: 'cjcs-button cjcs-button-primary',
                  onClick: () => setRetryCount(count => count + 1),
                }, t('retry'))
              : null,
            h('button', {
              type: 'button',
              className: resolveError !== null ? 'cjcs-button' : 'cjcs-button cjcs-button-primary',
              onClick: () => tab.actions.openTab(LIST_KIND, { replaceTab: true }),
            }, t('ui.choose'))))
      }

      return h('div', { className: 'cjcs-ui' },
        h(Styles),
        h('div', { className: 'cjcs-ui-toolbar' },
          h('span', { className: 'cjcs-ui-title', title }, title),
          h('button', {
            type: 'button',
            className: 'cjcs-icon-button',
            title: t('ui.reload'),
            'aria-label': t('ui.reload'),
            onClick: () => setFrameKey(key => key + 1),
          }, h(RefreshIcon)),
          h('a', {
            className: 'cjcs-icon-button',
            href: selected,
            target: '_blank',
            rel: 'noreferrer',
            title: t('ui.openExternal'),
            'aria-label': t('ui.openExternal'),
          }, h(ExternalIcon))),
        urls.length > 1
          ? h('div', { className: 'cjcs-ui-urls', role: 'group', 'aria-label': t('ui.urlSelection') },
              urls.map(entry => h('button', {
                key: entry.url,
                type: 'button',
                className: 'cjcs-button',
                'aria-pressed': entry.url === selected,
                title: entry.url,
                onClick: () => setSelected(entry.url),
              }, h('span', { className: 'cjcs-url-label' }, uiUrlLabel(t, entry.label)))))
          : null,
        h('div', { className: 'cjcs-ui-frame-wrap' },
          mixedContent
            ? h('div', { className: 'cjcs-empty' },
                h('span', null, t('ui.mixedContent')),
                h('a', {
                  className: 'cjcs-button cjcs-button-primary',
                  href: selected,
                  target: '_blank',
                  rel: 'noreferrer',
                }, t('ui.openExternal')))
            : h('iframe', {
                key: `${selected}:${frameKey}`,
                className: 'cjcs-ui-frame',
                src: selected,
                title: t('ui.frameTitle', { name: title }),
                allow: clipboardRead
                  ? 'clipboard-read; clipboard-write; fullscreen'
                  : 'clipboard-write; fullscreen',
                allowFullScreen: true,
                referrerPolicy: 'no-referrer',
              })))
    }

    function ProviderTabBody({ useTabInfo, t }) {
      const { tab } = useTabInfo()
      const params = tab.navigation.params
      const initialUrl = params !== null && typeof params === 'object' && typeof params.url === 'string'
        ? params.url
        : ''
      const [url, setUrl] = useState(initialUrl)
      const [loading, setLoading] = useState(initialUrl === '')
      const [error, setError] = useState(null)
      const [retryCount, setRetryCount] = useState(0)
      const [frameKey, setFrameKey] = useState(0)

      useEffect(() => {
        if (initialUrl !== '') setUrl(initialUrl)
      }, [initialUrl])

      useEffect(() => {
        if (url !== '') {
          setLoading(false)
          return undefined
        }
        const controller = new AbortController()
        setLoading(true)
        setError(null)
        fetchProviderUrl(controller.signal)
          .then(next => {
            if (!controller.signal.aborted) setUrl(next)
          })
          .catch(failure => {
            if (controller.signal.aborted) return
            setError(failure instanceof Error ? failure.message : String(failure))
          })
          .finally(() => {
            if (!controller.signal.aborted) setLoading(false)
          })
        return () => controller.abort()
      }, [url, retryCount])

      if (url === '') {
        return h('div', { className: 'cjcs-ui' },
          h(Styles),
          h('div', { className: 'cjcs-empty' },
            h('span', null, loading
              ? t('provider.loading')
              : t('provider.failed', { message: error ?? '' })),
            !loading
              ? h('button', {
                  type: 'button',
                  className: 'cjcs-button cjcs-button-primary',
                  onClick: () => setRetryCount(count => count + 1),
                }, t('provider.retry'))
              : null))
      }

      return h('div', { className: 'cjcs-ui' },
        h(Styles),
        h('div', { className: 'cjcs-ui-toolbar' },
          h('span', { className: 'cjcs-ui-title' }, t('provider.title')),
          h('button', {
            type: 'button',
            className: 'cjcs-icon-button',
            title: t('ui.reload'),
            'aria-label': t('ui.reload'),
            onClick: () => setFrameKey(key => key + 1),
          }, h(RefreshIcon)),
          h('a', {
            className: 'cjcs-icon-button',
            href: url,
            target: '_blank',
            rel: 'noreferrer',
            title: t('ui.openExternal'),
            'aria-label': t('ui.openExternal'),
          }, h(ExternalIcon))),
        h('div', { className: 'cjcs-ui-note', role: 'note' },
          h('span', null, t('provider.frameNote')),
          h('a', {
            className: 'cjcs-button cjcs-button-primary',
            href: url,
            target: '_blank',
            rel: 'noreferrer',
          }, t('ui.openExternal'))),
        h('div', { className: 'cjcs-ui-frame-wrap' },
          h('iframe', {
            key: `${url}:${frameKey}`,
            className: 'cjcs-ui-frame',
            src: url,
            title: t('provider.title'),
            allow: 'clipboard-write; fullscreen',
            allowFullScreen: true,
            referrerPolicy: 'no-referrer',
          })))
    }

    return {
      inject: ['slots', 'locale', 'sidebarRightTabs'],
      apply(ctx) {
        const t = ctx.locale.bind(NS)
        ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'cj-cloud-servers: dictionaries')
        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: LIST_ID,
          kind: LIST_KIND,
          keepMounted: true,
          title: () => t('type.label'),
          guide: [{
            id: 'cloud-servers',
            order: 30,
            title: () => t('guide.title'),
            description: () => t('guide.description'),
            icon: CloudIcon,
          }],
        }), 'cj-cloud-servers: server list type')
        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: UI_ID,
          kind: UI_KIND,
          multiple: true,
          keepMounted: true,
          patterns: ['dsh-resource://file/**'],
          canOpen: address => serverRefFromAddress(address) !== undefined,
          title: address => {
            const ref = serverRefFromAddress(address)
            return ref === undefined ? t('ui.title') : `${t('ui.title')} ${ref}`
          },
        }), 'cj-cloud-servers: server UI type')
        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: PROVIDER_ID,
          kind: PROVIDER_KIND,
          keepMounted: true,
          title: () => t('provider.title'),
        }), 'cj-cloud-servers: provider type')
        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: LIST_ID,
          locale: NS,
        }, ServersBody)), 'cj-cloud-servers: server list body')
        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: UI_ID,
          locale: NS,
        }, ServerUiBody)), 'cj-cloud-servers: server UI body')
        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: PROVIDER_ID,
          locale: NS,
        }, ProviderTabBody)), 'cj-cloud-servers: provider body')
        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab.title',
          key: UI_ID,
          locale: NS,
        }, ServerUiTitle)), 'cj-cloud-servers: server UI title')
      },
    }
  },
})
