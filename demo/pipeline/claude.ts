import { isRecord } from './resolveDataPath'
import { buildSkillsPrompt, buildToolsPrompt } from './skills/buildSkillsPrompt'
import type { ToolCall } from './tools/applyToolCalls'
import { toolDefinitions } from './tools/tools'

export const CLAUDE_ENDPOINT = 'https://api.anthropic.com/v1/messages'
export const ANTHROPIC_VERSION = '2023-06-01'
export const DEFAULT_MODEL = 'claude-sonnet-5-5'
export const MAX_TOKENS = 4000

const TIMEOUT_MS = 60_000

// A turn is text on the way in and blocks on the way back out: the second round of a tool
// call has to echo the model's own tool_use blocks and answer each with a tool_result.
export type ContentBlock =
  | { type: 'tool_use'; id: string; name: string; input: Record<string, unknown> }
  | { type: 'tool_result'; tool_use_id: string; is_error: boolean; content: string }

export type ClaudeTurn = { role: 'user' | 'assistant'; content: string | ContentBlock[] }

export type ClaudeToolResult =
  | { ok: true; model: string; say: string; calls: ToolCall[] }
  | { ok: false; error: string }

export type ClaudeResult =
  | { ok: true; model: string; text: string; json: unknown }
  | { ok: false; error: string }

export function claudeModel(): string {
  const configured = (process.env.ANTHROPIC_MODEL ?? '').trim()
  return configured === '' ? DEFAULT_MODEL : configured
}

export function hasClaudeKey(): boolean {
  return (process.env.ANTHROPIC_API_KEY ?? '').trim() !== ''
}

export async function callClaude(input: { data: unknown; messages: ClaudeTurn[] }): Promise<ClaudeResult> {
  const apiKey = (process.env.ANTHROPIC_API_KEY ?? '').trim()
  if (apiKey === '') return { ok: false, error: 'ANTHROPIC_API_KEY is not set' }

  const model = claudeModel()
  try {
    const response = await fetch(CLAUDE_ENDPOINT, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': ANTHROPIC_VERSION,
      },
      body: JSON.stringify({
        model,
        max_tokens: MAX_TOKENS,
        system: buildSkillsPrompt(input.data),
        messages: input.messages,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })

    if (!response.ok) {
      const detail = await apiErrorMessage(response)
      return {
        ok: false,
        error: `the API answered ${response.status}${detail === null ? '' : `: ${detail}`}`,
      }
    }

    const payload: unknown = await response.json()
    const text = assistantText(payload)
    if (text === null) return { ok: false, error: 'the answer carried no text block' }

    const parsed = parseTree(text)
    if (parsed === null) return { ok: false, error: 'the answer was not JSON' }
    return { ok: true, model, text, json: parsed.value }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) }
  }
}

// The tool path asks for actions rather than a document. tool_choice stays `auto` so the
// model can also say one sentence alongside the calls; the rules file is what insists it
// always makes at least one, and a turn that comes back with none is reported as a failure
// rather than quietly doing nothing.
export async function callClaudeTools(input: {
  data: unknown
  messages: ClaudeTurn[]
  maxTokens?: number
}): Promise<ClaudeToolResult> {
  const apiKey = (process.env.ANTHROPIC_API_KEY ?? '').trim()
  if (apiKey === '') return { ok: false, error: 'ANTHROPIC_API_KEY is not set' }

  const model = claudeModel()
  try {
    const response = await fetch(CLAUDE_ENDPOINT, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': ANTHROPIC_VERSION,
      },
      body: JSON.stringify({
        model,
        max_tokens: input.maxTokens ?? MAX_TOKENS,
        system: buildToolsPrompt(input.data),
        messages: input.messages,
        tools: toolDefinitions(),
        tool_choice: { type: 'auto' },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })

    if (!response.ok) {
      const detail = await apiErrorMessage(response)
      return {
        ok: false,
        error: `the API answered ${response.status}${detail === null ? '' : `: ${detail}`}`,
      }
    }

    const payload: unknown = await response.json()
    return {
      ok: true,
      model,
      say: (assistantText(payload) ?? '').trim(),
      calls: toolCalls(payload),
    }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) }
  }
}

function toolCalls(payload: unknown): ToolCall[] {
  if (!isRecord(payload) || !Array.isArray(payload.content)) return []
  const calls: ToolCall[] = []
  for (const block of payload.content) {
    if (!isRecord(block) || block.type !== 'tool_use') continue
    if (typeof block.name !== 'string') continue
    calls.push({
      id: typeof block.id === 'string' ? block.id : '',
      name: block.name,
      args: isRecord(block.input) ? block.input : {},
    })
  }
  return calls
}

function assistantText(payload: unknown): string | null {
  if (!isRecord(payload) || !Array.isArray(payload.content)) return null
  const parts: string[] = []
  for (const block of payload.content) {
    if (isRecord(block) && block.type === 'text' && typeof block.text === 'string') parts.push(block.text)
  }
  return parts.length === 0 ? null : parts.join('')
}

function parseTree(text: string): { value: unknown } | null {
  for (const candidate of candidates(text)) {
    const parsed = tryParse(candidate)
    if (parsed !== null) return parsed
  }
  return null
}

function candidates(text: string): string[] {
  const trimmed = text.trim()
  const unfenced = trimmed.startsWith('```')
    ? trimmed.replace(/^```[a-zA-Z]*[^\S\n]*\n?/, '').replace(/\s*```$/, '')
    : trimmed
  const start = unfenced.indexOf('{')
  const end = unfenced.lastIndexOf('}')
  if (start < 0 || end <= start) return [unfenced]
  const sliced = unfenced.slice(start, end + 1)
  return sliced === unfenced ? [unfenced] : [unfenced, sliced]
}

function tryParse(text: string): { value: unknown } | null {
  try {
    return { value: JSON.parse(text) }
  } catch {
    return null
  }
}

async function apiErrorMessage(response: Response): Promise<string | null> {
  try {
    const body: unknown = await response.json()
    if (typeof body !== 'object' || body === null) return null
    const error = (body as { error?: unknown }).error
    if (typeof error !== 'object' || error === null) return null
    const message = (error as { message?: unknown }).message
    return typeof message === 'string' ? message : null
  } catch {
    return null
  }
}
