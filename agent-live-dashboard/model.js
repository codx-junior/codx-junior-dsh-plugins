/**
 * Pure, synchronous fold and presentation model for the live task dashboard.
 *
 * The Host projects each Session into this state. The state only contains
 * plain JSON so it can be checkpointed by the session projection cache.
 * Filesystem writes and delivery events are side effects owned by index.js.
 */

export const DASHBOARD_KEY = "agentLiveDashboard";
export const STATE_VERSION = 1;
export const CALL_ID_PREFIX = "agent-live-dashboard:";

export const LIMITS = Object.freeze({
  activity: 80,
  errors: 20,
  artifacts: 40,
  stepsPerPhase: 16,
  detailChars: 700,
  assistantChars: 1800,
  outputLines: 5,
  outputChars: 900
});

const STOPPED_REASONS = new Set(["aborted", "interrupted", "cancelled", "canceled"]);

function nowOf(event, fallback = 0) {
  return typeof event?.time === "number" ? event.time : fallback;
}

function cleanText(value) {
  if (typeof value !== "string") return "";
  return value
    .replace(/\u001b\[[0-?]*[ -/]*[@-~]/g, "")
    .replace(/\r\n?/g, "\n")
    .trim();
}

function oneLine(value, max = 160) {
  const text = cleanText(value).replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  return `${text.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}

function clipAtWord(value, max = 160) {
  const text = cleanText(value).replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const slice = text.slice(0, Math.max(0, max - 1));
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > 40 ? slice.slice(0, lastSpace) : slice;
  return `${cut.trimEnd()}…`;
}

function clipMultiline(value, max = LIMITS.detailChars) {
  const text = cleanText(value);
  if (text.length <= max) return text;
  return `${text.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}

function messageText(message) {
  const content = message?.content;
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content
    .filter((block) => block && block.type === "text" && typeof block.text === "string")
    .map((block) => block.text)
    .join("\n");
}

function outputLines(text, maxLines = LIMITS.outputLines, maxChars = LIMITS.outputChars) {
  const cleaned = cleanText(text);
  if (!cleaned) return [];
  const lines = cleaned.split("\n").map((line) => line.trimEnd()).filter((line) => line.length > 0);
  const selected = lines.slice(-maxLines);
  const output = [];
  let used = 0;
  for (let index = selected.length - 1; index >= 0; index -= 1) {
    const line = selected[index];
    if (used + line.length > maxChars && output.length > 0) break;
    output.unshift(line.length > maxChars ? `${line.slice(0, maxChars - 1)}…` : line);
    used += line.length;
  }
  return output;
}

function basename(value) {
  const text = String(value ?? "");
  const at = Math.max(text.lastIndexOf("/"), text.lastIndexOf("\\"));
  return at === -1 ? text : text.slice(at + 1);
}

function parseArguments(raw) {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) return raw;
  if (typeof raw !== "string" || raw.trim() === "") return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function firstString(...values) {
  for (const value of values) {
    if (typeof value === "string" && value.trim() !== "") return value;
  }
  return "";
}

function patchFiles(input) {
  if (typeof input !== "string" || input === "") return [];
  const files = [];
  const pattern = /^\*\*\* (Add|Update|Delete) File: (.+)$/gm;
  let match;
  while ((match = pattern.exec(input)) !== null) {
    files.push({
      path: match[2].trim(),
      action: match[1] === "Add" ? "add" : match[1] === "Delete" ? "delete" : "update"
    });
    if (files.length >= 60) break;
  }
  return files;
}

function presentFiles(args) {
  if (!Array.isArray(args.files)) return [];
  return args.files
    .filter((file) => file && typeof file.path === "string" && file.path.trim() !== "")
    .map((file) => ({
      path: file.path.trim(),
      action: "deliver",
      description: typeof file.description === "string" ? file.description : ""
    }))
    .slice(0, 30);
}

/**
 * Describe one tool call without retaining its complete arguments. Large patch
 * and file argument payloads never enter the projection state.
 */
export function describeCall(name, rawArguments) {
  const args = parseArguments(rawArguments);
  const description = firstString(args.description, args.summary, args.title);
  const path = firstString(args.file_path, args.path, args.filePath, args.target, args.filename);
  const command = firstString(args.command, args.script);
  const query = firstString(args.query, args.pattern);
  const url = firstString(args.url, args.href);
  const agentName = firstString(args.agent, args.agent_name, args.name);
  let files = [];
  let title = description;
  let displayCommand = "";

  switch (name) {
    case "bash":
    case "pwsh": {
      if (!title) title = command ? `Run: ${oneLine(command.split("\n")[0], 90)}` : "Run a command";
      displayCommand = command ? oneLine(command, 700) : "";
      break;
    }
    case "read":
    case "read_image": {
      const file = basename(path);
      if (!title) title = path ? `${name === "read_image" ? "View" : "Read"} ${file}` : "Read a file";
      displayCommand = path ? `${name} ${oneLine(path, 220)}` : "";
      break;
    }
    case "write":
    case "edit": {
      const file = basename(path);
      if (path) files = [{ path, action: name === "write" ? "write" : "update" }];
      if (!title) title = path ? `${name === "write" ? "Write" : "Edit"} ${file}` : `${name === "write" ? "Write" : "Edit"} a file`;
      displayCommand = path ? `${name} ${oneLine(path, 220)}` : "";
      break;
    }
    case "apply_patch": {
      files = patchFiles(args.input || args.patch || args.patchText);
      const names = files.map((file) => basename(file.path));
      if (!title) {
        title = names.length === 0
          ? "Apply patch"
          : names.length === 1
            ? `Edit ${names[0]}`
            : `Edit ${names[0]} +${names.length - 1} more`;
      }
      displayCommand = names.length === 0
        ? "apply_patch"
        : `apply_patch ${names.slice(0, 4).join(" ")}${names.length > 4 ? " …" : ""}`;
      break;
    }
    case "grep":
    case "glob": {
      if (!title) {
        title = query
          ? `${name === "grep" ? "Search" : "Find"} ${name === "grep" ? "for" : "files"} “${oneLine(query, 70)}”`
          : `${name === "grep" ? "Search" : "Find"} files`;
      }
      displayCommand = query ? `${name} ${oneLine(query, 220)}` : "";
      break;
    }
    case "web_search": {
      if (!title) title = query ? `Search the web for “${oneLine(query, 70)}”` : "Search the web";
      displayCommand = query ? `web_search ${oneLine(query, 220)}` : "";
      break;
    }
    case "web_fetch": {
      if (!title) title = url ? `Fetch ${oneLine(url, 80)}` : "Fetch a web page";
      displayCommand = url ? `web_fetch ${oneLine(url, 220)}` : "";
      break;
    }
    case "present": {
      files = presentFiles(args);
      if (!title) {
        const names = files.map((file) => basename(file.path));
        title = names.length === 0
          ? "Present files"
          : names.length === 1
            ? `Present ${names[0]}`
            : `Present ${names.length} files`;
      }
      displayCommand = files.length ? `present ${files.map((file) => basename(file.path)).slice(0, 4).join(" ")}` : "present";
      break;
    }
    case "send_message": {
      if (!title) title = agentName ? `Message ${agentName}` : "Message another agent";
      displayCommand = agentName ? `send_message ${agentName}` : "send_message";
      break;
    }
    case "todo_write": {
      if (!title) title = "Update plan";
      displayCommand = "todo_write";
      break;
    }
    default: {
      if (!title) {
        title = name
          .replace(/^mcp__/, "")
          .replaceAll("__", " · ")
          .replaceAll("_", " ");
        title = title ? `${title[0].toUpperCase()}${title.slice(1)}` : "Tool call";
      }
      displayCommand = firstString(command, path, query, url);
      if (displayCommand) displayCommand = oneLine(displayCommand, 400);
      break;
    }
  }

  // `present` files are recorded from the durable deliverables/presented
  // event instead, after the tool succeeds.
  if (name === "present") files = [];

  return {
    title: oneLine(title || name || "Tool call", 150),
    command: displayCommand,
    files
  };
}

function emptyTurnFields() {
  return {
    turn: 0,
    status: "idle",
    startedAt: 0,
    endedAt: 0,
    userPrompt: "",
    goal: "",
    agentStep: 0,
    tokens: 0,
    todos: [],
    phases: [],
    toolTotal: 0,
    toolDone: 0,
    toolErrors: 0,
    lastToolOutcome: null,
    activeErrorId: null,
    lastAssistantText: "",
    finalText: "",
    activity: [],
    errors: [],
    artifacts: [],
    delivered: false
  };
}

export function createInitialState(header, inheritedEventCount = 0) {
  return {
    version: STATE_VERSION,
    sessionId: header?.id ?? "",
    cwd: header?.cwd ?? "",
    agentPreset: header?.agentPreset ?? "",
    sessionTitle: "",
    baselineSeq: Number.isFinite(inheritedEventCount) ? inheritedEventCount : 0,
    eventSeq: 0,
    lastSeq: -1,
    updatedAt: 0,
    ...emptyTurnFields()
  };
}

/**
 * Validate the checkpoint shape. The projection cache calls this before
 * restoring a persisted state; stale states are rejected by stateVersion.
 */
export function validateDashboardState(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new TypeError("agent-live-dashboard: projected state must be an object");
  }
  if (value.version !== STATE_VERSION) {
    throw new TypeError("agent-live-dashboard: projected state version is unsupported");
  }
  if (typeof value.sessionId !== "string" || !Array.isArray(value.phases) || !Array.isArray(value.activity)) {
    throw new TypeError("agent-live-dashboard: projected state is malformed");
  }
  return value;
}

/**
 * Validate the browser-facing view.
 */
export function validateDashboardView(value) {
  if (value === null) return null;
  if (!value || typeof value !== "object" || typeof value.html !== "string" || !value.data) {
    throw new TypeError("agent-live-dashboard: projected view is malformed");
  }
  return value;
}

function todoId(content) {
  return `todo:${content}`;
}

function emptyPhase(id, title, kind) {
  return {
    id,
    title,
    kind,
    steps: [],
    totalSteps: 0,
    doneSteps: 0,
    errorCount: 0
  };
}

function ensureGeneralPhase(state) {
  let phase = state.phases.find((item) => item.id === "general");
  if (!phase) {
    phase = emptyPhase("general", state.todos.length ? "Initial work" : "Task work", "general");
    state.phases.unshift(phase);
  }
  if (phase.kind !== "general") phase.kind = "general";
  phase.title = state.todos.length ? "Initial work" : "Task work";
  return phase;
}

function ensureOtherPhase(state) {
  let phase = state.phases.find((item) => item.id === "other");
  if (!phase) {
    phase = emptyPhase("other", "Other work", "other");
    state.phases.push(phase);
  }
  phase.title = "Other work";
  return phase;
}

function phaseForCall(state) {
  const activeTodo = state.todos.find((todo) => todo.status === "in_progress");
  if (activeTodo) {
    let phase = state.phases.find((item) => item.id === todoId(activeTodo.content));
    if (!phase) {
      phase = emptyPhase(todoId(activeTodo.content), activeTodo.content, "todo");
      const otherIndex = state.phases.findIndex((item) => item.id === "other");
      if (otherIndex === -1) state.phases.push(phase);
      else state.phases.splice(otherIndex, 0, phase);
    }
    return phase;
  }
  if (state.todos.length > 0) return ensureOtherPhase(state);
  return ensureGeneralPhase(state);
}

function pushActivity(state, entry) {
  state.eventSeq += 1;
  state.activity.unshift({
    id: state.eventSeq,
    kind: entry.kind || "step",
    title: entry.title || "",
    detail: entry.detail || "",
    time: entry.time || 0,
    ...(entry.status ? { status: entry.status } : {}),
    ...(entry.callId ? { callId: entry.callId } : {}),
    ...(entry.tool ? { tool: entry.tool } : {})
  });
  if (state.activity.length > LIMITS.activity) {
    state.activity.length = LIMITS.activity;
  }
}

function removeActivityForCall(state, callId) {
  state.activity = state.activity.filter((entry) => entry.callId !== callId);
}

function upsertArtifact(state, artifact) {
  state.artifacts = state.artifacts.filter((item) => item.path !== artifact.path);
  state.artifacts.unshift(artifact);
  if (state.artifacts.length > LIMITS.artifacts) {
    state.artifacts.length = LIMITS.artifacts;
  }
}

function prunePhaseSteps(phase) {
  while (phase.steps.length > LIMITS.stepsPerPhase) {
    const index = phase.steps.findIndex((step) => step.status !== "running");
    if (index === -1) break;
    phase.steps.splice(index, 1);
  }
}

function findStep(state, callId) {
  for (const phase of state.phases) {
    const index = phase.steps.findIndex((step) => step.callId === callId);
    if (index !== -1) return { phase, step: phase.steps[index], index };
  }
  return undefined;
}

function latestRunningStep(state) {
  let latest;
  for (const phase of state.phases) {
    for (const step of phase.steps) {
      if (step.status === "running" && (!latest || step.time >= latest.time)) latest = step;
    }
  }
  return latest;
}

function errorMessageOf(reason) {
  if (reason && typeof reason === "object") {
    if (reason.error && typeof reason.error === "object") {
      return firstString(reason.error.message, reason.error.code, JSON.stringify(reason.error));
    }
    return firstString(reason.message, reason.kind, JSON.stringify(reason));
  }
  return String(reason ?? "");
}

function handleTurnStart(previous, event) {
  const state = structuredClone(previous);
  const priorSeq = state.eventSeq;
  const priorBaseline = state.baselineSeq;
  const session = {
    version: state.version,
    sessionId: state.sessionId,
    cwd: state.cwd,
    agentPreset: state.agentPreset,
    sessionTitle: state.sessionTitle,
    baselineSeq: priorBaseline,
    eventSeq: priorSeq,
    lastSeq: event.seq,
    updatedAt: nowOf(event, state.updatedAt),
    ...emptyTurnFields()
  };
  session.turn = Number.isInteger(event.data?.turn) ? event.data.turn : state.turn + 1;
  session.status = "running";
  session.startedAt = nowOf(event, previous.updatedAt);
  pushActivity(session, {
    kind: "run",
    status: "running",
    title: "Task started",
    detail: "Agentic run started",
    time: event.time
  });
  return session;
}

function handleUserMessage(state, event) {
  if (state.turn === 0 || state.status !== "running" || state.userPrompt) return state;
  const text = cleanText(messageText(event.data));
  if (!text) return state;
  const next = structuredClone(state);
  next.userPrompt = clipMultiline(text, 4000);
  next.updatedAt = nowOf(event, next.updatedAt);
  next.lastSeq = event.seq;
  return next;
}

function handleSessionTitle(state, event) {
  const title = typeof event.data?.title === "string" ? oneLine(event.data.title, 240) : "";
  if (!title || title === state.sessionTitle) return state;
  const next = structuredClone(state);
  next.sessionTitle = title;
  next.updatedAt = nowOf(event, next.updatedAt);
  next.lastSeq = event.seq;
  return next;
}

function handleGoal(state, event) {
  const objective = typeof event.data?.goal?.objective === "string" ? event.data.goal.objective : "";
  if (!objective || objective === state.goal) return state;
  const next = structuredClone(state);
  next.goal = clipMultiline(objective, 4000);
  next.updatedAt = nowOf(event, next.updatedAt);
  next.lastSeq = event.seq;
  return next;
}

function handleStepStart(state, event) {
  if (event.data?.turn !== state.turn) return state;
  const step = Number.isFinite(event.data?.step) ? event.data.step : state.agentStep;
  if (step === state.agentStep) return state;
  const next = structuredClone(state);
  next.agentStep = step;
  next.updatedAt = nowOf(event, next.updatedAt);
  next.lastSeq = event.seq;
  return next;
}

function handleTodoWrite(previous, event) {
  const incoming = Array.isArray(event.data?.todos) ? event.data.todos : [];
  const todos = incoming
    .filter((item) => item && typeof item.content === "string" && item.content.trim() !== "")
    .map((item) => ({
      content: oneLine(item.content, 400),
      status: item.status === "completed" || item.status === "in_progress" ? item.status : "pending"
    }));

  if (todos.length === incoming.length && JSON.stringify(todos) === JSON.stringify(previous.todos)) {
    return previous;
  }

  const state = structuredClone(previous);
  state.todos = todos;
  state.updatedAt = nowOf(event, state.updatedAt);
  state.lastSeq = event.seq;

  const existing = new Map(
    state.phases.filter((phase) => phase.kind === "todo").map((phase) => [phase.id, phase])
  );
  const ordered = [];
  const general = state.phases.find((phase) => phase.kind === "general");
  if (general) {
    if (general.totalSteps > 0 || general.steps.some((step) => step.status === "running")) {
      general.title = todos.length > 0 ? "Initial work" : "Task work";
      ordered.push(general);
    }
  }

  const used = new Set();
  for (const todo of todos) {
    const id = todoId(todo.content);
    let phase = existing.get(id);
    if (!phase) phase = emptyPhase(id, todo.content, "todo");
    phase.title = todo.content;
    ordered.push(phase);
    used.add(id);
  }

  for (const phase of existing.values()) {
    if (!used.has(phase.id) && (phase.totalSteps > 0 || phase.steps.some((step) => step.status === "running"))) {
      ordered.push(phase);
    }
  }

  const other = state.phases.find((phase) => phase.kind === "other");
  if (other) ordered.push(other);
  state.phases = ordered;

  const done = todos.filter((todo) => todo.status === "completed").length;
  const active = todos.find((todo) => todo.status === "in_progress");
  let detail;
  if (todos.length === 0) detail = "Plan cleared.";
  else if (done === todos.length) detail = "All plan items are complete.";
  else if (active) detail = `Now working on: ${oneLine(active.content, 120)}`;
  else detail = `${todos.length - done} of ${todos.length} plan items still open.`;

  pushActivity(state, {
    kind: "plan",
    title: `Plan updated · ${done}/${todos.length} done`,
    detail,
    time: event.time
  });
  return state;
}

function handleToolCall(previous, event) {
  const data = event.data || {};
  const name = typeof data.name === "string" && data.name ? data.name : "tool";
  if (name === "todo_write") return previous;
  if (Number.isFinite(data.turn) && data.turn !== previous.turn) return previous;

  const state = structuredClone(previous);
  const description = describeCall(name, data.arguments);
  const phase = phaseForCall(state);
  const callId = typeof data.callId === "string" && data.callId ? data.callId : `call-${event.seq}`;
  const step = {
    callId,
    title: description.title,
    tool: name,
    command: description.command,
    status: "running",
    time: nowOf(event, state.updatedAt),
    output: [],
    files: description.files,
    error: ""
  };
  phase.steps.push(step);
  phase.totalSteps += 1;
  prunePhaseSteps(phase);
  state.toolTotal += 1;
  state.updatedAt = nowOf(event, state.updatedAt);
  state.lastSeq = event.seq;

  pushActivity(state, {
    kind: "step",
    status: "running",
    title: `Running · ${step.title}`,
    detail: step.command || toolLabel(name),
    time: step.time,
    callId,
    tool: name
  });
  return state;
}

function addError(state, error) {
  const id = `err-${state.eventSeq + 1}`;
  state.errors.unshift({ id, ...error });
  if (state.errors.length > LIMITS.errors) state.errors.length = LIMITS.errors;
  return id;
}

function recordStepFiles(state, step, event) {
  if (!Array.isArray(step.files) || step.files.length === 0) return;
  const names = [];
  for (const file of step.files) {
    const path = String(file.path || "").trim();
    if (!path) continue;
    const action = file.action === "add" || file.action === "delete" || file.action === "deliver"
      ? file.action
      : file.action === "update" || file.action === "write"
        ? "update"
        : "update";
    upsertArtifact(state, {
      name: basename(path),
      path,
      action,
      description: typeof file.description === "string" ? oneLine(file.description, 160) : "",
      time: nowOf(event, state.updatedAt),
      callId: step.callId
    });
    names.push(basename(path));
  }
  if (names.length === 0) return;
  pushActivity(state, {
    kind: "file",
    title: names.length === 1 ? `File updated · ${names[0]}` : `Files updated · ${names.length}`,
    detail: names.slice(0, 6).join(", ") + (names.length > 6 ? " …" : ""),
    time: nowOf(event, state.updatedAt) + 1
  });
}

function handleToolResult(previous, event) {
  const data = event.data || {};
  const message = data.message || {};
  if (Number.isFinite(data.turn) && data.turn !== previous.turn) return previous;
  const callId = message.toolCallId || data.callId || "";
  if (!callId) return previous;
  const isError = message.isError === true;
  const text = cleanText(messageText(message));
  const found = findStep(previous, callId);

  if (!found) {
    if (!isError) {
      if (previous.lastToolOutcome === "success" && previous.activeErrorId === null) return previous;
      const next = structuredClone(previous);
      next.lastToolOutcome = "success";
      next.activeErrorId = null;
      next.updatedAt = nowOf(event, next.updatedAt);
      next.lastSeq = event.seq;
      return next;
    }
    const state = structuredClone(previous);
    state.toolErrors += 1;
    state.updatedAt = nowOf(event, state.updatedAt);
    state.lastSeq = event.seq;
    const errorId = addError(state, {
      title: "Tool call failed",
      detail: clipMultiline(text || "The tool returned an error.", LIMITS.detailChars),
      tool: "",
      stepTitle: "",
      time: nowOf(event, state.updatedAt),
      callId
    });
    state.activeErrorId = errorId;
    state.lastToolOutcome = "error";
    pushActivity(state, {
      kind: "error",
      title: "Error · Tool call failed",
      detail: oneLine(text || "The tool returned an error.", 260),
      time: nowOf(event, state.updatedAt),
      callId
    });
    return state;
  }

  const state = structuredClone(previous);
  const { phase, step } = findStep(state, callId);
  const stamp = nowOf(event, state.updatedAt);
  step.status = isError ? "error" : "done";
  step.time = stamp;
  step.output = outputLines(text);
  step.error = isError ? clipMultiline(text || "The tool returned an error.", LIMITS.detailChars) : "";
  phase.doneSteps += 1;
  state.toolDone += 1;
  state.lastToolOutcome = isError ? "error" : "success";
  state.updatedAt = stamp;
  state.lastSeq = event.seq;

  removeActivityForCall(state, callId);

  if (isError) {
    phase.errorCount += 1;
    state.toolErrors += 1;
    const errorId = addError(state, {
      title: step.title,
      detail: step.error,
      tool: step.tool,
      stepTitle: step.title,
      time: stamp,
      callId
    });
    state.activeErrorId = errorId;
    pushActivity(state, {
      kind: "error",
      status: "error",
      title: `Error · ${step.title}`,
      detail: oneLine(step.error || "The tool returned an error.", 300),
      time: stamp,
      callId,
      tool: step.tool
    });
  } else {
    state.activeErrorId = null;
    pushActivity(state, {
      kind: "step",
      status: "done",
      title: step.title,
      detail: oneLine(step.command || "Completed", 300),
      time: stamp,
      callId,
      tool: step.tool
    });
    recordStepFiles(state, step, event);
  }
  return state;
}

function handleDeliverables(previous, event) {
  const data = event.data || {};
  if (Number.isFinite(data.turn) && data.turn !== previous.turn) return previous;
  const files = Array.isArray(data.files) ? data.files : [];
  if (files.length === 0) return previous;

  const state = structuredClone(previous);
  const stamp = nowOf(event, state.updatedAt);
  state.updatedAt = stamp;
  state.lastSeq = event.seq;
  const ours = typeof data.callId === "string" && data.callId.startsWith(CALL_ID_PREFIX);
  if (ours) state.delivered = true;

  const names = [];
  for (const file of files) {
    if (!file || typeof file.path !== "string" || file.path.trim() === "") continue;
    const path = file.path.trim();
    upsertArtifact(state, {
      name: basename(path),
      path,
      action: "deliver",
      description: typeof file.description === "string" ? oneLine(file.description, 160) : "",
      time: stamp,
      callId: data.callId || ""
    });
    names.push(basename(path));
  }
  if (names.length > 0) {
    pushActivity(state, {
      kind: "file",
      title: ours
        ? `Live dashboard delivered · ${names[0]}`
        : names.length === 1
          ? `File delivered · ${names[0]}`
          : `Files delivered · ${names.length}`,
      detail: names.slice(0, 6).join(", ") + (names.length > 6 ? " …" : ""),
      time: stamp + 1
    });
  }
  return state;
}

function handleAssistantMessage(previous, event) {
  if (event.data?.turn !== previous.turn) return previous;
  const text = cleanText(messageText(event.data?.message));
  const usage = event.data?.usage;
  // `totalTokens` in DSH usage includes cache reads, which makes a long task
  // look like tens of millions of tokens. Count uncached input plus output and
  // fall back to `totalTokens` only for older usage records without the split.
  const tokens = Number.isFinite(usage?.inputTokens) || Number.isFinite(usage?.outputTokens)
    ? (Number(usage?.inputTokens) || 0) + (Number(usage?.outputTokens) || 0)
    : Number.isFinite(usage?.totalTokens) ? usage.totalTokens : 0;
  if (!text && !(tokens > 0)) return previous;

  const state = structuredClone(previous);
  state.updatedAt = nowOf(event, state.updatedAt);
  state.lastSeq = event.seq;
  if (tokens > 0) state.tokens += tokens;
  if (text) state.lastAssistantText = clipMultiline(text, LIMITS.assistantChars);
  return state;
}

function handleTurnEnd(previous, event) {
  if (event.data?.turn !== previous.turn) return previous;
  const reason = event.data?.reason || { kind: "completed" };
  const kind = typeof reason.kind === "string" ? reason.kind : "completed";
  const state = structuredClone(previous);
  const stamp = nowOf(event, state.updatedAt);
  const detailText = reason.kind === "error" ? errorMessageOf(reason) : "";
  const succeeded = kind === "completed";
  const stopped = STOPPED_REASONS.has(kind);
  const status = succeeded ? "complete" : stopped ? "stopped" : "error";
  state.status = status;
  state.endedAt = stamp;
  state.updatedAt = stamp;
  state.lastSeq = event.seq;
  state.activeErrorId = null;
  state.finalText = state.lastAssistantText;

  if (status === "error") {
    addError(state, {
      title: "Run failed",
      detail: clipMultiline(detailText || "The turn ended with an error.", LIMITS.detailChars),
      tool: "",
      stepTitle: "",
      time: stamp,
      callId: `turn-${state.turn}`
    });
    pushActivity(state, {
      kind: "error",
      title: "Run failed",
      detail: oneLine(detailText || "The turn ended with an error.", 300),
      time: stamp
    });
  } else if (succeeded) {
    pushActivity(state, {
      kind: "done",
      status: "done",
      title: "Run complete",
      detail: state.finalText
        ? oneLine(state.finalText, 260)
        : "The agent finished this task.",
      time: stamp
    });
  } else {
    pushActivity(state, {
      kind: "note",
      status: "done",
      title: kind === "aborted" ? "Run stopped" : kind === "interrupted" ? "Run interrupted" : "Run ended",
      detail: kind === "aborted"
        ? "Stopped before completion."
        : kind === "interrupted"
          ? "The run was interrupted before completion."
          : "The run ended before completion.",
      time: stamp
    });
  }
  return state;
}

/**
 * Fold one committed Session event. Unrelated events return the same state
 * reference so the projection registry performs no downstream work.
 */
export function applyEvent(state, event) {
  if (!event || typeof event.type !== "string") return state;
  if (Number.isFinite(state.baselineSeq) && Number.isFinite(event.seq) && event.seq < state.baselineSeq) {
    return state;
  }

  switch (event.type) {
    case "turn/start":
      return handleTurnStart(state, event);
    case "user/message":
      return handleUserMessage(state, event);
    case "session/title":
      return handleSessionTitle(state, event);
    case "goal/change":
      return handleGoal(state, event);
    case "step/start":
      return handleStepStart(state, event);
    case "todo/write":
      return handleTodoWrite(state, event);
    case "tool/call":
      return handleToolCall(state, event);
    case "tool/result":
      return handleToolResult(state, event);
    case "deliverables/presented":
      return handleDeliverables(state, event);
    case "assistant/message":
      return handleAssistantMessage(state, event);
    case "turn/end":
      return handleTurnEnd(state, event);
    default:
      return state;
  }
}

/**
 * Whether this turn has done enough agentic work to earn a dashboard.
 */
export function hasWork(state) {
  return state.toolTotal > 0 || state.todos.length > 0 || state.phases.some((phase) => phase.totalSteps > 0);
}

export function dashboardFileName(turn) {
  return `agent-live-dashboard-turn-${turn}.html`;
}

export function dashboardRelativePath(sessionId, turn) {
  return `.dsh/live-dashboards/${sessionId}/${dashboardFileName(turn)}`;
}

function phaseStatus(phase, state) {
  const running = phase.steps.some((step) => step.status === "running");
  if (phase.kind === "todo") {
    const todo = state.todos.find((item) => todoId(item.content) === phase.id);
    if (!todo) return "removed";
    if (running) return "active";
    if (todo.status === "completed") return "done";
    if (todo.status === "in_progress") return "active";
    return "pending";
  }
  if (phase.kind === "other") {
    return state.status === "running" ? "active" : "done";
  }
  if (running) return "active";
  if (state.todos.length > 0) return "done";
  if (state.status === "running") return "active";
  return "done";
}

function phaseTitle(phase, state) {
  if (phase.kind === "general") return state.todos.length > 0 ? "Initial work" : "Task work";
  if (phase.kind === "other") return "Other work";
  return phase.title;
}

function mapError(error, activeErrorId) {
  return {
    id: error.id,
    title: error.title,
    detail: error.detail,
    tool: error.tool || "",
    stepTitle: error.stepTitle || "",
    time: error.time,
    active: error.id === activeErrorId
  };
}

function mapStep(step) {
  const output = Array.isArray(step.output) ? step.output.slice(-LIMITS.outputLines) : [];
  return {
    id: step.callId,
    title: step.title,
    tool: step.tool,
    command: step.command,
    status: step.status,
    time: step.time,
    output,
    error: step.error || ""
  };
}

/**
 * Turn the projected state into the JSON model embedded in the generated HTML
 * and delivered to the right-sidebar tab.
 */
export function buildDashboardModel(state) {
  const phases = [];
  let totalSteps = 0;
  let doneSteps = 0;
  for (const phase of state.phases) {
    const title = phaseTitle(phase, state);
    if ((phase.kind === "general" || phase.kind === "other") && phase.totalSteps === 0) continue;
    if (phase.kind === "todo" && !state.todos.some((todo) => todoId(todo.content) === phase.id) && phase.totalSteps === 0) continue;
    const steps = phase.steps.map(mapStep);
    phases.push({
      id: phase.id,
      title,
      kind: phase.kind,
      status: phaseStatus(phase, state),
      steps,
      stepCount: phase.totalSteps,
      doneCount: phase.doneSteps,
      errorCount: phase.errorCount,
      truncated: phase.totalSteps > steps.length
    });
    totalSteps += phase.totalSteps;
    doneSteps += phase.doneSteps;
  }

  const completedTodos = state.todos.filter((todo) => todo.status === "completed").length;
  let progress = null;
  if (state.todos.length > 0) {
    progress = completedTodos / state.todos.length;
  } else if (state.status === "complete") {
    progress = 1;
  }

  const running = latestRunningStep(state);
  let current;
  if (running) {
    current = {
      kind: "tool",
      title: running.title,
      detail: `Running ${toolLabel(running.tool)}`,
      tool: running.tool,
      command: running.command,
      lines: [],
      stepId: running.callId
    };
  } else if (state.status === "running") {
    current = {
      kind: "thinking",
      title: "Working on the next step",
      detail: state.lastAssistantText
        ? oneLine(state.lastAssistantText, 260)
        : "The agent is deciding what to do next.",
      tool: "model",
      command: state.agentStep > 0 ? `agent step ${state.agentStep}` : "waiting for the next model step",
      lines: state.lastAssistantText
        ? outputLines(state.lastAssistantText, 4, 700)
        : ["Waiting for the model to choose the next action."],
      stepId: ""
    };
  } else if (state.status === "error") {
    current = {
      kind: "error",
      title: "Run failed",
      detail: state.finalText ? oneLine(state.finalText, 260) : "The turn ended with an error.",
      tool: "run",
      command: "run failed",
      lines: outputLines(state.finalText || (state.errors[0]?.detail ?? ""), 4, 700),
      stepId: ""
    };
  } else if (state.status === "stopped") {
    current = {
      kind: "stopped",
      title: "Run stopped",
      detail: state.finalText ? oneLine(state.finalText, 260) : "The run ended before completion.",
      tool: "run",
      command: "run stopped",
      lines: outputLines(state.finalText, 4, 700),
      stepId: ""
    };
  } else {
    current = {
      kind: "done",
      title: "Run complete",
      detail: state.finalText ? oneLine(state.finalText, 260) : "All work finished.",
      tool: "run",
      command: "run complete",
      lines: outputLines(state.finalText, 5, 800),
      stepId: ""
    };
  }

  const activePhase = phases.find((phase) => phase.status === "active");
  const statusText = state.status === "running"
    ? state.activeErrorId
      ? "Agent recovering from error"
      : "Agent working"
    : state.status === "complete"
      ? "Run complete"
      : state.status === "error"
        ? "Run failed"
        : state.status === "stopped"
          ? "Run stopped"
          : "Idle";
  const rawTitle = state.goal || state.userPrompt || state.sessionTitle || "Agent task";
  const title = clipAtWord(rawTitle, 150);
  const firstLine = cleanText(rawTitle).split("\n").find((line) => line.trim() !== "") || title;
  const fileName = dashboardFileName(state.turn);

  return {
    version: 1,
    sessionId: state.sessionId,
    sessionShort: state.sessionId.replace(/^session-/, "").slice(0, 8),
    agentPreset: state.agentPreset || "standard",
    turn: state.turn,
    title,
    headline: clipAtWord(firstLine, 96),
    status: state.status,
    statusText,
    statusTone: state.status === "error" || (state.status === "running" && state.activeErrorId)
      ? "error"
      : state.status === "stopped"
        ? "stopped"
        : state.status === "complete"
          ? "done"
          : "running",
    progress,
    startedAt: state.startedAt,
    endedAt: state.endedAt,
    updatedAt: state.updatedAt,
    elapsedSeconds: Math.max(0, Math.round(((state.endedAt || state.updatedAt) - state.startedAt) / 1000)),
    metrics: {
      stepsDone: doneSteps,
      stepsTotal: Math.max(totalSteps, state.toolTotal),
      files: state.artifacts.length,
      tokens: state.tokens
    },
    phaseLabel: activePhase
      ? activePhase.title
      : state.status === "running"
        ? phases.length === 0
          ? "Waiting for the first action"
          : "No plan item is marked in progress"
        : state.status === "complete"
          ? "All phases completed"
          : "Run ended",
    phases,
    current,
    activity: state.activity,
    errors: state.errors.map((error) => mapError(error, state.activeErrorId)),
    artifacts: state.artifacts,
    todos: state.todos,
    file: {
      name: fileName,
      path: dashboardRelativePath(state.sessionId, state.turn)
    },
    agentStep: state.agentStep,
    delivered: state.delivered
  };
}

function toolLabel(name) {
  return String(name || "tool").replaceAll("_", " ");
}
