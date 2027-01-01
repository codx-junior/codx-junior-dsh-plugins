/**
 * Host half of Body Shop themes.
 *
 * The row's `selection` field is the durable source of truth for the picker.
 * It lives under the `body-shop-themes` namespace and is served by the Host
 * settings document. `fallback` remembers the plain Light/Dark/System scheme
 * to restore when the picker returns to DSH appearance. The browser half layers
 * the selected theme over the built-in theme service and renders the picker.
 */
import z from '@deepseek-ai/schemastery'

/** Plugin name registered with the Loader. */
export const name = 'dsh-body-shop-themes'

/** Values accepted by the picker. `off` follows the built-in DSH appearance. */
export const BODY_SHOP_SELECTIONS = ['off', 'native', 'boy', 'os', 'cockpit', 'riot', 'starry']

/** Plain appearance schemes saved while a Body Shop theme supplies its own scheme. */
export const BODY_SHOP_FALLBACKS = ['system', 'light', 'dark']

/** Durable picker preference projected to the browser. */
export const Config = z.object({
  selection: z.union(BODY_SHOP_SELECTIONS).default('off').volatile(),
  fallback: z.union(BODY_SHOP_FALLBACKS).default('system').volatile(),
})

/**
 * Keep the generic plugin form out of the way; the browser half owns the
 * Body Shop picker and writes this same namespace through its config form.
 * @param ctx Host plugin context.
 */
export function apply(ctx) {
  ctx.inject(['settings'], (child) => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber))
  })
}
