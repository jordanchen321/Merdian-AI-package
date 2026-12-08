import { FlashValue } from './FlashValue'
import { asNumber, formatValue, humanizeKey } from './format'
import { MARK, TRACK } from './surface'

type BarChartProps = {
  labelKey: string
  valueKey: string
  compareKey?: string
  format?: 'currency' | 'number' | 'percent'
  data: Record<string, unknown>[]
}

function share(value: number | null, peak: number): number {
  if (value === null || peak <= 0) return 0
  return Math.min(100, Math.max(0, (value / peak) * 100))
}

export function BarChart({ labelKey, valueKey, compareKey, format = 'number', data }: BarChartProps) {
  if (data.length === 0) {
    return <p className="text-sm text-muted">No rows to chart.</p>
  }

  const peak = data.reduce((highest, row) => {
    const value = asNumber(row[valueKey]) ?? 0
    const compare = compareKey === undefined ? 0 : (asNumber(row[compareKey]) ?? 0)
    return Math.max(highest, value, compare)
  }, 0)

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {compareKey !== undefined ? (
        <div className="flex items-center gap-4 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <span aria-hidden className={`h-2 w-3 rounded-sm ${MARK}`} />
            {humanizeKey(valueKey)}
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="h-2 w-3 rounded-sm bg-border" />
            {humanizeKey(compareKey)}
          </span>
        </div>
      ) : null}

      {data.map((row) => {
        const label = formatValue(row[labelKey], 'text')
        const value = asNumber(row[valueKey])
        const compare = compareKey === undefined ? null : asNumber(row[compareKey])
        const compareText = compareKey === undefined ? null : formatValue(row[compareKey], format)

        return (
          <div key={label} className="flex items-center gap-3">
            <span className="w-32 shrink-0 truncate text-xs text-muted" title={label}>
              {label}
            </span>
            <div className={`relative h-6 flex-1 overflow-hidden rounded ${TRACK}`}>
              {compare === null ? null : (
                <div
                  className="absolute inset-y-0 left-0 rounded bg-border"
                  style={{ width: `${share(compare, peak)}%` }}
                />
              )}
              <div
                className={`absolute inset-y-1 left-0 rounded transition-[width] duration-500 motion-reduce:transition-none ${MARK}`}
                style={{ width: `${share(value, peak)}%` }}
              />
            </div>
            <span className="flex w-24 shrink-0 flex-col items-end text-xs tabular-nums">
              <FlashValue text={formatValue(row[valueKey], format)} className="text-foreground" />
              {compareText === null ? null : <span className="text-muted">{compareText}</span>}
            </span>
          </div>
        )
      })}
    </div>
  )
}
