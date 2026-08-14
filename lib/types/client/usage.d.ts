import type { TokenUsageProjection } from '@deepseek-ai/dsh-token-meter/client';
/** The three disjoint visual buckets and their combined token total. */
export interface ApiUsageBreakdown {
    cachedInput: number;
    uncachedInput: number;
    output: number;
    total: number;
}
/**
 * Normalize provider-neutral token accounting into cache reads, other prompt
 * input, and output. Cache writes belong to other prompt input because they
 * are not cache reads; DeepSeek currently reports no cache-write bucket.
 */
export declare function apiUsageBreakdown(usage: TokenUsageProjection): ApiUsageBreakdown;
/** Format a token count as 517, 12.2K, 517K, or 1.2M. */
export declare function formatTokens(value: number): string;
//# sourceMappingURL=usage.d.ts.map