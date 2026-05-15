/**
 * Return (server-side) tools — run in the API route; results go back to the model.
 *
 * >>> ADD YOUR RETURN TOOLS HERE <<<
 *
 * 1. Add a helper in "Implementations" below (optional, for reusable logic).
 * 2. Add a `tool({ ... })` entry in `meridianReturnTools` with:
 *      description, inputSchema, execute
 *
 * Restart the dev server after changes.
 */
import { tool } from 'ai'
import { z } from 'zod'

// --- Implementations (server) ------------------------------------------------

async function getCurrentTime(input: { timezone?: string }) {
  const now = new Date()
  const timezone = input.timezone?.trim()
  if (timezone) {
    try {
      return {
        time: now.toLocaleString('en-US', { timeZone: timezone }),
        timezone,
      }
    } catch {
      return { error: `Invalid timezone: ${timezone}` }
    }
  }
  return { time: now.toISOString(), timezone: 'UTC' }
}

async function getTextStats(input: { text: string }) {
  const text = input.text ?? ''
  const trimmed = text.trim()
  const words = trimmed ? trimmed.split(/\s+/).length : 0
  return {
    characters: text.length,
    characters_no_spaces: text.replace(/\s/g, '').length,
    words,
    lines: text.length === 0 ? 0 : text.split(/\r?\n/).length,
  }
}

// --- Tool registry -------------------------------------------------------------

export const meridianReturnTools = {
  // my_return_tool: tool({
  //   description: 'What it does and when to call it.',
  //   inputSchema: z.object({ query: z.string().describe('...') }),
  //   execute: async ({ query }) => ({ result: '...' }),
  // }),

  get_current_time: tool({
    description:
      'Returns the current date and time. Use when the user asks for the time, date, or timezone-aware now.',
    inputSchema: z.object({
      timezone: z
        .string()
        .optional()
        .describe('IANA timezone, e.g. America/New_York. Omit for UTC ISO string.'),
    }),
    execute: getCurrentTime,
  }),

  get_text_stats: tool({
    description:
      'Counts characters, words, and lines in a string. Use when the user asks for length, word count, or text statistics.',
    inputSchema: z.object({
      text: z.string().describe('The text to analyze'),
    }),
    execute: getTextStats,
  }),
}

// --- Types & helpers -----------------------------------------------------------

export type MeridianReturnTools = typeof meridianReturnTools
export type MeridianReturnToolName = keyof MeridianReturnTools

export const MERIDIAN_RETURN_TOOL_NAMES = Object.keys(
  meridianReturnTools
) as MeridianReturnToolName[]

export function isMeridianReturnToolName(name: string): name is MeridianReturnToolName {
  return (MERIDIAN_RETURN_TOOL_NAMES as readonly string[]).includes(name)
}
