/**
 * agent-live-dashboard — Host half.
 *
 * A Session projection folds each agent turn into a plain-JSON dashboard
 * model. Every committed change produces a browser view plus a self-contained
 * HTML artifact under the workspace. The artifact is presented as a delivery
 * and shown live in the right Sidebar by the Client half.
 */

import {
  CALL_ID_PREFIX,
  DASHBOARD_KEY,
  STATE_VERSION,
  applyEvent,
  buildDashboardModel,
  createInitialState,
  dashboardRelativePath,
  hasWork,
  validateDashboardState,
  validateDashboardView
} from "./model.js";
import { renderDashboardHtml } from "./template.js";

export const name = "agent-live-dashboard";
export const inject = ["sessionProjections", "fs", "workingDirectory", "agents", "systemPrompt"];

const DEFAULTS = Object.freeze({
  writeFiles: true,
  deliver: true,
  guidance: true,
  debounceMs: 160
});

const GUIDANCE = [
  "Live task dashboard: when a task has several steps and `todo_write` is available, keep the todo list current (one item in progress, completed items checked off).",
  "The dashboard uses that list as its roadmap; without it, the roadmap falls back to the work the agent actually did."
].join(" ");

function optionsFrom(config) {
  const input = config && typeof config === "object" ? config : {};
  const debounce = Number(input.debounceMs);
  return {
    writeFiles: input.writeFiles !== false,
    deliver: input.deliver !== false,
    guidance: input.guidance !== false,
    debounceMs: Number.isFinite(debounce) ? Math.min(5000, Math.max(0, debounce)) : DEFAULTS.debounceMs
  };
}

function buildView(state) {
  if (!state || !state.turn || !hasWork(state)) return null;
  const data = buildDashboardModel(state);
  return {
    hasWork: true,
    sessionId: state.sessionId,
    turn: state.turn,
    status: state.status,
    progress: data.progress,
    title: data.title,
    updatedAt: state.updatedAt,
    revision: state.lastSeq,
    data,
    html: renderDashboardHtml(data)
  };
}

const dashboardProjection = {
  key: DASHBOARD_KEY,
  stateVersion: STATE_VERSION,
  stateSchema: {
    parse: validateDashboardState,
    safeParse(value) {
      try {
        return { success: true, data: validateDashboardState(value) };
      } catch (error) {
        return { success: false, error };
      }
    }
  },
  init: (header, inheritedEventCount) => createInitialState(header, inheritedEventCount),
  apply: (state, event) => applyEvent(state, event),
  wire: {
    viewSchema: {
      parse: validateDashboardView,
      safeParse(value) {
        try {
          return { success: true, data: validateDashboardView(value) };
        } catch (error) {
          return { success: false, error };
        }
      }
    },
    view: (state) => buildView(state),
    summary: false
  }
};

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {{writeFiles?: boolean, deliver?: boolean, guidance?: boolean, debounceMs?: number}} [config]
 */
export async function apply(ctx, config) {
  const options = optionsFrom(config);
  const log = (message, error) => {
    if (error === undefined) ctx.logger?.warn?.(message);
    else ctx.logger?.warn?.(message, error);
  };

  const handle = await ctx.sessionProjections.register(dashboardProjection);

  if (options.guidance) {
    ctx.effect(
      () => ctx.systemPrompt.section({
        name: "agent-live-dashboard:roadmap",
        order: 121,
        text: GUIDANCE,
        retirement: "The agent-live-dashboard roadmap guidance no longer applies."
      }),
      "agent-live-dashboard: roadmap guidance"
    );
  }

  const pending = new Map();
  const queues = new Map();
  const deliveryStarted = new Set();

  function cwdFor(session) {
    try {
      const current = ctx.workingDirectory.get(session);
      if (typeof current === "string" && current !== "") return current;
    } catch {
      // Fall back to the Session's immutable creation directory.
    }
    return session.header?.cwd || process.cwd();
  }

  async function writeDashboard(session, view) {
    if (!options.writeFiles || !view || !view.data || !Number.isFinite(view.turn)) return;
    const cwd = cwdFor(session);
    const relativePath = dashboardRelativePath(session.id, view.turn);
    const target = await ctx.fs.resolve(relativePath, { cwd });
    await ctx.fs.writeText(target, view.html);

    if (!options.deliver || view.data.delivered) return;
    const deliveryKey = `${session.id}:${view.turn}`;
    if (deliveryStarted.has(deliveryKey)) return;
    deliveryStarted.add(deliveryKey);
    try {
      session.append("deliverables/presented", {
        turn: view.turn,
        callId: `${CALL_ID_PREFIX}${view.turn}`,
        files: [{
          path: ctx.fs.processPath(target),
          description: "Live task dashboard (self-contained HTML)"
        }]
      });
    } catch (error) {
      deliveryStarted.delete(deliveryKey);
      throw error;
    }
  }

  function enqueueWrite(session, view) {
    const existing = queues.get(session.id);
    const next = (existing || Promise.resolve())
      .then(() => writeDashboard(session, view))
      .catch((error) => {
        log("agent-live-dashboard: could not write the live dashboard", error);
      });
    queues.set(session.id, next);
    next.finally(() => {
      if (queues.get(session.id) === next) queues.delete(session.id);
    });
  }

  function scheduleWrite(session, view) {
    if (!view) return;
    const previous = pending.get(session.id);
    if (previous) clearTimeout(previous.timer);
    const timer = setTimeout(() => {
      pending.delete(session.id);
      enqueueWrite(session, view);
    }, options.debounceMs);
    pending.set(session.id, { session, view, timer });
  }

  ctx.effect(
    () => ctx.sessionProjections.onChanged((session, key, view) => {
      if (key !== DASHBOARD_KEY) return;
      if (view && view.hasWork) scheduleWrite(session, view);
    }),
    "agent-live-dashboard: projection changes"
  );

  ctx.effect(
    () => () => {
      for (const item of pending.values()) clearTimeout(item.timer);
      pending.clear();
    },
    "agent-live-dashboard: pending writes"
  );

  // A plugin can be installed in the middle of a running turn. Seed any live
  // agent whose projection already contains work; later events take over.
  for (const agent of ctx.agents.list()) {
    try {
      const view = buildView(handle.stateOf(agent.session));
      if (view) scheduleWrite(agent.session, view);
    } catch (error) {
      log("agent-live-dashboard: could not seed an active session", error);
    }
  }
}
