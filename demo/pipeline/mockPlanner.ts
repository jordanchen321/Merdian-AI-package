import type { RawUiNode } from './types'

export type MockPlan = {
  assistantMessage: string
  tree: { title: string; summary: string; root: RawUiNode }
}

export const mockPlans = {
  viewer: {
    assistantMessage: 'Andor leads tonight, and you are 81% through Shogun, so continue watching sits right under it.',
    tree: {
      title: 'What to watch tonight',
      summary: 'The featured title, then the rows you left unfinished and what everyone else is watching.',
      root: {
        component: 'stack',
        props: { gap: 'lg' },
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
          { component: 'rail', dataPath: 'rails.trending', props: { label: 'Trending now' } },
        ],
      },
    },
  },

  family: {
    assistantMessage: 'Bluey leads family night, and every title in that row is rated TV-PG or lower.',
    tree: {
      title: 'Family night',
      summary: 'A family pick up front, the whole family row below it, and what the ratings mean.',
      root: {
        component: 'stack',
        props: { gap: 'lg' },
        children: [
          {
            component: 'hero',
            dataPath: 'rails.family[0]',
            props: { eyebrow: 'Family night', ctaLabel: 'Play' },
          },
          {
            component: 'text',
            props: {
              text: 'Everything in this row is rated TV-PG or lower, and Bluey is the gentlest of them.',
            },
          },
          { component: 'rail', dataPath: 'rails.family', props: { label: 'Family night' } },
        ],
      },
    },
  },

  comedy: {
    assistantMessage: 'Only Murders and The Bear both run in half-hour episodes, so either one fits before bed. Live sport is left off.',
    tree: {
      title: 'Something funny before bed',
      summary: 'A comedy to lead with, then the short, light titles that fit a 40-minute window.',
      root: {
        component: 'stack',
        props: { gap: 'lg' },
        children: [
          {
            component: 'hero',
            dataPath: 'catalog[7]',
            props: { eyebrow: 'Half an hour, start to finish', ctaLabel: 'Play' },
          },
          {
            component: 'text',
            props: {
              text: 'Only Murders and The Bear both run in half-hour episodes, so either one finishes well inside the window.',
            },
          },
          {
            component: 'rail',
            pick: ['only-murders', 'bear-s5'],
            props: { label: 'Funny and short' },
          },
        ],
      },
    },
  },

  live: {
    assistantMessage: 'Monday Night Football is live now, and the rest of the slate runs in order under it.',
    tree: {
      title: 'Live sport',
      summary: 'What is on now, then the slate in running order.',
      root: {
        component: 'stack',
        props: { gap: 'lg' },
        children: [
          {
            component: 'hero',
            dataPath: 'rails.live[0]',
            props: { eyebrow: 'Live now', ctaLabel: 'Watch live' },
          },
          { component: 'schedule', dataPath: 'rails.live', props: { label: "Today's slate" } },
        ],
      },
    },
  },



} satisfies Record<string, MockPlan>

export type MockPlanName = keyof typeof mockPlans

const KEYWORDS: readonly (readonly [MockPlanName, readonly string[]])[] = [
  ['family', ['kid', 'child', 'family', '7 year old', 'young']],
  ['comedy', ['funny', 'comedy', 'laugh', 'light', 'before bed']],
  ['live', ['live', 'sport', 'game', 'nfl', 'nba', "tonight's game"]],
]

export function planFromMock(request: string): MockPlan {
  const asked = request.toLowerCase()
  const hit = KEYWORDS.find(([, words]) => words.some((word) => asked.includes(word)))
  return hit === undefined ? mockPlans.viewer : mockPlans[hit[0]]
}

export const brokenPlan: MockPlan = {
  assistantMessage: 'This tree is broken on purpose, so the validator has something to catch.',
  tree: {
    title: 'Broken on purpose',
    summary: 'One node fails each of the three validation passes.',
    root: {
      component: 'stack',
      props: { gap: 'md' },
      children: [
        { component: 'gauge', props: { label: 'Watch time', max: 100 } },
        { component: 'heading', props: { text: 'Tonight', level: 9 } },
        { component: 'hero', dataPath: 'featured.subscriberTotal', props: { eyebrow: 'Featured' } },
      ],
    },
  },
}
