import type { UseProjection } from '@deepseek-ai/dsh-api-session-controller/client';
import type { ApiUsageKey } from './locales.ts';
type Translate = (key: ApiUsageKey, params?: Readonly<Record<string, string | number>>) => string;
/** Props supplied by the conversation composer-dock slot. */
export interface ApiUsageBarProps {
    useProjection: UseProjection;
    t: Translate;
}
/** Render the complete-session cache/input/output distribution. */
export declare function ApiUsageBar({ useProjection, t }: ApiUsageBarProps): import("react").JSX.Element | null;
export {};
//# sourceMappingURL=ApiUsageBar.d.ts.map