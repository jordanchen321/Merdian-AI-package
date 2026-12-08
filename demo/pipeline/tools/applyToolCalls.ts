import { z } from 'zod'

import type { ValidationIssue } from '../types'
import { TOOLS, isToolName } from './tools'
import type { AppState } from './appState'

export type ToolCall = { id: string; name: string; args: Record<string, unknown> }

export type AppliedCall = {
  name: string
  args: Record<string, unknown>
  ok: boolean
  detail: string
}

export type ApplyResult = {
  state: AppState
  applied: AppliedCall[]
  issues: ValidationIssue[]
}

// Tool calls are the model's output, so they are checked before they change anything, the
// same way a node's props are. A call that fails leaves the state it was handed untouched
// and the ones after it still run, so one bad argument costs one row rather than the whole
// answer.
export function applyToolCalls(calls: readonly ToolCall[], start: AppState): ApplyResult {
  let state = start
  const applied: AppliedCall[] = []
  const issues: ValidationIssue[] = []

  calls.forEach((call, index) => {
    const where = `toolCalls[${index}].${call.name}`

    if (!isToolName(call.name)) {
      issues.push({
        stage: 'shape',
        nodePath: where,
        message: `unknown tool \`${call.name}\`; the assistant may call ${Object.keys(TOOLS).join(', ')}`,
      })
      applied.push({ name: call.name, args: call.args, ok: false, detail: 'no such tool' })
      return
    }

    try {
      state = TOOLS[call.name].apply(call.args, state)
      applied.push({ name: call.name, args: call.args, ok: true, detail: summarise(call) })
    } catch (error) {
      const message = error instanceof z.ZodError ? zodMessage(error) : String(error)
      issues.push({ stage: 'props', nodePath: where, message })
      applied.push({ name: call.name, args: call.args, ok: false, detail: message })
    }
  })

  return { state, applied, issues }
}

function zodMessage(error: z.ZodError): string {
  return error.issues
    .map((issue) => {
      const at = issue.path.length === 0 ? 'the arguments' : `\`${issue.path.join('.')}\``
      return `${at}: ${issue.message.toLowerCase()}`
    })
    .join('; ')
}

function summarise(call: ToolCall): string {
  const fields = Object.entries(call.args).map(([key, value]) => `${key}=${short(value)}`)
  return fields.length === 0 ? 'no arguments' : fields.join(', ')
}

function short(value: unknown): string {
  if (Array.isArray(value)) return `[${value.length}]`
  if (typeof value === 'string') return value.length > 28 ? `${value.slice(0, 27)}…` : value
  return String(value)
}
