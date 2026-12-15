/**
 * Site-assistant bundle host half.
 *
 * The simplified editor is a browser-side shell contribution. This half owns
 * the token-gated DSH entry points: `/dsh/editor` mounts the simplified view
 * and `/dsh/admin` mounts the full DSH view. Both serve DSH's normal index
 * with a root-relative base so its assets and API calls resolve at the origin
 * root, and both use the existing DSH launch token and browser cookie.
 *
 * The public website lives at `/` and is served by the website bundle.
 */

import http from "node:http";
import https from "node:https";

export const name = "site-assistant";
export const inject = ["webServer", "connection", "connection.authentication"];

const EDITOR_PATH = "/dsh/editor";
const ADMIN_PATH = "/dsh/admin";
const DSH_PREFIX = "/dsh";
const LEGACY_ADMIN_PREFIX = "/admin";
const TOKEN_PARAM = "token";
const EXCHANGE_TIMEOUT_MS = 5000;

const EXCHANGE_BLOCKED_HEADERS = new Set([
  "host",
  "connection",
  "content-length",
  "transfer-encoding",
  "upgrade",
  "expect",
]);

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function viewLabel(pathname) {
  return pathname === ADMIN_PATH ? "full DSH view" : "DSH editor";
}

function redirectResponse(location, status = 308, extraHeaders = {}) {
  return new Response(null, {
    status,
    headers: {
      location,
      "cache-control": "no-store",
      ...extraHeaders,
    },
  });
}

function notFoundResponse() {
  return new Response(null, {
    status: 404,
    headers: { "cache-control": "no-store", "x-content-type-options": "nosniff" },
  });
}

/**
 * The token entry page used when a DSH view has no valid browser cookie.
 * It submits back to the same /dsh path, where this plugin exchanges the token
 * through DSH's own root-token handler and then redirects to the clean path.
 */
