/**
 * Host half of the Active sessions bundle.
 *
 * The browser half is a fork of @deepseek-ai/dsh-client-ui-workspace that adds
 * an Active sessions section above the Workspaces header. The Host behavior
 * is the same live Workspace navigation preference the stock row exposes.
 */
import z from '@deepseek-ai/schemastery'

/** Live Workspace navigation preferences projected to the browser. */
export const Config = z.object({ recentViewLimit: z.natural().default(10).volatile() })

/** Register the browser plugin without extra Host behavior. */
export function apply() {}
