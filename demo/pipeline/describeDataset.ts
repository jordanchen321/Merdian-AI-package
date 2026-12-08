import { isRecord, valueKind } from './resolveDataPath'

const ROOT = '$'
const SAMPLE_LIMIT = 44

/**
 * Catalogs every dataPath the dataset offers, one per line, with its type and a sample.
 * Generated from the value itself, so a new dataset shape needs no edit here.
 */
export function describeDataset(data: unknown): string {
  const lines: string[] = []
  describe(data, ROOT, lines)
  return lines.join('\n')
}

function describe(value: unknown, path: string, lines: string[]): void {
  if (Array.isArray(value)) {
    lines.push(arrayLine(path, value))
    return
  }
  if (isRecord(value)) {
    const keys = Object.keys(value)
    if (path !== ROOT) lines.push(`${path} (object) fields: ${keys.join(', ')}`)
    for (const key of keys) describe(value[key], path === ROOT ? key : `${path}.${key}`, lines)
    return
  }
  lines.push(`${path} (${valueKind(value)}) = ${sample(value)}`)
}

function arrayLine(path: string, items: readonly unknown[]): string {
  const first = items[0]
  if (first === undefined) return `${path} (array, empty)`

  if (!isRecord(first)) {
    return `${path} (array[${items.length}] of ${valueKind(first)}) sample ${path}[0] = ${sample(first)}`
  }

  const fields = Object.entries(first).map(([key, held]) => `${key} (${valueKind(held)})`)
  const head = Object.entries(first)[0]
  const example = head === undefined ? '' : `; sample ${path}[0].${head[0]} = ${sample(head[1])}`
  return `${path} (array[${items.length}] of object) fields: ${fields.join(', ')}${example}`
}

function sample(value: unknown): string {
  if (typeof value !== 'string') return String(value)
  const shown = value.length > SAMPLE_LIMIT ? `${value.slice(0, SAMPLE_LIMIT)}...` : value
  return `"${shown}"`
}
