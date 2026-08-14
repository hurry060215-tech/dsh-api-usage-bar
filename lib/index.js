//#region src/index.ts
/**
* Host half of the API usage bar. The empty plugin row makes the package
* discoverable by the DSH client-module host; all behavior lives in ./client.
*/
/** Cordis plugin name. */
const name = "dsh-api-usage-bar";
/** Pure Web plugin: no Host service, event, request, or credential access. */
function apply() {}
//#endregion
export { apply, name };
