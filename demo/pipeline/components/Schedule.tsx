import type { CatalogTitle } from '../data/catalog'

type ScheduleProps = {
  label: string
  data: CatalogTitle[]
}

function slot(title: CatalogTitle): string {
  if (title.startsAt !== undefined && title.startsAt.trim() !== '') return title.startsAt
  return title.runtime
}

function isLive(title: CatalogTitle): boolean {
  return title.kind === 'live' && (title.startsAt === undefined || /now/i.test(title.runtime))
}

export function Schedule({ label, data }: ScheduleProps) {
  if (data.length === 0) return <p className="text-sm text-muted">Nothing on the slate.</p>

  return (
    <section className="flex min-w-0 flex-col gap-3">
      <h3 className="m-0 text-sm font-semibold text-foreground">{label}</h3>

      <ol className="m-0 flex list-none flex-col p-0">
        {data.map((title, index) => {
          const live = isLive(title)
          const last = index === data.length - 1

          return (
            <li key={title.id} className="flex min-w-0 gap-3">
              <span className="w-20 shrink-0 pt-3 text-right text-[11px] font-medium uppercase tracking-wide text-muted tabular-nums">
                {slot(title)}
              </span>

              <span aria-hidden className="relative flex w-3 shrink-0 justify-center">
                <span
                  className={`absolute top-[18px] h-2 w-2 rounded-full ${
                    live ? 'bg-critical' : 'bg-border'
                  }`}
                />
                {!last && <span className="absolute top-[26px] bottom-0 w-px bg-border" />}
              </span>

              <div className="flex min-w-0 flex-1 flex-col gap-1 border-b border-border py-3 last:border-b-0">
                <p className="m-0 flex min-w-0 items-center gap-2">
                  <span className="min-w-0 truncate text-sm font-semibold text-foreground">
                    {title.title}
                  </span>
                  {live && (
                    <span className="shrink-0 rounded-sm bg-critical px-1.5 py-px text-[9px] font-bold uppercase tracking-[0.1em] text-white">
                      Live
                    </span>
                  )}
                </p>
                <p className="m-0 truncate text-xs text-muted">
                  {title.genres.join(' · ')} · {title.service}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
