export type CatalogTitle = {
  id: string
  title: string
  service: 'Disney+' | 'Hulu' | 'ESPN+'
  kind: 'series' | 'film' | 'live'
  year: number
  rating: string
  runtime: string
  genres: string[]
  logline: string
  /** Two hex stops the poster uses, so the demo needs no image assets. */
  art: [string, string]
  badge?: string
  progressPct?: number
  episodesLeft?: number
  startsAt?: string
}

export type Collection = {
  id: string
  label: string
  titleIds: string[]
}

export const catalogTitles: CatalogTitle[] = [
  {
    id: 'andor-s3',
    title: 'Andor',
    service: 'Disney+',
    kind: 'series',
    year: 2026,
    rating: 'TV-14',
    runtime: '3 seasons',
    genres: ['Sci-Fi', 'Drama'],
    logline: 'A reluctant spy becomes the architect of a rebellion.',
    art: ['#1b2a4a', '#0a1020'],
    badge: 'New season',
  },
  {
    id: 'moana-3',
    title: 'Moana 3',
    service: 'Disney+',
    kind: 'film',
    year: 2026,
    rating: 'PG',
    runtime: '1h 52m',
    genres: ['Animation', 'Family', 'Adventure'],
    logline: 'A new current pulls Moana past the edge of every chart she has drawn.',
    art: ['#0e5a6e', '#07243a'],
    badge: 'Premiere',
  },
  {
    id: 'percy-s3',
    title: 'Percy Jackson and the Olympians',
    service: 'Disney+',
    kind: 'series',
    year: 2026,
    rating: 'TV-PG',
    runtime: '3 seasons',
    genres: ['Fantasy', 'Family', 'Adventure'],
    logline: 'A demigod and his friends take on a prophecy none of them asked for.',
    art: ['#13405e', '#071a2c'],
  },
  {
    id: 'bluey',
    title: 'Bluey',
    service: 'Disney+',
    kind: 'series',
    year: 2026,
    rating: 'TV-Y',
    runtime: '4 seasons',
    genres: ['Animation', 'Family', 'Preschool'],
    logline: 'A blue heeler puppy turns an ordinary afternoon into an adventure.',
    art: ['#2563a8', '#0d2947'],
  },
  {
    id: 'inside-out-2',
    title: 'Inside Out 2',
    service: 'Disney+',
    kind: 'film',
    year: 2024,
    rating: 'PG',
    runtime: '1h 36m',
    genres: ['Animation', 'Family', 'Comedy'],
    logline: 'New emotions move into headquarters right as Riley turns thirteen.',
    art: ['#3a2a6b', '#150f2e'],
  },
  {
    id: 'mandalorian',
    title: 'The Mandalorian',
    service: 'Disney+',
    kind: 'series',
    year: 2025,
    rating: 'TV-14',
    runtime: '4 seasons',
    genres: ['Sci-Fi', 'Action', 'Adventure'],
    logline: 'A bounty hunter keeps choosing the harder road for the child in his care.',
    art: ['#3f3326', '#161108'],
  },
  {
    id: 'bear-s5',
    title: 'The Bear',
    service: 'Hulu',
    kind: 'series',
    year: 2026,
    rating: 'TV-MA',
    runtime: '5 seasons',
    genres: ['Drama', 'Comedy'],
    logline: 'A kitchen runs on noise, debt and the hope of one clean service.',
    art: ['#5a1f1f', '#210a0a'],
  },
  {
    id: 'only-murders',
    title: 'Only Murders in the Building',
    service: 'Hulu',
    kind: 'series',
    year: 2026,
    rating: 'TV-MA',
    runtime: '7 seasons',
    genres: ['Comedy', 'Mystery'],
    logline: 'Three neighbours with one podcast and far too many suspects.',
    art: ['#1f4536', '#0a1a14'],
  },
  {
    id: 'shogun',
    title: 'Shogun',
    service: 'Hulu',
    kind: 'series',
    year: 2025,
    rating: 'TV-MA',
    runtime: '2 seasons',
    genres: ['Drama', 'History'],
    logline: 'An English sailor washes ashore into a war of succession.',
    art: ['#43304a', '#17101c'],
  },
  {
    id: 'mnf-w14',
    title: 'Monday Night Football, Week 14',
    service: 'ESPN+',
    kind: 'live',
    year: 2026,
    rating: 'TV-G',
    runtime: 'Live now',
    genres: ['NFL', 'Live'],
    logline: 'Division lead on the line in the second half.',
    art: ['#0b3d2e', '#04150f'],
    badge: 'Live',
    startsAt: 'Second quarter',
  },
  {
    id: 'heat-knicks',
    title: 'Heat at Knicks',
    service: 'ESPN+',
    kind: 'live',
    year: 2026,
    rating: 'TV-G',
    runtime: 'Live now',
    genres: ['NBA', 'Live'],
    logline: 'Tip-off from Madison Square Garden.',
    art: ['#243a7a', '#0b1330'],
    badge: 'Live',
    startsAt: 'First quarter',
  },
  {
    id: 'cfp-r1',
    title: 'College Football Playoff, first round',
    service: 'ESPN+',
    kind: 'live',
    year: 2026,
    rating: 'TV-G',
    runtime: 'Dec 19',
    genres: ['NCAAF', 'Live'],
    logline: 'Four campus sites, one bracket.',
    art: ['#6b4a12', '#241706'],
    startsAt: 'Fri 7:30p ET',
  },
]

export const continueWatching: CatalogTitle[] = [
  { ...required('bear-s5'), progressPct: 62, episodesLeft: 4 },
  { ...required('andor-s3'), progressPct: 28, episodesLeft: 7 },
  { ...required('shogun'), progressPct: 81, episodesLeft: 2 },
  { ...required('mandalorian'), progressPct: 15, episodesLeft: 9 },
]

export const collections: Collection[] = [
  { id: 'trending', label: 'Trending now', titleIds: ['andor-s3', 'moana-3', 'bear-s5', 'percy-s3', 'shogun', 'only-murders'] },
  { id: 'family', label: 'Family night', titleIds: ['bluey', 'moana-3', 'inside-out-2', 'percy-s3'] },
  { id: 'live', label: 'Live and upcoming sport', titleIds: ['mnf-w14', 'heat-knicks', 'cfp-r1'] },
  { id: 'originals', label: 'Originals', titleIds: ['andor-s3', 'mandalorian', 'bear-s5', 'shogun', 'only-murders'] },
]

export function titlesIn(collectionId: string): CatalogTitle[] {
  const collection = collections.find((entry) => entry.id === collectionId)
  if (!collection) return []
  return collection.titleIds.flatMap((id) => {
    const found = catalogTitles.find((title) => title.id === id)
    return found ? [found] : []
  })
}

function required(id: string): CatalogTitle {
  const found = catalogTitles.find((title) => title.id === id)
  if (!found) throw new Error(`catalog title not found: ${id}`)
  return found
}
