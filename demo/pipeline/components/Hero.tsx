import { ChevronRight, Play, Plus } from 'lucide-react'

import { artwork } from '../data/artwork'
import type { CatalogTitle } from '../data/catalog'

export function Hero({
  eyebrow,
  ctaLabel,
  data,
}: {
  eyebrow?: string
  ctaLabel?: string
  data: CatalogTitle
}) {
  return (
    <section
      style={{ backgroundColor: data.art[1] }}
      className="relative -mx-6 h-[62vh] min-h-[420px] overflow-hidden"
      aria-label={`Featured: ${data.title}`}
    >
      <img
        src={artwork[data.id]?.backdrop ?? `/art/${data.id}.jpg`}
        alt=""
        width={1600}
        height={900}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <span aria-hidden className="absolute inset-0 bg-gradient-to-r from-[#04070f] via-[#04070f]/45 to-transparent" />
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-bg via-bg/70 to-transparent" />

      <div className="absolute bottom-12 left-0 flex max-w-[620px] flex-col gap-4 px-10">
        {eyebrow && (
          <p className="m-0 text-[11px] font-bold uppercase tracking-[0.22em] text-white/60">{eyebrow}</p>
        )}

        <h2 className="m-0 text-[56px] font-black uppercase leading-[0.92] tracking-[-0.02em] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
          {data.title}
        </h2>

        <p className="m-0 flex flex-wrap items-center gap-2.5 text-[12px] font-medium text-white/75">
          <span>{data.year}</span>
          <span className="rounded-[3px] border border-white/40 px-1.5 py-px text-[10px]">{data.rating}</span>
          <span>{data.runtime}</span>
          <span className="text-white/45">{data.genres.join(' · ')}</span>
          {data.badge && (
            <span className="rounded-sm bg-white/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide">
              {data.badge}
            </span>
          )}
        </p>

        <p className="m-0 max-w-[52ch] text-[15px] leading-relaxed text-white/85">{data.logline}</p>

        <div className="mt-2 flex items-center gap-3">
          <button
            type="button"
            className="flex items-center gap-2.5 rounded-[4px] bg-white px-8 py-3 text-[15px] font-bold uppercase tracking-wide text-[#04070f] transition hover:bg-white/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            <Play className="h-[18px] w-[18px] fill-current" aria-hidden />
            {ctaLabel ?? 'Play'}
          </button>
          <button
            type="button"
            aria-label="Add to watchlist"
            className="grid h-[46px] w-[46px] place-items-center rounded-full border-2 border-white/60 bg-[#04070f]/40 text-white backdrop-blur transition hover:border-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Plus className="h-5 w-5" aria-hidden />
          </button>
          <button
            type="button"
            aria-label="More details"
            className="grid h-[46px] w-[46px] place-items-center rounded-full border-2 border-white/60 bg-[#04070f]/40 text-white backdrop-blur transition hover:border-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>
    </section>
  )
}
