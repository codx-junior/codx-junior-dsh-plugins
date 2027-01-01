import test from "node:test";
import assert from "node:assert/strict";

import {
  DASHBOARD_KEY,
  STATE_VERSION,
  applyEvent,
  buildDashboardModel,
  createInitialState,
  dashboardRelativePath,
  hasWork,
  validateDashboardState,
  validateDashboardView
} from "../model.js";
import { renderDashboardHtml } from "../template.js";

const header = {
  id: "session-test-0001",
  cwd: "/tmp/agent-dashboard-test",
  agentPreset: "standard"
};

let clock = 1_000;
let seq = 0;

function event(type, data, extra = {}) {
  clock += 1;
  seq += 1;
  return { type, seq, time: clock, data, ...extra };
}

function toolCall(turn, step, callId, name, args) {
  return event("tool/call", {
    turn,
    step,
    callId,
    name,
    arguments: JSON.stringify(args)
  });
}

function toolResult(turn, callId, text, isError = false) {
  return event("tool/result", {
    turn,
    message: {
      role: "tool",
      toolCallId: callId,
      isError,
      content: [{ type: "text", text }]
    }
  });
}

function applyAll(state, events) {
  return events.reduce((current, next) => applyEvent(current, next), state);
}

test("folds a planned turn into a complete dashboard model", () => {
  seq = 0;
  clock = 1_000;
  let state = createInitialState(header, 0);
  assert.equal(state.version, STATE_VERSION);
  assert.equal(hasWork(state), false);

  const events = [
    event("turn/start", { turn: 1 }),
    event("user/message", { content: [{ type: "text", text: "Build a small thing" }] }),
    event("todo/write", {
      todos: [
        { content: "Inspect the workspace", status: "in_progress" },
        { content: "Write the result", status: "pending" }
      ]
    }),
    toolCall(1, 1, "call-1", "bash", { description: "List files", command: "ls -la" }),
    toolResult(1, "call-1", "one\ntwo"),
    toolCall(1, 2, "call-2", "apply_patch", {
      input: "*** Begin Patch\n*** Add File: notes.md\n+hello\n*** Update File: src/app.js\n-old\n+new\n*** End Patch"
    }),
    toolResult(1, "call-2", "Patched"),
    toolCall(1, 3, "call-3", "bash", { description: "Run tests", command: "npm test" }),
    toolResult(1, "call-3", "Error: test command failed", true)
  ];

  state = applyAll(state, events);
  assert.equal(hasWork(state), true);
  assert.equal(state.status, "running");
  assert.equal(state.userPrompt, "Build a small thing");
  assert.equal(state.toolTotal, 3);
  assert.equal(state.toolDone, 3);
  assert.equal(state.toolErrors, 1);
  assert.equal(state.errors.length, 1);
  assert.equal(state.artifacts.length, 2);
  assert.equal(state.lastToolOutcome, "error");
  assert.ok(state.activeErrorId);

  let model = buildDashboardModel(state);
  assert.equal(model.statusText, "Agent recovering from error");
  assert.equal(model.statusTone, "error");
  assert.equal(model.progress, 0);
  assert.equal(model.phases.length, 2);
  assert.equal(model.phases[0].status, "active");
  assert.equal(model.phases[0].steps.length, 3);
  assert.equal(model.phases[0].stepCount, 3);
  assert.equal(model.phases[0].errorCount, 1);
  assert.equal(model.errors[0].active, true);
  assert.equal(model.artifacts[0].name, "app.js");
  assert.equal(model.artifacts[1].action, "add");
  assert.equal(model.current.kind, "thinking");
  assert.equal(model.file.path, dashboardRelativePath(header.id, 1));

  // A successful call clears the attention state but keeps the recorded error.
  const recovery = applyAll(state, [
    toolCall(1, 4, "call-4", "bash", { description: "Re-run tests", command: "npm test" }),
    toolResult(1, "call-4", "ok"),
    event("todo/write", {
      todos: [
        { content: "Inspect the workspace", status: "completed" },
        { content: "Write the result", status: "in_progress" }
      ]
    }),
    toolCall(1, 5, "call-5", "write", { file_path: "result.md", content: "result" }),
    toolResult(1, "call-5", "Wrote result.md"),
    event("deliverables/presented", {
      turn: 1,
      callId: "agent-live-dashboard:1",
      files: [{ path: "/tmp/agent-dashboard-test/.dsh/live-dashboards/agent-live-dashboard-turn-1.html", description: "Live task dashboard (self-contained HTML)" }]
    }),
    event("todo/write", {
      todos: [
        { content: "Inspect the workspace", status: "completed" },
        { content: "Write the result", status: "completed" }
      ]
    }),
    event("assistant/message", {
      turn: 1,
      message: { content: [{ type: "text", text: "Done. The result is ready." }] },
      usage: { totalTokens: 999999, inputTokens: 12000, outputTokens: 345, cacheReadTokens: 987654 }
    }),
    event("turn/end", { turn: 1, reason: { kind: "completed" } })
  ]);

  model = buildDashboardModel(recovery);
  assert.equal(recovery.status, "complete");
  assert.equal(recovery.delivered, true);
  assert.equal(recovery.tokens, 12345);
  assert.equal(recovery.activeErrorId, null);
  assert.equal(model.statusText, "Run complete");
  assert.equal(model.statusTone, "done");
  assert.equal(model.progress, 1);
  assert.equal(model.phases.every((phase) => phase.status === "done"), true);
  assert.equal(model.errors.every((error) => error.active === false), true);
  assert.equal(model.current.kind, "done");
  assert.equal(model.current.lines[0], "Done. The result is ready.");
  assert.equal(model.file.name, "agent-live-dashboard-turn-1.html");
  assert.ok(model.artifacts.some((artifact) => artifact.name === "agent-live-dashboard-turn-1.html"));
  assert.equal(model.metrics.files, model.artifacts.length);
  assert.equal(model.metrics.stepsTotal, 5);
});

