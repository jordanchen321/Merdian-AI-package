export type Title = {
  title: string
  service: 'Disney+' | 'Hulu' | 'ESPN+'
  category: string
  premiere: string
  hoursStreamedM: number
  completionRate: number
  signupsAttributedK: number
  status: 'live' | 'rolling out' | 'archived'
}

export type PlaybackPlatform = {
  platform: string
  sessionsM: number
  startFailureRate: number
  rebufferRatio: number
  avgStartupMs: number
  p95StartupMs: number
}

export type LiveEvent = {
  event: string
  league: string
  date: string
  peakConcurrentM: number
  streamStarts: number
  errorRate: number
  status: 'scheduled' | 'live' | 'completed'
}

export type Region = {
  region: string
  subscribersM: number
  netAddsK: number
  churnRate: number
  arpu: number
}

export type TrendMonth = {
  month: string
  netAddsK: number
  churnedK: number
}

export type Experiment = {
  name: string
  surface: string
  exposureM: number
  liftPct: number
  confidence: number
  status: 'running' | 'shipped' | 'reverted'
}

export type StreamingDataset = {
  platform: {
    name: string
    quarter: string
    services: number
    dataNote: string
    lastTick: string
  }
  subscribers: {
    totalM: number
    netAddsK: number
    churnRate: number
    arpu: number
    adTierShare: number
    trialConversion: number
    quarterTargetM: number
  }
  engagement: {
    dailyActiveUsersM: number
    avgWatchMinutes: number
    completionRate: number
    sessionsPerUser: number
  }
  titles: Title[]
  playback: PlaybackPlatform[]
  liveEvents: LiveEvent[]
  regions: Region[]
  subscriberTrend: TrendMonth[]
  experiments: Experiment[]
}

export const streamingDataset: StreamingDataset = {
  platform: {
    name: 'Streaming operations console',
    quarter: 'FY26 Q1',
    services: 3,
    dataNote: 'Synthetic data for a portfolio demo. Not affiliated with any company.',
    lastTick: '2026-12-07T18:40:00Z',
  },
  subscribers: {
    totalM: 184.6,
    netAddsK: 2_410,
    churnRate: 0.041,
    arpu: 7.82,
    adTierShare: 0.38,
    trialConversion: 0.63,
    quarterTargetM: 190,
  },
  engagement: {
    dailyActiveUsersM: 61.4,
    avgWatchMinutes: 94,
    completionRate: 0.71,
    sessionsPerUser: 3.2,
  },
  titles: [
    {
      title: 'Andor S3',
      service: 'Disney+',
      category: 'Original series',
      premiere: '2026-11-18',
      hoursStreamedM: 412.8,
      completionRate: 0.78,
      signupsAttributedK: 318,
      status: 'live',
    },
    {
      title: 'Moana 3',
      service: 'Disney+',
      category: 'Feature film',
      premiere: '2026-11-27',
      hoursStreamedM: 286.5,
      completionRate: 0.84,
      signupsAttributedK: 241,
      status: 'live',
    },
    {
      title: 'The Bear S5',
      service: 'Hulu',
      category: 'Original series',
      premiere: '2026-10-30',
      hoursStreamedM: 198.2,
      completionRate: 0.69,
      signupsAttributedK: 164,
      status: 'live',
    },
    {
      title: 'Monday Night Countdown',
      service: 'ESPN+',
      category: 'Studio show',
      premiere: '2026-09-08',
      hoursStreamedM: 142.6,
      completionRate: 0.52,
      signupsAttributedK: 96,
      status: 'live',
    },
    {
      title: 'Percy Jackson S3',
      service: 'Disney+',
      category: 'Original series',
      premiere: '2026-12-04',
      hoursStreamedM: 88.4,
      completionRate: 0.74,
      signupsAttributedK: 112,
      status: 'rolling out',
    },
    {
      title: 'Only Murders S7',
      service: 'Hulu',
      category: 'Original series',
      premiere: '2026-08-12',
      hoursStreamedM: 76.9,
      completionRate: 0.66,
      signupsAttributedK: 48,
      status: 'archived',
    },
  ],
  playback: [
    {
      platform: 'iOS',
      sessionsM: 142.3,
      startFailureRate: 0.004,
      rebufferRatio: 0.006,
      avgStartupMs: 740,
      p95StartupMs: 1_880,
    },
    {
      platform: 'Android',
      sessionsM: 118.7,
      startFailureRate: 0.007,
      rebufferRatio: 0.011,
      avgStartupMs: 910,
      p95StartupMs: 2_410,
    },
    {
      platform: 'Web',
      sessionsM: 96.4,
      startFailureRate: 0.009,
      rebufferRatio: 0.014,
      avgStartupMs: 1_120,
      p95StartupMs: 2_980,
    },
    {
      platform: 'Roku',
      sessionsM: 88.1,
      startFailureRate: 0.018,
      rebufferRatio: 0.023,
      avgStartupMs: 1_640,
      p95StartupMs: 4_120,
    },
    {
      platform: 'Fire TV',
      sessionsM: 71.5,
      startFailureRate: 0.012,
      rebufferRatio: 0.017,
      avgStartupMs: 1_380,
      p95StartupMs: 3_460,
    },
    {
      platform: 'Smart TV',
      sessionsM: 64.9,
      startFailureRate: 0.021,
      rebufferRatio: 0.026,
      avgStartupMs: 1_790,
      p95StartupMs: 4_880,
    },
    {
      platform: 'Game console',
      sessionsM: 29.2,
      startFailureRate: 0.006,
      rebufferRatio: 0.009,
      avgStartupMs: 980,
      p95StartupMs: 2_240,
    },
  ],
  liveEvents: [
    {
      event: 'Monday Night Football, Week 14',
      league: 'NFL',
      date: '2026-12-07',
      peakConcurrentM: 8.42,
      streamStarts: 14_380_000,
      errorRate: 0.013,
      status: 'live',
    },
    {
      event: 'Lakers at Celtics',
      league: 'NBA',
      date: '2026-12-06',
      peakConcurrentM: 3.18,
      streamStarts: 5_640_000,
      errorRate: 0.008,
      status: 'completed',
    },
    {
      event: 'College Football Playoff, first round',
      league: 'NCAAF',
      date: '2026-12-19',
      peakConcurrentM: 0,
      streamStarts: 0,
      errorRate: 0,
      status: 'scheduled',
    },
    {
      event: 'UFC 327',
      league: 'UFC',
      date: '2026-12-05',
      peakConcurrentM: 1.94,
      streamStarts: 2_870_000,
      errorRate: 0.021,
      status: 'completed',
    },
    {
      event: 'Premier League, Arsenal at Liverpool',
      league: 'EPL',
      date: '2026-12-13',
      peakConcurrentM: 0,
      streamStarts: 0,
      errorRate: 0,
      status: 'scheduled',
    },
  ],
  regions: [
    { region: 'US and Canada', subscribersM: 62.4, netAddsK: 540, churnRate: 0.038, arpu: 9.64 },
    { region: 'Europe', subscribersM: 41.8, netAddsK: 610, churnRate: 0.036, arpu: 8.12 },
    { region: 'Latin America', subscribersM: 34.2, netAddsK: 720, churnRate: 0.052, arpu: 5.18 },
    { region: 'Asia Pacific', subscribersM: 39.6, netAddsK: 480, churnRate: 0.047, arpu: 4.86 },
    { region: 'Middle East and Africa', subscribersM: 6.6, netAddsK: 60, churnRate: 0.044, arpu: 5.42 },
  ],
  subscriberTrend: [
    { month: 'Jul', netAddsK: 1_640, churnedK: 1_180 },
    { month: 'Aug', netAddsK: 1_820, churnedK: 1_240 },
    { month: 'Sep', netAddsK: 2_060, churnedK: 1_310 },
    { month: 'Oct', netAddsK: 2_240, churnedK: 1_290 },
    { month: 'Nov', netAddsK: 2_680, churnedK: 1_360 },
    { month: 'Dec', netAddsK: 2_410, churnedK: 1_420 },
  ],
  experiments: [
    {
      name: 'Continue watching above hero',
      surface: 'Home, connected TV',
      exposureM: 24.6,
      liftPct: 3.4,
      confidence: 0.97,
      status: 'shipped',
    },
    {
      name: 'Autoplay trailer on focus',
      surface: 'Title detail, mobile',
      exposureM: 18.2,
      liftPct: -1.2,
      confidence: 0.91,
      status: 'reverted',
    },
    {
      name: 'Live badge on sports rail',
      surface: 'Home, all platforms',
      exposureM: 31.4,
      liftPct: 2.1,
      confidence: 0.88,
      status: 'running',
    },
    {
      name: 'Bundle upsell after episode 1',
      surface: 'Post-play, mobile',
      exposureM: 9.8,
      liftPct: 5.6,
      confidence: 0.94,
      status: 'running',
    },
  ],
}

