import { z } from 'zod'

import { BarChart } from './components/BarChart'
import { Badge } from './components/Badge'
import { Hero } from './components/Hero'
import { Callout } from './components/Callout'
import { Card } from './components/Card'
import { Compare } from './components/Compare'
import { DataList } from './components/DataList'
import { DataTable } from './components/DataTable'
import { Divider } from './components/Divider'
import { Donut } from './components/Donut'
import { Grid } from './components/Grid'
import { Heading } from './components/Heading'
import { KeyValue } from './components/KeyValue'
import { Leaderboard } from './components/Leaderboard'
import { Metric } from './components/Metric'
import { PosterTile } from './components/PosterTile'
import { Progress } from './components/Progress'
import { Rail } from './components/Rail'
import { RatingNote } from './components/RatingNote'
import { Schedule } from './components/Schedule'
import { Spotlight } from './components/Spotlight'
import { Stack } from './components/Stack'
import { Text } from './components/Text'
import { TimeBudget } from './components/TimeBudget'
import { TrendLine } from './components/TrendLine'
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

  metric: defineData({
    doc: 'One headline number or short string read from the dataset.',
    propsHint: "{ label: string, format?: 'currency' | 'number' | 'percent' | 'text', unit?: string, hint?: string }",
    props: z.object({
      label: z.string().min(1),
      format: z.enum(['currency', 'number', 'percent', 'text']).default('number'),
      unit: z.string().optional(),
      hint: z.string().optional(),
    }),
    data: scalar,
    Component: Metric,
  }),

  table: defineData({
    doc: 'Rows from an array in the dataset. Name every column you want shown.',
    propsHint:
      "{ columns: [{ key: string, label: string, format?: 'currency' | 'number' | 'percent' | 'text' | 'badge' }], limit?: number }",
    props: z.object({
      columns: z
        .array(
          z.object({
            key: z.string().min(1),
            label: z.string().min(1),
            format: z.enum(['currency', 'number', 'percent', 'text', 'badge']).default('text'),
          })
        )
        .min(1),
      limit: z.number().int().positive().optional(),
    }),
    data: z.array(row),
    Component: DataTable,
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

  barChart: defineData({
    doc: 'Horizontal bars comparing one numeric field across rows of an array.',
    propsHint:
      "{ labelKey: string, valueKey: string, compareKey?: string, format?: 'currency' | 'number' | 'percent' }",
    props: z.object({
      labelKey: z.string().min(1),
      valueKey: z.string().min(1),
      compareKey: z.string().optional(),
      format: z.enum(['currency', 'number', 'percent']).default('number'),
    }),
    data: z.array(row),
    Component: BarChart,
  }),

  keyValue: defineData({
    doc: 'Every field of one object in the dataset, as label and value pairs.',
    propsHint: '{ omit?: string[] }',
    props: z.object({ omit: z.array(z.string()).default([]) }),
    data: row,
    Component: KeyValue,
  }),

  progress: defineData({
    doc: 'One number drawn against a target. The dataPath supplies the current value.',
    propsHint: "{ label: string, max: number, format?: 'currency' | 'number' }",
    props: z.object({
      label: z.string().min(1),
      max: z.number().positive(),
      format: z.enum(['currency', 'number']).default('number'),
    }),
    data: z.number(),
    Component: Progress,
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

  trendLine: defineData({
    doc: 'One numeric field across an ordered array, drawn as a line with the change since the first point. Use for anything over time; barChart cannot show a direction.',
    propsHint: "{ labelKey: string, valueKey: string, label?: string, format?: 'currency' | 'number' | 'percent' }",
    props: z.object({
      labelKey: z.string().min(1),
      valueKey: z.string().min(1),
      label: z.string().optional(),
      format: z.enum(['currency', 'number', 'percent']).default('number'),
    }),
    data: z.array(row),
    Component: TrendLine,
  }),

  leaderboard: defineData({
    doc: 'Rows ranked by one numeric field, highest first, numbered with the leader highlighted. Use when the question asks which ones lead, not how they all compare.',
    propsHint: "{ labelKey: string, valueKey: string, limit?: number, format?: 'currency' | 'number' | 'percent' }",
    props: z.object({
      labelKey: z.string().min(1),
      valueKey: z.string().min(1),
      limit: z.number().int().positive().max(20).default(5),
      format: z.enum(['currency', 'number', 'percent']).default('number'),
    }),
    data: z.array(row),
    Component: Leaderboard,
  }),

  donut: defineData({
    doc: 'One numeric field as a share of its own total, as a ring with a legend and percentages. Use for composition, such as how a total splits across regions or platforms.',
    propsHint: "{ labelKey: string, valueKey: string, label?: string, format?: 'currency' | 'number' | 'percent' }",
    props: z.object({
      labelKey: z.string().min(1),
      valueKey: z.string().min(1),
      label: z.string().optional(),
      format: z.enum(['currency', 'number', 'percent']).default('number'),
    }),
    data: z.array(row),
    Component: Donut,
  }),
} satisfies NodeRegistry

export type ComponentName = keyof typeof registry

export const COMPONENT_NAMES = Object.keys(registry) as ComponentName[]

export function isComponentName(name: string): name is ComponentName {
  return Object.prototype.hasOwnProperty.call(registry, name)
}
