export function formatBudgetDisplay(params: {
  budgetType: string
  currency: string
  budgetMin: number | null
  budgetMax: number | null
  locale?: string
}): string {
  const { budgetType, currency, budgetMin, budgetMax, locale = 'en-US' } = params
  const fmt = (amount: number) => {
    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currency || 'USD',
        maximumFractionDigits: 0,
      }).format(amount)
    } catch {
      return `${currency || 'USD'} ${amount.toLocaleString()}`
    }
  }

  if (budgetType === 'negotiable') return 'Negotiable'
  if (budgetType === 'undetermined') return 'Budget TBD'
  if (budgetType === 'fixed' && budgetMin != null) return fmt(budgetMin)
  if (budgetType === 'range' && budgetMin != null && budgetMax != null) {
    return `${fmt(budgetMin)} – ${fmt(budgetMax)}`
  }
  if (budgetMin != null) return fmt(budgetMin)
  if (budgetMax != null) return `Up to ${fmt(budgetMax)}`
  return 'Negotiable'
}

export function formatTimelineLabel(timeline: string): string {
  const labels: Record<string, string> = {
    immediately: 'Immediately',
    within_two_weeks: 'Within 2 weeks',
    within_one_month: 'Within 1 month',
    within_three_months: 'Within 3 months',
    flexible: 'Flexible timeline',
    specific_date: 'Specific start date',
  }
  return labels[timeline] || timeline
}

export function formatIntlDate(dateInput: string | Date | null | undefined, locale = 'en-US'): string {
  if (!dateInput) return '—'
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date)
}

export function slugifyText(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
  const suffix = Math.random().toString(36).slice(2, 7)
  return `${base || 'listing'}-${suffix}`
}

export function isValidInternationalPhone(phone: string): boolean {
  const cleaned = phone.trim().replace(/[\s\-()]/g, '')
  return /^\+[1-9]\d{6,14}$/.test(cleaned)
}
