import { ChevronRight, Play } from 'lucide-react'

import { artwork } from '../data/artwork'
import type { CatalogTitle } from '../data/catalog'

type SpotlightProps = {
  reason?: string
  ctaLabel?: string
  data: CatalogTitle
}

export function Spotlight({ reason, ctaLabel = 'Play', data }: SpotlightProps) {
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-surface sm:flex-row">
      <div className="relative w-full shrink-0 sm:w-[46%]">
        <img
          src={artwork[data.id]?.backdrop ?? `/art/${data.id}.jpg`}
          alt=""
          width={1600}
          height={900}
          loading="lazy"
          style={{ backgroundColor: data.art[0] }}
          className="block aspect-video h-full w-full object-cover"
        />
        <span
          aria-hidden
          className="absolute inset-0 hidden bg-gradient-to-r from-transparent to-surface sm:block"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3 p-5">
        {reason && (
          <p className="m-0 text-[11px] font-bold uppercase tracking-[0.18em] text-accent">{reason}</p>
        )}

        <h3 className="m-0 text-xl font-bold leading-tight text-foreground">{data.title}</h3>

        <p className="m-0 flex flex-wrap items-center gap-2 text-[11px] font-medium text-muted">
          <span>{data.year}</span>
          <span className="rounded-[3px] border border-border px-1.5 py-px">{data.rating}</span>
          <span>{data.runtime}</span>
          <span aria-hidden>·</span>
          <span>{data.genres.join(' · ')}</span>
        </p>

        <p className="m-0 max-w-[52ch] text-sm leading-relaxed text-muted">{data.logline}</p>

        <div className="mt-auto flex items-center gap-2 pt-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-[#04070f] transition-opacity hover:opacity-85"
          >
            <Play className="h-3 w-3 fill-current" />
            {ctaLabel}
          </button>
          <button
            type="button"
            aria-label={`More about ${data.title}`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-foreground hover:text-foreground"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <span className="ml-auto text-[11px] text-muted">{data.service}</span>
        </div>
      </div>
    </article>
  )
}
