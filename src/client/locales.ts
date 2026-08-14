export const zh = {
  label: 'API 用量',
  breakdown: 'API 用量：缓存输入 {cached} tok · 未缓存输入 {uncached} tok · 输出 {output} tok',
  cached: '缓存',
  uncached: '未缓存',
  output: '输出',
} as const

export type ApiUsageKey = keyof typeof zh

export const en: Record<ApiUsageKey, string> = {
  label: 'API usage',
  breakdown: 'API usage: cached input {cached} tok · uncached input {uncached} tok · output {output} tok',
  cached: 'Cached',
  uncached: 'Uncached',
  output: 'Output',
}

/** Locale namespace owned by this plugin. */
export const NS = 'api-usage-bar'
