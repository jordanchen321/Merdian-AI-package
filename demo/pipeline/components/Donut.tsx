import { asNumber, formatValue } from './format'

type DonutProps = {
  labelKey: string
  valueKey: string
  label?: string
  format?: 'currency' | 'number' | 'percent'
  data: Record<string, unknown>[]
}

const SEGMENT_COLORS = ['#4b8dff', '#2fd3a7', '#f2b84b', '#e2607a', '#9b7bf0', '#45b6d8'] as const

const RADIUS = 56
const STROKE = 20
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function Donut({ labelKey, valueKey, label, format = 'number', data }: DonutProps) {
  const slices = data
    .map((row) => ({ label: formatValue(row[labelKey], 'text'), value: asNumber(row[valueKey]) ?? 0 }))
    .filter((slice) => slice.value > 0)

  const total = slices.reduce((sum, slice) => sum + slice.value, 0)
  if (total <= 0) return <p className="text-sm text-muted">Nothing to split.</p>

  let offset = 0

  return (
    <figure className="m-0 flex min-w-0 flex-col items-center gap-4 sm:flex-row sm:items-center">
      <svg viewBox="0 0 160 160" role="img" aria-label={label ?? 'Share of total'} className="h-40 w-40 shrink-0">
        <g transform="rotate(-90 80 80)">
          {slices.map((slice, index) => {
            const length = (slice.value / total) * CIRCUMFERENCE
            const dash = `${length} ${CIRCUMFERENCE - length}`
            const element = (
              <circle
                key={slice.label}
                cx={80}
                cy={80}
                r={RADIUS}
                fill="none"
                strokeWidth={STROKE}
                stroke={SEGMENT_COLORS[index % SEGMENT_COLORS.length]}
                strokeDasharray={dash}
                strokeDashoffset={-offset}
              />
            )
            offset += length
            return element
          })}
        </g>
        <text
          x={80}
          y={76}
          textAnchor="middle"
          className="fill-foreground text-[15px] font-bold"
        >
          {slices.length}
        </text>
        <text x={80} y={94} textAnchor="middle" className="fill-muted text-[10px]">
          segments
        </text>
      </svg>

      <figcaption className="flex min-w-0 flex-1 flex-col gap-1.5">
        {label && <span className="text-sm font-semibold text-foreground">{label}</span>}
        {slices.map((slice, index) => (
          <span key={slice.label} className="flex min-w-0 items-center gap-2 text-xs">
            <span
              aria-hidden
              className="h-2.5 w-2.5 shrink-0 rounded-sm"
              style={{ backgroundColor: SEGMENT_COLORS[index % SEGMENT_COLORS.length] }}
            />
            <span className="min-w-0 flex-1 truncate text-muted" title={slice.label}>
              {slice.label}
            </span>
            <span className="shrink-0 tabular-nums text-foreground">
              {formatValue(slice.value, format)}
            </span>
            <span className="w-12 shrink-0 text-right tabular-nums text-muted">
              {((slice.value / total) * 100).toFixed(1)}%
            </span>
          </span>
        ))}
      </figcaption>
    </figure>
  )
}
