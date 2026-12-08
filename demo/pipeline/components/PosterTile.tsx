import type { CatalogTitle } from '../data/catalog'

export function PosterTile({
  showProgress = false,
  data,
}: {
  showProgress?: boolean
  data: CatalogTitle
}) {
  const progress = data.progressPct ?? 0
  const showBar = showProgress && progress > 0

  return (
    <button
      type="button"
      aria-label={`${data.title}, ${data.service}`}
      className="group relative block w-[190px] shrink-0 snap-start overflow-hidden rounded-lg border border-white/10 text-left transition-transform duration-150 hover:scale-[1.04] hover:border-white/40 focus-visible:scale-[1.04] focus-visible:border-white/60 focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:scale-100"
    >
      <span
        className="relative block h-[285px] w-full overflow-hidden"
        style={{ backgroundImage: `linear-gradient(145deg, ${data.art[0]} 0%, ${data.art[1]} 100%)` }}
      >
        <span
          aria-hidden
          className="absolute inset-0 grid select-none place-items-center text-[88px] font-black leading-none text-white/[0.06]"
        >
          {data.title.slice(0, 1)}
        </span>
        <span
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(120%_70%_at_20%_0%,rgba(255,255,255,0.16),transparent_60%)]"
        />
      </span>

      {data.badge && (
        <span className="absolute left-2 top-2 rounded-full bg-[#040714]/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur">
          {data.badge}
        </span>
      )}

      <span
        className={`absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-gradient-to-t from-[#040714] via-[#040714]/85 to-transparent px-3 pt-10 ${
          showBar ? 'pb-7' : 'pb-3'
        }`}
      >
        <span className="line-clamp-2 text-[13px] font-semibold leading-snug text-white">
          {data.title}
        </span>
        <span className="text-[10px] uppercase tracking-wide text-white/55">
          {data.service} · {data.runtime}
        </span>
        <span className="line-clamp-2 max-h-0 overflow-hidden text-[11px] leading-snug text-white/70 opacity-0 transition-all duration-150 group-hover:max-h-12 group-hover:opacity-100 group-focus-visible:max-h-12 group-focus-visible:opacity-100 motion-reduce:transition-none">
          {data.logline}
        </span>
      </span>

      {showBar && (
        <span className="absolute inset-x-0 bottom-0 flex items-center gap-2 px-3 pb-2">
          <span className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25">
            <span className="block h-full rounded-full bg-accent" style={{ width: `${progress}%` }} />
          </span>
          {data.episodesLeft !== undefined && (
            <span className="shrink-0 text-[10px] text-white/70">{data.episodesLeft} left</span>
          )}
        </span>
      )}
    </button>
  )
}
