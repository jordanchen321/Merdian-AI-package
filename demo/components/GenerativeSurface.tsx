'use client'

import { useLayoutEffect, useRef } from 'react'

import type { DemoDataset } from '@/pipeline/data/demoDataset'
import { buildHomeTree } from '@/pipeline/homeTree'
import { renderUiTree } from '@/pipeline/render'

import { JsonBlock } from './JsonBlock'
import { countNodes, responseOf, type ClientTiming, type Turn } from './turn'

export type SurfaceAction = { kind: 'turn' | 'refresh'; seq: number }

type GenerativeSurfaceProps = {
  turn: Turn | null
  dataset: DemoDataset
  action: SurfaceAction
  onMeasured: (turnId: string, timing: ClientTiming) => void
}

export function GenerativeSurface({ turn, dataset, action, onMeasured }: GenerativeSurfaceProps) {
  const response = responseOf(turn)
  const tree = response?.tree ?? null

  const renderStart = performance.now()
  const elements = tree ? renderUiTree(tree, dataset) : null
  const renderMs = performance.now() - renderStart

  const commitStart = useRef(0)
  commitStart.current = performance.now()
  const measured = useRef('')
  const measureKey = turn && tree ? `${turn.id}:${action.seq}` : ''

  useLayoutEffect(() => {
    if (!turn || !tree || !measureKey || measured.current === measureKey) return
    measured.current = measureKey
    onMeasured(turn.id, {
      renderMs,
      commitMs: performance.now() - commitStart.current,
      nodeCount: countNodes(tree.root),
      reusedTree: action.kind === 'refresh',
    })
  })

  if (!turn) {
    return <div className="px-6 py-6">{renderUiTree(buildHomeTree(dataset), dataset)}</div>
  }

  if (turn.outcome.kind === 'pending') {
    return (
      <div className="px-6 py-6">
        <Centered title="Building a screen…" body="The request is with the model." />
      </div>
    )
  }

  if (turn.outcome.kind === 'failed') {
    return (
      <div className="px-6 py-6">
        <Centered title="The request did not come back" body={turn.outcome.message} tone="critical" />
      </div>
    )
  }

  if (!tree) {
    return (
      <div className="flex flex-col gap-4 px-6 py-6">
        <Centered
          title="The tree was rejected"
          body={`${response?.issues.length ?? 0} validation issue(s). Open the inspector to see which node and which pass failed.`}
          tone="critical"
        />
        <JsonBlock value={response?.rawJson ?? null} label="Rejected JSON from the model" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5 px-6 py-6">
      <div>
        <h2 className="m-0 text-lg font-semibold">{tree.title}</h2>
        <p className="m-0 mt-1 text-xs text-muted">{tree.summary}</p>
      </div>
      {elements}
    </div>
  )
}

function Centered({
  title,
  body,
  tone = 'neutral',
}: {
  title: string
  body: string
  tone?: 'neutral' | 'critical'
}) {
  return (
    <div
      className={`rounded-xl border px-5 py-6 ${
        tone === 'critical' ? 'border-critical/40 bg-critical/10' : 'border-border bg-surface'
      }`}
    >
      <p className="m-0 text-sm font-semibold">{title}</p>
      <p className="m-0 mt-1.5 max-w-[60ch] text-xs leading-relaxed text-muted">{body}</p>
    </div>
  )
}
