import type { RawUiNode, UiTree } from './types'
import { validateUiTree } from './validate'

export type ScreenId = 'browse' | 'watchlist' | 'sport'

type Screen = {
  id: ScreenId
  label: string
  raw: { title: string; summary: string; root: RawUiNode }
}

const browse: Screen['raw'] = {
  title: 'Home',
  summary: 'Picked up where you left off, plus what is live right now.',
  root: {
    component: 'stack',
    props: { direction: 'vertical', gap: 'lg' },
    children: [
      {
        component: 'hero',
        dataPath: 'featured',
        props: { eyebrow: 'Featured on Meridian+', ctaLabel: 'Play' },
      },
      {
        component: 'rail',
        dataPath: 'rails.continueWatching',
        props: { label: 'Continue watching', showProgress: true },
      },
      { component: 'rail', dataPath: 'rails.live', props: { label: 'Live and upcoming sport' } },
      { component: 'rail', dataPath: 'rails.trending', props: { label: 'Trending now' } },
      { component: 'rail', dataPath: 'rails.family', props: { label: 'Family night' } },
      { component: 'rail', dataPath: 'rails.originals', props: { label: 'Originals' } },
    ],
  },
}

const watchlist: Screen['raw'] = {
  title: 'Your list',
  summary: 'What you have started, and what you put aside for later.',
  root: {
    component: 'stack',
    props: { direction: 'vertical', gap: 'lg' },
    children: [
      { component: 'heading', props: { text: 'Your list', level: 2 } },
      {
        component: 'rail',
        dataPath: 'rails.continueWatching',
        props: { label: 'Keep watching', showProgress: true },
      },
      {
        component: 'rail',
        pick: ['gravity-falls', 'shogun', 'only-murders', 'percy-s3'],
        props: { label: 'Saved for later' },
      },
      {
        component: 'timeBudget',
        pick: ['bluey', 'bear-s5', 'only-murders', 'shogun'],
        props: { minutes: 45, label: 'What fits before bed' },
      },
    ],
  },
}

const sport: Screen['raw'] = {
  title: 'Sport',
  summary: 'What is on now and what is coming, in running order.',
  root: {
    component: 'stack',
    props: { direction: 'vertical', gap: 'lg' },
    children: [
      {
        component: 'hero',
        dataPath: 'rails.live[0]',
        props: { eyebrow: 'Live now', ctaLabel: 'Watch live' },
      },
      { component: 'schedule', dataPath: 'rails.live', props: { label: "Today's slate" } },
    ],
  },
}

export const SCREENS: readonly Screen[] = [
  { id: 'browse', label: 'Home', raw: browse },
  { id: 'watchlist', label: 'Watchlist', raw: watchlist },
  { id: 'sport', label: 'Sport', raw: sport },
]

export function buildScreen(id: ScreenId, data: unknown): UiTree {
  const screen = SCREENS.find((candidate) => candidate.id === id)
  if (screen === undefined) throw new Error(`no screen called \`${id}\``)

  const result = validateUiTree(screen.raw, data)
  if (result.ok) return result.tree

  const detail = result.issues.map((issue) => `${issue.nodePath}: ${issue.message}`).join('; ')
  throw new Error(`the ${id} screen no longer validates against the dataset: ${detail}`)
}
