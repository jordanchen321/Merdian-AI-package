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
              text: 'Only Murders and The Bear both run in half-hour episodes. Inside Out 2 is the longer one, if you have the evening.',
            },
          },
          {
            component: 'rail',
            pick: ['only-murders', 'bear-s5', 'inside-out-2'],
            props: { label: 'Funny and short' },
          },
        ],
      },
    },
  },

  live: {
    assistantMessage: 'Monday Night Football is live now at 8.42M peak concurrent, and the Playoff first round is Dec 19.',
    tree: {
      title: 'Live sport',
      summary: 'What is on now, plus the concurrency behind every event on the slate.',
      root: {
        component: 'stack',
        props: { gap: 'lg' },
        children: [
          { component: 'rail', dataPath: 'rails.live', props: { label: 'Live and upcoming sport' } },
          {
            component: 'card',
            props: { title: 'Event slate', subtitle: 'Peak concurrent viewers per event' },
            children: [
              {
                component: 'table',
                dataPath: 'telemetry.liveEvents',
                props: {
                  columns: [
                    { key: 'event', label: 'Event' },
                    { key: 'league', label: 'League' },
                    { key: 'date', label: 'Date' },
                    { key: 'status', label: 'Status', format: 'badge' },
                    { key: 'peakConcurrentM', label: 'Peak concurrent (M)', format: 'number' },
                  ],
                },
              },
            ],
          },
        ],
      },
    },
  },

  playback: {
    assistantMessage: 'Smart TV is the weak surface: 2.1% of starts fail and p95 startup runs to 4.9 seconds.',
    tree: {
      title: 'Playback health',
      summary: 'Engagement is steady, but start failures and rebuffering concentrate on the living-room devices.',
      root: {
        component: 'stack',
        props: { gap: 'lg' },
        children: [
          { component: 'heading', props: { text: 'Playback health' } },
          {
            component: 'grid',
            props: { columns: 3 },
            children: [
              {
                component: 'metric',
                dataPath: 'telemetry.engagement.dailyActiveUsersM',
                props: { label: 'Daily active users', format: 'number', unit: 'M' },
              },
              {
                component: 'metric',
                dataPath: 'telemetry.engagement.avgWatchMinutes',
                props: { label: 'Avg watch time', format: 'number', unit: 'min' },
              },
              {
                component: 'metric',
                dataPath: 'telemetry.engagement.completionRate',
                props: { label: 'Completion rate', format: 'percent' },
              },
            ],
          },
          {
            component: 'card',
            props: { title: 'Playback by platform' },
            children: [
              {
                component: 'table',
                dataPath: 'telemetry.playback',
                props: {
                  columns: [
                    { key: 'platform', label: 'Platform' },
                    { key: 'sessionsM', label: 'Sessions (M)', format: 'number' },
                    { key: 'startFailureRate', label: 'Start failures', format: 'percent' },
                    { key: 'rebufferRatio', label: 'Rebuffer ratio', format: 'percent' },
                    { key: 'p95StartupMs', label: 'p95 startup (ms)', format: 'number' },
                  ],
                },
              },
            ],
          },
          {
            component: 'callout',
            props: {
              title: 'Smart TV is the worst platform',
              text: 'It fails 2.1% of starts, rebuffers on 2.6% of playback and holds a 4,880ms p95 startup, the slowest of the seven.',
              tone: 'critical',
            },
          },
        ],
      },
    },
  },

  signups: {
    assistantMessage: 'Andor S3 drove 318K attributed signups, ahead of Moana 3 at 241K, against a 190M quarter target.',
    tree: {
      title: 'What drives signups',
      summary: 'Signups attributed to each title, and how close the subscriber base is to the quarter target.',
      root: {
        component: 'stack',
        props: { gap: 'lg' },
        children: [
          { component: 'heading', props: { text: 'What drives signups' } },
          {
            component: 'card',
            props: { title: 'Signups attributed by title', subtitle: 'Thousands of signups' },
            children: [
              {
                component: 'barChart',
                dataPath: 'telemetry.titles',
                props: { labelKey: 'title', valueKey: 'signupsAttributedK', format: 'number' },
              },
            ],
          },
          {
            component: 'progress',
            dataPath: 'telemetry.subscribers.totalM',
            props: { label: 'Subscribers against the quarter target', max: 190, format: 'number' },
          },
          {
            component: 'card',
            props: { title: 'Title performance' },
            children: [
              {
                component: 'table',
                dataPath: 'telemetry.titles',
                props: {
                  columns: [
                    { key: 'title', label: 'Title' },
                    { key: 'service', label: 'Service' },
                    { key: 'premiere', label: 'Premiere' },
                    { key: 'hoursStreamedM', label: 'Hours (M)', format: 'number' },
                    { key: 'completionRate', label: 'Completion', format: 'percent' },
                    { key: 'signupsAttributedK', label: 'Signups (K)', format: 'number' },
                  ],
                },
              },
            ],
          },
        ],
      },
    },
  },

  regions: {
    assistantMessage: 'Latin America leads net adds at 720K, but it also churns fastest at 5.2% and earns the least per user.',
    tree: {
      title: 'Regional performance',
      summary: 'Net adds by region, with the subscriber base, churn and ARPU behind each one.',
      root: {
        component: 'stack',
        props: { gap: 'lg' },
        children: [
          { component: 'heading', props: { text: 'Regional performance' } },
          {
            component: 'card',
            props: { title: 'Net adds by region', subtitle: 'Thousands of subscribers' },
            children: [
              {
                component: 'barChart',
                dataPath: 'telemetry.regions',
                props: { labelKey: 'region', valueKey: 'netAddsK', format: 'number' },
              },
            ],
          },
          {
            component: 'card',
            props: { title: 'Regions in full' },
            children: [
              {
                component: 'table',
                dataPath: 'telemetry.regions',
                props: {
                  columns: [
                    { key: 'region', label: 'Region' },
                    { key: 'subscribersM', label: 'Subscribers (M)', format: 'number' },
                    { key: 'netAddsK', label: 'Net adds (K)', format: 'number' },
                    { key: 'churnRate', label: 'Churn', format: 'percent' },
                    { key: 'arpu', label: 'ARPU', format: 'currency' },
                  ],
                },
              },
            ],
          },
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
  ['playback', ['playback', 'error', 'buffer', 'startup', 'failing', 'quality']],
  ['signups', ['signup', 'subscriber', 'growth', 'acquisition', 'drove']],
  ['regions', ['region', 'international', 'europe', 'latin', 'apac']],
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
        { component: 'gauge', props: { label: 'Subscriber growth', max: 100 } },
        { component: 'heading', props: { text: 'Subscriber growth', level: 9 } },
        {
          component: 'metric',
          dataPath: 'telemetry.subscribers.subscriberTotal',
          props: { label: 'Subscribers', format: 'number' },
        },
      ],
    },
  },
}
