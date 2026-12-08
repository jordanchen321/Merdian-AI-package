import type { StageId } from './types'

export const PIPELINE_STAGES: readonly { id: StageId; label: string; blurb: string }[] = [
  { id: 'request', label: 'Request', blurb: 'Typed into the chat dock and posted to the route handler.' },
  { id: 'model', label: 'Claude call', blurb: 'Request, the catalogs, and five tool schemas. Claude answers by calling tools.' },
  { id: 'parse', label: 'Tool calls', blurb: 'The tool_use blocks read off the answer, in the order Claude made them.' },
  { id: 'validate', label: 'Check and apply', blurb: 'Each call against its schema, then the rebuilt screen against the registry and the dataset.' },
  { id: 'render', label: 'Render', blurb: 'Registry lookup per node, dataPath resolved, React elements returned.' },
  { id: 'commit', label: 'DOM commit', blurb: 'React diffs the element tree and touches only the changed nodes.' },
]

export const STAGE_LABELS: Record<StageId, string> = PIPELINE_STAGES.reduce(
  (acc, stage) => ({ ...acc, [stage.id]: stage.label }),
  {} as Record<StageId, string>
)
