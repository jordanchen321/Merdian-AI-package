'use client'

import { X } from 'lucide-react'

import { PIPELINE_STAGES } from '@/pipeline/stages'
import type { ValidationStage } from '@/pipeline/types'

import { JsonBlock } from './JsonBlock'
import { responseOf, stageReports, type Turn } from './turn'
import { BUTTON, FOCUS_RING, formatMs, PANE_TITLE, STATUS_DOT, STATUS_TEXT } from './ui'

const PASSES: { stage: ValidationStage; label: string }[] = [
  { stage: 'shape', label: 'Shape' },
  { stage: 'props', label: 'Props' },
  { stage: 'binding', label: 'Bindings' },
]

type PipelineInspectorProps = {
  turn: Turn | null
  busy: boolean
  onClose: () => void
  onSendBrokenTree: () => void
}

export function PipelineInspector({ turn, busy, onClose, onSendBrokenTree }: PipelineInspectorProps) {
  const response = responseOf(turn)
  const stages = stageReports(turn)
  const issues = response?.issues ?? []

  return (
    <section
      aria-label="Pipeline inspector"
      className="flex h-[340px] min-h-0 shrink-0 flex-col border-t border-border bg-surface"
    >
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-5 py-2.5">
        <h2 className="m-0 text-xs font-semibold">
          Pipeline{turn ? <span className="ml-2 font-normal text-muted">{turn.prompt}</span> : null}
        </h2>
        <div className="flex items-center gap-2">
          <button type="button" onClick={onSendBrokenTree} disabled={busy} className={BUTTON}>
            Send a deliberately broken tree
          </button>
          <button type="button" onClick={onClose} aria-label="Close inspector" className={`rounded-md p-1 text-muted hover:bg-surface-hover hover:text-foreground ${FOCUS_RING}`}>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[1.4fr_1fr_1fr] divide-x divide-border">
        <div className="scroll-thin min-h-0 overflow-y-auto px-5 py-3">
          <p className={PANE_TITLE}>Stages</p>
          <ol className="m-0 mt-2 list-none space-y-2 p-0">
            {PIPELINE_STAGES.map((stage, index) => {
              const report = stages[index]
              if (!report) return null
              return (
                <li key={stage.id} className="flex gap-2.5">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[report.status]}`} aria-hidden />
                  <div className="min-w-0">
                    <p className="m-0 flex items-baseline gap-2 text-xs font-medium">
                      {stage.label}
                      <span className={`font-mono text-[10px] ${STATUS_TEXT[report.status]}`}>
                        {report.status} · {formatMs(report.ms)}
                      </span>
                    </p>
                    <p className="m-0 text-[11px] leading-relaxed text-muted">{report.detail}</p>
                    <p className="m-0 text-[11px] leading-relaxed text-muted/70">{stage.blurb}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>

        <div className="scroll-thin min-h-0 overflow-y-auto px-5 py-3">
          <p className={PANE_TITLE}>Validation</p>
          {issues.length === 0 ? (
            <p className="m-0 mt-2 text-[11px] text-muted">
              {response ? 'No issues. Every node matched its component and every dataPath resolved.' : 'Nothing validated yet.'}
            </p>
          ) : (
            <div className="mt-2 space-y-3">
              {PASSES.map(({ stage, label }) => {
                const inPass = issues.filter((issue) => issue.stage === stage)
                if (inPass.length === 0) return null
                return (
                  <div key={stage}>
                    <p className="m-0 text-[11px] font-semibold text-warning">
                      {label} · {inPass.length}
                    </p>
                    <ul className="m-0 mt-1 list-none space-y-1.5 p-0">
                      {inPass.map((issue, index) => (
                        <li key={`${issue.nodePath}-${index}`} className="text-[11px] leading-relaxed">
                          <span className="font-mono text-muted">{issue.nodePath}</span>
                          <span className="block text-foreground">{issue.message}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
            </div>
          )}
          {response !== null && response.calls.length > 0 && (
            <ol className="m-0 mt-3 list-none space-y-1 p-0">
              {response.calls.map((call, index) => (
                <li
                  key={`${call.name}-${index}`}
                  className="flex items-baseline gap-2 rounded-md border border-border bg-bg px-2 py-1.5 text-[11px]"
                >
                  <span className={call.ok ? 'text-positive' : 'text-warning'}>
                    {call.ok ? 'applied' : 'rejected'}
                  </span>
                  <code className="text-foreground">{call.name}</code>
                  <span className="min-w-0 flex-1 truncate text-muted" title={call.detail}>
                    {call.detail}
                  </span>
                </li>
              ))}
            </ol>
          )}
          {response?.repaired && (
            <p className="m-0 mt-3 rounded-md border border-border bg-bg px-2 py-1.5 text-[11px] text-muted">
              A call was rejected, went back as a tool result, and the assistant called again with
              arguments that fit.
            </p>
          )}
        </div>

        <div className="min-h-0 px-5 py-3">
          <JsonBlock value={response?.rawJson ?? null} label="Tool calls Claude made" />
        </div>
      </div>
    </section>
  )
}
