import { catalogTitles, continueWatching, titlesIn, type CatalogTitle } from './catalog'
import {
  applyTelemetryTick as tickTelemetry,
  streamingDataset,
  type StreamingDataset,
} from './streamingDataset'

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
  telemetry: StreamingDataset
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
    quarter: streamingDataset.platform.quarter,
    dataNote: 'Synthetic catalog and telemetry for a portfolio demo. Unaffiliated with any company.',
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
  telemetry: streamingDataset,
}

const PROGRESS_STEP = 4

/**
 * One telemetry poll. Playback and subscriber numbers move, a live game joins the
 * slate, and continue-watching progress advances. The demo re-renders the same tree
 * against the result, so React rewrites only the values that changed.
 */
export function applyTelemetryTick(current: DemoDataset): DemoDataset {
  return {
    ...current,
    rails: {
      ...current.rails,
      continueWatching: current.rails.continueWatching.map((title) => ({
        ...title,
        progressPct: Math.min(100, (title.progressPct ?? 0) + PROGRESS_STEP),
      })),
    },
    telemetry: tickTelemetry(current.telemetry),
  }
}
