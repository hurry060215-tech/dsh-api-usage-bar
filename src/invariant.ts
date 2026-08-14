/** Package-owned invariant companion for dsh-api-usage-bar. */

import type { Context } from '@deepseek-ai/cordis'
import type { InvariantInstaller } from '@deepseek-ai/dsh-invariants'

/** Cordis companion plugin name. */
export const name = 'dsh-api-usage-bar-invariant'
/** Service required before the package reserves invariant ownership. */
export const inject = ['invariants']

/**
 * No runtime invariant: the package reads one immutable projection and owns
 * effect-scoped locale, style, and slot registrations.
 */
const install: InvariantInstaller = () => {}

/** Register this package's invariant companion. */
export const apply = (ctx: Context): Promise<() => void> =>
  Promise.resolve(ctx.invariants.register('dsh-api-usage-bar', install))
