import type { TokenUsageProjection } from '@deepseek-ai/dsh-token-meter/client'

/** The three disjoint visual buckets and their combined token total. */
export interface ApiUsageBreakdown {
  cachedInput: number
  uncachedInput: number
  output: number
  total: number
}

/**
 * Normalize provider-neutral token accounting into cache reads, other prompt
 * input, and output. Cache writes belong to other prompt input because they
 * are not cache reads; DeepSeek currently reports no cache-write bucket.
 */
export function apiUsageBreakdown(usage: TokenUsageProjection): ApiUsageBreakdown {
  const cachedInput = usage.cacheReadTokens
  const uncachedInput = usage.uncachedInputTokens + usage.cacheWriteTokens
  const output = usage.outputTokens
  return { cachedInput, uncachedInput, output, total: cachedInput + uncachedInput + output }
}

/** Format a token count as 517, 12.2K, 517K, or 1.2M. */
export function formatTokens(value: number): string {
  const scaled = (n: number): string => n >= 100
    ? String(Math.round(n))
    : String(Math.round(n * 10) / 10)
  if (value < 1_000) return String(value)
  if (value < 1_000_000) return `${scaled(value / 1_000)}K`
  return `${scaled(value / 1_000_000)}M`
}
