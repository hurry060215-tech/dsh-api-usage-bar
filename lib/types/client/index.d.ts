import type { Context } from '@deepseek-ai/cordis';
import { type ApiUsageKey } from './locales.ts';
export type { ApiUsageBarProps } from './ApiUsageBar.tsx';
export { apiUsageBreakdown, formatTokens, type ApiUsageBreakdown } from './usage.ts';
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        /** Cache-aware API usage bar copy. */
        'api-usage-bar': ApiUsageKey;
    }
}
/** Required services; conversation is the ordering edge for its dock slot. */
export declare const inject: string[];
/** Register dictionaries, styles, and the composer-dock usage bar. */
export declare function apply(ctx: Context): void;
//# sourceMappingURL=index.d.ts.map