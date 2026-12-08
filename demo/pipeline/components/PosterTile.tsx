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
    <div className="shrink-0 snap-start pb-1 pt-1">
      <button
        type="button"
        aria-label={`${data.title}, ${data.service}`}
        className="group relative block w-[248px] overflow-hidden rounded-[4px] border-[3px] border-transparent bg-[#101622] text-left shadow-[0_6px_18px_rgba(0,0,0,0.5)] transition duration-200 ease-out hover:scale-[1.06] hover:border-white/85 focus-visible:scale-[1.06] focus-visible:border-white focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:scale-100"
      >
        <img
          src={`/art/${data.id}-tile.svg`}
          alt=""
          width={640}
          height={360}
          className="block aspect-video w-full object-cover"
        />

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