function loginPage(pathname, errorMessage = "", status = 401) {
  const label = escapeHtml(viewLabel(pathname));
  const action = escapeHtml(pathname);
  const error = errorMessage === ""
    ? ""
    : `<p class="error" role="alert">${escapeHtml(errorMessage)}</p>`;

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Sign in to DSH</title>
<style>
:root { color-scheme: dark; font-family: Inter, "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif; background: #070b09; color: #f2f7f0; }
* { box-sizing: border-box; }
body { min-height: 100dvh; margin: 0; display: grid; place-items: center; padding: 24px; background: radial-gradient(640px 420px at 78% 18%, rgba(201, 255, 99, .14), transparent 65%), #070b09; }
main { width: min(100%, 420px); }
.eyebrow { margin: 0 0 16px; color: #c0cec4; font: 500 11px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; letter-spacing: .14em; text-transform: uppercase; }
.card { padding: clamp(24px, 5vw, 36px); border: 1px solid rgba(233, 255, 240, .16); border-radius: 22px; background: linear-gradient(180deg, rgba(18, 29, 23, .96), rgba(9, 14, 11, .97)); box-shadow: 0 32px 80px rgba(0, 0, 0, .42); }
.mark { display: grid; place-items: center; width: 36px; height: 36px; margin-bottom: 22px; border-radius: 10px; background: #c9ff63; }
h1 { margin: 0 0 10px; font-size: clamp(1.6rem, 5vw, 2rem); line-height: 1.1; letter-spacing: -.04em; }
p { margin: 0 0 22px; color: #c0cec4; font-size: .93rem; line-height: 1.65; }
label { display: block; margin-bottom: 8px; color: #c0cec4; font-size: .83rem; font-weight: 600; }
input { width: 100%; min-height: 48px; padding: 0 14px; border: 1px solid rgba(233, 255, 240, .16); border-radius: 12px; background: rgba(3, 6, 4, .6); color: #f2f7f0; font: 500 .9rem/1.4 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
input:focus { outline: 2px solid #c9ff63; outline-offset: 2px; border-color: rgba(201, 255, 99, .4); }
button { width: 100%; min-height: 46px; margin-top: 14px; border: 0; border-radius: 999px; background: #c9ff63; color: #0b1505; font: 650 .92rem/1 inherit; cursor: pointer; }
button:hover { background: #d7ff8a; }
.error { margin: 0 0 18px; padding: 10px 12px; border: 1px solid rgba(255, 140, 120, .35); border-radius: 10px; background: rgba(255, 140, 120, .08); color: #ffd3ca; font-size: .84rem; line-height: 1.5; }
.hint { margin: 14px 0 0; color: #97a99e; font-size: .76rem; line-height: 1.55; }
.footer { margin-top: 22px; color: #97a99e; font-size: .82rem; text-align: center; }
a { color: #c9ff63; text-underline-offset: 3px; }
</style>
</head>
<body>
<main>
<p class="eyebrow">DeepSeek Harness · codx-junior.ai</p>
<div class="card">
<div class="mark" aria-hidden="true">
<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
<path d="M5 7l5 5-5 5" stroke="#0b1505" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M12 17h7" stroke="#0b1505" stroke-width="2.4" stroke-linecap="round"/>
</svg>
</div>
<h1>Sign in to DSH</h1>
<p>Enter the DSH token to open the ${label}.</p>
${error}
<form method="get" action="${action}">
<label for="token">DSH token</label>
<input id="token" name="token" type="password" required autofocus autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Paste your DSH token">
<button type="submit">Continue</button>
</form>
<p class="hint">The token is the value after <code>token=</code> in your DSH launch link. The public website stays open; this token gates only the DSH views.</p>
</div>
<p class="footer"><a href="/">Back to the website</a></p>
</main>
</body>
</html>`;

  return new Response(html, {
    status,
    headers: {
      "cache-control": "no-store",
      "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
      "content-type": "text/html; charset=utf-8",
      "referrer-policy": "no-referrer",
      "x-content-type-options": "nosniff",
    },
  });
}

/**
 * Exchange a launch token through DSH's own root-token handler, on the same
 * process and with the browser's authority, so the browser receives the normal
 * DSH cookie. The root middleware owns token checking, logout-ledger state,
 * cookie signing, and device hints; this plugin does not duplicate them.
 */
function exchangeToken(ctx, request, token) {
  return new Promise((resolve, reject) => {
    const host = request.headers.get("host");
    if (!host) {
      reject(new Error("No Host header is available for token exchange"));
      return;
    }

    const origin = new URL(ctx.webServer.getOrigin());
    const transport = origin.protocol === "https:" ? https : http;
    const headers = {};

    for (const [name, value] of request.headers) {
      if (!EXCHANGE_BLOCKED_HEADERS.has(name)) {
        headers[name] = value;
      }
    }
    headers.host = host;

    const upstream = transport.request(
      {
        hostname: origin.hostname,
        port: origin.port === "" ? undefined : Number(origin.port),
        method: "GET",
        path: `/?token=${encodeURIComponent(token)}`,
        headers,
      },
      (response) => {
        const cookies = Array.isArray(response.headers["set-cookie"])
          ? response.headers["set-cookie"]
          : response.headers["set-cookie"] === undefined
            ? []
            : [response.headers["set-cookie"]];
        const acceptCh = response.headers["accept-ch"];
        const status = response.statusCode ?? 503;

        response.resume();
        response.on("end", () => {
          resolve({
            status,
            cookies,
            acceptCh: typeof acceptCh === "string" ? acceptCh : undefined,
          });
        });
        response.on("error", reject);
      },
    );

    upstream.setTimeout(EXCHANGE_TIMEOUT_MS, () => {
      upstream.destroy(new Error("Token exchange timed out"));
    });
    upstream.on("error", reject);
    upstream.end();
  });
}

function admissionFor(ctx, request) {
  try {
    return ctx.connection.authentication.authenticate({
      headers: request.headers,
      method: request.method,
      url: request.url,
      signal: request.signal,
    });
  } catch (error) {
    return { rejection: 503 };
  }
}

function rewriteIndexBase(html) {
  if (/<base\b[^>]*>/i.test(html)) {
    return html.replace(/<base\b[^>]*>/i, '<base href="/">');
  }
  return html.replace(/<head(\s[^>]*)?>/i, (open) => `${open}<base href="/">`);
}

/**
 * Ask DSH's frontend fallback for the rendered index (it carries the boot
 * graph and index injections for this authenticated peer), then point its
 * relative assets and API calls at the origin root.
 */
async function serveDshIndex(ctx, request, peer) {
  const indexUrl = new URL(request.url);
  indexUrl.pathname = "/index.html";
  indexUrl.search = "";

  const headers = new Headers(request.headers);
  headers.delete("if-none-match");
  headers.delete("if-modified-since");

  const indexRequest = new Request(indexUrl, {
    method: request.method,
    headers,
    signal: request.signal,
  });
  const indexResponse = await ctx.webServer.readResource(indexRequest, peer);

  if (!indexResponse.ok) {
    return indexResponse;
  }

  const responseHeaders = new Headers(indexResponse.headers);
  responseHeaders.delete("content-length");
  responseHeaders.set("cache-control", "no-store");
  responseHeaders.set("referrer-policy", "no-referrer");
  responseHeaders.set("x-content-type-options", "nosniff");

  if (request.method === "HEAD") {
    return new Response(null, { status: indexResponse.status, headers: responseHeaders });
  }

  const html = rewriteIndexBase(await indexResponse.text());
  return new Response(html, {
    status: indexResponse.status,
    headers: responseHeaders,
  });
}

async function serveDshView(ctx, request) {
  const url = new URL(request.url);
  const pathname = url.pathname;

  if (pathname === DSH_PREFIX || pathname === `${DSH_PREFIX}/`) {
    return redirectResponse(`${EDITOR_PATH}${url.search}`);
  }

  if (pathname === `${EDITOR_PATH}/` || pathname === `${ADMIN_PATH}/`) {
    return redirectResponse(`${pathname.slice(0, -1)}${url.search}`);
  }

  if (pathname !== EDITOR_PATH && pathname !== ADMIN_PATH) {
    return notFoundResponse();
  }

  const admission = admissionFor(ctx, request);
  const tokens = url.searchParams.getAll(TOKEN_PARAM);

  if ("peer" in admission) {
    if (tokens.length > 0) {
      return redirectResponse(pathname, 303);
    }
    return serveDshIndex(ctx, request, admission.peer);
  }

  if (admission.rejection === 503) {
    return loginPage(pathname, "Sign-in is temporarily unavailable. Try again in a moment.", 503);
  }

  if (tokens.length === 0) {
    return loginPage(pathname);
  }

  if (tokens.length > 1 || tokens[0] === "") {
    return loginPage(pathname, "Enter one valid DSH token.", 401);
  }

  let exchange;
  try {
    exchange = await exchangeToken(ctx, request, tokens[0]);
  } catch (error) {
    ctx.logger?.warn?.("site-assistant: token exchange failed", error);
    return loginPage(pathname, "Sign-in could not be completed. Please try again.", 503);
  }

  if (exchange.status === 303) {
    const headers = new Headers({
      location: pathname,
      "cache-control": "no-store",
      "referrer-policy": "no-referrer",
    });
    for (const cookie of exchange.cookies) {
      headers.append("set-cookie", cookie);
    }
    if (exchange.acceptCh !== undefined) {
      headers.set("accept-ch", exchange.acceptCh);
    }
    return new Response(null, { status: 303, headers });
  }

  if (exchange.status === 503) {
    return loginPage(pathname, "Sign-in is temporarily unavailable. Try again in a moment.", 503);
  }

  return loginPage(pathname, "That token was not accepted. Check it and try again.", 401);
}

export function apply(ctx) {
  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: "prefix",
        path: DSH_PREFIX,
        auth: "anonymous",
        resource: (request) => serveDshView(ctx, request),
      }),
    "site-assistant: /dsh/editor and /dsh/admin",
  );

  // Old links from the first version of this plugin still resolve.
  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: "prefix",
        path: LEGACY_ADMIN_PREFIX,
        auth: "anonymous",
        resource: (request) => {
          const url = new URL(request.url);
          return redirectResponse(`${ADMIN_PATH}${url.search}`);
        },
      }),
    "site-assistant: /admin legacy redirect",
  );
}
