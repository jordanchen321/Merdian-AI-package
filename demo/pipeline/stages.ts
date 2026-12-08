import type { StageId } from './types'

/** The pipeline the demo shows, one entry per step, in order. */
export const PIPELINE_STAGES: readonly { id: StageId; label: string; blurb: string }[] = [
  { id: 'request', label: 'Request', blurb: 'Typed into the chat dock and posted to the route handler.' },
  { id: 'model', label: 'Claude call', blurb: 'Request plus the generated skills file. Claude answers with a JSON tree.' },
  { id: 'parse', label: 'Parse', blurb: 'Text to JSON, then the recursive node skeleton.' },
  { id: 'validate', label: 'Validate', blurb: 'Props per component, then every dataPath against the dataset.' },
  { id: 'render', label: 'Render', blurb: 'Registry lookup per node, dataPath resolved, React elements returned.' },
  { id: 'commit', label: 'DOM commit', blurb: 'React diffs the element tree and touches only the changed nodes.' },
]

export const STAGE_LABELS: Record<StageId, string> = PIPELINE_STAGES.reduce(
  (acc, stage) => ({ ...acc, [stage.id]: stage.label }),
  {} as Record<StageId, string>
)
