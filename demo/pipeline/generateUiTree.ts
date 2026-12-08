import { DEFAULT_APPEARANCE, type Appearance } from './appearance'
import {
  callClaudeTools,
  claudeModel,
  hasClaudeKey,
  type ClaudeTurn,
  type ContentBlock,
} from './claude'
import { brokenTurn, mockTurnFor } from './mockTools'
import { PIPELINE_STAGES } from './stages'
import { applyToolCalls, type AppliedCall, type ToolCall } from './tools/applyToolCalls'
import { DEFAULT_APP_STATE, homeTree, type AppState } from './tools/appState'
import { TOOL_NAMES } from './tools/tools'
import { validateUiTree } from './validate'
import type {
  GenerateUiResponse,
  StageId,
  StageReport,
  StageStatus,
  UiNode,
  UiTree,
  ValidationIssue,
} from './types'

const SENTENCE_TOKENS = 400

export async function generateUiTree(input: {
  request: string
  data: unknown
  appearance?: Appearance
  injectInvalidTree?: boolean
}): Promise<GenerateUiResponse> {
  const marks = new Map<StageId, StageReport>()
  const mark = (id: StageId, status: StageStatus, ms: number, detail: string): void => {
    marks.set(id, { id, status, ms, detail })
  }

  // The look carries over between turns, so "now make it darker" builds on the last answer
  // rather than starting from the default every time.
  const start: AppState = {
    ...DEFAULT_APP_STATE,
    appearance: input.appearance ?? DEFAULT_APPEARANCE,
  }

  let source: 'claude' | 'mock' = 'mock'
  let assistantMessage = ''
  let calls: ToolCall[] = []
  let applied: AppliedCall[] = []
  let state = start
  let repaired = false

  const settle = (tree: UiTree | null, issues: ValidationIssue[]): GenerateUiResponse => ({
    ok: tree !== null,
    source,
    assistantMessage,
    tree,
    appearance: state.appearance,
    calls: applied,
    rawJson: calls.map((call) => ({ tool: call.name, input: call.args })),
    issues,
    repaired,
    stages: PIPELINE_STAGES.map(
      ({ id }) => marks.get(id) ?? { id, status: 'pending', ms: 0, detail: '' }
    ),
  })

  const skipRest = (reason: string): void => {
    mark('render', 'skipped', 0, `No element tree to walk: ${reason}.`)
    mark('commit', 'skipped', 0, 'Nothing reached the DOM, so React had nothing to diff.')
  }

  try {
    const requestStart = performance.now()
    const request = input.request.trim()
    mark(
      'request',
      'ok',
      since(requestStart),
      `${request.length} characters posted to the route; broken-call switch ${input.injectInvalidTree === true ? 'on' : 'off'}.`
    )

    // --- the model picks tools
    const modelStart = performance.now()
    let history: ClaudeTurn[] = [{ role: 'user', content: request }]

    if (input.injectInvalidTree === true) {
      const turn = brokenTurn()
      calls = turn.calls
      assistantMessage = turn.say
      mark('model', 'ok', since(modelStart), 'Broken-call switch on, so the planner returned calls built to fail.')
    } else if (!hasClaudeKey()) {
      const turn = mockTurnFor(request)
      calls = turn.calls
      assistantMessage = turn.say
      mark('model', 'ok', since(modelStart), `No ANTHROPIC_API_KEY, so the offline planner matched the request by keyword and returned ${turn.calls.length} calls.`)
    } else {
      const answer = await callClaudeTools({ data: input.data, messages: history })
      if (answer.ok && answer.calls.length > 0) {
        source = 'claude'
        calls = answer.calls
        assistantMessage = answer.say
        mark(
          'model',
          'ok',
          since(modelStart),
          `${answer.model} was offered ${TOOL_NAMES.length} tools and called ${answer.calls.length}: ${answer.calls.map((call) => call.name).join(', ')}.`
        )
      } else {
        const turn = mockTurnFor(request)
        calls = turn.calls
        assistantMessage = turn.say
        const why = answer.ok ? 'it called no tools' : answer.error
        mark('model', 'failed', since(modelStart), `${claudeModel()} did not act (${why}); the offline planner stood in.`)
      }
    }

    // --- the calls are read off the answer
    const parseStart = performance.now()
    if (calls.length === 0) {
      mark('parse', 'failed', since(parseStart), 'The answer called no tools, so there was nothing to apply.')
      mark('validate', 'skipped', 0, 'Nothing to check.')
      skipRest('the answer called no tools')
      return settle(null, [{ stage: 'shape', nodePath: 'toolCalls', message: 'the assistant called no tools' }])
    }
    mark('parse', 'ok', since(parseStart), `${calls.length} tool call(s) read from the answer: ${calls.map((call) => call.name).join(', ')}.`)

    // --- every call is checked against the schema the model was given, then applied
    const validateStart = performance.now()
    let outcome = applyToolCalls(calls, start)
    state = outcome.state
    applied = outcome.applied

    // A rejected call goes back to the model as a tool result, which is also how it gets to
    // say what it did. One round, the same budget the tree path spent on one repair.
    if (source === 'claude') {
      history = [
        ...history,
        { role: 'assistant', content: toolUseBlocks(calls) },
        { role: 'user', content: toolResultBlocks(outcome.applied, calls) },
      ]
      const second = await callClaudeTools({ data: input.data, messages: history, maxTokens: SENTENCE_TOKENS })
      if (second.ok) {
        if (second.say !== '') assistantMessage = second.say
        if (second.calls.length > 0) {
          outcome = applyToolCalls(second.calls, state)
          state = outcome.state
          applied = [...applied, ...outcome.applied]
          repaired = outcome.applied.every((call) => call.ok)
          calls = [...calls, ...second.calls]
        }
      }
    }

    // Neither round is obliged to write anything, and an empty bubble reads as a failure.
    if (assistantMessage.trim() === '') assistantMessage = describeCalls(applied)

    const rejected = applied.filter((call) => !call.ok)
    const tree = homeTree(state.home, input.data)
    const result = validateUiTree(tree, input.data)

    if (!result.ok) {
      mark(
        'validate',
        'failed',
        since(validateStart),
        `${rejected.length} call(s) rejected, and the rebuilt screen has ${result.issues.length} issue(s).`
      )
      skipRest('the rebuilt screen failed validation')
      return settle(null, [...outcome.issues, ...result.issues])
    }

    mark(
      'validate',
      'ok',
      since(validateStart),
      rejected.length === 0
        ? `${applied.length} call(s) applied, and the rebuilt screen validates: ${countUi(result.tree.root).bindings} bindings resolved.`
        : `${rejected.length} of ${applied.length} call(s) rejected; the rest applied and the screen still validates.`
    )

    mark('render', 'pending', 0, 'The client walks the tree and reports how long the registry lookups took.')
    mark('commit', 'pending', 0, 'React diffs the element tree, and the client reports the commit.')
    return settle(result.tree, outcome.issues)
  } catch (error) {
    const stopped = PIPELINE_STAGES.find(({ id }) => !marks.has(id))
    const message = error instanceof Error ? error.message : String(error)
    skipRest('the pipeline stopped early')
    if (stopped !== undefined) mark(stopped.id, 'failed', 0, `The pipeline threw here: ${message}`)
    return settle(null, [{ stage: 'shape', nodePath: 'turn', message }])
  }
}

