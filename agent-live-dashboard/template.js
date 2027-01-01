/**
 * Self-contained HTML artifact for one agent turn.
 *
 * The generated document renders its embedded model on load and accepts live
 * update messages from the DSH right-sidebar tab. It uses no external assets
 * or runtime dependencies, so the same file is useful outside DSH too.
 */

const DASHBOARD_CSS = `
:root {
  color-scheme: dark;
  --al-bg: #080c14;
  --al-page-bg: radial-gradient(900px 560px at 82% -10%, rgba(79, 105, 255, .16), transparent 60%), radial-gradient(800px 500px at -8% 28%, rgba(20, 184, 166, .08), transparent 62%), #080c14;
  --al-topbar: rgba(8, 12, 20, .82);
  --al-panel-bg: linear-gradient(180deg, rgba(17, 26, 42, .94), rgba(11, 17, 28, .94));
  --al-hero-bg: radial-gradient(560px 260px at 100% 0%, rgba(99, 102, 241, .14), transparent 72%), linear-gradient(120deg, rgba(20, 32, 52, .96), rgba(12, 19, 31, .95));
  --al-line: rgba(148, 163, 184, .14);
  --al-line-strong: rgba(148, 163, 184, .26);
  --al-text: #eef3fb;
  --al-muted: #98a6bb;
  --al-faint: #7f8fa5;
  --al-teal: #5eead4;
  --al-blue: #6aa9ff;
  --al-indigo: #818cf8;
  --al-amber: #fbbf24;
  --al-red: #fb7185;
  --al-purple: #c084fc;
  --al-green: #4ade80;
  --al-teal-bg: rgba(94, 234, 212, .08);
  --al-blue-bg: rgba(106, 169, 255, .08);
  --al-indigo-bg: rgba(129, 140, 248, .09);
  --al-amber-bg: rgba(251, 191, 36, .09);
  --al-red-bg: rgba(251, 113, 133, .1);
  --al-purple-bg: rgba(192, 132, 252, .08);
  --al-green-bg: rgba(74, 222, 128, .08);
  --al-card-bg: rgba(255, 255, 255, .027);
  --al-card-bg-strong: rgba(255, 255, 255, .045);
  --al-code-bg: #090e17;
  --al-code-bar: rgba(255, 255, 255, .02);
  --al-code-text: #aebed3;
  --al-code-faint: #627189;
  --al-code-strong: #dfe9f7;
  --al-grid: rgba(255, 255, 255, .024);
  --al-shadow: 0 18px 46px rgba(0, 0, 0, .18);
  --al-mono: "SFMono-Regular", "Cascadia Code", "Roboto Mono", Consolas, "Liberation Mono", monospace;
  --al-sans: "Inter", "Avenir Next", "Segoe UI", system-ui, -apple-system, sans-serif;
}

html[data-theme="light"] {
  color-scheme: light;
  --al-bg: #f4f6fa;
  --al-page-bg: radial-gradient(900px 560px at 82% -10%, rgba(37, 99, 235, .07), transparent 60%), radial-gradient(800px 500px at -8% 28%, rgba(13, 148, 136, .055), transparent 62%), #f4f6fa;
  --al-topbar: rgba(244, 246, 250, .88);
  --al-panel-bg: linear-gradient(180deg, rgba(255, 255, 255, .97), rgba(248, 250, 253, .97));
  --al-hero-bg: radial-gradient(560px 260px at 100% 0%, rgba(79, 70, 229, .075), transparent 72%), linear-gradient(120deg, #ffffff, #f5f8fc);
  --al-line: rgba(15, 23, 42, .1);
  --al-line-strong: rgba(15, 23, 42, .2);
  --al-text: #0f172a;
  --al-muted: #475569;
  --al-faint: #5f6f85;
  --al-teal: #0f766e;
  --al-blue: #2563eb;
  --al-indigo: #4f46e5;
  --al-amber: #b45309;
  --al-red: #be123c;
  --al-purple: #7e22ce;
  --al-green: #15803d;
  --al-teal-bg: rgba(15, 118, 110, .09);
  --al-blue-bg: rgba(37, 99, 235, .085);
  --al-indigo-bg: rgba(79, 70, 229, .085);
  --al-amber-bg: rgba(180, 83, 9, .085);
  --al-red-bg: rgba(190, 18, 60, .085);
  --al-purple-bg: rgba(126, 34, 206, .075);
  --al-green-bg: rgba(21, 128, 61, .085);
  --al-card-bg: rgba(15, 23, 42, .025);
  --al-card-bg-strong: rgba(15, 23, 42, .045);
  --al-code-bg: #f8fafc;
  --al-code-bar: rgba(15, 23, 42, .025);
  --al-code-text: #334155;
  --al-code-faint: #64748b;
  --al-code-strong: #0f172a;
  --al-grid: rgba(15, 23, 42, .035);
  --al-shadow: 0 16px 40px rgba(15, 23, 42, .08);
}

*, *::before, *::after { box-sizing: border-box; }
html { background: var(--al-bg); }
body {
  margin: 0;
  min-height: 100vh;
  background: var(--al-page-bg);
  color: var(--al-text);
  font-family: var(--al-sans);
  font-size: 13px;
  line-height: 1.45;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
button { font: inherit; }
svg { display: block; }
.al-icon { width: 16px; height: 16px; flex: 0 0 auto; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.al-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.al-app { position: relative; min-height: 100vh; isolation: isolate; }
.al-app::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image: linear-gradient(var(--al-grid) 1px, transparent 1px), linear-gradient(90deg, var(--al-grid) 1px, transparent 1px);
  background-size: 52px 52px;
  mask-image: radial-gradient(ellipse 80% 70% at 50% 0%, black, transparent 82%);
}
.al-topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 58px;
  padding: 0 22px;
  border-bottom: 1px solid var(--al-line);
  background: var(--al-topbar);
  backdrop-filter: blur(16px);
}
html[data-embedded="true"] .al-topbar { display: none; }
html[data-embedded="true"] .al-main { padding-top: 14px; }
html[data-embedded="true"] .al-plan { top: 12px; }
html[data-embedded="true"] .al-stats { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.al-brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
.al-logo {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  flex: 0 0 auto;
  border-radius: 9px;
  color: #07111d;
  background: linear-gradient(135deg, #5eead4 0%, #60a5fa 52%, #818cf8 100%);
  box-shadow: 0 0 24px rgba(96, 165, 250, .28);
}
.al-logo svg { width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; }
.al-brand-name { font-size: 17px; font-weight: 760; letter-spacing: -.03em; }
.al-brand-tag {
  padding-left: 10px;
  border-left: 1px solid var(--al-line);
  color: var(--al-muted);
  font-size: 10.5px;
  font-weight: 650;
  letter-spacing: .1em;
  text-transform: uppercase;
  white-space: nowrap;
}
.al-top-meta { display: flex; align-items: center; justify-content: flex-end; gap: 7px; flex-wrap: wrap; color: var(--al-faint); font-size: 11px; line-height: 1.4; text-align: right; }
.al-top-dot { width: 7px; height: 7px; flex: 0 0 auto; border-radius: 50%; background: var(--al-teal); box-shadow: 0 0 0 3px var(--al-teal-bg); animation: al-breathe 2s ease-in-out infinite; }
.al-top-dot[data-tone="error"] { background: var(--al-red); box-shadow: 0 0 0 3px var(--al-red-bg); }
.al-top-dot[data-tone="stopped"] { background: var(--al-amber); box-shadow: 0 0 0 3px var(--al-amber-bg); animation: none; }
.al-top-dot[data-tone="done"] { background: var(--al-green); box-shadow: 0 0 0 3px var(--al-green-bg); animation: none; }
.al-top-meta b { color: var(--al-muted); font-weight: 600; }

.al-main { width: min(1480px, 100%); margin: 0 auto; padding: 22px 22px 30px; }
.al-panel {
  position: relative;
  border: 1px solid var(--al-line);
  border-radius: 18px;
  background: var(--al-panel-bg);
  box-shadow: var(--al-shadow);
}
.al-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(380px, .85fr);
  gap: 24px;
  align-items: center;
  overflow: hidden;
  padding: 21px 23px;
  background: var(--al-hero-bg);
}
.al-hero::after {
  content: "";
  position: absolute;
  top: -150px;
  right: -100px;
  width: 380px;
  height: 380px;
  border: 1px solid var(--al-line);
  border-radius: 50%;
  box-shadow: 0 0 0 42px var(--al-card-bg), 0 0 0 84px var(--al-card-bg);
  opacity: .8;
  pointer-events: none;
}
.al-hero > * { position: relative; z-index: 1; }
.al-hero-main { min-width: 0; }
.al-hero-lead { display: flex; align-items: center; gap: 20px; min-width: 0; }
.al-ring { position: relative; width: 104px; height: 104px; flex: 0 0 auto; }
.al-ring svg { width: 100%; height: 100%; transform: rotate(-90deg); }
.al-ring-track { fill: none; stroke: var(--al-line); stroke-width: 8; }
.al-ring-value {
  fill: none;
  stroke: url(#al-ring-grad);
  stroke-width: 8;
  stroke-linecap: round;
  transition: stroke-dashoffset .22s linear;
  filter: drop-shadow(0 0 4px rgba(106, 169, 255, .32));
}
.al-ring.is-indeterminate .al-ring-value {
  stroke-dasharray: 22 78 !important;
  stroke-dashoffset: 0 !important;
  animation: al-ring-spin 1.55s linear infinite;
}
.al-ring-text { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.al-ring-num { font-size: 25px; font-weight: 720; letter-spacing: -.045em; line-height: 1.05; font-variant-numeric: tabular-nums; }
.al-ring.is-indeterminate .al-ring-num { color: var(--al-blue); }
.al-ring-label { margin-top: 3px; color: var(--al-faint); font-size: 9.5px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
.al-hero-copy { min-width: 0; }
.al-hero-status { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; color: var(--al-muted); font-size: 11px; font-weight: 700; letter-spacing: .09em; text-transform: uppercase; }
.al-hero-mode { color: var(--al-faint); font-weight: 550; letter-spacing: .06em; }
.al-status-dot { position: relative; width: 8px; height: 8px; flex: 0 0 auto; border-radius: 50%; background: var(--al-teal); box-shadow: 0 0 0 3px var(--al-teal-bg); }
.al-status-dot::after { content: ""; position: absolute; inset: -4px; border: 1px solid var(--al-teal); border-radius: 50%; opacity: .4; animation: al-ripple 2.25s ease-out infinite; }
.al-hero-status[data-tone="error"] .al-status-dot { background: var(--al-red); box-shadow: 0 0 0 3px var(--al-red-bg); }
.al-hero-status[data-tone="error"] .al-status-dot::after { border-color: var(--al-red); }
.al-hero-status[data-tone="stopped"] .al-status-dot { background: var(--al-amber); box-shadow: 0 0 0 3px var(--al-amber-bg); }
.al-hero-status[data-tone="stopped"] .al-status-dot::after { display: none; }
.al-hero-status[data-tone="done"] .al-status-dot { background: var(--al-green); box-shadow: 0 0 0 3px var(--al-green-bg); }
.al-hero-status[data-tone="done"] .al-status-dot::after { display: none; }
.al-hero-title {
  margin: 7px 0 5px;
  color: var(--al-text);
  font-size: clamp(21px, 2.1vw, 29px);
  font-weight: 670;
  letter-spacing: -.035em;
  line-height: 1.15;
  text-wrap: balance;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}
.al-hero-sub { margin: 0; color: var(--al-muted); font-size: 12px; line-height: 1.5; overflow-wrap: anywhere; }
.al-hero-progress { display: flex; align-items: center; gap: 11px; margin-top: 15px; padding-left: 124px; }
.al-bar { position: relative; flex: 1; min-width: 40px; height: 6px; overflow: hidden; border-radius: 999px; background: var(--al-line); }
.al-bar-fill {
  position: relative;
  height: 100%;
  width: 0;
  overflow: hidden;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--al-teal), var(--al-blue) 58%, var(--al-indigo));
  box-shadow: 0 0 14px rgba(106, 169, 255, .28);
  transition: width .22s linear;
}
.al-bar-fill::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, transparent, rgba(255, 255, 255, .35), transparent); transform: translateX(-100%); animation: al-shimmer 2.4s linear infinite; }
.al-bar.is-done .al-bar-fill::after { display: none; }
.al-bar.is-indeterminate .al-bar-fill { width: 34%; animation: al-slide 1.45s ease-in-out infinite alternate; }
.al-bar.is-indeterminate .al-bar-fill::after { display: none; }
.al-hero-note { flex: 0 0 auto; color: var(--al-faint); font-size: 10.5px; line-height: 1.4; font-variant-numeric: tabular-nums; white-space: nowrap; }
.al-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; align-content: center; }
.al-stat { min-width: 0; padding: 9px 10px; border: 1px solid var(--al-line); border-radius: 11px; background: var(--al-card-bg); }
.al-stat-label { overflow: hidden; color: var(--al-faint); font-size: 10px; font-weight: 700; letter-spacing: .1em; text-overflow: ellipsis; text-transform: uppercase; white-space: nowrap; }
.al-stat-value { margin-top: 4px; overflow: hidden; color: var(--al-text); font-size: 18px; font-weight: 650; font-variant-numeric: tabular-nums; letter-spacing: -.035em; line-height: 1.15; text-overflow: ellipsis; white-space: nowrap; }
.al-stat-value small { color: var(--al-faint); font-size: 11px; font-weight: 500; letter-spacing: 0; }

.al-workspace {
  display: grid;
  grid-template-columns: 338px minmax(0, 1fr);
  grid-template-areas: "plan now" "plan lower";
  gap: 17px;
  align-items: start;
  margin-top: 17px;
}
.al-plan { grid-area: plan; position: sticky; top: 74px; overflow: hidden; }
.al-panel-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 17px 18px 12px; }
.al-panel-title { display: flex; align-items: center; gap: 9px; margin: 0; color: var(--al-text); font-size: 14px; font-weight: 660; letter-spacing: -.015em; }
.al-panel-meta { margin-top: 4px; color: var(--al-faint); font-size: 11.5px; line-height: 1.45; }
.al-title-icon { display: grid; place-items: center; width: 28px; height: 28px; flex: 0 0 auto; border: 1px solid var(--al-line); border-radius: 9px; background: var(--al-card-bg); color: var(--al-muted); }
.al-title-icon .al-icon { width: 14px; height: 14px; }
.al-title-icon[data-tint="teal"] { border-color: var(--al-teal); background: var(--al-teal-bg); color: var(--al-teal); opacity: .95; }
.al-title-icon[data-tint="blue"] { border-color: var(--al-blue); background: var(--al-blue-bg); color: var(--al-blue); }
.al-title-icon[data-tint="red"] { border-color: var(--al-red); background: var(--al-red-bg); color: var(--al-red); }
.al-title-icon[data-tint="purple"] { border-color: var(--al-purple); background: var(--al-purple-bg); color: var(--al-purple); }
.al-pill { display: inline-flex; align-items: center; justify-content: center; min-height: 24px; padding: 3px 8px; border: 1px solid var(--al-line); border-radius: 7px; background: var(--al-card-bg); color: var(--al-muted); font-size: 10px; font-weight: 700; letter-spacing: .055em; line-height: 1.3; text-align: center; text-transform: uppercase; white-space: nowrap; }
.al-pill[data-tone="danger"] { border-color: var(--al-red); background: var(--al-red-bg); color: var(--al-red); }
.al-pill[data-tone="good"] { border-color: var(--al-green); background: var(--al-green-bg); color: var(--al-green); }
.al-plan-body { padding: 1px 11px 7px; }
.al-plan-foot { display: flex; align-items: flex-start; gap: 8px; margin: 8px 13px 13px; padding: 9px 10px; border: 1px dashed var(--al-line); border-radius: 10px; background: var(--al-blue-bg); color: var(--al-faint); font-size: 11px; line-height: 1.5; }
.al-plan-foot .al-icon { width: 12px; height: 12px; margin-top: 2px; color: var(--al-blue); }
.al-plan-foot strong { color: var(--al-muted); font-weight: 650; }
.al-phase { position: relative; display: grid; grid-template-columns: 28px minmax(0, 1fr); column-gap: 9px; padding: 6px 4px; }
.al-phase::before { content: ""; position: absolute; left: 17px; top: 34px; bottom: -7px; width: 1px; background: var(--al-line); }
.al-phase:last-child::before { display: none; }
.al-phase-marker { position: relative; z-index: 1; display: grid; place-items: center; width: 26px; height: 26px; margin: 1px 0 0 4px; border: 1px solid var(--al-line-strong); border-radius: 50%; background: var(--al-bg); color: var(--al-faint); font-size: 10px; font-weight: 700; font-variant-numeric: tabular-nums; }
.al-phase-marker .al-icon { width: 13px; height: 13px; }
.al-phase[data-status="done"] .al-phase-marker { border-color: var(--al-teal); background: var(--al-teal-bg); color: var(--al-teal); }
.al-phase[data-status="active"] .al-phase-marker { border-color: var(--al-blue); background: var(--al-blue-bg); box-shadow: 0 0 0 4px var(--al-blue-bg); }
.al-phase[data-status="active"] .al-phase-marker::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--al-blue); box-shadow: 0 0 0 3px var(--al-blue-bg); animation: al-breathe 1.9s ease-in-out infinite; }
.al-phase[data-status="removed"] .al-phase-marker { opacity: .7; }
.al-phase.has-errors .al-phase-marker::after { content: ""; position: absolute; right: -2px; bottom: -2px; width: 9px; height: 9px; border: 2px solid var(--al-bg); border-radius: 50%; background: var(--al-red); }
.al-phase-content { min-width: 0; }
.al-phase-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; width: 100%; margin: -3px -4px; padding: 3px 4px; border: 0; border-radius: 8px; background: none; color: inherit; text-align: left; cursor: pointer; }
.al-phase-head:hover .al-phase-name { color: var(--al-text); }
.al-phase-head:focus-visible { outline: 2px solid var(--al-blue); outline-offset: 2px; }
.al-phase-label { min-width: 0; }
.al-phase-name { display: block; color: var(--al-text); font-size: 12.5px; font-weight: 580; line-height: 1.34; }
.al-phase[data-status="active"] .al-phase-name { font-weight: 660; }
.al-phase[data-status="pending"] .al-phase-name { color: var(--al-muted); }
.al-phase-meta { display: block; margin-top: 2px; color: var(--al-faint); font-size: 10.5px; line-height: 1.4; }
.al-phase-side { display: inline-flex; align-items: center; gap: 3px; flex: 0 0 auto; margin-top: 1px; }
.al-phase-status { display: inline-flex; align-items: center; justify-content: center; min-height: 21px; padding: 2px 6px; border-radius: 6px; font-size: 9px; font-weight: 700; letter-spacing: .075em; line-height: 1.2; text-transform: uppercase; white-space: nowrap; }
.al-phase[data-status="done"] .al-phase-status { background: var(--al-teal-bg); color: var(--al-teal); }
.al-phase[data-status="active"] .al-phase-status { background: var(--al-blue-bg); color: var(--al-blue); }
.al-phase[data-status="pending"] .al-phase-status { background: var(--al-card-bg); color: var(--al-faint); }
.al-phase[data-status="removed"] .al-phase-status { background: var(--al-card-bg); color: var(--al-faint); }
.al-phase-chevron { width: 12px; height: 12px; color: var(--al-faint); transition: transform .16s ease; }
.al-phase.is-open .al-phase-chevron { transform: rotate(90deg); }
.al-phase-steps { display: flex; flex-direction: column; gap: 1px; margin-top: 6px; padding: 5px 4px 4px 10px; border-left: 1px solid var(--al-line); }
.al-step { display: flex; align-items: flex-start; gap: 7px; padding: 3px 0; color: var(--al-faint); font-size: 11px; line-height: 1.4; }
.al-step-dot { display: grid; place-items: center; width: 12px; height: 15px; flex: 0 0 auto; }
.al-step-dot .al-icon { width: 11px; height: 11px; }
.al-step-title { min-width: 0; flex: 1; overflow-wrap: anywhere; }
.al-step[data-status="done"] { color: var(--al-muted); }
.al-step[data-status="done"] .al-step-dot { color: var(--al-teal); }
.al-step[data-status="error"] { color: var(--al-red); }
.al-step[data-status="error"] .al-step-dot { color: var(--al-red); }
.al-step[data-status="running"] { color: var(--al-text); font-weight: 600; }
.al-step[data-status="running"] .al-step-dot::before { content: ""; width: 6px; height: 6px; margin-top: 1px; border-radius: 50%; background: var(--al-blue); box-shadow: 0 0 0 3px var(--al-blue-bg); animation: al-breathe 1.9s ease-in-out infinite; }
.al-step-tag { flex: 0 0 auto; margin-top: 1px; padding: 1px 5px; border-radius: 5px; font-size: 9px; font-weight: 700; letter-spacing: .07em; line-height: 1.5; text-transform: uppercase; white-space: nowrap; }
.al-step-tag[data-tone="now"] { background: var(--al-blue-bg); color: var(--al-blue); }
.al-step-tag[data-tone="error"] { background: var(--al-red-bg); color: var(--al-red); }
.al-phase-empty { padding: 4px 0 2px; color: var(--al-faint); font-size: 11px; line-height: 1.45; }
.al-phase-more { padding: 4px 0 2px; color: var(--al-faint); font-size: 10.5px; line-height: 1.45; }

.al-now { grid-area: now; overflow: hidden; padding: 18px 19px 17px; }
.al-now::before { content: ""; position: absolute; top: 0; left: 22px; right: 22px; height: 1px; background: linear-gradient(90deg, transparent, var(--al-blue), transparent); opacity: .45; pointer-events: none; }
.al-now-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; }
.al-now-copy { min-width: 0; }
.al-eyebrow { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; color: var(--al-faint); font-size: 10px; font-weight: 700; letter-spacing: .115em; line-height: 1.4; text-transform: uppercase; }
.al-now-dot { width: 6px; height: 6px; flex: 0 0 auto; border-radius: 50%; background: var(--al-teal); box-shadow: 0 0 0 3px var(--al-teal-bg); animation: al-breathe 1.9s ease-in-out infinite; }
.al-now-dot[data-tone="error"] { background: var(--al-red); box-shadow: 0 0 0 3px var(--al-red-bg); }
.al-now-dot[data-tone="stopped"] { background: var(--al-amber); box-shadow: 0 0 0 3px var(--al-amber-bg); animation: none; }
.al-now-dot[data-tone="done"] { background: var(--al-green); box-shadow: 0 0 0 3px var(--al-green-bg); animation: none; }
.al-now-title { margin: 5px 0 0; color: var(--al-text); font-size: 19px; font-weight: 660; letter-spacing: -.028em; line-height: 1.25; text-wrap: balance; }
.al-now-desc { max-width: 75ch; margin: 5px 0 0; color: var(--al-muted); font-size: 12px; line-height: 1.5; overflow-wrap: anywhere; }
.al-badges { display: flex; align-items: flex-start; justify-content: flex-end; flex-wrap: wrap; gap: 6px; flex: 0 0 auto; padding-top: 2px; }
.al-badge { display: inline-flex; align-items: center; gap: 5px; min-height: 24px; padding: 3px 8px; border: 1px solid var(--al-line); border-radius: 7px; background: var(--al-card-bg); color: var(--al-muted); font-size: 10px; font-weight: 700; letter-spacing: .04em; line-height: 1.3; white-space: nowrap; }
.al-badge[data-tint="tool"] { border-color: var(--al-blue); background: var(--al-blue-bg); color: var(--al-blue); font-family: var(--al-mono); font-size: 10.5px; letter-spacing: 0; text-transform: lowercase; }
.al-badge[data-tint="live"] { border-color: var(--al-teal); background: var(--al-teal-bg); color: var(--al-teal); }
.al-badge[data-tint="error"] { border-color: var(--al-red); background: var(--al-red-bg); color: var(--al-red); }
.al-badge[data-tint="done"] { border-color: var(--al-green); background: var(--al-green-bg); color: var(--al-green); }
.al-terminal { margin-top: 13px; overflow: hidden; border: 1px solid var(--al-line); border-radius: 12px; background: var(--al-code-bg); }
.al-term-bar { display: flex; align-items: center; gap: 6px; padding: 8px 12px; border-bottom: 1px solid var(--al-line); background: var(--al-code-bar); }
.al-term-dot { width: 8px; height: 8px; flex: 0 0 auto; border-radius: 50%; background: var(--al-line-strong); }
.al-term-title { margin-left: 4px; overflow: hidden; color: var(--al-code-faint); font-family: var(--al-mono); font-size: 10.5px; text-overflow: ellipsis; white-space: nowrap; }
.al-term-body { overflow-x: auto; padding: 11px 13px 12px; color: var(--al-code-text); font-family: var(--al-mono); font-size: 12px; line-height: 1.65; scrollbar-width: thin; scrollbar-color: var(--al-line-strong) transparent; }
.al-term-cmd { color: var(--al-code-strong); overflow-wrap: anywhere; }
.al-term-cmd .al-prompt { margin-right: 6px; color: var(--al-teal); user-select: none; }
.al-term-line { overflow-wrap: anywhere; }
.al-term-line[data-tone="good"] { color: var(--al-teal); }
.al-term-line[data-tone="bad"] { color: var(--al-red); }
.al-term-line[data-tone="muted"] { color: var(--al-code-faint); }
.al-term-cursor { display: inline-block; width: 6px; height: 12px; margin-left: 3px; vertical-align: -1px; background: var(--al-teal); animation: al-blink 1.05s steps(1) infinite; }
.al-term-cursor[data-tone="error"] { background: var(--al-red); }
.al-term-cursor[data-tone="stopped"] { background: var(--al-amber); }

.al-lower { grid-area: lower; display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(300px, .82fr); gap: 17px; align-items: start; }
.al-feed { overflow: hidden; }
.al-feed-head { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 11px; padding: 16px 16px 12px 18px; border-bottom: 1px solid var(--al-line); }
.al-filters { display: flex; gap: 2px; padding: 3px; border: 1px solid var(--al-line); border-radius: 10px; background: var(--al-card-bg); }
.al-filter { display: inline-flex; align-items: center; gap: 5px; padding: 5px 8px; border: 0; border-radius: 7px; background: transparent; color: var(--al-muted); font-size: 10.5px; font-weight: 600; line-height: 1.4; cursor: pointer; transition: background .15s ease, color .15s ease; }
.al-filter:hover { color: var(--al-text); }
.al-filter:focus-visible { outline: 2px solid var(--al-blue); outline-offset: 2px; }
.al-filter.is-active { background: var(--al-blue-bg); color: var(--al-blue); }
.al-filter-count { color: var(--al-faint); font-size: 9.5px; font-variant-numeric: tabular-nums; }
.al-filter.is-active .al-filter-count { color: var(--al-blue); }
.al-feed-body { max-height: 480px; overflow-y: auto; padding: 4px 10px 9px 18px; scrollbar-width: thin; scrollbar-color: var(--al-line-strong) transparent; }
.al-event { position: relative; display: grid; grid-template-columns: 27px minmax(0, 1fr); column-gap: 10px; padding: 10px 2px 10px 0; }
.al-event:not(:last-child)::before { content: ""; position: absolute; left: 13px; top: 38px; bottom: -11px; width: 1px; background: var(--al-line); }
.al-event-icon { position: relative; z-index: 1; display: grid; place-items: center; width: 27px; height: 27px; border: 1px solid var(--al-line); border-radius: 9px; background: var(--al-bg-soft, var(--al-bg)); color: var(--al-muted); }
.al-event-icon .al-icon { width: 13px; height: 13px; }
.al-event[data-kind="run"] .al-event-icon { border-color: var(--al-blue); background: var(--al-blue-bg); color: var(--al-blue); }
.al-event[data-kind="step"][data-status="running"] .al-event-icon { border-color: var(--al-blue); background: var(--al-blue-bg); color: var(--al-blue); }
.al-event[data-kind="step"][data-status="done"] .al-event-icon { border-color: var(--al-teal); background: var(--al-teal-bg); color: var(--al-teal); }
.al-event[data-kind="plan"] .al-event-icon { border-color: var(--al-indigo); background: var(--al-indigo-bg); color: var(--al-indigo); }
.al-event[data-kind="file"] .al-event-icon { border-color: var(--al-purple); background: var(--al-purple-bg); color: var(--al-purple); }
.al-event[data-kind="error"] .al-event-icon { border-color: var(--al-red); background: var(--al-red-bg); color: var(--al-red); }
.al-event[data-kind="done"] .al-event-icon { border-color: var(--al-green); background: var(--al-green-bg); color: var(--al-green); }
.al-event[data-kind="note"] .al-event-icon { border-color: var(--al-amber); background: var(--al-amber-bg); color: var(--al-amber); }
.al-event-top { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.al-event-title { color: var(--al-text); font-size: 12px; font-weight: 620; line-height: 1.45; overflow-wrap: anywhere; }
.al-event[data-kind="error"] .al-event-title { color: var(--al-red); }
.al-event-time { flex: 0 0 auto; color: var(--al-faint); font-size: 10px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.al-event-detail { margin-top: 1px; color: var(--al-muted); font-size: 11.5px; line-height: 1.5; overflow-wrap: anywhere; }
.al-event-tags { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 5px; }
.al-mini-tag { display: inline-flex; align-items: center; padding: 1px 5px; border-radius: 5px; font-size: 9px; font-weight: 700; letter-spacing: .065em; line-height: 1.55; text-transform: uppercase; white-space: nowrap; }
.al-mini-tag[data-tint="blue"] { background: var(--al-blue-bg); color: var(--al-blue); }
.al-mini-tag[data-tint="teal"] { background: var(--al-teal-bg); color: var(--al-teal); }
.al-mini-tag[data-tint="red"] { background: var(--al-red-bg); color: var(--al-red); }
.al-mini-tag[data-tint="amber"] { background: var(--al-amber-bg); color: var(--al-amber); }
.al-mini-tag[data-tint="purple"] { background: var(--al-purple-bg); color: var(--al-purple); }
.al-mini-tag[data-tint="indigo"] { background: var(--al-indigo-bg); color: var(--al-indigo); }
.al-mini-tag[data-tint="green"] { background: var(--al-green-bg); color: var(--al-green); }
.al-feed-empty { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 34px 18px 36px; color: var(--al-faint); font-size: 11.5px; line-height: 1.5; text-align: center; }
.al-feed-empty .al-icon { width: 22px; height: 22px; margin-bottom: 4px; color: var(--al-faint); opacity: .7; }
.al-feed-empty strong { color: var(--al-muted); font-weight: 600; }

.al-side { display: flex; flex-direction: column; gap: 17px; min-width: 0; }
.al-side .al-panel-head { padding: 16px 16px 10px; }
.al-error-list { display: flex; flex-direction: column; gap: 8px; max-height: 310px; overflow-y: auto; padding: 0 10px 12px; scrollbar-width: thin; scrollbar-color: var(--al-line-strong) transparent; }
.al-error-card { display: grid; grid-template-columns: 24px minmax(0, 1fr); gap: 9px; padding: 10px 10px 9px; border: 1px solid var(--al-line); border-radius: 12px; background: var(--al-card-bg); }
.al-error-card.is-active { border-color: var(--al-red); background: var(--al-red-bg); }
.al-error-icon { display: grid; place-items: center; width: 24px; height: 24px; border: 1px solid var(--al-line); border-radius: 8px; background: var(--al-card-bg); color: var(--al-red); }
.al-error-icon .al-icon { width: 13px; height: 13px; }
.al-error-card.is-active .al-error-icon { border-color: var(--al-red); background: var(--al-red-bg); }
.al-error-main { min-width: 0; }
.al-error-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.al-error-title { color: var(--al-text); font-size: 11.5px; font-weight: 640; line-height: 1.4; overflow-wrap: anywhere; }
.al-status-chip { display: inline-flex; align-items: center; flex: 0 0 auto; min-height: 19px; padding: 1px 5px; border-radius: 5px; font-size: 9px; font-weight: 700; letter-spacing: .06em; line-height: 1.4; text-transform: uppercase; white-space: nowrap; }
.al-status-chip[data-tone="active"] { background: var(--al-red-bg); color: var(--al-red); }
.al-status-chip[data-tone="recorded"] { background: var(--al-card-bg-strong); color: var(--al-faint); }
.al-error-detail { margin: 2px 0 0; color: var(--al-muted); font-size: 11px; line-height: 1.5; overflow-wrap: anywhere; white-space: pre-wrap; }
.al-error-foot { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; margin-top: 5px; color: var(--al-faint); font-size: 10px; line-height: 1.4; }
.al-error-foot .al-dot { opacity: .45; }
.al-empty { padding: 5px 7px 15px; color: var(--al-faint); font-size: 11px; line-height: 1.55; }
.al-artifact-list { display: flex; flex-direction: column; gap: 1px; max-height: 252px; overflow-y: auto; padding: 0 8px 9px; scrollbar-width: thin; scrollbar-color: var(--al-line-strong) transparent; }
.al-artifact { display: flex; align-items: center; gap: 9px; padding: 6px 8px; border-radius: 9px; }
.al-artifact-icon { display: grid; place-items: center; width: 28px; height: 28px; flex: 0 0 auto; border: 1px solid var(--al-line); border-radius: 8px; background: var(--al-purple-bg); color: var(--al-purple); }
.al-artifact-icon .al-icon { width: 13px; height: 13px; }
.al-artifact-main { min-width: 0; flex: 1; }
.al-artifact-name { overflow: hidden; color: var(--al-text); font-size: 11.5px; font-weight: 600; line-height: 1.4; text-overflow: ellipsis; white-space: nowrap; }
.al-artifact-meta { overflow: hidden; margin-top: 1px; color: var(--al-faint); font-size: 10px; line-height: 1.4; text-overflow: ellipsis; white-space: nowrap; }
.al-artifact-tag { flex: 0 0 auto; padding: 1px 5px; border-radius: 5px; background: var(--al-blue-bg); color: var(--al-blue); font-size: 9px; font-weight: 700; letter-spacing: .055em; text-transform: uppercase; }

.al-footer { margin-top: 16px; color: var(--al-faint); font-size: 10.5px; line-height: 1.55; text-align: center; overflow-wrap: anywhere; }
.al-footer code { font-family: var(--al-mono); font-size: 10px; color: var(--al-muted); }

@keyframes al-breathe { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .55; transform: scale(.82); } }
@keyframes al-ripple { 0% { opacity: .6; transform: scale(.75); } 100% { opacity: 0; transform: scale(2.2); } }
@keyframes al-shimmer { 100% { transform: translateX(100%); } }
@keyframes al-slide { from { transform: translateX(0); } to { transform: translateX(190%); } }
@keyframes al-ring-spin { to { stroke-dashoffset: -100; } }
@keyframes al-blink { 50% { opacity: 0; } }

@media (max-width: 1120px) {
  .al-hero { grid-template-columns: minmax(0, 1.25fr) minmax(350px, .9fr); gap: 19px; }
  .al-workspace { grid-template-columns: 312px minmax(0, 1fr); }
}
@media (max-width: 1020px) {
  .al-workspace {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: "now" "plan" "lower";
  }
  .al-plan { position: static; }
  .al-plan-body { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 18px; align-items: start; }
  .al-phase::before { display: none; }
  .al-plan-foot { grid-column: 1 / -1; }
  .al-lower { grid-template-columns: minmax(0, 1fr); }
  .al-side { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; }
}
@media (max-width: 880px) {
  .al-hero { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .al-hero-progress { padding-left: 0; }
  .al-stats { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
@media (max-width: 720px) {
  .al-topbar { padding: 0 15px; }
  .al-main { padding: 14px 13px 24px; }
  .al-hero { padding: 18px; }
  .al-hero-lead { align-items: flex-start; gap: 14px; }
  .al-ring { width: 88px; height: 88px; }
  .al-ring-num { font-size: 21px; }
  .al-hero-title { font-size: 21px; }
  .al-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .al-plan-body { grid-template-columns: minmax(0, 1fr); }
  .al-side { grid-template-columns: minmax(0, 1fr); }
  .al-now { padding: 16px; }
  .al-now-title { font-size: 17px; }
  .al-now-head { flex-wrap: wrap; }
  .al-badges { justify-content: flex-start; padding-top: 0; }
  .al-feed-head { padding: 15px 12px 11px 15px; }
  .al-feed-body { padding-left: 15px; }
  .al-error-row { flex-wrap: wrap; gap: 4px; }
  .al-panel-head { padding: 15px 15px 10px; }
}
@media (max-width: 460px) {
  .al-brand-tag { display: none; }
  .al-top-meta { font-size: 10.5px; }
  .al-hero-status { font-size: 10.5px; }
  .al-hero-sub { font-size: 11.5px; }
  .al-term-body { font-size: 11.5px; }
  .al-now-title { font-size: 16px; }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .001ms !important; animation-iteration-count: 1 !important; transition-duration: .001ms !important; }
}
`;