test("unplanned turns, unrelated events, and pure-chat turns behave coherently", () => {
  seq = 0;
  clock = 2_000;
  let state = createInitialState({ ...header, id: "session-test-0002" }, 0);
  state = applyAll(state, [
    event("turn/start", { turn: 1 }),
    event("user/message", { content: [{ type: "text", text: "Explain something" }] })
  ]);
  assert.equal(hasWork(state), false);

  const beforeUnknown = state;
  state = applyEvent(state, event("session/title", { title: "Explain something" }));
  assert.notEqual(state, beforeUnknown);
  assert.equal(hasWork(state), false);
  assert.equal(applyEvent(state, event("step/end", { turn: 1, step: 1 })), state);

  state = applyAll(state, [
    toolCall(1, 1, "call-a", "bash", { command: "echo hello" }),
    toolResult(1, "call-a", "hello")
  ]);
  let model = buildDashboardModel(state);
  assert.equal(model.progress, null);
  assert.equal(model.phases.length, 1);
  assert.equal(model.phases[0].title, "Task work");
  assert.equal(model.phases[0].status, "active");
  assert.equal(model.phases[0].steps[0].status, "done");
  assert.equal(model.current.kind, "thinking");

  state = applyEvent(state, event("turn/end", { turn: 1, reason: { kind: "completed" } }));
  model = buildDashboardModel(state);
  assert.equal(model.progress, 1);
  assert.equal(model.current.kind, "done");

  seq = 0;
  clock = 3_000;
  let chat = createInitialState({ ...header, id: "session-test-0003" }, 0);
  chat = applyAll(chat, [
    event("turn/start", { turn: 1 }),
    event("user/message", { content: [{ type: "text", text: "Just say hello" }] }),
    event("assistant/message", {
      turn: 1,
      message: { content: [{ type: "text", text: "Hello!" }] },
      usage: { totalTokens: 40 }
    }),
    event("turn/end", { turn: 1, reason: { kind: "completed" } })
  ]);
  assert.equal(hasWork(chat), false);
  assert.equal(chat.status, "complete");
});

