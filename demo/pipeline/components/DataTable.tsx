import type { ReactNode } from 'react'

import { FlashValue } from './FlashValue'
import { badgeClass, badgeTone, formatValue, type ValueFormat } from './format'

type Column = {
  key: string
  label: string
  format?: ValueFormat
}

type DataTableProps = {
  columns: Column[]
  limit?: number
  data: Record<string, unknown>[]
}

function isNumeric(format: ValueFormat): boolean {
  return format === 'currency' || format === 'number' || format === 'percent'
}

function cellContent(value: unknown, format: ValueFormat): ReactNode {
  if (format === 'badge') {
    return <span className={badgeClass(badgeTone(value))}>{formatValue(value, 'badge')}</span>
  }
  if (isNumeric(format)) {
    return <FlashValue text={formatValue(value, format)} />
  }
  return formatValue(value, format)
}

/** Keyed on the row's own identity, so a new row mounts instead of shifting every row's text. */
function rowKey(row: Record<string, unknown>, identityKey: string, index: number): string {
  const identity = row.id ?? row[identityKey]
  return typeof identity === 'string' || typeof identity === 'number' ? String(identity) : String(index)
}

export function DataTable({ columns, limit, data }: DataTableProps) {
  const rows = limit === undefined ? data : data.slice(0, limit)
  const hidden = data.length - rows.length
  const identityKey = columns[0]?.key ?? ''

  return (
    <div className="min-w-0 overflow-hidden rounded-lg border border-border bg-surface">
      <div className="scroll-thin max-h-80 overflow-auto">
        <table className="w-full border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={`sticky top-0 z-10 whitespace-nowrap border-b border-border bg-surface px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted ${
                    isNumeric(column.format ?? 'text') ? 'text-right' : 'text-left'
                  }`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-sm text-muted">
                  No rows to show.
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr key={rowKey(row, identityKey, index)} className="hover:bg-surface-hover">
                  {columns.map((column) => {
                    const format = column.format ?? 'text'
                    return (
                      <td
                        key={column.key}
                        className={`px-4 py-2.5 align-top ${index > 0 ? 'border-t border-border' : ''} ${
                          isNumeric(format) ? 'text-right tabular-nums text-foreground' : 'text-left text-foreground'
                        }`}
                      >
                        {cellContent(row[column.key], format)}
                      </td>
                    )
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {hidden > 0 ? (
        <p className="border-t border-border px-4 py-2 text-xs text-muted">
          {hidden} more {hidden === 1 ? 'row' : 'rows'} hidden by the limit of {limit}.
        </p>
      ) : null}
    </div>
  )
}
