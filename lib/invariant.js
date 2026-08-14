//#region src/invariant.ts
/** Cordis companion plugin name. */
const name = "dsh-api-usage-bar-invariant";
/** Service required before the package reserves invariant ownership. */
const inject = ["invariants"];
/**
* No runtime invariant: the package reads one immutable projection and owns
* effect-scoped locale, style, and slot registrations.
*/
const install = () => {};
/** Register this package's invariant companion. */
const apply = (ctx) => Promise.resolve(ctx.invariants.register("dsh-api-usage-bar", install));
//#endregion
export { apply, inject, name };