function toolUseBlocks(calls: readonly ToolCall[]): ContentBlock[] {
  return calls.map((call) => ({ type: 'tool_use' as const, id: call.id, name: call.name, input: call.args }))
}

function toolResultBlocks(applied: readonly AppliedCall[], calls: readonly ToolCall[]): ContentBlock[] {
  return calls.map((call, index) => {
    const outcome = applied[index]
    const ok = outcome?.ok ?? false
    return {
      type: 'tool_result' as const,
      tool_use_id: call.id,
      is_error: !ok,
      content: ok
        ? 'Applied. The screen has been rebuilt.'
        : `Rejected: ${outcome?.detail ?? 'unknown reason'}. Call it again with arguments that fit the schema.`,
    }
  })
}

const SAID: Record<string, string> = {
  set_theme: 'recoloured it',
  set_density: 'resized the tiles',
  set_rows: 'rebuilt the rows',
  set_hero: 'changed what leads',
  reset_app: 'put it back to how it started',
}

function describeCalls(applied: readonly AppliedCall[]): string {
  const done = [...new Set(applied.filter((call) => call.ok).map((call) => SAID[call.name] ?? call.name))]
  if (done.length === 0) return 'Nothing changed: every call was rejected.'
  const last = done[done.length - 1] as string
  const phrase = done.length === 1 ? last : `${done.slice(0, -1).join(', ')} and ${last}`
  return `${phrase.charAt(0).toUpperCase()}${phrase.slice(1)}.`
}

function since(start: number): number {
  return Math.round((performance.now() - start) * 100) / 100
}

function countUi(node: UiNode): { nodes: number; bindings: number } {
  return node.children.reduce(
    (total, child) => {
      const below = countUi(child)
      return { nodes: total.nodes + below.nodes, bindings: total.bindings + below.bindings }
    },
    { nodes: 1, bindings: node.dataPath === null && node.pick === null ? 0 : 1 }
  )
}
