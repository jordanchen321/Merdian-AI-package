import type { ReactNode } from 'react'
import { CARD } from './surface'

type CardProps = {
  title?: string
  subtitle?: string
  children?: ReactNode
}

export function Card({ title, subtitle, children }: CardProps) {
  return (
    <section className={`flex min-w-0 flex-col gap-4 rounded-lg p-5 ${CARD}`}>
      {title !== undefined || subtitle !== undefined ? (
        <header className="flex flex-col gap-1">
          {title !== undefined ? (
            <h3 className="text-sm font-semibold tracking-tight text-foreground">{title}</h3>
          ) : null}
          {subtitle !== undefined ? <p className="text-xs leading-relaxed text-muted">{subtitle}</p> : null}
        </header>
      ) : null}
      {children}
    </section>
  )
}