const ARRIVING_EVENT: LiveEvent = {
  event: 'Heat at Knicks',
  league: 'NBA',
  date: '2026-12-07',
  peakConcurrentM: 0.42,
  streamStarts: 310_000,
  errorRate: 0.004,
  status: 'live',
}

/**
 * One telemetry poll. Concurrency, failure rates and net adds move, and a second
 * live event joins the slate. The demo re-renders the same tree against the result,
 * so React rewrites only the values that changed.
 */
export function applyTelemetryTick(current: StreamingDataset): StreamingDataset {
  const alreadyArrived = current.liveEvents.some((event) => event.event === ARRIVING_EVENT.event)
  const round = (value: number, places: number) => Number(value.toFixed(places))

  return {
    ...current,
    platform: { ...current.platform, lastTick: new Date().toISOString() },
    subscribers: {
      ...current.subscribers,
      totalM: round(current.subscribers.totalM + 0.07, 2),
      netAddsK: current.subscribers.netAddsK + 68,
      churnRate: round(current.subscribers.churnRate + 0.0004, 4),
    },
    engagement: {
      ...current.engagement,
      dailyActiveUsersM: round(current.engagement.dailyActiveUsersM + 0.9, 1),
      avgWatchMinutes: current.engagement.avgWatchMinutes + 1,
    },
    playback: current.playback.map((platform) => ({
      ...platform,
      startFailureRate: round(platform.startFailureRate * 1.12, 4),
      rebufferRatio: round(platform.rebufferRatio * 1.08, 4),
      p95StartupMs: Math.round(platform.p95StartupMs * 1.05),
    })),
    liveEvents: (alreadyArrived ? current.liveEvents : [ARRIVING_EVENT, ...current.liveEvents]).map(
      (event) =>
        event.status === 'live'
          ? {
              ...event,
              peakConcurrentM: round(event.peakConcurrentM + 0.21, 2),
              streamStarts: event.streamStarts + 240_000,
            }
          : event
    ),
  }
}
