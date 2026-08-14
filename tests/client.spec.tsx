import { Context } from '@deepseek-ai/cordis'
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { TokenUsageProjection } from '@deepseek-ai/dsh-token-meter/client'
import { ApiUsageBar } from '../src/client/ApiUsageBar.tsx'
import { apply, inject } from '../src/client/index.ts'
import { zh } from '../src/client/locales.ts'
import { apply as hostApply } from '../src/index.ts'

afterEach(cleanup)

function translate(key: keyof typeof zh, params: Readonly<Record<string, string | number>> = {}): string {
  let text: string = zh[key]
  for (const [name, value] of Object.entries(params)) {
    text = text.replace(`{${name}}`, String(value))
  }
  return text
}

function usage(overrides: Partial<TokenUsageProjection> = {}): TokenUsageProjection {
  return {
    uncachedInputTokens: 10,
    cacheReadTokens: 90,
    cacheWriteTokens: 0,
    outputTokens: 5,
    ...overrides,
  }
}

function bench() {
  const ctx = new Context()
  const entries = new Map<string, { id?: string; order?: number; locale?: string }>()
  ctx.provide('slots', {
    register(registration: { name: string; id?: string; order?: number; locale?: string }) {
      entries.set(registration.name, registration)
      return () => { entries.delete(registration.name) }
    },
  } as never)
  ctx.provide('conversation', {} as never)
  ctx.provide('locale', { register: () => () => {} } as never)
  const fiber = ctx.plugin({ inject: [...inject], apply })
  return { fiber, entry: () => entries.get('conversation.composer.dock') }
}

describe('browser plugin', () => {
  it('registers and disposes its composer-dock entry', async () => {
    const fixture = bench()
    await fixture.fiber.await()
    expect(fixture.entry()).toMatchObject({ id: 'api-usage-bar', order: -10, locale: 'api-usage-bar' })
    expect(document.querySelector('style[data-plugin="dsh-api-usage-bar"]')).not.toBeNull()
    await fixture.fiber.dispose()
    expect(fixture.entry()).toBeUndefined()
    expect(document.querySelector('style[data-plugin="dsh-api-usage-bar"]')).toBeNull()
  })

  it('keeps the Host half inert', () => {
    const ctx = new Context()
    expect(() => { hostApply() }).not.toThrow()
    expect(ctx.registry.size).toBe(0)
  })
})

describe('ApiUsageBar', () => {
  it('renders localized totals and proportional segments', () => {
    const useProjection = vi.fn(() => usage())
    const view = render(<ApiUsageBar useProjection={useProjection as never} t={translate} />)
    const bar = view.container.querySelector('[data-api-usage-bar]')
    expect(bar?.getAttribute('aria-label'))
      .toBe('API 用量：缓存输入 90 tok · 未缓存输入 10 tok · 输出 5 tok')
    expect(bar?.querySelector('[data-api-usage-segment="cached"]')?.getAttribute('style'))
      .toContain('85.714')
    expect(bar?.querySelector('[data-api-usage-segment="uncached"]')?.getAttribute('style'))
      .toContain('9.523')
    expect(bar?.querySelector('[data-api-usage-segment="output"]')?.getAttribute('style'))
      .toContain('4.761')
  })

  it('renders no row until cumulative usage exists', () => {
    const useProjection = vi.fn(() => usage({
      uncachedInputTokens: 0,
      cacheReadTokens: 0,
      outputTokens: 0,
    }))
    const view = render(<ApiUsageBar useProjection={useProjection as never} t={translate} />)
    expect(view.container.firstChild).toBeNull()
  })

  it('handles output-only providers without empty segments', () => {
    const useProjection = vi.fn(() => usage({
      uncachedInputTokens: 0,
      cacheReadTokens: 0,
      outputTokens: 7,
    }))
    const view = render(<ApiUsageBar useProjection={useProjection as never} t={translate} />)
    expect(view.container.querySelector('[data-api-usage-segment="cached"]')).toBeNull()
    expect(view.container.querySelector('[data-api-usage-segment="uncached"]')).toBeNull()
    expect(view.container.querySelector('[data-api-usage-segment="output"]')?.getAttribute('style'))
      .toContain('100%')
  })
})
