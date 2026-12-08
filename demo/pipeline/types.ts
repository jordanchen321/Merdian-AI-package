import type { ComponentType, ReactNode } from 'react'
import type { z } from 'zod'

import type { ComponentName } from './registry'

/** A path into the dataset: `finances.reserveBalance`, `vendors[0].name`, `$.workOrders`. */
export type DataPath = string

/** A node exactly as the model emitted it. Nothing about it is trusted yet. */
export type RawUiNode = {
  component: string
  dataPath?: string
  props?: Record<string, unknown>
  children?: RawUiNode[]
}

/** A node that passed validation: its component exists and its props parsed. */
export type UiNode = {
  component: ComponentName
  dataPath: DataPath | null
  props: Record<string, unknown>
  children: UiNode[]
}

export type UiTree = {
  title: string
  summary: string
  root: UiNode
}

/**
 * Three kinds of node, so the validator never guesses what a node is allowed to carry.
 * `layout` holds children. `content` renders literal props. `data` reads one dataPath.
 */
export type NodeKind = 'layout' | 'content' | 'data'

type NodeDocs = {
  /** One line telling the model when to pick this component. */
  doc: string
  /** Compact prop literal shown to the model, e.g. `{ label: string, unit?: string }`. */
  propsHint: string
}

export type NodeDefinition = NodeDocs &
  (
    | { kind: 'layout'; props: z.ZodTypeAny; Component: ComponentType<any> }
    | { kind: 'content'; props: z.ZodTypeAny; Component: ComponentType<any> }
    | { kind: 'data'; props: z.ZodTypeAny; data: z.ZodTypeAny; Component: ComponentType<any> }
  )

/** Holds children, takes no dataPath. */
export function defineLayout<P extends object>(def: NodeDocs & {
  props: z.ZodType<P>
  Component: ComponentType<P & { children?: ReactNode }>
}): NodeDefinition {
  return { kind: 'layout', ...def }
}

/** Renders its literal props. No children, no dataPath. */
export function defineContent<P extends object>(def: NodeDocs & {
  props: z.ZodType<P>
  Component: ComponentType<P>
}): NodeDefinition {
  return { kind: 'content', ...def }
}

/** Requires a dataPath. The renderer resolves it and passes the value as `data`. */
export function defineData<P extends object, D>(def: NodeDocs & {
  props: z.ZodType<P>
  data: z.ZodType<D>
  Component: ComponentType<P & { data: D }>
}): NodeDefinition {
  return { kind: 'data', ...def }
}

export type NodeRegistry = Record<string, NodeDefinition>

/** Which pipeline step an issue came from. */
export type ValidationStage = 'shape' | 'props' | 'binding'

export type ValidationIssue = {
  stage: ValidationStage
  /** Location in the tree, e.g. `root.children[2]`. */
  nodePath: string
  message: string
}

export type ValidationResult =
  | { ok: true; tree: UiTree }
  | { ok: false; issues: ValidationIssue[] }

export type ResolveResult =
  | { ok: true; value: unknown }
  | { ok: false; reason: string }

export type StageId = 'request' | 'model' | 'parse' | 'validate' | 'render' | 'commit'

export type StageStatus = 'ok' | 'failed' | 'skipped' | 'pending'

export type StageReport = {
  id: StageId
  status: StageStatus
  ms: number
  detail: string
}

export type GenerateUiRequest = {
  request: string
  /** Set by the demo's "break the tree" control to exercise the validator. */
  injectInvalidTree?: boolean
}

export type GenerateUiResponse = {
  ok: boolean
  source: 'claude' | 'mock'
  assistantMessage: string
  tree: UiTree | null
  rawJson: unknown
  issues: ValidationIssue[]
  /** True when the first tree failed validation and a second model call fixed it. */
  repaired: boolean
  stages: StageReport[]
}
