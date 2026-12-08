import { FlashValue } from './FlashValue'
import { formatValue } from './format'
import { CARD } from './surface'

type MetricProps = {
  label: string
  format?: 'currency' | 'number' | 'percent' | 'text'
  unit?: string
  hint?: string
  data: string | number
}

export function Metric({ label, format = 'number', unit, hint, data }: MetricProps) {
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 rounded-lg p-4 ${CARD}`}>
      <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">{label}</span>
      <span className="flex items-baseline gap-1.5">
        <FlashValue
          text={formatValue(data, format)}
          className="text-3xl font-semibold leading-none tracking-tight tabular-nums text-foreground"
        />
        {unit !== undefined ? <span className="text-sm text-muted">{unit}</span> : null}
      </span>
      {hint !== undefined ? <span className="text-xs leading-relaxed text-muted">{hint}</span> : null}
    </div>
  )
}
