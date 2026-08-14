import { describe, expect, it } from 'vitest'
import type { TokenUsageProjection } from '@deepseek-ai/dsh-token-meter/client'
import { apiUsageBreakdown, formatTokens } from '../src/client/usage.ts'

const usage = (overrides: Partial<TokenUsageProjection> = {}): TokenUsageProjection => ({
  uncachedInputTokens: 10,
  cacheReadTokens: 90,
  cacheWriteTokens: 0,
  outputTokens: 5,
  ...overrides,
})

describe('apiUsageBreakdown', () => {
  it('returns three disjoint buckets and the combined total', () => {
    expect(apiUsageBreakdown(usage())).toEqual({
      cachedInput: 90,
      uncachedInput: 10,
      output: 5,
      total: 105,
    })
  })

  it('folds cache writes into non-read prompt input', () => {
    expect(apiUsageBreakdown(usage({ cacheWriteTokens: 100 })).uncachedInput).toBe(110)
  })
})

describe('formatTokens', () => {
  it('formats compact token values', () => {
    expect(formatTokens(517)).toBe('517')
    expect(formatTokens(12_200)).toBe('12.2K')
    expect(formatTokens(517_000)).toBe('517K')
    expect(formatTokens(1_200_000)).toBe('1.2M')
  })
})
