import { COMPONENT_NAMES, isComponentName, registry, type ComponentName } from './registry'
import { isRecord, resolveBinding, valueKind } from './resolveDataPath'
import type {
  NodeDefinition,
  UiNode,
  ValidationIssue,
  ValidationResult,
  ValidationStage,
} from './types'

type AddIssue = (stage: ValidationStage, nodePath: string, message: string) => void

type Shaped = {
  nodePath: string
  component: ComponentName
  def: NodeDefinition
  dataPath: string | null
  pick: string[] | null
  emitted: Record<string, unknown>
  props: Record<string, unknown>
  children: Shaped[]
}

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
    if (node.def.kind !== 'data') continue
    if (node.dataPath === null && node.pick === null) continue
    const resolved = resolveBinding(data, node)
    if (!resolved.ok) {
      add('binding', node.nodePath, `${bindingLabel(node)} does not resolve: ${resolved.reason}`)
      continue
    }
    const parsed = node.def.data.safeParse(resolved.value)
    if (parsed.success) continue
    for (const issue of parsed.error.issues) {
      add(
        'binding',
        node.nodePath,
        `${bindingLabel(node)} resolved to ${valueKind(resolved.value)}, which \`${node.component}\` cannot read: ${propsMessage(issue.path, issue.message)}`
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
  const pick = shapePick(raw.pick, nodePath, add)
  if (def.kind === 'data') {
    if (dataPath === null && pick === null) {
      add('shape', nodePath, `\`${component}\` reads the dataset, so it needs a dataPath or a pick`)
    }
    if (dataPath !== null && pick !== null) {
      add('shape', nodePath, `\`${component}\` carries both a dataPath and a pick; a node names its data once`)
    }
  } else {
    if (raw.dataPath !== undefined) {
      add('shape', nodePath, `\`${component}\` is a ${def.kind} component, so it must not carry a dataPath`)
    }
    if (raw.pick !== undefined) {
      add('shape', nodePath, `\`${component}\` is a ${def.kind} component, so it must not carry a pick`)
    }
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
    pick,
    emitted: isRecord(emitted) ? emitted : {},
    props: {},
    children,
  }
}

function shapePick(raw: unknown, nodePath: string, add: AddIssue): string[] | null {
  if (raw === undefined) return null
  if (!Array.isArray(raw)) {
    add('shape', nodePath, `pick must be an array of catalog ids, found ${valueKind(raw)}`)
    return null
  }
  const ids = raw.filter((id): id is string => typeof id === 'string' && id.trim() !== '').map((id) => id.trim())
  if (ids.length !== raw.length) {
    add('shape', nodePath, 'every entry in pick must be a non-empty catalog id string')
    return null
  }
  if (ids.length === 0) {
    add('shape', nodePath, 'pick must name at least one catalog id')
    return null
  }
  return ids
}

function flatten(node: Shaped): Shaped[] {
  return [node, ...node.children.flatMap(flatten)]
}

function toUiNode(node: Shaped): UiNode {
  return {
    component: node.component,
    dataPath: node.dataPath,
    pick: node.pick,
    props: node.props,
    children: node.children.map(toUiNode),
  }
}

function bindingLabel(node: Shaped): string {
  if (node.pick !== null) return `pick [${node.pick.join(', ')}]`
  return `dataPath \`${node.dataPath}\``
}

function propsMessage(path: readonly (string | number)[], message: string): string {
  return path.length === 0 ? message : `${path.join('.')}: ${message}`
}
