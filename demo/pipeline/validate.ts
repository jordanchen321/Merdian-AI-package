import { COMPONENT_NAMES, isComponentName, registry, type ComponentName } from './registry'
import { isRecord, resolveDataPath, valueKind } from './resolveDataPath'
import type {
  NodeDefinition,
  UiNode,
  ValidationIssue,
  ValidationResult,
  ValidationStage,
} from './types'

type AddIssue = (stage: ValidationStage, nodePath: string, message: string) => void

/** A node that cleared the shape pass. `props` is filled by the props pass. */
type Shaped = {
  nodePath: string
  component: ComponentName
  def: NodeDefinition
  dataPath: string | null
  emitted: Record<string, unknown>
  props: Record<string, unknown>
  children: Shaped[]
}

/**
 * Shape, then props, then bindings. Every pass runs, so one call reports everything
 * wrong with the tree instead of only the first thing.
 */
export function validateUiTree(raw: unknown, data: unknown): ValidationResult {
  const issues: ValidationIssue[] = []
  const add: AddIssue = (stage, nodePath, message) => {
    issues.push({ stage, nodePath, message })
  }

  if (!isRecord(raw)) {
    add('shape', 'tree', `the tree must be a JSON object, found ${valueKind(raw)}`)
    return { ok: false, issues }
  }

  const title = typeof raw.title === 'string' ? raw.title.trim() : ''
  const summary = typeof raw.summary === 'string' ? raw.summary.trim() : ''
  if (title === '') add('shape', 'tree.title', `title must be a non-empty string, found ${valueKind(raw.title)}`)
  if (summary === '') add('shape', 'tree.summary', `summary must be a non-empty string, found ${valueKind(raw.summary)}`)

  const root = shapeNode(raw.root, 'root', add)
  const nodes = root === null ? [] : flatten(root)

  for (const node of nodes) {
    const parsed = node.def.props.safeParse(node.emitted)
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        add('props', node.nodePath, `${propsMessage(issue.path, issue.message)} — \`${node.component}\` takes ${node.def.propsHint}`)
      }
      continue
    }
    const kept: unknown = parsed.data
    if (isRecord(kept)) node.props = kept
  }

  for (const node of nodes) {
    if (node.def.kind !== 'data' || node.dataPath === null) continue
    const resolved = resolveDataPath(data, node.dataPath)
    if (!resolved.ok) {
      add('binding', node.nodePath, `dataPath \`${node.dataPath}\` does not resolve: ${resolved.reason}`)
      continue
    }
    const parsed = node.def.data.safeParse(resolved.value)
    if (parsed.success) continue
    for (const issue of parsed.error.issues) {
      add(
        'binding',
        node.nodePath,
        `\`${node.dataPath}\` resolved to ${valueKind(resolved.value)}, which \`${node.component}\` cannot read: ${propsMessage(issue.path, issue.message)}`
      )
    }
  }

  if (root === null || issues.length > 0) return { ok: false, issues }
  return { ok: true, tree: { title, summary, root: toUiNode(root) } }
}

function shapeNode(raw: unknown, nodePath: string, add: AddIssue): Shaped | null {
  if (!isRecord(raw)) {
    add('shape', nodePath, `expected a node object, found ${valueKind(raw)}`)
    return null
  }

  const component = raw.component
  if (typeof component !== 'string') {
    add('shape', nodePath, `component must be a string, found ${valueKind(component)}`)
    return null
  }
  if (!isComponentName(component)) {
    add('shape', nodePath, `unknown component \`${component}\`; the registry holds ${COMPONENT_NAMES.join(', ')}`)
    return null
  }

  const def = registry[component]
  const emitted = raw.props === undefined ? {} : raw.props
  if (!isRecord(emitted)) add('shape', nodePath, `props must be an object, found ${valueKind(raw.props)}`)

  const dataPath = typeof raw.dataPath === 'string' && raw.dataPath.trim() !== '' ? raw.dataPath.trim() : null
  if (def.kind === 'data' && dataPath === null) {
    add('shape', nodePath, `\`${component}\` reads the dataset, so it needs a dataPath`)
  }
  if (def.kind !== 'data' && raw.dataPath !== undefined) {
    add('shape', nodePath, `\`${component}\` is a ${def.kind} component, so it must not carry a dataPath`)
  }

  const children: Shaped[] = []
  if (raw.children !== undefined && !Array.isArray(raw.children)) {
    add('shape', nodePath, `children must be an array, found ${valueKind(raw.children)}`)
  } else if (Array.isArray(raw.children) && raw.children.length > 0) {
    if (def.kind !== 'layout') {
      add('shape', nodePath, `\`${component}\` is a ${def.kind} component, so it must not carry children`)
    } else {
      raw.children.forEach((child, index) => {
        const shaped = shapeNode(child, `${nodePath}.children[${index}]`, add)
        if (shaped !== null) children.push(shaped)
      })
    }
  }

  return {
    nodePath,
    component,
    def,
    dataPath,
    emitted: isRecord(emitted) ? emitted : {},
    props: {},
    children,
  }
}

function flatten(node: Shaped): Shaped[] {
  return [node, ...node.children.flatMap(flatten)]
}

function toUiNode(node: Shaped): UiNode {
  return {
    component: node.component,
    dataPath: node.dataPath,
    props: node.props,
    children: node.children.map(toUiNode),
  }
}

function propsMessage(path: readonly (string | number)[], message: string): string {
  return path.length === 0 ? message : `${path.join('.')}: ${message}`
}
