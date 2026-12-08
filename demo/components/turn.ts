import { PIPELINE_STAGES } from '@/pipeline/stages'
import type { GenerateUiRequest, GenerateUiResponse, StageReport, UiNode } from '@/pipeline/types'

/** What the browser measured for the last two stages, which only the browser can see. */
export type ClientTiming = {
  renderMs: number
  commitMs: number
  nodeCount: number
  reusedTree: boolean
}

export type TurnOutcome =
  | { kind: 'pending' }
  | { kind: 'failed'; message: string }
  | { kind: 'answered'; response: GenerateUiResponse }

/** One trip through the pipeline: what was asked, what came back, what the browser timed. */
export type Turn = {
  id: string
  prompt: string
  outcome: TurnOutcome
  timing: ClientTiming | null
}

let turnCount = 0

export function createTurn(prompt: string): Turn {
  turnCount += 1
  return { id: `turn-${turnCount}`, prompt, outcome: { kind: 'pending' }, timing: null }
}

export function responseOf(turn: Turn | null): GenerateUiResponse | null {
  return turn?.outcome.kind === 'answered' ? turn.outcome.response : null
}

export function countNodes(node: UiNode): number {
  return node.children.reduce((total, child) => total + countNodes(child), 1)
}

export function totalMs(stages: readonly StageReport[]): number {
  return stages.reduce((total, stage) => total + stage.ms, 0)
}

/**
 * The one place a stage's status, timing and detail line come from, so the chat strip
 * and the inspector can never disagree. Always in PIPELINE_STAGES order.
 */
export function stageReports(turn: Turn | null): StageReport[] {
  return PIPELINE_STAGES.map<StageReport>(({ id }) => {
    if (!turn) return { id, status: 'pending', ms: 0, detail: 'Nothing has run yet.' }

    if (turn.outcome.kind === 'pending') {
      return { id, status: 'pending', ms: 0, detail: 'In flight.' }
    }

    if (turn.outcome.kind === 'failed') {
      return id === 'request'
        ? { id, status: 'failed', ms: 0, detail: turn.outcome.message }
        : { id, status: 'skipped', ms: 0, detail: 'Skipped: the request never returned a response.' }
    }

    const { response } = turn.outcome
    const server = response.stages.find((stage) => stage.id === id)
    if (id !== 'render' && id !== 'commit') {
      return server ?? { id, status: 'skipped', ms: 0, detail: 'The server reported no entry for this stage.' }
    }
    if (!response.tree) {
      return { id, status: 'skipped', ms: 0, detail: 'Skipped: no valid tree reached the browser.' }
    }
    if (!turn.timing) {
      return server ?? { id, status: 'pending', ms: 0, detail: 'Not measured yet.' }
    }
    return id === 'render'
      ? { id, status: 'ok', ms: turn.timing.renderMs, detail: renderDetail(turn.timing) }
      : { id, status: 'ok', ms: turn.timing.commitMs, detail: commitDetail(turn.timing) }
  })
}

function renderDetail(timing: ClientTiming): string {
  return timing.reusedTree
    ? `Same tree against refreshed data: ${timing.nodeCount} nodes walked again.`
    : `${timing.nodeCount} nodes walked through the registry into React elements.`
}

function commitDetail(timing: ClientTiming): string {
  return timing.reusedTree
    ? 'React diffed the element tree and wrote only the values that moved.'
    : 'React mounted the element tree into the DOM.'
}

export type ModelReadiness = { hasKey: boolean; model: string }

export async function fetchModelReadiness(): Promise<ModelReadiness | null> {
  try {
    const res = await fetch('/api/generate-ui', { cache: 'no-store' })
    if (!res.ok) return null
    const body: unknown = await res.json()
    if (typeof body !== 'object' || body === null) return null
    const candidate = body as Partial<ModelReadiness>
    if (typeof candidate.hasKey !== 'boolean' || typeof candidate.model !== 'string') return null
    return { hasKey: candidate.hasKey, model: candidate.model }
  } catch {
    return null
  }
}

export async function requestUi(body: GenerateUiRequest): Promise<TurnOutcome> {
  try {
    const res = await fetch('/api/generate-ui', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })
    const text = await res.text()
    if (!res.ok && !res.headers.get('content-type')?.includes('application/json')) {
      return {
        kind: 'failed',
        message: `POST /api/generate-ui answered ${res.status}. The route handler is not in place yet.`,
      }
    }
    const parsed: unknown = safeJson(text)
    if (!isGenerateUiResponse(parsed)) {
      return { kind: 'failed', message: `The route answered ${res.status} with a body this page cannot read.` }
    }
    return { kind: 'answered', response: parsed }
  } catch (error) {
    return {
      kind: 'failed',
      message: error instanceof Error ? error.message : 'The request failed before a response arrived.',
    }
  }
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

function isGenerateUiResponse(value: unknown): value is GenerateUiResponse {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Partial<GenerateUiResponse>
  return (
    typeof candidate.ok === 'boolean' &&
    typeof candidate.assistantMessage === 'string' &&
    Array.isArray(candidate.stages) &&
    Array.isArray(candidate.issues)
  )
}
