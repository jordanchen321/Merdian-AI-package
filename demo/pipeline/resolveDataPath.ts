import type { DataPath, ResolveResult } from './types'

type Segment =
  | { kind: 'key'; key: string; text: string }
  | { kind: 'index'; index: number; text: string }

const SEGMENT = /^([^[\].]*)((?:\[\d+\])*)$/

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** The word used for a value in a failure reason and in the dataset catalog. */
export function valueKind(value: unknown): string {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  return typeof value
}

/**
 * Walks `path` into `root`. Never throws: a miss comes back as a reason that names
 * the segment that broke and what the walk found there.
 */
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