function liveDashboardRuntime() {
  "use strict";

  const root = document.getElementById("al-app");
  const dataElement = document.getElementById("agent-live-dashboard-data");
  if (!root || !dataElement) return;

  let data;
  try {
    data = JSON.parse(dataElement.textContent || "null");
  } catch (_error) {
    data = null;
  }
  if (!data) return;

  let filter = "all";
  let previousTurn = data.turn;
  const expanded = new Set();
  const manuallyCollapsed = new Set();
  const live = document.createElement("div");
  live.className = "al-sr-only";
  live.setAttribute("aria-live", "polite");
  live.setAttribute("aria-atomic", "true");
  document.body.appendChild(live);
  let lastAnnouncement = "";

  const SVG_PATHS = {
    check: '<path d="M20 6 9 17l-5-5"/>',
    alert: '<path d="M10.3 3.6 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    flag: '<path d="M4 22V4M4 4h12l-2 5 2 5H4"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    terminal: '<path d="m4 17 6-5-6-5M12 19h8"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    run: '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>',
    plan: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
    done: '<path d="M20 6 9 17l-5-5"/>',
    note: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/>',
    tool: '<path d="M14.7 6.3a4 4 0 0 0-5 5L3 18l3 3 6.7-6.7a4 4 0 0 0 5-5l-2.3 2.3-2-2z"/>'
  };

  function esc(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function icon(name, className) {
    return `<svg class="${className || "al-icon"}" viewBox="0 0 24 24" aria-hidden="true">${SVG_PATHS[name] || ""}</svg>`;
  }

  function formatClock(totalSeconds) {
    const seconds = Math.max(0, Math.floor(totalSeconds || 0));
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
  }

  function formatTime(timestamp) {
    if (!Number.isFinite(timestamp)) return "";
    return new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  }

  function formatTokens(tokens) {
    const value = Number(tokens) || 0;
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}m`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
    return String(Math.round(value));
  }

  function basename(value) {
    const text = String(value || "");
    const at = Math.max(text.lastIndexOf("/"), text.lastIndexOf("\\"));
    return at === -1 ? text : text.slice(at + 1);
  }

  function elapsedSeconds() {
    if (data.status === "running") {
      return Math.max(0, Math.floor((Date.now() - data.startedAt) / 1000));
    }
    if (data.endedAt && data.startedAt) {
      return Math.max(0, Math.floor((data.endedAt - data.startedAt) / 1000));
    }
    return Math.max(0, Number(data.elapsedSeconds) || 0);
  }

  function phaseStatusLabel(status) {
    return status === "done" ? "Done" : status === "active" ? "Active" : status === "pending" ? "Queued" : "Removed";
  }

  function initializePhases(reset) {
    const active = data.phases.filter((phase) => phase.status === "active").map((phase) => phase.id);
    if (reset) {
      expanded.clear();
      manuallyCollapsed.clear();
    }
    for (const id of active) {
      if (!manuallyCollapsed.has(id)) expanded.add(id);
    }
    if (reset && active.length === 0) {
      const withSteps = [...data.phases].reverse().find((phase) => phase.steps.length > 0);
      if (withSteps) expanded.add(withSteps.id);
    }
  }

  function activityMatches(item) {
    if (filter === "errors") return item.kind === "error" || item.status === "error";
    if (filter === "files") return item.kind === "file";
    return true;
  }

  function activityIcon(item) {
    if (item.kind === "run") return "run";
    if (item.kind === "step") return item.status === "running" ? "run" : "check";
    if (item.kind === "plan") return "plan";
    if (item.kind === "file") return "file";
    if (item.kind === "error") return "alert";
    if (item.kind === "done") return "check";
    return "note";
  }

  function activityTag(item) {
    if (item.kind === "run") return { text: "Started", tint: "blue" };
    if (item.kind === "step") return item.status === "running" ? { text: "Running", tint: "blue" } : { text: "Step", tint: "teal" };
    if (item.kind === "plan") return { text: "Plan", tint: "indigo" };
    if (item.kind === "file") return { text: "File", tint: "purple" };
    if (item.kind === "error") return { text: "Error", tint: "red" };
    if (item.kind === "done") return { text: "Finished", tint: "green" };
    return { text: "Note", tint: "amber" };
  }

  function renderPhases() {
    if (!data.phases.length) {
      return `<div class="al-feed-empty al-phase-empty"><strong>Waiting for the first action</strong><span>The roadmap fills in as the agent works.</span></div>`;
    }
    return data.phases.map((phase, index) => {
      const open = expanded.has(phase.id);
      const meta = [];
      if (phase.stepCount === 0) {
        meta.push(
          phase.status === "done"
            ? "Plan item complete"
            : phase.status === "active"
              ? "Active · no tool calls yet"
              : phase.status === "pending"
                ? "Not started"
                : "Removed from plan"
        );
      } else {
        meta.push(`${phase.doneCount}/${phase.stepCount} steps`);
        if (phase.errorCount > 0) meta.push(`${phase.errorCount} error${phase.errorCount === 1 ? "" : "s"}`);
      }
      const marker = phase.status === "done"
        ? icon("check")
        : phase.status === "active"
          ? ""
          : phase.status === "removed"
            ? "–"
            : String(index + 1);
      let steps = "";
      if (open) {
        if (!phase.steps.length) {
          steps = `<div class="al-phase-empty">${phase.status === "pending" ? "Queued — no tool calls yet." : phase.status === "active" ? "Active — waiting for the first tool call in this phase." : phase.status === "removed" ? "Removed from the latest plan." : "No tool calls were recorded under this phase."}</div>`;
        } else {
          const rows = phase.steps.map((step) => {
            const dot = step.status === "done" ? icon("check") : step.status === "error" ? icon("alert") : "";
            const tag = step.status === "running"
              ? `<span class="al-step-tag" data-tone="now">Now</span>`
              : step.status === "error"
                ? `<span class="al-step-tag" data-tone="error">Error</span>`
                : "";
            return `<div class="al-step" data-status="${esc(step.status)}" title="${esc(step.command || step.title)}">
              <span class="al-step-dot">${dot}</span>
              <span class="al-step-title">${esc(step.title)}</span>
              ${tag}
            </div>`;
          }).join("");
          steps = `<div class="al-phase-steps">${rows}${phase.truncated ? `<div class="al-phase-more">Showing the latest ${phase.steps.length} of ${phase.stepCount} tool calls.</div>` : ""}</div>`;
        }
      }
      return `<div class="al-phase ${open ? "is-open" : ""}${phase.errorCount ? " has-errors" : ""}" data-status="${esc(phase.status)}">
        <span class="al-phase-marker" aria-hidden="true">${marker}</span>
        <div class="al-phase-content">
          <button class="al-phase-head" type="button" data-al-phase="${index}" aria-expanded="${open}">
            <span class="al-phase-label">
              <span class="al-phase-name">${esc(phase.title)}</span>
              <span class="al-phase-meta">${esc(meta.join(" · "))}</span>
            </span>
            <span class="al-phase-side">
              <span class="al-phase-status">${phaseStatusLabel(phase.status)}</span>
              ${icon("chevron", "al-icon al-phase-chevron")}
            </span>
          </button>
          ${steps}
        </div>
      </div>`;
    }).join("");
  }

  function renderActivity() {
    const counts = {
      all: data.activity.length,
      errors: data.activity.filter((item) => item.kind === "error" || item.status === "error").length,
      files: data.activity.filter((item) => item.kind === "file").length
    };
    const items = data.activity.filter(activityMatches);
    const filters = `<div class="al-filters" role="group" aria-label="Filter activity">
      ${["all", "errors", "files"].map((value) => `<button class="al-filter ${filter === value ? "is-active" : ""}" type="button" data-al-filter="${value}" aria-pressed="${filter === value}">${value === "all" ? "All" : value === "errors" ? "Errors" : "Files"} <span class="al-filter-count">${counts[value]}</span></button>`).join("")}
    </div>`;
    let body;
    if (!items.length) {
      const title = filter === "errors" ? "No failed tool calls so far" : filter === "files" ? "No files touched yet" : "No activity yet";
      body = `<div class="al-feed-empty">${icon("activity")}<strong>${title}</strong><span>The stream will add updates here as the run continues.</span></div>`;
    } else {
      body = items.map((item) => {
        const tag = activityTag(item);
        return `<article class="al-event" data-kind="${esc(item.kind)}"${item.status ? ` data-status="${esc(item.status)}"` : ""}>
          <span class="al-event-icon" aria-hidden="true">${icon(activityIcon(item))}</span>
          <div class="al-event-main">
            <div class="al-event-top">
              <span class="al-event-title">${esc(item.title)}</span>
              <time class="al-event-time">${esc(formatTime(item.time))}</time>
            </div>
            ${item.detail ? `<div class="al-event-detail">${esc(item.detail)}</div>` : ""}
            <div class="al-event-tags"><span class="al-mini-tag" data-tint="${tag.tint}">${tag.text}</span></div>
          </div>
        </article>`;
      }).join("");
    }
    return `<section class="al-panel al-feed" aria-labelledby="al-feed-title">
      <div class="al-feed-head">
        <div>
          <h2 class="al-panel-title" id="al-feed-title"><span class="al-title-icon" data-tint="blue">${icon("activity")}</span>Activity</h2>
          <div class="al-panel-meta">Newest first · ${items.length} update${items.length === 1 ? "" : "s"}</div>
        </div>
        ${filters}
      </div>
      <div class="al-feed-body" id="al-feed-body">${body}</div>
    </section>`;
  }

  function renderErrors() {
    const active = data.errors.filter((error) => error.active).length;
    const badgeTone = active > 0 ? "danger" : data.errors.length ? "" : "good";
    const badgeText = active > 0 ? `${active} active` : data.errors.length ? `${data.errors.length} total` : "None";
    const meta = data.errors.length
      ? `${data.errors.length} failed call${data.errors.length === 1 ? "" : "s"} in this turn`
      : "No failed calls in this turn";
    const cards = data.errors.length
      ? data.errors.map((error) => {
          const foot = [error.tool || "tool", error.time ? formatTime(error.time) : ""].filter(Boolean);
          return `<article class="al-error-card ${error.active ? "is-active" : ""}">
            <span class="al-error-icon" aria-hidden="true">${icon("alert")}</span>
            <div class="al-error-main">
              <div class="al-error-row">
                <span class="al-error-title">${esc(error.title)}</span>
                <span class="al-status-chip" data-tone="${error.active ? "active" : "recorded"}">${error.active ? "Needs attention" : "Recorded"}</span>
              </div>
              <p class="al-error-detail">${esc(error.detail)}</p>
              <div class="al-error-foot">${foot.map((bit) => `<span>${esc(bit)}</span>`).join('<span class="al-dot">·</span>')}</div>
            </div>
          </article>`;
        }).join("")
      : `<div class="al-empty">No failed tool calls in this run. A successful command can still print errors of its own; its output stays in Activity.</div>`;
    return `<section class="al-panel al-errors" aria-labelledby="al-errors-title">
      <div class="al-panel-head">
        <div>
          <h2 class="al-panel-title" id="al-errors-title"><span class="al-title-icon" data-tint="red">${icon("alert")}</span>Errors</h2>
          <div class="al-panel-meta">${meta}</div>
        </div>
        <span class="al-pill" data-tone="${badgeTone}">${badgeText}</span>
      </div>
      <div class="al-error-list">${cards}</div>
    </section>`;
  }

  function renderArtifacts() {
    const actionLabel = (action) => action === "add" ? "Created" : action === "delete" ? "Deleted" : action === "deliver" ? "Delivered" : "Updated";
    const items = data.artifacts.length
      ? data.artifacts.map((artifact) => {
          const isDashboard = artifact.name === data.file.name;
          const detail = artifact.description || actionLabel(artifact.action);
          return `<div class="al-artifact" title="${esc(artifact.path)}">
            <span class="al-artifact-icon" aria-hidden="true">${icon("file")}</span>
            <div class="al-artifact-main">
              <div class="al-artifact-name">${esc(artifact.name)}</div>
              <div class="al-artifact-meta">${esc(detail)}${artifact.time ? ` · ${esc(formatTime(artifact.time))}` : ""}</div>
            </div>
            ${isDashboard ? `<span class="al-artifact-tag">dashboard</span>` : ""}
          </div>`;
        }).join("")
      : `<div class="al-empty">No files were written or delivered in this turn.</div>`;
    return `<section class="al-panel al-artifacts" aria-labelledby="al-artifacts-title">
      <div class="al-panel-head">
        <div>
          <h2 class="al-panel-title" id="al-artifacts-title"><span class="al-title-icon" data-tint="purple">${icon("file")}</span>Artifacts</h2>
          <div class="al-panel-meta">Files produced or delivered by this turn</div>
        </div>
        <span class="al-pill">${data.artifacts.length} file${data.artifacts.length === 1 ? "" : "s"}</span>
      </div>
      <div class="al-artifact-list">${items}</div>
    </section>`;
  }

  function renderTerminal() {
    const current = data.current;
    const lines = Array.isArray(current.lines) ? current.lines : [];
    let lineMarkup = "";
    if (lines.length) {
      lineMarkup = lines.map((line) => {
        const tone = /^(✓|passed|ok\b)/i.test(line) ? "good" : /^(error|failed|✗|!)/i.test(line) ? "bad" : "";
        return `<div class="al-term-line"${tone ? ` data-tone="${tone}"` : ""}>${esc(line)}</div>`;
      }).join("");
    } else if (data.status === "running") {
      lineMarkup = `<div class="al-term-line" data-tone="muted">Waiting for output…</div>`;
    } else {
      lineMarkup = `<div class="al-term-line" data-tone="muted">No output was captured for this step.</div>`;
    }
    const cursorTone = data.statusTone === "error" ? "error" : data.statusTone === "stopped" ? "stopped" : "";
    const cursor = data.status === "running" ? `<span class="al-term-cursor"${cursorTone ? ` data-tone="${cursorTone}"` : ""} aria-hidden="true"></span>` : "";
    return `<div class="al-terminal">
      <div class="al-term-bar">
        <span class="al-term-dot"></span><span class="al-term-dot"></span><span class="al-term-dot"></span>
        <span class="al-term-title">${esc(data.status === "running" ? "live output" : "latest output")} · ${esc(current.tool || "agent")}</span>
      </div>
      <div class="al-term-body">
        ${current.command ? `<div class="al-term-cmd"><span class="al-prompt">$</span>${esc(current.command)}</div>` : ""}
        ${lineMarkup}${cursor}
      </div>
    </div>`;
  }

  function renderNow() {
    const current = data.current;
    const statusWord = data.status === "running" ? "Now running" : data.status === "complete" ? "Run complete" : data.status === "error" ? "Run failed" : "Run stopped";
    const eyebrow = `${statusWord}${data.status === "running" && data.agentStep > 0 ? ` · step ${data.agentStep}` : ""}`;
    const badgeTone = data.statusTone === "error" ? "error" : data.statusTone === "done" ? "done" : "live";
    const badgeText = data.statusTone === "error" ? "Error" : data.statusTone === "done" ? "Complete" : data.statusTone === "stopped" ? "Stopped" : "Live";
    const errorBadge = data.errors.length > 0
      ? `<span class="al-badge" data-tint="error">${data.errors.length} error${data.errors.length === 1 ? "" : "s"}</span>`
      : "";
    return `<section class="al-panel al-now" aria-labelledby="al-now-title">
      <div class="al-now-head">
        <div class="al-now-copy">
          <div class="al-eyebrow"><span class="al-now-dot" data-tone="${esc(data.statusTone)}"></span><span>${esc(eyebrow)}</span></div>
          <h2 class="al-now-title" id="al-now-title">${esc(current.title)}</h2>
          <p class="al-now-desc">${esc(current.detail)}</p>
        </div>
        <div class="al-badges">
          <span class="al-badge" data-tint="tool">${esc(current.tool || "agent")}</span>
          <span class="al-badge" data-tint="${badgeTone}">${badgeText}</span>
          ${errorBadge}
        </div>
      </div>
      ${renderTerminal()}
    </section>`;
  }

  function progressMeta() {
    if (data.progress === null || data.progress === undefined) {
      return {
        text: "—",
        label: data.status === "running" ? "working" : data.status === "failed" ? "failed" : data.status === "error" ? "failed" : "ended",
        indeterminate: data.status === "running"
      };
    }
    const pct = Math.max(0, Math.min(100, Math.round(data.progress * 100)));
    return { text: `${pct}%`, label: "complete", pct, indeterminate: false };
  }

  function render() {
    const scrollY = window.scrollY;
    const feed = document.getElementById("al-feed-body");
    const feedScroll = feed ? feed.scrollTop : 0;
    const activeElement = document.activeElement;
    let focusSelector = "";
    if (activeElement && root.contains(activeElement)) {
      if (activeElement.matches("[data-al-phase]")) {
        focusSelector = `[data-al-phase="${activeElement.getAttribute("data-al-phase")}"]`;
      } else if (activeElement.matches("[data-al-filter]")) {
        focusSelector = `[data-al-filter="${activeElement.getAttribute("data-al-filter")}"]`;
      }
    }
    const progress = progressMeta();
    const pctValue = progress.indeterminate ? 0 : progress.pct;
    const doneSteps = data.metrics.stepsDone;
    const totalSteps = data.metrics.stepsTotal;
    const duration = formatClock(elapsedSeconds());
    const hasPlan = Array.isArray(data.todos) && data.todos.length > 0;
    const planDone = hasPlan ? data.todos.filter((todo) => todo.status === "completed").length : 0;
    const ringLabel = hasPlan ? "plan progress" : progress.label;
    const heroNote = hasPlan
      ? `${planDone} of ${data.todos.length} plan item${data.todos.length === 1 ? "" : "s"} complete`
      : `${doneSteps} of ${totalSteps} tool calls complete`;
    const progressTitle = hasPlan ? "Overall plan progress" : "Overall task progress";
    const overallClass = progress.indeterminate
      ? data.status === "running" ? "is-indeterminate" : "is-idle"
      : progress.pct >= 100 ? "is-done" : "";

    root.innerHTML = `
      <header class="al-topbar">
        <div class="al-brand">
          <div class="al-logo" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 7h14M5 12h9M5 17h5"/></svg></div>
          <span class="al-brand-name">dsh</span>
          <span class="al-brand-tag">Live dashboard</span>
        </div>
        <div class="al-top-meta">
          <span class="al-top-dot" data-tone="${esc(data.statusTone)}"></span>
          <span><b>${data.status === "running" ? "Live snapshot" : "Final snapshot"}</b></span>
          <span>· updated ${esc(formatTime(data.updatedAt))}</span>
        </div>
      </header>
      <main class="al-main">
        <section class="al-panel al-hero" aria-labelledby="al-hero-title">
          <div class="al-hero-main">
            <div class="al-hero-lead">
              <div class="al-ring ${progress.indeterminate ? "is-indeterminate" : ""}" role="img" aria-label="${esc(progressTitle)}: ${esc(progress.text)}">
                <svg viewBox="0 0 112 112" aria-hidden="true">
                  <defs>
                    <linearGradient id="al-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stop-color="#5eead4"/><stop offset="55%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#818cf8"/>
                    </linearGradient>
                  </defs>
                  <circle class="al-ring-track" cx="56" cy="56" r="46"/>
                  <circle class="al-ring-value" cx="56" cy="56" r="46" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${progress.indeterminate ? 0 : 100 - pctValue}"/>
                </svg>
                <div class="al-ring-text">
                  <span class="al-ring-num">${progress.text}</span>
                  <span class="al-ring-label">${ringLabel}</span>
                </div>
              </div>
              <div class="al-hero-copy">
                <div class="al-hero-status" data-tone="${esc(data.statusTone)}">
                  <span class="al-status-dot"></span>
                  <span>${esc(data.statusText)}</span>
                  <span class="al-hero-mode">· ${esc(data.agentPreset)} preset</span>
                </div>
                <h1 class="al-hero-title" id="al-hero-title" title="${esc(data.title)}">${esc(data.headline || data.title)}</h1>
                <p class="al-hero-sub">Turn ${esc(data.turn)} · Session ${esc(data.sessionShort)} · ${esc(data.phaseLabel)}</p>
              </div>
            </div>
            <div class="al-hero-progress">
              <div class="al-bar ${overallClass}" role="progressbar" aria-label="${esc(progressTitle)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress.indeterminate ? 0 : pctValue}">
                <div class="al-bar-fill" style="width:${progress.indeterminate ? 34 : pctValue}%"></div>
              </div>
              <span class="al-hero-note">${heroNote}</span>
            </div>
          </div>
          <div class="al-stats" aria-label="Task metrics">
            <div class="al-stat"><div class="al-stat-label">Elapsed</div><div class="al-stat-value" id="al-elapsed">${duration}</div></div>
            <div class="al-stat"><div class="al-stat-label">Calls</div><div class="al-stat-value">${doneSteps}<small> / ${totalSteps}</small></div></div>
            <div class="al-stat"><div class="al-stat-label">Files</div><div class="al-stat-value">${data.metrics.files}</div></div>
            <div class="al-stat"><div class="al-stat-label">Tokens</div><div class="al-stat-value">${formatTokens(data.metrics.tokens)}</div></div>
          </div>
        </section>
        <div class="al-workspace">
          <aside class="al-panel al-plan" aria-labelledby="al-plan-title">
            <div class="al-panel-head">
              <div>
                <h2 class="al-panel-title" id="al-plan-title"><span class="al-title-icon" data-tint="teal">${icon("flag")}</span>Roadmap</h2>
                <div class="al-panel-meta">${doneSteps} of ${totalSteps} tool calls complete</div>
              </div>
              <span class="al-pill">${data.phases.length} phase${data.phases.length === 1 ? "" : "s"}</span>
            </div>
            <div class="al-plan-body">${renderPhases()}</div>
            <div class="al-plan-foot">${icon("flag")}<span><strong>How to read this:</strong> the roadmap follows the agent's todo plan; calls outside a plan item are grouped under “Initial work” or “Other work”.</span></div>
          </aside>
          ${renderNow()}
          <div class="al-lower">
            ${renderActivity()}
            <div class="al-side">
              ${renderErrors()}
              ${renderArtifacts()}
            </div>
          </div>
        </div>
        <footer class="al-footer">Generated by <strong>agent-live-dashboard</strong> · <code>${esc(data.file.name)}</code> · updated ${esc(formatTime(data.updatedAt))} · updates live in the DSH side panel.</footer>
      </main>`;

    if (feedScroll > 0) {
      const nextFeed = document.getElementById("al-feed-body");
      if (nextFeed) nextFeed.scrollTop = feedScroll;
    }
    if (scrollY > 0) window.scrollTo(0, scrollY);
    if (focusSelector) {
      const nextFocus = root.querySelector(focusSelector);
      if (nextFocus) nextFocus.focus({ preventScroll: true });
    }

    const signature = [data.status, data.phaseLabel, doneSteps, data.errors.length, data.title].join("|");
    if (signature !== lastAnnouncement) {
      lastAnnouncement = signature;
      const callWord = totalSteps === 1 ? "tool call" : "tool calls";
      const errorText = data.errors.length > 0
        ? ` ${data.errors.length} failed tool call${data.errors.length === 1 ? "" : "s"}.`
        : "";
      live.textContent = `${data.statusText}. ${data.phaseLabel}. ${doneSteps} of ${totalSteps} ${callWord} complete.${errorText}`;
    }
  }

  function updateClock() {
    const element = document.getElementById("al-elapsed");
    if (element) element.textContent = formatClock(elapsedSeconds());
  }

  root.addEventListener("click", (event) => {
    const phaseButton = event.target.closest("[data-al-phase]");
    if (phaseButton) {
      const index = Number(phaseButton.getAttribute("data-al-phase"));
      const phase = data.phases[index];
      if (!phase) return;
      if (expanded.has(phase.id)) {
        expanded.delete(phase.id);
        manuallyCollapsed.add(phase.id);
      } else {
        expanded.add(phase.id);
        manuallyCollapsed.delete(phase.id);
      }
      render();
      return;
    }
    const filterButton = event.target.closest("[data-al-filter]");
    if (filterButton) {
      const next = filterButton.getAttribute("data-al-filter");
      if (next && next !== filter) {
        filter = next;
        render();
      }
    }
  });

  window.addEventListener("message", (event) => {
    const message = event.data;
    if (!message || typeof message !== "object") return;
    if (message.type === "agent-live-dashboard:theme") {
      if (message.theme === "light" || message.theme === "dark") {
        document.documentElement.dataset.theme = message.theme;
      }
      return;
    }
    if (message.type === "agent-live-dashboard:frame") {
      if (message.embedded === true) document.documentElement.dataset.embedded = "true";
      return;
    }
    if (message.type === "agent-live-dashboard:update" && message.data && typeof message.data === "object") {
      if (message.embedded === true) document.documentElement.dataset.embedded = "true";
      const next = message.data;
      const newTurn = next.turn !== previousTurn;
      data = next;
      previousTurn = next.turn;
      if (newTurn) {
        filter = "all";
        initializePhases(true);
      } else {
        initializePhases(false);
      }
      render();
    }
  });

  initializePhases(true);
  render();
  window.setInterval(updateClock, 1000);
}

function safeJson(value) {
  return JSON.stringify(value)
    .replaceAll("<", "\\u003c")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
}

/**
 * Render a complete offline HTML document for a dashboard model.
 */
export function renderDashboardHtml(model) {
  const runtime = `(${liveDashboardRuntime.toString()})();`;
  const initialTheme = `(function(){try{document.documentElement.dataset.theme=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}catch(_e){}})();`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="dark light">
  <meta name="generator" content="agent-live-dashboard">
  <title>${escapeTitle(model.headline || model.title || "Agent live dashboard")}</title>
  <script>${initialTheme}</script>
  <style>${DASHBOARD_CSS}</style>
</head>
<body>
  <div class="al-app" id="al-app"></div>
  <script id="agent-live-dashboard-data" type="application/json">${safeJson(model)}</script>
  <script>${runtime}</script>
</body>
</html>
`;
}

function escapeTitle(value) {
  return String(value ?? "Agent live dashboard")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
