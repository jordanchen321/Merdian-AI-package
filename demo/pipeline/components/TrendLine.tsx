import { FlashValue } from './FlashValue'
import { asNumber, formatValue, humanizeKey, type ValueFormat } from './format'
import { TRACK } from './surface'

type TrendLineProps = {
  labelKey: string
  valueKey: string
  label?: string
  format?: 'currency' | 'number' | 'percent'
  data: Record<string, unknown>[]
}

const VIEW_W = 600
const VIEW_H = 160
const PAD_Y = 14

type Point = { x: number; y: number; label: string; value: number }

function plot(data: readonly Record<string, unknown>[], labelKey: string, valueKey: string): Point[] {
  const values = data.map((row) => asNumber(row[valueKey])).filter((value): value is number => value !== null)
  if (values.length < 2) return []

  const low = Math.min(...values)
  const high = Math.max(...values)
  const span = high - low || 1
  const step = VIEW_W / (values.length - 1)

  return values.map((value, index) => ({
    x: index * step,
    y: PAD_Y + (1 - (value - low) / span) * (VIEW_H - PAD_Y * 2),
    label: formatValue(data[index]?.[labelKey], 'text'),
    value,
  }))
}

export function TrendLine({ labelKey, valueKey, label, format = 'number', data }: TrendLineProps) {
  const points = plot(data, labelKey, valueKey)
  if (points.length === 0) {
    return <p className="text-sm text-muted">Not enough points to draw a trend.</p>
  }

  const line = points.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ')
  const area = `0,${VIEW_H} ${line} ${VIEW_W},${VIEW_H}`
  const first = points[0]!
  const last = points[points.length - 1]!
  const change = last.value - first.value
  const heading = label ?? humanizeKey(valueKey)

  return (
    <figure className="m-0 flex min-w-0 flex-col gap-2">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-foreground">{heading}</span>
        <span className="flex items-baseline gap-2 text-xs tabular-nums">
          <FlashValue
            text={formatValue(last.value, format as ValueFormat)}
            className="text-foreground"
          />
          <span className={change >= 0 ? 'text-positive' : 'text-critical'}>
            {change >= 0 ? '+' : ''}
            {formatValue(change, format as ValueFormat)} since {first.label}
          </span>
        </span>
      </figcaption>

      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`${heading} across ${points.length} points, ending at ${formatValue(last.value, format as ValueFormat)}`}
        className={`h-36 w-full overflow-visible rounded ${TRACK}`}
      >
        <polygon points={area} className="fill-accent/25" />
        <polyline
          points={line}
          fill="none"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          className="stroke-accent"
        />
        {points.map((point) => (
          <circle
            key={point.label}
            cx={point.x}
            cy={point.y}
            r={3}
            vectorEffect="non-scaling-stroke"
            className="fill-bg stroke-accent"
            strokeWidth={2}
          />
        ))}
      </svg>

      <div className="flex justify-between text-[11px] text-muted">
        {points.map((point) => (
          <span key={point.label} className="min-w-0 truncate">
            {point.label}
          </span>
        ))}
      </div>
    </figure>
  )
}
