import type { ReactNode } from 'react'

type GridProps = {
  columns?: 2 | 3 | 4
  children?: ReactNode
}

const COLUMNS = {
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
}

export function Grid({ columns = 3, children }: GridProps) {
  return <div className={`grid gap-4 ${COLUMNS[columns]} [&>*]:min-w-0`}>{children}</div>
}
