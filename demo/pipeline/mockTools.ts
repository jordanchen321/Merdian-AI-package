import type { ToolCall } from './tools/applyToolCalls'

// What the assistant does when there is no ANTHROPIC_API_KEY. It matches a keyword and
// returns the tool calls a model would have made, so the rest of the pipeline — checking
// the arguments, rebuilding the screen, validating it, rendering it — runs exactly as it
// does with Claude. The demo stays honest about which one answered.

export type MockTurn = { say: string; calls: ToolCall[] }

let counter = 0
function call(name: string, args: Record<string, unknown>): ToolCall {
  counter += 1
  return { id: `mock_${counter}`, name, args }
}

export const mockTurns = {
  comedy: (): MockTurn => ({
    say: 'Pulled the short comedies to the front and left the sport out of it.',
    calls: [
      call('set_hero', { pick: 'only-murders' }),
      call('set_rows', {
        rows: [
          { label: 'Short and funny', kind: 'rail', pick: ['only-murders', 'bear-s5', 'phineas-ferb'] },
          { label: 'Keep watching', kind: 'rail', dataPath: 'rails.continueWatching', showProgress: true },
        ],
      }),
    ],
  }),

  family: (): MockTurn => ({
    say: 'Everything here is rated TV-G or lower, with Bluey leading.',
    calls: [
      call('set_hero', { pick: 'bluey' }),
      call('set_rows', {
        rows: [
          { label: 'Gentle and short', kind: 'rail', pick: ['bluey', 'phineas-ferb', 'gravity-falls'] },
          { label: 'Family night', kind: 'rail', dataPath: 'rails.family' },
        ],
      }),
    ],
  }),

  live: (): MockTurn => ({
    say: 'Put the slate in running order so you can see what is on now.',
    calls: [
      call('set_hero', { dataPath: 'rails.live[0]' }),
      call('set_rows', { rows: [{ label: "Today's slate", kind: 'schedule', dataPath: 'rails.live' }] }),
    ],
  }),

  time: (): MockTurn => ({
    say: 'Drew what you could start against the time you have.',
    calls: [
      call('set_rows', {
        rows: [
          {
            label: 'What fits before bed',
            kind: 'timeBudget',
            minutes: 45,
            pick: ['bluey', 'phineas-ferb', 'only-murders', 'bear-s5'],
          },
          { label: 'Keep watching', kind: 'rail', dataPath: 'rails.continueWatching', showProgress: true },
        ],
      }),
    ],
  }),

  look: (): MockTurn => ({
    say: 'Warmed the whole thing up and gave the tiles more room.',
    calls: [
      call('set_theme', { mode: 'dusk', accent: '#e8a33d' }),
      call('set_density', { density: 'cinematic', corners: 'round' }),
    ],
  }),

  viewer: (): MockTurn => ({
    say: 'Left the billboard where it was and brought what you started back to the top.',
    calls: [
      call('set_rows', {
        rows: [
          { label: 'Continue watching', kind: 'rail', dataPath: 'rails.continueWatching', showProgress: true },
          { label: 'Trending now', kind: 'rail', dataPath: 'rails.trending' },
        ],
      }),
    ],
  }),
} satisfies Record<string, () => MockTurn>

export type MockTurnName = keyof typeof mockTurns

const KEYWORDS: readonly (readonly [MockTurnName, readonly string[]])[] = [
  ['look', ['dark', 'bright', 'warm', 'cosy', 'cozy', 'colour', 'color', 'theme', 'bigger', 'smaller', 'tighter', 'look']],
  ['time', ['minute', 'hour', 'before bed', 'time', 'short enough', 'fits']],
  ['family', ['kid', 'child', 'family', '7 year old', 'young']],
  ['comedy', ['funny', 'comedy', 'laugh', 'light']],
  ['live', ['live', 'sport', 'game', 'nfl', 'nba']],
]

export function mockTurnFor(request: string): MockTurn {
  const asked = request.toLowerCase()
  const hit = KEYWORDS.find(([, words]) => words.some((word) => asked.includes(word)))
  return hit === undefined ? mockTurns.viewer() : mockTurns[hit[0]]()
}

// A call built to fail, so the inspector has something to show when the switch is on.
export function brokenTurn(): MockTurn {
  return {
    say: 'These calls are wrong on purpose, so the checks have something to catch.',
    calls: [
      call('set_lighting', { brightness: 11 }),
      call('set_theme', { mode: 'neon', accent: 'warm' }),
      call('set_rows', { rows: [{ label: 'Nothing here', kind: 'rail', pick: ['the-mandalorian-s4'] }] }),
    ],
  }
}
