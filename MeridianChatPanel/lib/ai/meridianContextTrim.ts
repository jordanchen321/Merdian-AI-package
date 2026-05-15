import type { UIMessage } from 'ai'

/** Max UI messages sent to the model (older turns dropped; client may still persist more). */
const MAX_UI_MESSAGES = 28

const MAX_TEXT_PART_CHARS = 24_000
const MAX_TOOL_OUTPUT_CHARS = 14_000

function truncateToolOutput(output: unknown): unknown {
  if (output === null || output === undefined) return output

  let current: unknown = output

  if (typeof current === 'object' && !Array.isArray(current) && current !== null) {
    let o = current as Record<string, unknown>
    if (Array.isArray(o.rows)) {
      const rows = o.rows as unknown[]
      if (rows.length > 12) {
        current = {
          ...o,
          rows: rows.slice(0, 12),
          _meridian_note: `History truncated: showing first 12 of ${rows.length} rows.`,
        }
        o = current as Record<string, unknown>
      }
    }
    if (o.summary && typeof o.summary === 'object' && o.summary !== null && !Array.isArray(o.summary)) {
      const summary = o.summary as Record<string, unknown>
      const keys = Object.keys(summary).sort()
      if (keys.length > 120) {
        const slim: Record<string, unknown> = {}
        for (let i = 0; i < 120; i++) {
          const k = keys[i]!
          slim[k] = summary[k]
        }
        current = {
          ...o,
          summary: slim,
          _meridian_note: `Summary truncated to first ${120} of ${keys.length} columns (alphabetically) for context limit.`,
        }
      }
    }
  }

  const asString = typeof current === 'string' ? current : JSON.stringify(current)
  if (asString.length <= MAX_TOOL_OUTPUT_CHARS) return current

  if (typeof current === 'string') {
    return current.slice(0, MAX_TOOL_OUTPUT_CHARS) + '\n…[truncated for context limit]'
  }

  return {
    _meridian_truncated: true,
    note: 'Large tool output was shortened for the model context window.',
    preview: asString.slice(0, 8000) + '…',
  }
}

function trimPart(part: UIMessage['parts'][number]): UIMessage['parts'][number] {
  if (typeof part !== 'object' || part === null) return part
  const p = part as Record<string, unknown>

  if (p.type === 'text' && typeof p.text === 'string' && p.text.length > MAX_TEXT_PART_CHARS) {
    return {
      ...p,
      text: p.text.slice(0, MAX_TEXT_PART_CHARS) + '\n…[truncated]',
    } as UIMessage['parts'][number]
  }

  if (p.type === 'reasoning' && typeof p.text === 'string' && p.text.length > MAX_TEXT_PART_CHARS) {
    return {
      ...p,
      text: p.text.slice(0, MAX_TEXT_PART_CHARS) + '\n…[truncated]',
    } as UIMessage['parts'][number]
  }

  const typ = p.type
  const isTool =
    (typeof typ === 'string' && typ.startsWith('tool-')) || typ === 'dynamic-tool'
  if (!isTool) return part

  if (p.state !== 'output-available' || !('output' in p)) return part
  const next = truncateToolOutput(p.output)
  if (next === p.output) return part
  return { ...p, output: next } as UIMessage['parts'][number]
}

function trimOneMessage(m: UIMessage): UIMessage {
  if (!m.parts?.length) return m
  return {
    ...m,
    parts: m.parts.map(trimPart),
  }
}

/**
 * Keeps Meridian requests under the model context window: fewer recent turns + smaller tool payloads in history.
 * Does not change what the user sees in the UI — only the payload sent to the LLM.
 */
export function trimMeridianMessagesForModel(messages: UIMessage[]): UIMessage[] {
  if (!Array.isArray(messages) || messages.length === 0) return []

  let sliced =
    messages.length > MAX_UI_MESSAGES ? messages.slice(-MAX_UI_MESSAGES) : [...messages]

  while (sliced.length > 0 && sliced[0].role === 'assistant') {
    sliced = sliced.slice(1)
  }

  if (sliced.length === 0) {
    const last = messages[messages.length - 1]
    return last ? [trimOneMessage(last)] : []
  }

  return sliced.map(trimOneMessage)
}
