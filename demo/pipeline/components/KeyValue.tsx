import { formatValue, humanizeKey } from './format'

type KeyValueProps = {
  omit?: string[]
  data: Record<string, unknown>
}

export function KeyValue({ omit = [], data }: KeyValueProps) {
  const entries = Object.entries(data).filter(([key]) => !omit.includes(key))

  if (entries.length === 0) {
    return <p className="text-sm text-muted">No fields to show.</p>
  }

  return (
    <dl className="flex min-w-0 flex-col divide-y divide-border">
      {entries.map(([key, value]) => (
        <div key={key} className="flex items-baseline justify-between gap-6 py-2">
          <dt className="text-sm text-muted">{humanizeKey(key)}</dt>
          <dd className="text-right text-sm tabular-nums text-foreground">{formatValue(value, 'text')}</dd>
        </div>
      ))}
    </dl>
  )
}
