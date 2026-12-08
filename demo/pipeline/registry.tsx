import { z } from 'zod'

import { Badge } from './components/Badge'
import { Hero } from './components/Hero'
import { Callout } from './components/Callout'
import { Card } from './components/Card'
import { Compare } from './components/Compare'
import { DataList } from './components/DataList'
import { Divider } from './components/Divider'
import { Grid } from './components/Grid'
import { Heading } from './components/Heading'
import { PosterTile } from './components/PosterTile'
import { Rail } from './components/Rail'
import { RatingNote } from './components/RatingNote'
import { Schedule } from './components/Schedule'
import { Spotlight } from './components/Spotlight'
import { Stack } from './components/Stack'
import { Text } from './components/Text'
import { TimeBudget } from './components/TimeBudget'
import { defineContent, defineData, defineLayout, type NodeRegistry } from './types'

const tone = z.enum(['neutral', 'positive', 'warning', 'critical', 'accent'])

const title = z.object({
  id: z.string(),
  title: z.string(),
  service: z.enum(['Disney+', 'Hulu', 'ESPN+']),
  kind: z.enum(['series', 'film', 'live']),
  year: z.number(),
  rating: z.string(),
  runtime: z.string(),
  minutes: z.number(),
  genres: z.array(z.string()),
  logline: z.string(),
  art: z.tuple([z.string(), z.string()]),
  badge: z.string().optional(),
  progressPct: z.number().optional(),
  episodesLeft: z.number().optional(),
  startsAt: z.string().optional(),
})
const row = z.record(z.unknown())
const scalar = z.union([z.number(), z.string()])

export const registry = {
  stack: defineLayout({
    doc: 'Vertical or horizontal run of child nodes. The default container.',
    propsHint: "{ direction?: 'vertical' | 'horizontal', gap?: 'sm' | 'md' | 'lg' }",
    props: z.object({
      direction: z.enum(['vertical', 'horizontal']).default('vertical'),
      gap: z.enum(['sm', 'md', 'lg']).default('md'),
    }),
    Component: Stack,
  }),

  grid: defineLayout({
    doc: 'Equal-width columns that wrap on narrow screens. Use for a row of metrics or cards.',
    propsHint: '{ columns?: 2 | 3 | 4 }',
    props: z.object({ columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).default(3) }),
    Component: Grid,
  }),

  card: defineLayout({
    doc: 'Titled panel that groups related child nodes.',
    propsHint: '{ title?: string, subtitle?: string }',
    props: z.object({ title: z.string().optional(), subtitle: z.string().optional() }),
    Component: Card,
  }),

  heading: defineContent({
    doc: 'Section heading. Use level 2 for sections and 3 for subsections.',
    propsHint: '{ text: string, level?: 2 | 3 }',
    props: z.object({
      text: z.string().min(1),
      level: z.union([z.literal(2), z.literal(3)]).default(2),
    }),
    Component: Heading,
  }),

  text: defineContent({
    doc: 'A sentence or short paragraph of your own prose.',
    propsHint: '{ text: string, muted?: boolean }',
    props: z.object({ text: z.string().min(1), muted: z.boolean().default(false) }),
    Component: Text,
  }),

  badge: defineContent({
    doc: 'Small status pill. Use for a single short state word.',
    propsHint: "{ text: string, tone?: 'neutral' | 'positive' | 'warning' | 'critical' | 'accent' }",
    props: z.object({ text: z.string().min(1), tone: tone.default('neutral') }),
    Component: Badge,
  }),

  callout: defineContent({
    doc: 'Boxed note that carries a warning, a risk, or a recommended action.',
    propsHint: "{ title: string, text: string, tone?: 'neutral' | 'positive' | 'warning' | 'critical' }",
    props: z.object({
      title: z.string().min(1),
      text: z.string().min(1),
      tone: z.enum(['neutral', 'positive', 'warning', 'critical']).default('neutral'),
    }),
    Component: Callout,
  }),

  divider: defineContent({
    doc: 'Horizontal rule between sections.',
    propsHint: '{}',
    props: z.object({}),
    Component: Divider,
  }),

  hero: defineData({
    doc: 'The billboard at the top of a screen. One title, large artwork, play and watchlist controls. Use at most one per screen, as the first child.',
    propsHint: '{ eyebrow?: string, ctaLabel?: string }',
    bleed: true,
    props: z.object({ eyebrow: z.string().optional(), ctaLabel: z.string().optional() }),
    data: title,
    Component: Hero,
  }),

  rail: defineData({
    doc: 'A horizontally scrolling row of poster tiles, the standard way to show a list of titles. Set showProgress for a continue-watching row.',
    propsHint: '{ label: string, showProgress?: boolean }',
    props: z.object({ label: z.string().min(1), showProgress: z.boolean().default(false) }),
    data: z.array(title),
    Component: Rail,
  }),

  posterTile: defineData({
    doc: 'One poster tile on its own. Use for a single recommendation rather than a list.',
    propsHint: '{ showProgress?: boolean }',
    props: z.object({ showProgress: z.boolean().default(false) }),
    data: title,
    Component: PosterTile,
  }),



  list: defineData({
    doc: 'Bulleted list from an array in the dataset. Set `field` when the array holds objects.',
    propsHint: '{ field?: string, ordered?: boolean, limit?: number }',
    props: z.object({
      field: z.string().optional(),
      ordered: z.boolean().default(false),
      limit: z.number().int().positive().optional(),
    }),
    data: z.array(z.union([scalar, row])),
    Component: DataList,
  }),



  spotlight: defineData({
    doc: 'An editorial feature for one title: wide artwork beside a reason, the logline and a play control. Use it to explain a single recommendation, where a hero would only announce one.',
    propsHint: '{ reason?: string, ctaLabel?: string }',
    props: z.object({ reason: z.string().optional(), ctaLabel: z.string().optional() }),
    data: title,
    Component: Spotlight,
  }),

  timeBudget: defineData({
    doc: 'Titles drawn against a number of minutes, each bar one sitting, with a line at the budget and a count of what fits. Use whenever the question names an amount of time.',
    propsHint: '{ minutes: number, label: string }',
    props: z.object({ minutes: z.number().positive(), label: z.string().min(1) }),
    data: z.array(title),
    Component: TimeBudget,
  }),

  compare: defineData({
    doc: 'Two to six titles side by side as cards, each with artwork and the same labelled fields. Use when the question weighs titles against each other.',
    propsHint: '{ label?: string }',
    props: z.object({ label: z.string().optional() }),
    data: z.array(title).min(2).max(6),
    Component: Compare,
  }),

  schedule: defineData({
    doc: 'A time-ordered slate of titles on a vertical timeline, with a live marker. Use for what is on tonight and for live sport, where a rail loses the running order.',
    propsHint: '{ label: string }',
    props: z.object({ label: z.string().min(1) }),
    data: z.array(title),
    Component: Schedule,
  }),

  ratingNote: defineData({
    doc: 'One title with its rating shield, genre chips and a sentence of guidance. Use when the question is about who a title is suitable for.',
    propsHint: '{ note?: string }',
    props: z.object({ note: z.string().optional() }),
    data: title,
    Component: RatingNote,
  }),



} satisfies NodeRegistry

export type ComponentName = keyof typeof registry

export const COMPONENT_NAMES = Object.keys(registry) as ComponentName[]

export function isComponentName(name: string): name is ComponentName {
  return Object.prototype.hasOwnProperty.call(registry, name)
}
