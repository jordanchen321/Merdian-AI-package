import { callClaude, claudeModel, hasClaudeKey, type ClaudeTurn } from './claude'
import { brokenPlan, planFromMock } from './mockPlanner'
import { isRecord } from './resolveDataPath'
import { PIPELINE_STAGES } from './stages'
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

/**
 * Runs the request through the model (or the offline planner), the parse and the
 * validator, timing each step. Render and commit stay pending for the client to fill.
 * Always resolves: a failure comes back as ok:false with the issues and a failed stage.
 */
export async function generateUiTree(input: {
  request: string
  data: unknown
  injectInvalidTree?: boolean
}): Promise<GenerateUiResponse> {
  const marks = new Map<StageId, StageReport>()
  const mark = (id: StageId, status: StageStatus, ms: number, detail: string): void => {
    marks.set(id, { id, status, ms, detail })
  }

  let source: 'claude' | 'mock' = 'mock'
  let assistantMessage = ''
  let rawJson: unknown = null
  let repaired = false

  const skipRest = (reason: string): void => {
    mark('render', 'skipped', 0, `No element tree to walk: ${reason}.`)
    mark('commit', 'skipped', 0, 'Nothing reached the DOM, so React had nothing to diff.')
  }

  const settle = (tree: UiTree | null, issues: ValidationIssue[]): GenerateUiResponse => ({
    ok: tree !== null,
    source,
    assistantMessage,
    tree,
    rawJson,
    issues,
    repaired,
    stages: PIPELINE_STAGES.map(
      ({ id }) => marks.get(id) ?? { id, status: 'pending', ms: 0, detail: '' }
    ),
  })

  try {
    const requestStart = performance.now()
    const request = input.request.trim()
    mark(
      'request',
      'ok',
      since(requestStart),
      `${request.length} characters posted to the route; broken-tree switch ${input.injectInvalidTree === true ? 'on' : 'off'}.`
    )

    const modelStart = performance.now()
    if (input.injectInvalidTree === true) {
      rawJson = brokenPlan.tree
      assistantMessage = brokenPlan.assistantMessage
      mark('model', 'ok', since(modelStart), 'Broken-tree switch on, so the planner returned a tree built to fail.')
    } else if (!hasClaudeKey()) {
      const plan = planFromMock(request)
      rawJson = plan.tree
      assistantMessage = plan.assistantMessage
      mark('model', 'ok', since(modelStart), 'No ANTHROPIC_API_KEY, so the offline planner matched the request by keyword.')
    } else {
      const answer = await callClaude({ data: input.data, messages: [{ role: 'user', content: request }] })
      if (answer.ok) {
        source = 'claude'
        rawJson = answer.json
        assistantMessage = 'Claude answered; checking the tree against the registry and the dataset.'
        mark('model', 'ok', since(modelStart), `${answer.model} answered with ${answer.text.length} characters of JSON.`)
      } else {
        const plan = planFromMock(request)
        rawJson = plan.tree
        assistantMessage = plan.assistantMessage
        mark('model', 'failed', since(modelStart), `${claudeModel()} did not answer (${answer.error}); the offline planner stood in.`)
      }
    }

    const parseStart = performance.now()
    const counted = countRaw(rawJson)
    if (counted === null) {
      mark('parse', 'failed', since(parseStart), 'The answer was not an object with a `root` node.')
      mark('validate', 'skipped', 0, 'Nothing to check: the parse found no node skeleton.')
      skipRest('the answer had no node skeleton')
      return settle(null, [{ stage: 'shape', nodePath: 'root', message: 'the answer had no root node to walk' }])
    }
    const parseMs = since(parseStart)
    mark('parse', 'ok', parseMs, `${counted.nodes} nodes parsed, ${counted.depth} levels deep.`)

    const validateStart = performance.now()
    let result = validateUiTree(rawJson, input.data)
    const firstIssues = result.ok ? [] : result.issues

    if (!result.ok && source === 'claude') {
      const retry = await callClaude({
        data: input.data,
        messages: repairTurns(request, rawJson, result.issues),
      })
      if (retry.ok) {
        rawJson = retry.json
        result = validateUiTree(retry.json, input.data)
        repaired = result.ok
        const recounted = countRaw(retry.json)
        if (recounted !== null) {
          mark('parse', 'ok', parseMs, `${recounted.nodes} nodes parsed from the repaired answer, ${recounted.depth} levels deep.`)
        }
      }
    }

    if (!result.ok) {
      mark('validate', 'failed', since(validateStart), `${result.issues.length} issues: ${countByStage(result.issues)}.`)
      skipRest('the tree failed validation')
      return settle(null, result.issues)
    }

    const counts = countUi(result.tree.root)
    mark(
      'validate',
      'ok',
      since(validateStart),
      repaired
        ? `First tree had ${firstIssues.length} issues; one repair call returned a tree that validates.`
        : `${counts.nodes} nodes valid, ${counts.dataPaths} dataPaths resolved.`
    )
    if (source === 'claude') assistantMessage = result.tree.summary

    mark('render', 'pending', 0, 'The client walks the tree and reports how long the registry lookups took.')
    mark('commit', 'pending', 0, 'React diffs the element tree, and the client reports the commit.')
    return settle(result.tree, [])
  } catch (error) {
    const stopped = PIPELINE_STAGES.find(({ id }) => !marks.has(id))
    const message = error instanceof Error ? error.message : String(error)
    skipRest('the pipeline stopped early')
    if (stopped !== undefined) mark(stopped.id, 'failed', 0, `The pipeline threw here: ${message}`)
    return settle(null, [{ stage: 'shape', nodePath: 'tree', message }])
  }
}

function since(start: number): number {
  return Math.round((performance.now() - start) * 100) / 100
}

function repairTurns(request: string, previous: unknown, issues: ValidationIssue[]): ClaudeTurn[] {
  const report = issues.map((issue) => `- [${issue.stage}] ${issue.nodePath}: ${issue.message}`)
  return [
    { role: 'user', content: request },
    { role: 'assistant', content: JSON.stringify(previous) },
    {
      role: 'user',
      content: [
        'That tree failed validation:',
        ...report,
        '',
        'Return the whole corrected tree as JSON. Change only what these issues name.',
      ].join('\n'),
    },
  ]
}

function countRaw(raw: unknown): { nodes: number; depth: number } | null {
  if (!isRecord(raw) || !isRecord(raw.root)) return null
  return walkRaw(raw.root, 1)
}

function walkRaw(node: Record<string, unknown>, depth: number): { nodes: number; depth: number } {
  let nodes = 1
  let deepest = depth
  for (const child of Array.isArray(node.children) ? node.children : []) {
    if (!isRecord(child)) continue
    const below = walkRaw(child, depth + 1)
    nodes += below.nodes
    deepest = Math.max(deepest, below.depth)
  }
  return { nodes, depth: deepest }
}

function countUi(node: UiNode): { nodes: number; dataPaths: number } {
  return node.children.reduce(
    (total, child) => {
      const below = countUi(child)
      return { nodes: total.nodes + below.nodes, dataPaths: total.dataPaths + below.dataPaths }
    },
    { nodes: 1, dataPaths: node.dataPath === null ? 0 : 1 }
  )
}

function countByStage(issues: readonly ValidationIssue[]): string {
  const stages = ['shape', 'props', 'binding'] as const
  return stages
    .map((stage) => ({ stage, count: issues.filter((issue) => issue.stage === stage).length }))
    .filter(({ count }) => count > 0)
    .map(({ stage, count }) => `${count} ${stage}`)
    .join(', ')
}
