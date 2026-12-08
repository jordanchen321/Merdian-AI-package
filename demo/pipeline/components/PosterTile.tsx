'use client'

import { DENSITY } from '../appearance'
import { useAppearance } from '../appearanceContext'
import type { CatalogTitle } from '../data/catalog'

import { KeyArt } from './KeyArt'

export function PosterTile({
  showProgress = false,
  data,
}: {
  showProgress?: boolean
  data: CatalogTitle
}) {
  // `sizes` is what tells the optimizer which width to cut, so it has to track the
  // density the viewer is actually on rather than a width baked in at build time.
  const tile = DENSITY[useAppearance().density].tile
  const progress = data.progressPct ?? 0
  const showBar = showProgress && progress > 0

  return (
    <div className="shrink-0 snap-start pb-1 pt-1">
      <button
        type="button"
        aria-label={`${data.title}, ${data.service}`}
        className="group relative block w-[var(--tile-w)] overflow-hidden border-[3px] border-transparent text-left transition duration-200 ease-out hover:scale-[1.06] hover:border-white/85 focus-visible:scale-[1.06] focus-visible:border-white focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:scale-100 surface-tile"
      >
        <KeyArt
          id={data.id}
          sizes={`${tile}px`}
          tint={data.art[0]}
          className="block aspect-video w-full object-cover"
        />

        <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#04070f] via-[#04070f]/25 to-transparent" />

        <span
          className={`absolute inset-x-0 ${showBar ? 'bottom-7' : 'bottom-2'} px-3 text-[13px] font-extrabold uppercase leading-[1.05] tracking-[0.02em] text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]`}
        >
          {data.title}
        </span>

        {data.badge && (
          <span className="absolute left-2 top-2 rounded-sm bg-[#04070f]/85 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-white">
            {data.badge}
          </span>
        )}

        {showBar && (
          <span className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-gradient-to-t from-[#04070f] to-transparent px-3 pb-2 pt-6">
            <span className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/30">
              <span className="block h-full rounded-full bg-white" style={{ width: `${progress}%` }} />
            </span>
            {data.episodesLeft !== undefined && (
              <span className="shrink-0 text-[10px] text-white/80">{data.episodesLeft} left</span>
            )}
          </span>
        )}
      </button>
    </div>
  )
}
