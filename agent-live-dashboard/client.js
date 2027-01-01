window.__ModuleLoader__.load({
  id: '@local/agent-live-dashboard',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useEffect, useRef, useState } = React;

    const NS = 'agentLiveDashboard';
    const ID = '@local/agent-live-dashboard';
    const KIND = 'agent-live-dashboard';
    const PROJECTION_KEY = 'agentLiveDashboard';

    const en = {
      'title': 'Live dashboard',
      'guide': "Follow the agent's roadmap, current work, errors, and files as they happen.",
      'frameTitle': 'Live task dashboard',
      'waitingTitle': 'Waiting for agent work',
      'waitingBody': 'This tab fills in after the agent takes its first action in the current turn.',
      'dockTitle': 'Live task dashboard',
      'open': 'Open',
      'openHint': 'Open the live task dashboard',
      'progress': '{percent}% complete',
    };

    const zh = {
      'title': '实时仪表板',
      'guide': '实时查看智能体的路线图、当前工作、错误和文件。',
      'frameTitle': '实时任务仪表板',
      'waitingTitle': '等待智能体开始工作',
      'waitingBody': '智能体在当前轮次执行第一个动作后，这里会显示实时进度。',
      'dockTitle': '实时任务仪表板',
      'open': '打开',
      'openHint': '打开实时任务仪表板',
      'progress': '已完成 {percent}%',
    };

    const es = {
      'title': 'Panel en vivo',
      'guide': 'Sigue la hoja de ruta del agente, el trabajo actual, los errores y los archivos en tiempo real.',
      'frameTitle': 'Panel de tarea en vivo',
      'waitingTitle': 'Esperando el trabajo del agente',
      'waitingBody': 'Esta pestaña se completa después de que el agente realiza su primera acción en el turno actual.',
      'dockTitle': 'Panel de tarea en vivo',
      'open': 'Abrir',
      'openHint': 'Abrir el panel de tarea en vivo',
      'progress': '{percent}% completado',
    };

    const CSS = `
.ald-root {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
}
.ald-frame {
  display: block;
  flex: 1 1 auto;
  width: 100%;
  min-width: 0;
  min-height: 0;
  border: 0;
  background: var(--dsw-alias-bg-base);
}
.ald-wait {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 240px;
  padding: 28px;
  color: var(--dsw-alias-label-tertiary);
  text-align: center;
}
.ald-wait-icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  margin-bottom: 6px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
}
.ald-wait-title { margin: 0; color: var(--dsw-alias-label-primary); font-size: 13px; font-weight: 600; }
.ald-wait-body { max-width: 34ch; margin: 0; font-size: 12px; line-height: 1.55; }
.ald-title { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }
.ald-title-icon { width: 15px; height: 15px; flex: 0 0 auto; }

.ald-dock { padding-bottom: 6px; }
.ald-dock-button {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  padding: 9px 12px 10px;
  border: .5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-lg, 12px);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background-color .12s ease;
}
.ald-dock-button:hover { background: var(--dsw-alias-interactive-bg-hover); }
.ald-dock-button:focus-visible {
  outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 1px;
}
.ald-dock-row { display: flex; align-items: center; gap: 8px; width: 100%; min-width: 0; }
.ald-dock-dot { width: 7px; height: 7px; flex: 0 0 auto; border-radius: 50%; background: var(--dsw-alias-state-business-primary); }
.ald-dock-dot--error { background: var(--dsw-alias-state-error-primary); }
.ald-dock-dot--stopped { background: var(--dsw-alias-state-warning-primary, var(--dsw-alias-state-business-primary)); }
.ald-dock-dot--done { background: var(--dsw-alias-state-success-primary); }
.ald-dock-copy { display: flex; flex: 1; align-items: baseline; gap: 8px; min-width: 0; }
.ald-dock-title {
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  font-weight: 600;
  line-height: 18px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ald-dock-status {
  flex: 0 0 auto;
  color: var(--dsw-alias-label-tertiary);
  font-size: 10.5px;
  line-height: 18px;
  white-space: nowrap;
}
.ald-dock-open {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  flex: 0 0 auto;
  color: var(--dsw-alias-link);
  font-size: 11px;
  line-height: 18px;
  white-space: nowrap;
}
.ald-dock-bar { display: block; width: 100%; height: 3px; overflow: hidden; border-radius: 999px; background: var(--dsw-alias-border-l2); }
.ald-dock-bar-fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--dsw-alias-state-business-primary);
  transition: width .2s linear;
}
.ald-dock-bar-fill.is-indeterminate { width: 35%; animation: ald-dock-pulse 1.5s ease-in-out infinite alternate; }
@keyframes ald-dock-pulse { from { opacity: .45; } to { opacity: 1; } }
@media (max-width: 520px) {
  .ald-dock-status { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .ald-dock-bar-fill.is-indeterminate { animation: none; }
}
`;

    function Icon(props) {
      const size = props.size || 18;
      return h('svg', {
        viewBox: '0 0 24 24',
        width: size,
        height: size,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        className: props.className,
        'aria-hidden': true,
      },
        h('path', { d: 'M4 16.5 9 10l3.6 3.2L20 5.5' }),
        h('path', { d: 'M16 5.5h4v4' }),
        h('path', { d: 'M4 20h16' }));
    }

    function TabTitle({ t }) {
      return h('span', { className: 'ald-title' },
        h(Icon, { className: 'ald-title-icon', size: 15 }),
        h('span', null, t('title')));
    }

    function Waiting({ t }) {
      return h('div', { className: 'ald-wait', role: 'status' },
        h('span', { className: 'ald-wait-icon', 'aria-hidden': true }, h(Icon, { size: 20 })),
        h('p', { className: 'ald-wait-title' }, t('waitingTitle')),
        h('p', { className: 'ald-wait-body' }, t('waitingBody')));
    }

    function DashboardTab({ useProjection, useTheme, t }) {
      const projection = useProjection ? useProjection(PROJECTION_KEY) : null;
      const colorScheme = useTheme
        ? useTheme((state) => state.active.colorScheme)
        : 'dark';
      const frame = useRef(null);
      const shown = useRef({ turn: null, revision: null });
      const latest = useRef({ data: null, theme: colorScheme });
      const [srcDoc, setSrcDoc] = useState('');

      latest.current = {
        data: projection && projection.data ? projection.data : null,
        theme: colorScheme === 'light' ? 'light' : 'dark',
      };

      const sendUpdate = () => {
        const win = frame.current && frame.current.contentWindow;
        if (win && latest.current.data) {
          win.postMessage({ type: 'agent-live-dashboard:update', data: latest.current.data }, '*');
        }
      };

      const sendTheme = () => {
        const win = frame.current && frame.current.contentWindow;
        if (win) win.postMessage({ type: 'agent-live-dashboard:theme', theme: latest.current.theme }, '*');
      };

      const sendFrame = () => {
        const win = frame.current && frame.current.contentWindow;
        if (win) win.postMessage({ type: 'agent-live-dashboard:frame', embedded: true }, '*');
      };

      useEffect(() => {
        if (!projection || !projection.html) {
          shown.current = { turn: null, revision: null };
          setSrcDoc('');
          return;
        }
        if (shown.current.turn !== projection.turn) {
          shown.current = { turn: projection.turn, revision: projection.revision };
          setSrcDoc(projection.html);
          return;
        }
        if (shown.current.revision !== projection.revision) {
          shown.current.revision = projection.revision;
          sendUpdate();
        }
      }, [projection]);

      useEffect(() => {
        sendTheme();
      }, [colorScheme]);

      if (!projection || !projection.html) {
        return h('div', { className: 'ald-root' },
          h('style', null, CSS),
          h(Waiting, { t }));
      }

      return h('div', { className: 'ald-root' },
        h('style', null, CSS),
        h('iframe', {
          ref: frame,
          className: 'ald-frame',
          title: t('frameTitle'),
          srcDoc: srcDoc,
          sandbox: 'allow-scripts',
          onLoad: () => {
            sendFrame();
            sendTheme();
            sendUpdate();
          },
        }));
    }

    function ProgressDock({ useProjection, open, t }) {
      const projection = useProjection ? useProjection(PROJECTION_KEY) : null;
      if (!projection || !projection.data) return null;
      const data = projection.data;
      const indeterminate = data.progress === null || data.progress === undefined;
      const percent = indeterminate ? null : Math.max(0, Math.min(100, Math.round(data.progress * 100)));
      const tone = data.statusTone === 'error' ? 'error' : data.statusTone === 'stopped' ? 'stopped' : data.statusTone === 'done' ? 'done' : 'running';
      return h('section', { className: 'ald-dock', 'aria-label': t('dockTitle') },
        h('button', {
          type: 'button',
          className: 'ald-dock-button',
          title: t('openHint'),
          'aria-label': t('openHint'),
          onClick: open,
        },
          h('span', { className: 'ald-dock-row' },
            h('span', { className: `ald-dock-dot ald-dock-dot--${tone}`, 'aria-hidden': true }),
            h('span', { className: 'ald-dock-copy' },
              h('span', { className: 'ald-dock-title' }, data.title),
              h('span', { className: 'ald-dock-status' }, percent === null ? data.statusText : `${data.statusText} · ${t('progress', { percent })}`)),
            h('span', { className: 'ald-dock-open' }, t('open'), ' →')),
          h('span', { className: 'ald-dock-bar', 'aria-hidden': true },
            h('span', {
              className: `ald-dock-bar-fill${indeterminate ? ' is-indeterminate' : ''}`,
              style: indeterminate ? undefined : { width: `${percent}%` },
            }))));
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { en, zh, es }), 'agent-live-dashboard: dictionaries');
      const t = ctx.locale.bind(NS);
      const autoOpened = new Set();
      const seenTurns = new Map();

      ctx.effect(() => ctx.sidebarRightTabs.register({
        id: ID,
        kind: KIND,
        priority: 'extension',
        title: () => t('title'),
        guide: [{
          id: 'live-dashboard',
          order: 60,
          title: () => t('title'),
          description: () => t('guide'),
          icon: Icon,
        }],
      }), 'agent-live-dashboard: sidebar page');

      ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
        name: 'sidebar.right.pane.tab',
        key: ID,
        locale: NS,
      }, DashboardTab));

      ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({
        name: 'sidebar.right.pane.tab.title',
        key: ID,
        locale: NS,
      }, TabTitle));

      ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
        name: 'conversation.input.dock',
        id: ID,
        order: 30,
        locale: NS,
        inject: (sessionId) => ({
          open: () => ctx.sidebarRight.openTabIn(sessionId, KIND),
        }),
      }, ProgressDock));

      ctx.effect(() => {
        let stopProjection;

        const observeSession = () => {
          if (stopProjection) {
            stopProjection();
            stopProjection = undefined;
          }
          const sessionId = ctx.sidebarRight.mounted.getSnapshot();
          if (sessionId === undefined) return;
          const source = ctx.sessions.binding(sessionId)?.session.projections.faceOf(PROJECTION_KEY);
          if (!source) return;

          const check = () => {
            const view = source.getSnapshot();
            if (!view || typeof view !== 'object' || !view.hasWork) return;
            seenTurns.set(sessionId, view.turn);
            if (view.status !== 'running') return;
            const key = `${sessionId}:${view.turn}`;
            if (autoOpened.has(key)) return;
            if (typeof window.matchMedia === 'function' && !window.matchMedia('(min-width: 769px)').matches) return;
            autoOpened.add(key);
            ctx.sidebarRight.openTabIn(sessionId, KIND);
          };

          stopProjection = source.subscribe(check);
          check();
        };

        const stopSession = ctx.sidebarRight.mounted.subscribe(observeSession);
        observeSession();
        return () => {
          stopSession();
          if (stopProjection) stopProjection();
        };
      }, 'agent-live-dashboard: auto open');

      ctx.effect(() => ctx.sidebarRight.registerCloseHandler(KIND, (sessionId) => {
        const turn = seenTurns.get(sessionId);
        if (turn !== undefined) autoOpened.add(`${sessionId}:${turn}`);
      }), 'agent-live-dashboard: remember closed tab');
    }

    return {
      inject: ['slots', 'locale', 'sidebarRight', 'sidebarRightTabs', 'sessions', 'theme'],
      apply,
    };
  },
});
