import type { CatalogTitle } from '../data/catalog'

import { PosterTile } from './PosterTile'

export function Rail({
  label,
  showProgress = false,
  data,
}: {
  label: string
  showProgress?: boolean
  data: CatalogTitle[]
}) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="m-0 text-[17px] font-bold tracking-tight text-white/90">{label}</h3>
      {data.length === 0 ? (
        <p className="m-0 text-xs text-muted">Nothing in this row yet.</p>
      ) : (
        <div className="scroll-thin -mx-1 flex snap-x gap-[10px] overflow-x-auto overflow-y-visible px-1 pb-4">
          {data.map((title) => (
            <PosterTile key={title.id} data={title} showProgress={showProgress} />
          ))}
        </div>
      )}
    </section>
  )
}
