import { formatValue } from './format'

type DataListProps = {
  field?: string
  ordered?: boolean
  limit?: number
  data: (string | number | Record<string, unknown>)[]
}

function itemText(item: string | number | Record<string, unknown>, field: string | undefined): string {
  if (typeof item !== 'object') return formatValue(item, 'text')
  if (field !== undefined) return formatValue(item[field], 'text')

  const firstScalar = Object.values(item).find((value) => typeof value === 'string' || typeof value === 'number')
  return formatValue(firstScalar, 'text')
}

export function DataList({ field, ordered = false, limit, data }: DataListProps) {
  const items = limit === undefined ? data : data.slice(0, limit)
  const hidden = data.length - items.length

  if (items.length === 0) {
    return <p className="text-sm text-muted">Nothing to list.</p>
  }

  const Tag = ordered ? 'ol' : 'ul'

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Tag className="flex flex-col gap-1.5">
        {items.map((item, index) => {
          const text = itemText(item, field)
          return (
            <li key={`${index}-${text}`} className="flex items-baseline gap-2.5 text-sm text-foreground">
              {ordered ? (
                <span className="w-4 shrink-0 text-right text-xs tabular-nums text-muted">{index + 1}</span>
              ) : (
                <span aria-hidden className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
              )}
              <span className="min-w-0 leading-relaxed">{text}</span>
            </li>
          )
        })}
      </Tag>
      {hidden > 0 ? (
        <p className="text-xs text-muted">
          {hidden} more {hidden === 1 ? 'item' : 'items'} hidden by the limit of {limit}.
        </p>
      ) : null}
    </div>
  )
}
