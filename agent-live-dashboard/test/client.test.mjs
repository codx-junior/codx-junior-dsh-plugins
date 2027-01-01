import test from "node:test";
import assert from "node:assert/strict";

const modules = [];
const media = { matches: true };

globalThis.window = {
  __ModuleLoader__: {
    load(definition) {
      modules.push(definition);
    }
  },
  matchMedia: () => media
};

await import("../client.js");

const fakeReact = {
  createElement: (...args) => args,
  useEffect: () => {},
  useRef: (value) => ({ current: value }),
  useState: (value) => [value, () => {}]
};

test("client registers the Sidebar tab, title, dock, guide, and auto-opens once per working turn", () => {
  assert.equal(modules.length, 1);
  const definition = modules[0];
  assert.equal(definition.id, "@local/agent-live-dashboard");

  const result = definition.factory((name) => {
    assert.equal(name, "react");
    return fakeReact;
  });
  assert.deepEqual(result.inject, ["slots", "locale", "sidebarRight", "sidebarRightTabs", "sessions", "theme"]);

  const calls = {
    localeRegistered: false,
    tabType: undefined,
    slots: [],
    opened: [],
    view: null,
    sessionId: "session-client-test",
    mountListeners: [],
    projectionListeners: [],
    closeHandler: null,
    cleanups: []
  };

  const source = {
    getSnapshot: () => calls.view,
    subscribe: (listener) => {
      calls.projectionListeners.push(listener);
      return () => {
        const index = calls.projectionListeners.indexOf(listener);
        if (index !== -1) calls.projectionListeners.splice(index, 1);
      };
    }
  };

  const ctx = {
    locale: {
      register(namespace) {
        assert.equal(namespace, "agentLiveDashboard");
        calls.localeRegistered = true;
        return () => {};
      },
      bind() {
        assert.equal(calls.localeRegistered, true, "locale must be registered before bind()");
        return (key) => key;
      }
    },
    sidebarRightTabs: {
      register(tabType) {
        calls.tabType = tabType;
        return () => {};
      }
    },
    sidebarRight: {
      mounted: {
        getSnapshot: () => calls.sessionId,
        subscribe: (listener) => {
          calls.mountListeners.push(listener);
          return () => {
            const index = calls.mountListeners.indexOf(listener);
            if (index !== -1) calls.mountListeners.splice(index, 1);
          };
        }
      },
      openTabIn(sessionId, kind) {
        calls.opened.push({ sessionId, kind });
      },
      registerCloseHandler(kind, handler) {
        assert.equal(kind, "agent-live-dashboard");
        calls.closeHandler = handler;
        return () => {};
      }
    },
    sessions: {
      binding(sessionId) {
        if (sessionId !== calls.sessionId) return undefined;
        return {
          session: {
            projections: {
              faceOf(key) {
                assert.equal(key, "agentLiveDashboard");
                return source;
              }
            }
          }
        };
      }
    },
    slots: {
      inject(slot, callback) {
        callback();
      },
      register(options, component) {
        calls.slots.push({ options, component });
        return () => {};
      }
    },
    effect(effect, label) {
      const cleanup = effect();
      calls.cleanups.push({ cleanup, label });
      return cleanup;
    }
  };

  result.apply(ctx);

  assert.equal(calls.tabType.id, "@local/agent-live-dashboard");
  assert.equal(calls.tabType.kind, "agent-live-dashboard");
  assert.equal(calls.tabType.priority, "extension");
  assert.equal(calls.tabType.guide[0].id, "live-dashboard");
  assert.equal(calls.tabType.guide[0].order, 60);
  assert.equal(calls.tabType.title(), "title");

  const slotNames = calls.slots.map((entry) => entry.options.name);
  assert.deepEqual(slotNames, [
    "sidebar.right.pane.tab",
    "sidebar.right.pane.tab.title",
    "conversation.input.dock"
  ]);
  assert.equal(calls.slots[0].options.key, "@local/agent-live-dashboard");
  assert.equal(calls.slots[1].options.key, "@local/agent-live-dashboard");
  assert.equal(calls.slots[2].options.id, "@local/agent-live-dashboard");
  assert.equal(calls.slots[2].options.order, 30);

  // No work yet: no auto-open.
  assert.deepEqual(calls.opened, []);

  // First working view opens the tab once.
  calls.view = { hasWork: true, turn: 1, status: "running", data: { progress: 0.25 } };
  calls.projectionListeners[0]();
  assert.deepEqual(calls.opened, [{ sessionId: calls.sessionId, kind: "agent-live-dashboard" }]);

  // More events in the same turn must not steal the Sidebar back.
  calls.projectionListeners[0]();
  assert.equal(calls.opened.length, 1);

  // A new working turn opens it again.
  calls.view = { hasWork: true, turn: 2, status: "running", data: { progress: 0.1 } };
  calls.projectionListeners[0]();
  assert.equal(calls.opened.length, 2);

  // Closing the tab keeps it closed for the rest of that turn.
  calls.closeHandler(calls.sessionId, {});
  calls.projectionListeners[0]();
  assert.equal(calls.opened.length, 2);

  // A no-work turn does not open anything, but work in that turn does.
  calls.view = null;
  calls.projectionListeners[0]();
  calls.view = { hasWork: true, turn: 3, status: "running", data: { progress: 0 } };
  calls.projectionListeners[0]();
  assert.equal(calls.opened.length, 3);

  // Completed turns do not steal the Sidebar; they are available from the dock.
  calls.view = { hasWork: true, turn: 4, status: "complete", data: { progress: 1 } };
  calls.projectionListeners[0]();
  assert.equal(calls.opened.length, 3);

  // Narrow windows use the progress dock instead of taking over the screen,
  // but a later widening during the same running turn may still open it.
  media.matches = false;
  calls.view = { hasWork: true, turn: 5, status: "running", data: { progress: 0 } };
  calls.projectionListeners[0]();
  assert.equal(calls.opened.length, 3);
  media.matches = true;
  calls.projectionListeners[0]();
  assert.equal(calls.opened.length, 4);

  for (const { cleanup } of calls.cleanups) {
    if (typeof cleanup === "function") cleanup();
  }
});
