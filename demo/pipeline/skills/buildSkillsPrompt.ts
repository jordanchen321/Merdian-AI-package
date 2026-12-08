import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describeDataset } from '../describeDataset'
import { COMPONENT_NAMES, registry } from '../registry'
import { isRecord, resolveDataPath } from '../resolveDataPath'
import type { NodeKind } from '../types'

const RULES_PATH = join(process.cwd(), 'pipeline', 'skills', 'ui-rules.md')
const TOOL_RULES_PATH = join(process.cwd(), 'pipeline', 'skills', 'tool-rules.md')

const KINDS: readonly NodeKind[] = ['layout', 'content', 'data']

const KIND_HEADINGS: Record<NodeKind, string> = {
  layout: 'Layout — carry `children`, never a `dataPath` or a `pick`',
  content: 'Content — render their own props, no `children`, no `dataPath`, no `pick`',
  data: 'Data — take one `dataPath` or one `pick`, never carry `children`',
}

// The tool path needs no component catalog: the tool schemas already say which rows exist
// and what each one takes. It needs the two catalogs that say what is real, because those
// are the only things the model can get wrong in a way the validator has to catch.
export function buildToolsPrompt(data: unknown): string {
  const rules = readFileSync(TOOL_RULES_PATH, 'utf8').trimEnd()
  return [rules, datasetCatalog(data), titleCatalog(data)].join('\n\n')
}

export function buildSkillsPrompt(data: unknown): string {
  const rules = readFileSync(RULES_PATH, 'utf8').trimEnd()
  return [rules, componentCatalog(), datasetCatalog(data), titleCatalog(data)].join('\n\n')
}

function componentCatalog(): string {
  const sections = KINDS.map((kind) => {
    const lines = COMPONENT_NAMES.filter((name) => registry[name].kind === kind).map((name) => {
      const def = registry[name]
      const source = def.kind === 'data' ? 'dataPath or pick' : 'none'
      return `- \`${name}\` — props \`${def.propsHint}\` — data source: ${source} — ${def.doc}`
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

function titleCatalog(data: unknown): string {
  const resolved = resolveDataPath(data, 'catalog')
  const titles = resolved.ok && Array.isArray(resolved.value) ? resolved.value : []
  const lines = titles.flatMap((title) => (isRecord(title) ? [titleLine(title)] : []))
  return [
    '## Title catalog',
    'Every id `pick` may name. One line per title: id, name, kind, rating, how long one sitting runs, genres.',
    ...lines,
  ].join('\n')
}

function titleLine(title: Record<string, unknown>): string {
  const genres = Array.isArray(title.genres) ? title.genres.join('/') : ''
  // One sitting in minutes, without which the model cannot answer "what fits before bed"
  // and cannot fill timeBudget. It said so itself when the line left it out.
  const sitting = typeof title.minutes === 'number' ? `${title.minutes} min each` : ''
  const fields = [title.title, title.kind, title.rating, title.runtime, sitting, genres]
    .filter((field): field is string => typeof field === 'string' && field !== '')
    .join(' — ')
  return `- \`${String(title.id)}\` — ${fields}`
}
