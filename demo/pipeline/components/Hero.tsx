import { Play, Plus } from 'lucide-react'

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
      className="relative h-[46vh] min-h-[320px] w-full overflow-hidden rounded-xl border border-white/10"
      style={{ backgroundImage: `linear-gradient(135deg, ${data.art[0]} 0%, ${data.art[1]} 100%)` }}
      aria-label={`Featured: ${data.title}`}
    >
      <span
        aria-hidden
        className="absolute inset-0 bg-gradient-to-r from-[#040714] via-[#040714]/60 to-transparent"
      />
      <span
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(90%_120%_at_85%_15%,rgba(255,255,255,0.18),transparent_55%)]"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute right-[4%] top-1/2 hidden -translate-y-1/2 select-none text-[190px] font-black leading-none tracking-tight text-white/[0.08] lg:block"
      >
        {data.title.slice(0, 1)}
      </span>
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#040714] to-transparent"
      />

      <div className="absolute bottom-0 left-0 flex max-w-[600px] flex-col gap-3 p-8">
        {data.badge && (
          <span className="w-fit rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-white backdrop-blur">
            {data.badge}
          </span>
        )}
        {eyebrow && (
          <p className="m-0 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">
            {eyebrow}
          </p>
        )}

        <h2 className="m-0 text-4xl font-extrabold leading-[1.05] tracking-tight text-white">
          {data.title}
        </h2>

        <p className="m-0 flex flex-wrap items-center gap-2 text-[11px] text-white/70">
          <span>{data.year}</span>
          <span aria-hidden>·</span>
          <span className="rounded border border-white/30 px-1.5 py-px text-[10px]">{data.rating}</span>
          <span aria-hidden>·</span>
          <span>{data.runtime}</span>
          {data.genres.length > 0 && (
            <>
              <span aria-hidden>·</span>
              <span>{data.genres.join(', ')}</span>
            </>
          )}
        </p>

        <p className="m-0 max-w-[58ch] text-sm leading-relaxed text-white/85">{data.logline}</p>

        <div className="mt-1 flex items-center gap-3">
          <button
            type="button"
            className="flex items-center gap-2 rounded-md bg-white px-6 py-2.5 text-sm font-bold text-[#040714] transition-colors hover:bg-white/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#040714]"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden />
            {ctaLabel ?? 'Play'}
          </button>
          <button
            type="button"
            className="flex items-center gap-2 rounded-md border border-white/40 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition-colors hover:border-white/70 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#040714]"
          >
            <Plus className="h-4 w-4" aria-hidden />
            Watchlist
          </button>
        </div>
      </div>
    </section>
  )
}
