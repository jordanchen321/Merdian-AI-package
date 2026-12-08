import type { ComponentType, ReactNode } from 'react'
import type { z } from 'zod'

import type { ComponentName } from './registry'

export type DataPath = string

export type RawUiNode = {
  component: string
  dataPath?: string
  pick?: string[]
  props?: Record<string, unknown>
  children?: RawUiNode[]
}

export type UiNode = {
  component: ComponentName
  dataPath: DataPath | null
  pick: string[] | null
  props: Record<string, unknown>
  children: UiNode[]
}

export type Binding = {
  dataPath: DataPath | null
  pick: string[] | null
}

export type UiTree = {
  title: string
  summary: string
  root: UiNode
}

export type NodeKind = 'layout' | 'content' | 'data'

type NodeDocs = {
  doc: string
  propsHint: string
  bleed?: boolean
}

export type NodeDefinition = NodeDocs &
  (
    | { kind: 'layout'; props: z.ZodTypeAny; Component: ComponentType<any> }
    | { kind: 'content'; props: z.ZodTypeAny; Component: ComponentType<any> }
    | { kind: 'data'; props: z.ZodTypeAny; data: z.ZodTypeAny; Component: ComponentType<any> }
  )

export function defineLayout<P extends object>(def: NodeDocs & {
  props: z.ZodType<P>
  Component: ComponentType<P & { children?: ReactNode }>
}): NodeDefinition {
  return { kind: 'layout', ...def }
}

export function defineContent<P extends object>(def: NodeDocs & {
  props: z.ZodType<P>
  Component: ComponentType<P>
}): NodeDefinition {
  return { kind: 'content', ...def }
}

export function defineData<P extends object, D>(def: NodeDocs & {
  props: z.ZodType<P>
  data: z.ZodType<D>
  Component: ComponentType<P & { data: D }>
}): NodeDefinition {
  return { kind: 'data', ...def }
}

export type NodeRegistry = Record<string, NodeDefinition>

export type ValidationStage = 'shape' | 'props' | 'binding'

export type ValidationIssue = {
  stage: ValidationStage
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
  injectInvalidTree?: boolean
}

export type GenerateUiResponse = {
  ok: boolean
  source: 'claude' | 'mock'
  assistantMessage: string
  tree: UiTree | null
  rawJson: unknown
  issues: ValidationIssue[]
  repaired: boolean
  stages: StageReport[]
}