test("inherit cut, turn reset, stopped turns, and unpaired errors are retained", () => {
  seq = 0;
  clock = 4_000;
  let state = createInitialState({ ...header, id: "session-test-0004" }, 2);
  const inherited = [
    { ...event("turn/start", { turn: 1 }), seq: 0 },
    { ...toolCall(1, 1, "old", "bash", { command: "old" }), seq: 1 }
  ];
  assert.equal(applyAll(state, inherited), state);
  assert.equal(state.turn, 0);
  state = applyAll(state, [
    { ...event("turn/start", { turn: 1 }), seq: 2 }
  ]);
  assert.equal(state.turn, 1);
  assert.equal(state.toolTotal, 0);

  state = applyAll(state, [
    event("user/message", { content: [{ type: "text", text: "First task" }] }),
    toolCall(1, 1, "c1", "bash", { description: "First call", command: "echo 1" }),
    toolResult(1, "c1", "1"),
    event("tool/result", { turn: 1, message: { toolCallId: "missing-call", isError: true, content: [{ type: "text", text: "Error: todo plan failed" }] } }),
    event("turn/end", { turn: 1, reason: { kind: "aborted", reason: { kind: "user" } } })
  ]);

  let model = buildDashboardModel(state);
  assert.equal(state.status, "stopped");
  assert.equal(state.errors.length, 1);
  assert.equal(state.errors[0].title, "Tool call failed");
  assert.equal(state.toolErrors, 1);
  assert.equal(model.statusText, "Run stopped");
  assert.equal(model.progress, null);
  assert.equal(model.current.kind, "stopped");

  const firstCallCount = state.toolTotal;
  state = applyAll(state, [
    event("turn/start", { turn: 2 }),
    event("user/message", { content: [{ type: "text", text: "Second task" }] }),
    toolCall(2, 1, "c2", "read", { file_path: "package.json" }),
    toolResult(2, "c2", "{}")
  ]);
  assert.equal(state.turn, 2);
  assert.equal(state.userPrompt, "Second task");
  assert.equal(state.toolTotal, 1);
  assert.equal(state.activity.some((item) => item.callId === "c1"), false);
  assert.equal(firstCallCount, 1);
});

test("generated HTML is self-contained, theme-aware, and escapes embedded data", () => {
  seq = 0;
  clock = 5_000;
  let state = createInitialState({ ...header, id: "session-test-0005" }, 0);
  const dangerous = "</script><script>globalThis.__xss = 1</script>";
  state = applyAll(state, [
    event("turn/start", { turn: 1 }),
    event("user/message", { content: [{ type: "text", text: "Check <b>markup</b>" }] }),
    toolCall(1, 1, "call-x", "bash", { description: dangerous, command: "echo '<tag>'" }),
    toolResult(1, "call-x", "ok")
  ]);
  const model = buildDashboardModel(state);
  const html = renderDashboardHtml(model);

  assert.match(html, /^<!DOCTYPE html>/);
  assert.match(html, /agent-live-dashboard-data/);
  assert.match(html, /agent-live-dashboard:update/);
  assert.match(html, /agent-live-dashboard:theme/);
  assert.match(html, /html\[data-theme="light"\]/);
  assert.match(html, /prefers-color-scheme: light/);
  assert.equal(html.includes("</script><script>globalThis.__xss"), false);
  assert.match(html, /\\u003c\/script>/);
  assert.match(html, /Check &lt;b&gt;markup&lt;\/b&gt;/);
  assert.equal(html.includes("https://"), false);
  assert.equal(html.includes("http://"), false);
});

test("schemas accept projected states and browser views, and reject malformed values", () => {
  const state = createInitialState(header, 0);
  assert.equal(validateDashboardState(state), state);
  assert.throws(() => validateDashboardState(null), TypeError);
  assert.throws(() => validateDashboardState({ ...state, version: 99 }), TypeError);
  assert.equal(validateDashboardView(null), null);
  assert.throws(() => validateDashboardView({ html: 1 }), TypeError);
  assert.equal(DASHBOARD_KEY, "agentLiveDashboard");
});
