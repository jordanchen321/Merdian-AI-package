import { ShieldCheck } from 'lucide-react'

import type { CatalogTitle } from '../data/catalog'
import type { Tone } from './format'
import { CARD } from './surface'

type RatingNoteProps = {
  note?: string
  data: CatalogTitle
}

const TONE_BY_RATING: Record<string, Tone> = {
  'TV-Y': 'positive',
  'TV-Y7': 'positive',
  'TV-G': 'positive',
  G: 'positive',
  'TV-PG': 'accent',
  PG: 'accent',
  'PG-13': 'warning',
  'TV-14': 'warning',
  'TV-MA': 'critical',
  R: 'critical',
}

const SHIELD_BY_TONE: Record<Tone, string> = {
  neutral: 'border-border text-muted',
  positive: 'border-positive text-positive',
  warning: 'border-warning text-warning',
  critical: 'border-critical text-critical',
  accent: 'border-accent text-accent',
}

export function RatingNote({ note, data }: RatingNoteProps) {
  const tone = TONE_BY_RATING[data.rating] ?? 'neutral'

  return (
    <section className={`flex min-w-0 items-start gap-4 rounded-xl p-5 ${CARD}`}>
      <span
        className={`flex shrink-0 flex-col items-center justify-center gap-1 rounded-lg border-2 px-3 py-2.5 ${SHIELD_BY_TONE[tone]}`}
      >
        <ShieldCheck className="h-4 w-4" aria-hidden />
        <span className="text-xs font-bold tabular-nums">{data.rating}</span>
      </span>

      <div className="flex min-w-0 flex-col gap-2">
        <h3 className="m-0 text-sm font-semibold text-foreground">{data.title}</h3>

        <p className="m-0 flex flex-wrap gap-1.5">
          {data.genres.map((genre) => (
            <span
              key={genre}
              className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted"
            >
              {genre}
            </span>
          ))}
        </p>

        <p className="m-0 max-w-[62ch] text-xs leading-relaxed text-muted">{note ?? data.logline}</p>
      </div>
    </section>
  )
}
