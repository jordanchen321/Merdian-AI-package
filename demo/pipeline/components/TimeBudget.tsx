import { Check, X } from 'lucide-react'

import type { CatalogTitle } from '../data/catalog'
import { CARD, MARK, MARK_MUTED, TRACK } from './surface'

type TimeBudgetProps = {
  minutes: number
  label: string
  data: CatalogTitle[]
}

function sittingLabel(title: CatalogTitle): string {
  if (title.kind === 'film') return 'the film'
  if (title.kind === 'live') return 'the event'
  return 'one episode'
}

export function TimeBudget({ minutes, label, data }: TimeBudgetProps) {
  if (data.length === 0) return <p className="text-sm text-muted">Nothing to fit into the time.</p>

  const longest = data.reduce((high, title) => Math.max(high, title.minutes), minutes)
  const fitting = data.filter((title) => title.minutes <= minutes).length

  return (
    <section className={`flex min-w-0 flex-col gap-3 rounded-xl p-5 ${CARD}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="m-0 text-sm font-semibold text-foreground">{label}</h3>
        <p className="m-0 text-xs text-muted">
          {fitting} of {data.length} fit in {minutes} minutes
        </p>
      </div>

      <div className="flex flex-col gap-2.5">
        {data.map((title) => {
          const fits = title.minutes <= minutes
          const width = Math.min(100, Math.max(2, (title.minutes / longest) * 100))
          const budgetMark = Math.min(100, (minutes / longest) * 100)

          return (
            <div key={title.id} className="flex items-center gap-3">
              <span className="w-36 shrink-0 truncate text-xs text-foreground" title={title.title}>
                {title.title}
              </span>

              <div className={`relative h-6 flex-1 overflow-hidden rounded ${TRACK}`}>
                <div
                  className={`absolute inset-y-1 left-0 rounded transition-[width] duration-500 motion-reduce:transition-none ${
                    fits ? MARK : MARK_MUTED
                  }`}
                  style={{ width: `${width}%` }}
                />
                <span
                  aria-hidden
                  className="absolute inset-y-0 w-px bg-foreground/50"
                  style={{ left: `${budgetMark}%` }}
                />
              </div>

              <span className="flex w-28 shrink-0 items-center justify-end gap-1.5 text-xs tabular-nums">
                <span className={fits ? 'text-foreground' : 'text-muted'}>{title.minutes} min</span>
                {fits ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-positive" aria-label="fits" />
                ) : (
                  <X className="h-3.5 w-3.5 shrink-0 text-muted" aria-label="does not fit" />
                )}
              </span>
            </div>
          )
        })}
      </div>

      <p className="m-0 text-[11px] text-muted">
        Each bar is {data.length === 1 ? sittingLabel(data[0]!) : 'one sitting'}, measured against the
        line at {minutes} minutes.
      </p>
    </section>
  )
}
