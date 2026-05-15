/**
 * Void (client-side) tools — run in the browser; side effects only (no data for the model).
 *
 * >>> ADD YOUR VOID TOOLS HERE <<<
 *
 * 1. Add a helper in "Implementations" below (DOM / UI logic).
 * 2. Add a `case` in `runMeridianVoidTool` for that tool name.
 * 3. Add a `tool({ ... })` entry in `meridianVoidTools` with:
 *      description, inputSchema, outputSchema: z.null()
 *    (no `execute` — the client runs the helper via onToolCall)
 *
 * Restart the dev server after changes.
 */
import { tool } from 'ai'
import { z } from 'zod'

// --- Implementations (browser) -----------------------------------------------

function applyAppBackgroundBlack(): void {
  if (typeof window === 'undefined') return
  const root = document.documentElement
  root.classList.remove('light')
  root.style.setProperty('--bg', '#000000')
  root.style.setProperty('--text', '#f5f5f5')
  root.style.setProperty('--text-muted', '#a3a3a3')
  root.style.setProperty('--surface', '#0a0a0a')
  root.style.setProperty('--surface-hover', '#171717')
  root.style.setProperty('--border', '#262626')
  document.body.style.backgroundColor = '#000000'
  document.body.style.color = '#f5f5f5'
}

function applyAppBackgroundWhite(): void {
  if (typeof window === 'undefined') return
  const root = document.documentElement
  root.classList.add('light')
  root.style.setProperty('--text', '#1a1f26')
  root.style.setProperty('--text-muted', '#4a5568')
  root.style.setProperty('--bg', '#ffffff')
  root.style.setProperty('--surface', '#ffffff')
  root.style.setProperty('--surface-hover', '#eef1f5')
  root.style.setProperty('--border', '#b8c5d6')
  root.style.setProperty('--accent', '#4a7ab5')
  root.style.setProperty('--accent-hover', '#3a6a9a')
  document.body.style.backgroundColor = '#ffffff'
  document.body.style.color = '#1a1f26'
}

// --- Runtime (browser — called from MeridianChatPanel onToolCall) --------------

/** Runs the void tool implementation. Do not call from the server. */
export function runMeridianVoidTool(toolName: MeridianVoidToolName): void {
  switch (toolName) {
    case 'set_app_background_black':
      applyAppBackgroundBlack()
      break
    case 'set_app_background_white':
      applyAppBackgroundWhite()
      break
    default: {
      const _exhaustive: never = toolName
      return _exhaustive
    }
  }
}

// --- Tool registry -------------------------------------------------------------

export const meridianVoidTools = {
  // my_void_tool: tool({
  //   description: 'What it does and when to call it.',
  //   inputSchema: z.object({}),
  //   outputSchema: z.null(),
  // }),

  set_app_background_black: tool({
    description:
      'Sets the host Next.js app page background to black. Use when the user asks for a black background, dark page, or night mode for the whole app shell.',
    inputSchema: z.object({}),
    outputSchema: z.null(),
  }),

  set_app_background_white: tool({
    description:
      'Sets the host Next.js app page background to white (default light theme). Use when the user asks for a white background, light mode, or to reset the page shell to the normal light look.',
    inputSchema: z.object({}),
    outputSchema: z.null(),
  }),
}

// --- Types & helpers -----------------------------------------------------------

export type MeridianVoidTools = typeof meridianVoidTools
export type MeridianVoidToolName = keyof MeridianVoidTools

export const MERIDIAN_VOID_TOOL_NAMES = Object.keys(
  meridianVoidTools
) as MeridianVoidToolName[]

export function isMeridianVoidToolName(name: string): name is MeridianVoidToolName {
  return (MERIDIAN_VOID_TOOL_NAMES as readonly string[]).includes(name)
}
