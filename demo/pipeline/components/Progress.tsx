import { FlashValue } from './FlashValue'
import { formatValue } from './format'
import { TRACK } from './surface'

type ProgressProps = {
  label: string
  max: number
  format?: 'currency' | 'number'
  data: number
}

function fillClass(reached: number): string {
  if (reached >= 100) return 'bg-positive'
  if (reached >= 80) return 'bg-accent'
  if (reached >= 50) return 'bg-warning'
  return 'bg-critical'
}

export function Progress({ label, max, format = 'number', data }: ProgressProps) {
  const reached = max > 0 ? (data / max) * 100 : 0
  const width = Math.min(100, Math.max(0, reached))

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">{label}</span>
        <span className="text-sm tabular-nums text-muted">
          <FlashValue text={formatValue(data, format)} className="font-medium text-foreground" />
          {` of ${formatValue(max, format)}`}
        </span>
      </div>
      <div className={`h-2 w-full overflow-hidden rounded-full ${TRACK}`}>
        <div
          className={`h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none ${fillClass(reached)}`}
          style={{ width: `${width}%` }}
        />
      </div>
      <span className="text-xs tabular-nums text-muted">{formatValue(reached, 'percent')} of target</span>
    </div>
  )
}
