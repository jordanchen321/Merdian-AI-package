import type { Binding, DataPath, ResolveResult } from './types'

const PICK_SOURCE = 'catalog'

type Segment =
  | { kind: 'key'; key: string; text: string }
  | { kind: 'index'; index: number; text: string }

const SEGMENT = /^([^[\].]*)((?:\[\d+\])*)$/

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function valueKind(value: unknown): string {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  return typeof value
}

export function resolveDataPath(root: unknown, path: DataPath): ResolveResult {
  const parsed = parseSegments(path)
  if (!parsed.ok) return { ok: false, reason: parsed.reason }

  let current: unknown = root
  let reached = '$'

  for (const segment of parsed.segments) {
    if (segment.kind === 'key') {
      if (!isRecord(current)) {
        return { ok: false, reason: `\`${segment.text}\` needs an object at \`${reached}\`, which is ${valueKind(current)}` }
      }
      if (!Object.prototype.hasOwnProperty.call(current, segment.key)) {
        return { ok: false, reason: `\`${segment.text}\` is not a key of \`${reached}\`, which holds ${keyList(current)}` }
      }
      current = current[segment.key]
      reached = reached === '$' ? segment.key : `${reached}.${segment.key}`
    } else {
      if (!Array.isArray(current)) {
        return { ok: false, reason: `\`${segment.text}\` needs an array at \`${reached}\`, which is ${valueKind(current)}` }
      }
      if (segment.index >= current.length) {
        return { ok: false, reason: `\`${segment.text}\` is past the end of \`${reached}\`, which holds ${current.length} items` }
      }
      current = current[segment.index]
      reached = `${reached}${segment.text}`
    }
  }

  return { ok: true, value: current }
}

export function resolveBinding(root: unknown, binding: Binding): ResolveResult {
  if (binding.pick !== null) return resolvePick(root, binding.pick)
  if (binding.dataPath !== null) return resolveDataPath(root, binding.dataPath)
  return { ok: false, reason: 'the node names neither a dataPath nor a pick' }
}

function resolvePick(root: unknown, ids: readonly string[]): ResolveResult {
  const source = resolveDataPath(root, PICK_SOURCE)
  if (!source.ok) return { ok: false, reason: `pick reads \`${PICK_SOURCE}\`, which does not resolve: ${source.reason}` }
  if (!Array.isArray(source.value)) {
    return { ok: false, reason: `pick needs an array at \`${PICK_SOURCE}\`, which is ${valueKind(source.value)}` }
  }

  const picked: unknown[] = []
  for (const id of ids) {
    const found = source.value.find((item) => isRecord(item) && item.id === id)
    if (found === undefined) {
      return { ok: false, reason: `\`${id}\` is not an id in \`${PICK_SOURCE}\`, which holds ${idList(source.value)}` }
    }
    picked.push(found)
  }
  return { ok: true, value: picked }
}

function idList(items: readonly unknown[]): string {
  const ids = items.flatMap((item) => (isRecord(item) && typeof item.id === 'string' ? [item.id] : []))
  if (ids.length === 0) return 'no ids'
  const shown = ids.slice(0, 8).join(', ')
  return ids.length > 8 ? `${shown}, and ${ids.length - 8} more` : shown
}

function parseSegments(path: DataPath): { ok: true; segments: Segment[] } | { ok: false; reason: string } {
  let body = path.trim()
  if (body.startsWith('$')) body = body.slice(1)
  if (body.startsWith('.')) body = body.slice(1)
  if (body === '') return { ok: false, reason: `\`${path}\` names no segment to walk` }

  const segments: Segment[] = []
  for (const part of body.split('.')) {
    const match = SEGMENT.exec(part)
    if (match === null) return { ok: false, reason: `\`${part}\` is neither a key nor an index like \`[0]\`` }
    const [, key = '', brackets = ''] = match
    if (key !== '') segments.push({ kind: 'key', key, text: key })
    else if (brackets === '') return { ok: false, reason: `\`${path}\` has an empty segment` }
    for (const digits of brackets.match(/\d+/g) ?? []) {
      segments.push({ kind: 'index', index: Number(digits), text: `[${digits}]` })
    }
  }
  return { ok: true, segments }
}

function keyList(record: Record<string, unknown>): string {
  const keys = Object.keys(record)
  if (keys.length === 0) return 'no keys'
  const shown = keys.slice(0, 8).join(', ')
  return keys.length > 8 ? `${shown}, and ${keys.length - 8} more` : shown
}
