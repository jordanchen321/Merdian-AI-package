import { z } from 'zod'

import { CORNERS, DENSITY, THEMES } from '../appearance'
import { toJsonSchema, type JsonSchema } from './jsonSchema'
import { DEFAULT_APP_STATE, type AppState, type RowPlan } from './appState'

// The assistant's whole vocabulary. Claude does not write a screen; it calls these, and
// each call returns a new AppState. Every argument is a closed set, a colour, or a binding
// the existing validator already knows how to reject, so a call can be checked before it
// reaches the page.

const HEX = /^#[0-9a-fA-F]{6}$/

const rowSchema = z.object({
  label: z.string().min(1).describe('The heading shown above the row.'),
  kind: z
    .enum(['rail', 'schedule', 'compare', 'timeBudget'])
    .describe(
      'rail: a scrolling row of tiles, the normal choice. schedule: a running order with a live marker, for what is on. compare: two to six titles side by side. timeBudget: titles drawn against the minutes the viewer has.'
    ),
  dataPath: z
    .string()
    .optional()
    .describe('A path from the dataset catalog, such as rails.trending. Use this or pick, never both.'),
  pick: z
    .array(z.string().min(1))
    .optional()
    .describe('Title ids from the title catalog, in the order you want them. Use for any set no existing rail holds.'),
  showProgress: z.boolean().optional().describe('Draw a progress bar on each tile. Only for a continue-watching row.'),
  minutes: z.number().positive().optional().describe('Required when kind is timeBudget: the minutes the viewer has.'),
})

const themeSchema = z.object({
  mode: z
    .enum(Object.keys(THEMES) as [string, ...string[]])
    .optional()
    .describe('midnight: the default deep navy. noir: neutral black. dusk: warm plum. aurora: deep teal.'),
  accent: z
    .string()
    .regex(HEX)
    .optional()
    .describe('Six-digit hex, such as #0063e5. It colours controls, progress bars and data marks.'),
})

const densitySchema = z.object({
  density: z
    .enum(Object.keys(DENSITY) as [string, ...string[]])
    .optional()
    .describe('How large the tiles are and how much air the page has. cinematic is the largest.'),
  corners: z
    .enum(Object.keys(CORNERS) as [string, ...string[]])
    .optional()
    .describe('How rounded tiles and cards are.'),
})

const railsSchema = z.object({
  rows: z.array(rowSchema).min(1).max(8).describe('The rows of the home screen, top to bottom. This replaces every row.'),
})

const heroSchema = z.object({
  dataPath: z.string().optional().describe('A path to one title, such as featured or rails.live[0].'),
  pick: z.string().optional().describe('One title id from the title catalog.'),
  clear: z.boolean().optional().describe('Remove the billboard entirely and lead with the first row.'),
})

const resetSchema = z.object({})

export type ToolName = 'set_theme' | 'set_density' | 'set_rows' | 'set_hero' | 'reset_app'

type Tool = {
  description: string
  input: z.ZodObject<z.ZodRawShape>
  apply: (args: Record<string, unknown>, state: AppState) => AppState
}

export const TOOLS: Record<ToolName, Tool> = {
  set_theme: {
    description:
      'Recolour the app. Use when the request is about mood, warmth, brightness or a colour. Changes nothing about what is on the screen.',
    input: themeSchema,
    apply: (raw, state) => {
      const args = themeSchema.parse(raw)
      return {
        ...state,
        appearance: {
          ...state.appearance,
          mode: (args.mode ?? state.appearance.mode) as AppState['appearance']['mode'],
          accent: args.accent ?? state.appearance.accent,
        },
      }
    },
  },

  set_density: {
    description:
      'Change how large the tiles are, how much air the page has, and how rounded things are. Use for "bigger", "tighter", "show me more at once", "softer".',
    input: densitySchema,
    apply: (raw, state) => {
      const args = densitySchema.parse(raw)
      return {
        ...state,
        appearance: {
          ...state.appearance,
          density: (args.density ?? state.appearance.density) as AppState['appearance']['density'],
          corners: (args.corners ?? state.appearance.corners) as AppState['appearance']['corners'],
        },
      }
    },
  },

  set_rows: {
    description:
      'Replace the rows of the home screen. This is how you answer what someone wants to watch: build the rows that answer it, in the order you want them read.',
    input: railsSchema,
    apply: (raw, state) => {
      const args = railsSchema.parse(raw)
      const rows: RowPlan[] = args.rows.map((row) => ({
        label: row.label,
        kind: row.kind as RowPlan['kind'],
        dataPath: row.dataPath ?? null,
        pick: row.pick ?? null,
        showProgress: row.showProgress ?? false,
        minutes: row.minutes ?? null,
      }))
      return { ...state, home: { ...state.home, rows } }
    },
  },

  set_hero: {
    description:
      'Change the billboard at the top of the home screen, or clear it. Use when one title should lead.',
    input: heroSchema,
    apply: (raw, state) => {
      const args = heroSchema.parse(raw)
      if (args.clear === true) {
        return { ...state, home: { ...state.home, heroDataPath: null, heroPick: null } }
      }
      return {
        ...state,
        home: {
          ...state.home,
          heroDataPath: args.pick === undefined ? args.dataPath ?? state.home.heroDataPath : null,
          heroPick: args.pick ?? null,
        },
      }
    },
  },

  reset_app: {
    description: 'Put the look and the home screen back to how they started.',
    input: resetSchema,
    apply: () => DEFAULT_APP_STATE,
  },
}

export const TOOL_NAMES = Object.keys(TOOLS) as ToolName[]

export function isToolName(name: string): name is ToolName {
  return Object.prototype.hasOwnProperty.call(TOOLS, name)
}

// The wire format the Messages API wants. Derived, never hand-written, so the schema the
// model is given is the schema its arguments are checked against.
export function toolDefinitions(): { name: string; description: string; input_schema: JsonSchema }[] {
  return TOOL_NAMES.map((name) => ({
    name,
    description: TOOLS[name].description,
    input_schema: toJsonSchema(TOOLS[name].input),
  }))
}
