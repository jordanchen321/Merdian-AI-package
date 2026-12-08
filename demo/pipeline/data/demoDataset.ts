import { catalogTitles, continueWatching, titlesIn, type CatalogTitle } from './catalog'
export type DemoDataset = {
  app: {
    name: string
    profile: string
    quarter: string
    dataNote: string
  }
  featured: CatalogTitle
  rails: {
    continueWatching: CatalogTitle[]
    trending: CatalogTitle[]
    family: CatalogTitle[]
    live: CatalogTitle[]
    originals: CatalogTitle[]
  }
  catalog: CatalogTitle[]
}

function featuredTitle(): CatalogTitle {
  const found = catalogTitles.find((title) => title.id === 'andor-s3')
  if (!found) throw new Error('featured title missing from the catalog')
  return found
}

export const demoDataset: DemoDataset = {
  app: {
    name: 'Meridian+',
    profile: 'Jordan',
    quarter: 'Q4 FY26',
    dataNote: 'A synthetic catalog for a portfolio demo. Unaffiliated with any company.',
  },
  featured: featuredTitle(),
  rails: {
    continueWatching,
    trending: titlesIn('trending'),
    family: titlesIn('family'),
    live: titlesIn('live'),
    originals: titlesIn('originals'),
  },
  catalog: catalogTitles,
}

const PROGRESS_STEP = 4

// Watching moves the progress bars on the continue-watching row and nothing else, which
// is the point: the renderer rebuilds the tree, React compares it to the page, and only
// those bars change in the DOM.
export function advancePlayback(current: DemoDataset): DemoDataset {
  return {
    ...current,
    rails: {
      ...current.rails,
      continueWatching: current.rails.continueWatching.map((title) => ({
        ...title,
        progressPct: Math.min(100, (title.progressPct ?? 0) + PROGRESS_STEP),
      })),
    },
  }
}
