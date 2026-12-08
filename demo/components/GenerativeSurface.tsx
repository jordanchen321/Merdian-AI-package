'use client'

import { useLayoutEffect, useRef } from 'react'

import type { DemoDataset } from '@/pipeline/data/demoDataset'
import { buildScreen, type ScreenId } from '@/pipeline/screens'
import { registry } from '@/pipeline/registry'
import { renderUiTree } from '@/pipeline/render'
import type { UiNode } from '@/pipeline/types'

import { JsonBlock } from './JsonBlock'
import { countNodes, responseOf, type ClientTiming, type Turn } from './turn'

export type SurfaceAction = { kind: 'turn' | 'refresh'; seq: number }

// pt-20 clears the overlay controls page.tsx floats over the top of this scroll area.
const INSET = 'px-6 pb-6 pt-20'
const BLEED = 'px-6 pb-6'

function surfaceClass(root: UiNode): string {
  return leadsWithBleed(root) ? BLEED : INSET
}

function leadsWithBleed(node: UiNode): boolean {
  const def = registry[node.component]
  if (def.kind !== 'layout') return def.bleed === true
  const first = node.children[0]
  return first !== undefined && leadsWithBleed(first)
}

type GenerativeSurfaceProps = {
  screen: ScreenId
  turn: Turn | null
  dataset: DemoDataset
  action: SurfaceAction
  onMeasured: (turnId: string, timing: ClientTiming) => void
}

export function GenerativeSurface({ screen, turn, dataset, action, onMeasured }: GenerativeSurfaceProps) {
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
    const chosen = buildScreen(screen, dataset)
    return <div className={surfaceClass(chosen.root)}>{renderUiTree(chosen, dataset)}</div>
  }

  if (turn.outcome.kind === 'pending') {
    return (
      <div className={INSET}>
        <Centered title="Building a screen…" body="The request is with the model." />
      </div>
    )
  }

  if (turn.outcome.kind === 'failed') {
    return (
      <div className={INSET}>
        <Centered title="The request did not come back" body={turn.outcome.message} tone="critical" />
      </div>
    )
  }

  if (!tree) {
    return (
      <div className={`flex flex-col gap-4 ${INSET}`}>
        <Centered
          title="The tree was rejected"
          body={`${response?.issues.length ?? 0} validation issue(s). Open the inspector to see which node and which pass failed.`}
          tone="critical"
        />
        <JsonBlock value={response?.rawJson ?? null} label="Rejected JSON from the model" />
      </div>
    )
  }

  return <div className={surfaceClass(tree.root)}>{elements}</div>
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
