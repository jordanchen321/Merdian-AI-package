import { artwork } from '../data/artwork'
import type { CatalogTitle } from '../data/catalog'

type CompareProps = {
  label?: string
  data: CatalogTitle[]
}

const ROWS: readonly { label: string; read: (title: CatalogTitle) => string }[] = [
  { label: 'Rated', read: (title) => title.rating },
  { label: 'Length', read: (title) => title.runtime },
  { label: 'One sitting', read: (title) => `${title.minutes} min` },
  { label: 'Genres', read: (title) => title.genres.join(', ') },
  { label: 'Service', read: (title) => title.service },
]

export function Compare({ label, data }: CompareProps) {
  if (data.length === 0) return <p className="text-sm text-muted">Nothing to compare.</p>

  return (
    <section className="flex min-w-0 flex-col gap-3">
      {label && <h3 className="m-0 text-sm font-semibold text-foreground">{label}</h3>}

      <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((title) => (
          <article
            key={title.id}
            className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-surface"
          >
            <img
              src={artwork[title.id]?.backdrop ?? `/art/${title.id}.jpg`}
              alt=""
              width={1600}
              height={900}
              loading="lazy"
              style={{ backgroundColor: title.art[0] }}
              className="block aspect-video w-full object-cover"
            />

            <div className="flex min-w-0 flex-1 flex-col gap-2 p-4">
              <h4 className="m-0 text-sm font-bold leading-tight text-foreground">{title.title}</h4>
              <p className="m-0 line-clamp-2 text-xs leading-relaxed text-muted">{title.logline}</p>

              <dl className="m-0 mt-1 flex flex-col gap-1 border-t border-border pt-2">
                {ROWS.map((field) => (
                  <div key={field.label} className="flex items-baseline justify-between gap-3">
                    <dt className="m-0 shrink-0 text-[11px] uppercase tracking-wide text-muted">
                      {field.label}
                    </dt>
                    <dd className="m-0 min-w-0 truncate text-right text-xs text-foreground">
                      {field.read(title)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
