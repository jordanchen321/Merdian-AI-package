export type CatalogTitle = {
  id: string
  title: string
  service: 'Disney+' | 'Hulu' | 'ESPN+'
  kind: 'series' | 'film' | 'live'
  year: number
  rating: string
  runtime: string
  minutes: number
  genres: string[]
  logline: string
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
    minutes: 48,
    genres: ['Sci-Fi', 'Drama'],
    logline: 'A reluctant spy becomes the architect of a rebellion.',
    art: ['#2f4f87', '#0a1020'],
    badge: 'New season',
  },
  {
    id: 'phineas-ferb',
    title: 'Phineas and Ferb',
    service: 'Disney+',
    kind: 'series',
    year: 2026,
    rating: 'TV-G',
    runtime: '5 seasons',
    minutes: 11,
    genres: ['Animation', 'Family', 'Comedy'],
    logline: 'Two stepbrothers turn every summer day into an impossible build.',
    art: ['#e8873f', '#2a1206'],
    badge: 'New season',
  },
  {
    id: 'percy-s3',
    title: 'Percy Jackson and the Olympians',
    service: 'Disney+',
    kind: 'series',
    year: 2026,
    rating: 'TV-PG',
    runtime: '3 seasons',
    minutes: 42,
    genres: ['Fantasy', 'Family', 'Adventure'],
    logline: 'A demigod and his friends take on a prophecy none of them asked for.',
    art: ['#1f6fa3', '#071a2c'],
  },
  {
    id: 'bluey',
    title: 'Bluey',
    service: 'Disney+',
    kind: 'series',
    year: 2026,
    rating: 'TV-Y',
    runtime: '4 seasons',
    minutes: 8,
    genres: ['Animation', 'Family', 'Preschool'],
    logline: 'A blue heeler puppy turns an ordinary afternoon into an adventure.',
    art: ['#3b8fe0', '#0d2947'],
  },
  {
    id: 'gravity-falls',
    title: 'Gravity Falls',
    service: 'Disney+',
    kind: 'series',
    year: 2026,
    rating: 'TV-Y7',
    minutes: 22,
    runtime: '2 seasons',
    genres: ['Animation', 'Family', 'Mystery'],
    logline: 'Twins spend a summer in a town where the woods keep secrets.',
    art: ['#2f6b4f', '#0a1a12'],
  },
  {
    id: 'mandalorian',
    title: 'The Mandalorian',
    service: 'Disney+',
    kind: 'series',
    year: 2025,
    rating: 'TV-14',
    runtime: '4 seasons',
    minutes: 38,
    genres: ['Sci-Fi', 'Action', 'Adventure'],
    logline: 'A bounty hunter keeps choosing the harder road for the child in his care.',
    art: ['#8a6c3f', '#161108'],
  },
  {
    id: 'bear-s5',
    title: 'The Bear',
    service: 'Hulu',
    kind: 'series',
    year: 2026,
    rating: 'TV-MA',
    runtime: '5 seasons',
    minutes: 30,
    genres: ['Drama', 'Comedy'],
    logline: 'A kitchen runs on noise, debt and the hope of one clean service.',
    art: ['#a33636', '#210a0a'],
  },
  {
    id: 'only-murders',
    title: 'Only Murders in the Building',
    service: 'Hulu',
    kind: 'series',
    year: 2026,
    rating: 'TV-MA',
    runtime: '7 seasons',
    minutes: 32,
    genres: ['Comedy', 'Mystery'],
    logline: 'Three neighbours with one podcast and far too many suspects.',
    art: ['#2e7d5c', '#0a1a14'],
  },
  {
    id: 'shogun',
    title: 'Shogun',
    service: 'Hulu',
    kind: 'series',
    year: 2025,
    rating: 'TV-MA',
    runtime: '2 seasons',
    minutes: 58,
    genres: ['Drama', 'History'],
    logline: 'An English sailor washes ashore into a war of succession.',
    art: ['#7b5591', '#17101c'],
  },
  {
    id: 'mnf-w14',
    title: 'Monday Night Football, Week 14',
    service: 'ESPN+',
    kind: 'live',
    year: 2026,
    rating: 'TV-G',
    runtime: 'Live now',
    minutes: 210,
    genres: ['NFL', 'Live'],
    logline: 'Division lead on the line in the second half.',
    art: ['#12805f', '#04150f'],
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
    minutes: 150,
    genres: ['NBA', 'Live'],
    logline: 'Tip-off from Madison Square Garden.',
    art: ['#3f62cf', '#0b1330'],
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
    minutes: 210,
    genres: ['NCAAF', 'Live'],
    logline: 'Four campus sites, one bracket.',
    art: ['#c08a24', '#241706'],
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
  { id: 'trending', label: 'Trending now', titleIds: ['andor-s3', 'mandalorian', 'bear-s5', 'percy-s3', 'shogun', 'only-murders'] },
  { id: 'family', label: 'Family night', titleIds: ['bluey', 'phineas-ferb', 'gravity-falls', 'percy-s3'] },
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
