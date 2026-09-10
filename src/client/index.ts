import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import { ApiUsageBar } from './ApiUsageBar.tsx'
import { en, NS, zh, type ApiUsageKey } from './locales.ts'
import { installStyles } from './styles.ts'

export type { ApiUsageBarProps } from './ApiUsageBar.tsx'
export { apiUsageBreakdown, formatTokens, type ApiUsageBreakdown } from './usage.ts'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** Cache-aware API usage bar copy. */
    'api-usage-bar': ApiUsageKey
  }
}

/** Required services; conversation is the ordering edge for its dock slot. */
export const inject = ['slots', 'conversation', 'locale']

/** Register dictionaries, styles, and the composer-dock usage bar. */
export function apply(ctx: Context): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'api-usage-bar: dictionaries')
  ctx.effect(() => installStyles(document), 'api-usage-bar: styles')
  ctx.effect(
    () => ctx.slots.register(
      { name: 'conversation.composer.dock', id: 'api-usage-bar', order: -10, locale: NS },
      ApiUsageBar,
    ),
    'api-usage-bar: composer dock',
  )
}
