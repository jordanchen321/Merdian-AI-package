import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describeDataset } from '../describeDataset'
import { COMPONENT_NAMES, registry } from '../registry'
import type { NodeKind } from '../types'

const RULES_PATH = join(process.cwd(), 'pipeline', 'skills', 'ui-rules.md')

const KINDS: readonly NodeKind[] = ['layout', 'content', 'data']

const KIND_HEADINGS: Record<NodeKind, string> = {
  layout: 'Layout — carry `children`, never a `dataPath`',
  content: 'Content — render their own props, no `children`, no `dataPath`',
  data: 'Data — require a `dataPath`, never carry `children`',
}

/**
 * The system prompt: handwritten rules, then both catalogs.
 * Both catalogs are generated, so adding a registry row or a dataset field is the
 * only step needed to teach the model about it.
 */
export function buildSkillsPrompt(data: unknown): string {
  const rules = readFileSync(RULES_PATH, 'utf8').trimEnd()
  return [rules, componentCatalog(), datasetCatalog(data)].join('\n\n')
}

function componentCatalog(): string {
  const sections = KINDS.map((kind) => {
    const lines = COMPONENT_NAMES.filter((name) => registry[name].kind === kind).map((name) => {
      const def = registry[name]
      const dataPath = def.kind === 'data' ? 'required' : 'none'
      return `- \`${name}\` — props \`${def.propsHint}\` — dataPath: ${dataPath} — ${def.doc}`
    })
    return [`### ${KIND_HEADINGS[kind]}`, ...lines].join('\n')
  })
  return ['## Component catalog', ...sections].join('\n\n')
}

function datasetCatalog(data: unknown): string {
  return [
    '## Dataset catalog',
    'Every path `dataPath` may name, with its type and a sample value. Nothing else exists.',
    describeDataset(data),
  ].join('\n\n')
}
