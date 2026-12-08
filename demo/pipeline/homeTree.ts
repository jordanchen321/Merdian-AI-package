import type { UiTree } from './types'
import { validateUiTree } from './validate'

/**
 * The browse screen, written the way the model writes one. It goes through the same
 * validator as a model answer, so a mistyped dataPath here fails at startup rather
 * than rendering an empty row.
 */
const rawHomeTree = {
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

export function buildHomeTree(data: unknown): UiTree {
  const result = validateUiTree(rawHomeTree, data)
  if (result.ok) return result.tree
  const detail = result.issues.map((issue) => `${issue.nodePath}: ${issue.message}`).join('; ')
  throw new Error(`the home tree no longer validates against the dataset: ${detail}`)
}
