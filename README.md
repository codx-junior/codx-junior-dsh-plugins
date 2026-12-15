# codx-junior DSH plugins

DeepSeek Harness (DSH) plugins maintained by codx-junior.

## Plugins

| Plugin | Package | Summary |
| --- | --- | --- |
| [Site assistant](./site-assistant/) | `@local/site-assistant` | Token-gated, chat-only DSH editor at `/dsh/editor`, with the full DSH interface at `/dsh/admin`. |

## Site assistant

[Site assistant](./site-assistant/) is a DSH bundle for exposing a workspace
to people who do not need the full Harness interface.

- The Host half serves DSH's normal index at `/dsh/editor` and `/dsh/admin`,
  protects both paths with the existing DSH browser sign-in, and accepts the
  DSH launch token through a small sign-in form or a `?token=` link. It
  exchanges the token through DSH's own launch-token handler and sets the
  normal DSH cookie.
- The Client half is active only at `/dsh/editor`. It replaces the shipped
  conversation and sidebar with a compact assistant header, a recent-
  conversation sidebar, **New chat**, **History**, and **Admin** controls,
  while `/dsh/admin` keeps the full DSH interface.
- The editor hides the model, permission, plan, activity, and agent-preset
  controls inside its own composer. The profile's model, sandbox, and approval
  settings remain in effect.
- The interface ships with English, Chinese, and Spanish strings.

The plugin does not claim `/`; in this deployment the public website is served
there by a separate website bundle. See the
[Site assistant README](./site-assistant/README.md) for routes, token sign-in,
behavior, and limitations.

## Install

Each plugin directory is a standard DSH bundle with its own `package.json` and
`cordis.patch.yml`.

1. Clone this repository.
2. In DSH, open **Plugins** > **Add plugin** and select the plugin directory
   (`site-assistant`), or install that absolute directory through the plugin
   manager for the target profile.
3. Use `/dsh/editor` for the simplified view and `/dsh/admin` for the full DSH
   view.

The Site assistant manifest declares compatibility with DSH `^0.3.0-rc.2`.
