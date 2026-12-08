import { FlashValue } from './FlashValue'
import { asNumber, formatValue } from './format'
import { MARK_SOFT, MARK_SOFT_MUTED } from './surface'

type LeaderboardProps = {
  labelKey: string
  valueKey: string
  limit?: number
  format?: 'currency' | 'number' | 'percent'
  data: Record<string, unknown>[]
}

export function Leaderboard({ labelKey, valueKey, limit = 5, format = 'number', data }: LeaderboardProps) {
  const ranked = data
    .map((row) => ({ row, value: asNumber(row[valueKey]) ?? 0 }))
    .sort((left, right) => right.value - left.value)
    .slice(0, limit)

  if (ranked.length === 0) return <p className="text-sm text-muted">Nothing to rank.</p>

  const top = ranked[0]?.value ?? 0

  return (
    <ol className="m-0 flex list-none flex-col gap-1.5 p-0">
      {ranked.map((entry, index) => {
        const label = formatValue(entry.row[labelKey], 'text')
        const width = top <= 0 ? 0 : Math.max(2, (entry.value / top) * 100)

        return (
          <li key={label} className="relative flex min-w-0 items-center gap-3 overflow-hidden rounded px-3 py-2">
            <span
              aria-hidden
              className={`absolute inset-y-0 left-0 transition-[width] duration-500 motion-reduce:transition-none ${
                index === 0 ? MARK_SOFT : MARK_SOFT_MUTED
              }`}
              style={{ width: `${width}%` }}
            />

            <span
              className={`relative z-10 w-5 shrink-0 text-right text-xs font-bold tabular-nums ${
                index === 0 ? 'text-white' : 'text-muted'
              }`}
            >
              {index + 1}
            </span>

            <span className="relative z-10 min-w-0 flex-1 truncate text-xs text-foreground" title={label}>
              {label}
            </span>

            <FlashValue
              text={formatValue(entry.row[valueKey], format)}
              className="relative z-10 shrink-0 text-xs tabular-nums text-foreground"
            />
          </li>
        )
      })}
    </ol>
  )
}
