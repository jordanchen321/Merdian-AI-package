import { DEFAULT_APPEARANCE, type Appearance } from '../appearance'
import type { RawUiNode } from '../types'

// What the assistant can change, as data. The tools never touch the DOM and never emit
// markup: each one returns a new AppState, and the home screen is derived from it. That
// keeps the model's output checkable, because every field here is either a closed set, a
// colour, or a binding the existing validator already knows how to reject.

export type RowKind = 'rail' | 'schedule' | 'compare' | 'timeBudget'

export type RowPlan = {
  label: string
  kind: RowKind
  dataPath: string | null
  pick: string[] | null
  showProgress: boolean
  minutes: number | null
}

export type HomePlan = {
  heroDataPath: string | null
  heroPick: string | null
  rows: RowPlan[]
}

export type AppState = {
  appearance: Appearance
  home: HomePlan
}

export const DEFAULT_APP_STATE: AppState = {
  appearance: DEFAULT_APPEARANCE,
  home: {
    heroDataPath: 'featured',
    heroPick: null,
    rows: [
      row({ label: 'Continue watching', dataPath: 'rails.continueWatching', showProgress: true }),
      row({ label: 'Live and upcoming sport', dataPath: 'rails.live' }),
      row({ label: 'Trending now', dataPath: 'rails.trending' }),
      row({ label: 'Family night', dataPath: 'rails.family' }),
      row({ label: 'Originals', dataPath: 'rails.originals' }),
    ],
  },
}

function row(partial: Partial<RowPlan> & { label: string }): RowPlan {
  return {
    kind: 'rail',
    dataPath: null,
    pick: null,
    showProgress: false,
    minutes: null,
    ...partial,
  }
}

// The home screen is a tree like any other, so it goes through the same validator and the
// same registry as a screen the model wrote itself. Nothing here is a second rendering
// path: it only decides which nodes exist.
export function homeTree(
  home: HomePlan,
  data: unknown
): { title: string; summary: string; root: RawUiNode } {
  const children: RawUiNode[] = []

  const hero = heroNode(home, data)
  if (hero !== null) children.push(hero)
  for (const plan of home.rows) children.push(rowNode(plan))

  return {
    title: 'Home',
    summary: describe(home),
    root: { component: 'stack', props: { direction: 'vertical', gap: 'lg' }, children },
  }
}

function heroNode(home: HomePlan, data: unknown): RawUiNode | null {
  const props = { eyebrow: 'Featured on Meridian+' }

  // A pick composes a set, so it always resolves to an array, and a hero reads one title.
  // Rather than teach the binding door an exception, the id is turned into the path that
  // already names that title. An id that is not in the catalog keeps its pick, so the
  // validator reports the bad id in its own words instead of a missing path.
  if (home.heroPick !== null) {
    const at = catalogIndex(data, home.heroPick)
    return at === null
      ? { component: 'hero', pick: [home.heroPick], props }
      : { component: 'hero', dataPath: `catalog[${at}]`, props }
  }

  if (home.heroDataPath !== null) {
    return { component: 'hero', dataPath: home.heroDataPath, props }
  }
  return null
}

function catalogIndex(data: unknown, id: string): number | null {
  if (typeof data !== 'object' || data === null) return null
  const catalog = (data as { catalog?: unknown }).catalog
  if (!Array.isArray(catalog)) return null
  const at = catalog.findIndex(
    (title) => typeof title === 'object' && title !== null && (title as { id?: unknown }).id === id
  )
  return at < 0 ? null : at
}

function rowNode(plan: RowPlan): RawUiNode {
  const node: RawUiNode = { component: plan.kind, props: propsFor(plan) }
  if (plan.pick !== null) node.pick = plan.pick
  else if (plan.dataPath !== null) node.dataPath = plan.dataPath
  return node
}

function propsFor(plan: RowPlan): Record<string, unknown> {
  switch (plan.kind) {
    case 'rail':
      return { label: plan.label, showProgress: plan.showProgress }
    case 'timeBudget':
      return { label: plan.label, minutes: plan.minutes ?? 60 }
    case 'compare':
    case 'schedule':
      return { label: plan.label }
  }
}

function describe(home: HomePlan): string {
  if (home.rows.length === 0) return 'An empty home screen.'
  const labels = home.rows.map((plan) => plan.label)
  const last = labels[labels.length - 1] as string
  return labels.length === 1 ? `One row: ${last}.` : `${labels.slice(0, -1).join(', ')} and ${last}.`
}
