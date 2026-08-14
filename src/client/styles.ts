const STYLE_ID = 'dsh-api-usage-bar-styles'

const CSS = `
.dsh-api-usage-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  max-width: var(--dsh-chat-content-width);
  box-sizing: border-box;
  margin: 0 auto;
  padding: 2px calc(var(--dsh-composer-side-clearance) + 16px) 0;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 18px;
  white-space: nowrap;
}
.dsh-api-usage-bar__track {
  display: flex;
  flex: 0 0 128px;
  height: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-api-usage-bar__segment--cached { background: var(--dsw-alias-state-success-primary); }
.dsh-api-usage-bar__segment--uncached { background: var(--dsw-alias-state-warn-primary); }
.dsh-api-usage-bar__segment--output { background: var(--dsw-alias-state-business-primary); }
.dsh-api-usage-bar__legend { display: inline-flex; align-items: center; gap: 9px; }
.dsh-api-usage-bar__item { display: inline-flex; align-items: center; gap: 4px; }
.dsh-api-usage-bar__dot { width: 6px; height: 6px; border-radius: 50%; }
@media (max-width: 640px) {
  .dsh-api-usage-bar { gap: 7px; padding-inline: 14px; }
  .dsh-api-usage-bar__track { flex-basis: 72px; }
  .dsh-api-usage-bar__kind { display: none; }
  .dsh-api-usage-bar__legend { gap: 7px; }
}
`

/** Install the plugin stylesheet and return an idempotent disposer. */
export function installStyles(document: Document): () => void {
  const existing = document.getElementById(STYLE_ID)
  if (existing !== null) return () => {}
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.dataset.plugin = 'dsh-api-usage-bar'
  style.textContent = CSS
  document.head.appendChild(style)
  return () => { style.remove() }
}
