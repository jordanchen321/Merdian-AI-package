'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import type { CatalogTitle } from '../data/catalog'

import { PosterTile } from './PosterTile'

// A row pages by just under a full width, so the tile at the edge stays on screen and the
// reader keeps their place. Matching the arrows to the scroll position means a row that
// fits shows no arrows at all.
const PAGE_FRACTION = 0.9
const END_SLACK = 2

type Reach = { left: boolean; right: boolean }

const ARROW =
  'absolute top-0 bottom-6 z-10 grid w-10 place-items-center bg-gradient-to-r text-white/90 opacity-0 transition-opacity duration-150 group-hover/rail:opacity-100 focus-visible:opacity-100 focus-visible:outline-none motion-reduce:transition-none'

export function Rail({
  label,
  showProgress = false,
  data,
}: {
  label: string
  showProgress?: boolean
  data: CatalogTitle[]
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const [reach, setReach] = useState<Reach>({ left: false, right: false })

  const measure = useCallback(() => {
    const row = scroller.current
    if (row === null) return
    setReach({
      left: row.scrollLeft > END_SLACK,
      right: row.scrollLeft + row.clientWidth < row.scrollWidth - END_SLACK,
    })
  }, [])

  useEffect(() => {
    measure()
    const row = scroller.current
    if (row === null) return undefined

    const observer = new ResizeObserver(measure)
    observer.observe(row)
    return () => observer.disconnect()
  }, [measure, data])

  function page(direction: -1 | 1): void {
    const row = scroller.current
    if (row === null) return
    row.scrollBy({ left: direction * row.clientWidth * PAGE_FRACTION, behavior: 'smooth' })
  }

  return (
    <section className="group/rail relative flex flex-col gap-3">
      <h3 className="m-0 text-[17px] font-bold tracking-tight text-white/90">{label}</h3>

      {data.length === 0 ? (
        <p className="m-0 text-xs text-muted">Nothing in this row yet.</p>
      ) : (
        <div className="relative">
          <div
            ref={scroller}
            onScroll={measure}
            // px-1 leaves room for the hover ring; scroll-px-1 tells snapping to ignore it, so a
            // row at rest reports scrollLeft 0 and the left arrow stays away.
            className="no-scrollbar -mx-1 flex snap-x scroll-px-1 gap-[var(--rail-gap)] overflow-x-auto px-1 pb-6 pt-2"
          >
            {data.map((title) => (
              <PosterTile key={title.id} data={title} showProgress={showProgress} />
            ))}
          </div>

          {reach.left && (
            <button
              type="button"
              aria-label={`Scroll ${label} left`}
              onClick={() => page(-1)}
              className={`${ARROW} left-0 from-bg via-bg/80 to-transparent`}
            >
              <ChevronLeft className="h-7 w-7" aria-hidden />
            </button>
          )}

          {reach.right && (
            <button
              type="button"
              aria-label={`Scroll ${label} right`}
              onClick={() => page(1)}
              className={`${ARROW} right-0 bg-gradient-to-l from-bg via-bg/80 to-transparent`}
            >
              <ChevronRight className="h-7 w-7" aria-hidden />
            </button>
          )}
        </div>
      )}
    </section>
  )
}
