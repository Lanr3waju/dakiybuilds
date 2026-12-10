import { describe, test, expect } from '@jest/globals'
import {
  formatBudgetDisplay,
  formatTimelineLabel,
  isValidInternationalPhone,
  slugifyText,
} from '@/lib/dakiyx/format'
import { checkRateLimit } from '@/lib/dakiyx/rateLimit'

describe('DakiyX Foundation Helpers', () => {
  test('preserves international currency without overwriting amounts', () => {
    expect(
      formatBudgetDisplay({
        budgetType: 'range',
        currency: 'GBP',
        budgetMin: 25000,
        budgetMax: 45000,
      })
    ).toBe('£25,000 – £45,000')

    expect(
      formatBudgetDisplay({
        budgetType: 'fixed',
        currency: 'NGN',
        budgetMin: 1500000,
        budgetMax: null,
      })
    ).toContain('1,500,000')

    expect(
      formatBudgetDisplay({
        budgetType: 'negotiable',
        currency: 'USD',
        budgetMin: null,
        budgetMax: null,
      })
    ).toBe('Negotiable')
  })

  test('validates E.164 international phone numbers', () => {
    expect(isValidInternationalPhone('+447700900077')).toBe(true)
    expect(isValidInternationalPhone('+1 (415) 555-2671')).toBe(true)
    expect(isValidInternationalPhone('+2348012345678')).toBe(true)
    expect(isValidInternationalPhone('08012345678')).toBe(false)
    expect(isValidInternationalPhone('abc')).toBe(false)
  })

  test('generates SEO-safe unique slugs and timeline labels', () => {
    const slug = slugifyText('3-Story Commercial Concrete Frame!')
    expect(slug).toMatch(/^3-story-commercial-concrete-frame-[a-z0-9]+$/)
    expect(formatTimelineLabel('within_two_weeks')).toBe('Within 2 weeks')
  })

  test('enforces rate-limit sliding window cleanly', () => {
    const key = `test-rl-${Date.now()}`
    expect(checkRateLimit({ key, limit: 2, windowMs: 60000 }).allowed).toBe(true)
    expect(checkRateLimit({ key, limit: 2, windowMs: 60000 }).allowed).toBe(true)
    const blocked = checkRateLimit({ key, limit: 2, windowMs: 60000 })
    expect(blocked.allowed).toBe(false)
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0)
  })
})
