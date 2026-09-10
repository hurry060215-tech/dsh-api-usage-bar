import type { UseProjection } from '@deepseek-ai/dsh-api-session-controller/client'
import type { ApiUsageKey } from './locales.ts'
import { apiUsageBreakdown, formatTokens } from './usage.ts'

type Translate = (key: ApiUsageKey, params?: Readonly<Record<string, string | number>>) => string

/** Props supplied by the conversation composer-dock slot. */
export interface ApiUsageBarProps {
  useProjection: UseProjection
  t: Translate
}

const SEGMENTS = [
  { key: 'cached', field: 'cachedInput', label: 'cached' },
  { key: 'uncached', field: 'uncachedInput', label: 'uncached' },
  { key: 'output', field: 'output', label: 'output' },
] as const

/** Render the complete-session cache/input/output distribution. */
export function ApiUsageBar({ useProjection, t }: ApiUsageBarProps) {
  const usage = useProjection('tokenUsage')
  if (usage === undefined) return null
  const breakdown = apiUsageBreakdown(usage)
  if (breakdown.total === 0) return null
  const values = {
    cached: formatTokens(breakdown.cachedInput),
    uncached: formatTokens(breakdown.uncachedInput),
    output: formatTokens(breakdown.output),
  }
  const title = t('breakdown', values)

  return (
    <div className="dsh-api-usage-bar" data-api-usage-bar="" role="img" aria-label={title} title={title}>
      <span className="dsh-api-usage-bar__track" aria-hidden="true">
        {SEGMENTS.map((segment) => {
          const value = breakdown[segment.field]
          if (value === 0) return null
          return (
            <span
              key={segment.key}
              className={`dsh-api-usage-bar__segment--${segment.key}`}
              data-api-usage-segment={segment.key}
              style={{ width: `${value / breakdown.total * 100}%` }}
            />
          )
        })}
      </span>
      <span className="dsh-api-usage-bar__legend" aria-hidden="true">
        {SEGMENTS.map(segment => (
          <span key={segment.key} className="dsh-api-usage-bar__item">
            <span className={`dsh-api-usage-bar__dot dsh-api-usage-bar__segment--${segment.key}`} />
            <span className="dsh-api-usage-bar__kind">{t(segment.label)}</span>
            <span>{values[segment.key]}</span>
          </span>
        ))}
      </span>
    </div>
  )
}
