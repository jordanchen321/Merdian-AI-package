export type ValueFormat = 'currency' | 'number' | 'percent' | 'text' | 'badge'

export type Tone = 'neutral' | 'positive' | 'warning' | 'critical' | 'accent'

export const DASH = '\u2014'

const wholeDollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

const dollarsWithCents = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const decimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })

const percent = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })

/** Coerces a numeric string too, so a number that arrived as text still formats. */
export function asNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

function count(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? '' : 's'}`
}

function formatText(value: unknown): string {
  if (value === null || value === undefined) return DASH
  if (typeof value === 'string') return value.trim() === '' ? DASH : value
  if (typeof value === 'number') return Number.isFinite(value) ? decimal.format(value) : DASH
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (Array.isArray(value)) return count(value.length, 'item')
  if (typeof value === 'object') return count(Object.keys(value).length, 'field')
  return DASH
}

/** 0.942 and 94.2 both read as 94.2%: a magnitude at or below 1 is a fraction. */
function formatPercent(value: number): string {
  const scaled = Math.abs(value) <= 1 ? value * 100 : value
  return `${percent.format(scaled)}%`
}

export function formatValue(value: unknown, format: ValueFormat): string {
  if (format === 'text' || format === 'badge') return formatText(value)

  const n = asNumber(value)
  if (n === null) return DASH

  switch (format) {
    case 'currency':
      return Number.isInteger(n) ? wholeDollars.format(n) : dollarsWithCents.format(n)
    case 'percent':
      return formatPercent(n)
    case 'number':
      return decimal.format(n)
    default: {
      const unreachable: never = format
      return unreachable
    }
  }
}

const TONE_BY_STATUS: Record<string, Tone> = {
  active: 'positive',
  approved: 'positive',
  closed: 'positive',
  complete: 'positive',
  completed: 'positive',
  compliant: 'positive',
  current: 'positive',
  ok: 'positive',
  'on track': 'positive',
  paid: 'positive',
  resolved: 'positive',
  yes: 'positive',
  'in progress': 'accent',
  'in review': 'accent',
  pending: 'accent',
  scheduled: 'accent',
  submitted: 'accent',
  'at risk': 'warning',
  due: 'warning',
  expiring: 'warning',
  late: 'warning',
  open: 'warning',
  partial: 'warning',
  review: 'warning',
  blocked: 'critical',
  cancelled: 'critical',
  critical: 'critical',
  delinquent: 'critical',
  failed: 'critical',
  lapsed: 'critical',
  no: 'critical',
  overdue: 'critical',
  urgent: 'critical',
}

export function badgeTone(value: unknown): Tone {
  if (typeof value === 'boolean') return value ? 'positive' : 'critical'
  if (typeof value !== 'string') return 'neutral'
  return TONE_BY_STATUS[value.trim().toLowerCase()] ?? 'neutral'
}

const PILL_BY_TONE: Record<Tone, string> = {
  neutral: 'border-border text-muted',
  positive: 'border-positive text-positive',
  warning: 'border-warning text-warning',
  critical: 'border-critical text-critical',
  accent: 'border-accent text-accent',
}

export function badgeClass(tone: Tone): string {
  return `inline-flex items-center whitespace-nowrap rounded-full border bg-surface-hover px-2 py-0.5 text-xs font-medium ${PILL_BY_TONE[tone]}`
}

/** `ytdIncome` reads as `Ytd Income`, for the components that only have raw keys. */
export function humanizeKey(key: string): string {
  const spaced = key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
  return spaced.charAt(0).toUpperCase() + spaced.slice(1)
}
