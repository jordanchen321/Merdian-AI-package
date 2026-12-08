'use client'

import { ArrowLeft, PanelBottom, RefreshCw } from 'lucide-react'
import { useCallback, useState } from 'react'

import { ChatDock } from '@/components/ChatDock'
import { GenerativeSurface, type SurfaceAction } from '@/components/GenerativeSurface'
import { PipelineInspector } from '@/components/PipelineInspector'
import { TopNav } from '@/components/TopNav'
import { createTurn, requestUi, responseOf, type ClientTiming, type Turn } from '@/components/turn'
import { BUTTON } from '@/components/ui'
import {
  applyTelemetryTick,
  demoDataset,
  type DemoDataset,
} from '@/pipeline/data/demoDataset'

export default function Page() {
  const [turns, setTurns] = useState<Turn[]>([])
  const [activeTurnId, setActiveTurnId] = useState<string | null>(null)
  const [dataset, setDataset] = useState<DemoDataset>(demoDataset)
  const [action, setAction] = useState<SurfaceAction>({ kind: 'turn', seq: 0 })
  const [tickCount, setTickCount] = useState(0)
  const [assistantOpen, setAssistantOpen] = useState(true)
  const [inspectorOpen, setInspectorOpen] = useState(false)

  const busy = turns.some((turn) => turn.outcome.kind === 'pending')
  const activeTurn = turns.find((turn) => turn.id === activeTurnId) ?? null
  const source = responseOf(activeTurn)?.source ?? null

  const ask = useCallback(async (prompt: string, injectInvalidTree = false) => {
    const turn = createTurn(prompt)
    setTurns((prev) => [...prev, turn])
    setActiveTurnId(turn.id)
    setAction((prev) => ({ kind: 'turn', seq: prev.seq + 1 }))

    const outcome = await requestUi({ request: prompt, injectInvalidTree })
    setTurns((prev) => prev.map((item) => (item.id === turn.id ? { ...item, outcome } : item)))
  }, [])

  const onMeasured = useCallback((turnId: string, timing: ClientTiming) => {
    setTurns((prev) => prev.map((turn) => (turn.id === turnId ? { ...turn, timing } : turn)))
  }, [])

  function telemetryTick() {
    setDataset((current) => applyTelemetryTick(current))
    setTickCount((count) => count + 1)
    setAction((prev) => ({ kind: 'refresh', seq: prev.seq + 1 }))
  }

  return (
    <main className="flex h-screen min-h-0 flex-col overflow-hidden">
      <TopNav
        appName={dataset.app.name}
        profile={dataset.app.profile}
        assistantOpen={assistantOpen}
        onToggleAssistant={() => setAssistantOpen((open) => !open)}
      />

      <div className="flex min-h-0 flex-1">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex shrink-0 items-center gap-3 border-b border-white/5 px-6 py-2">
            {activeTurn ? (
              <>
                <button type="button" onClick={() => setActiveTurnId(null)} className={BUTTON}>
                  <ArrowLeft className="h-3 w-3" />
                  Back to browse
                </button>
                <p className="m-0 min-w-0 truncate text-[11px] text-muted">
                  Screen generated for: {activeTurn.prompt}
                </p>
              </>
            ) : (
              <p className="m-0 min-w-0 truncate text-[11px] text-muted">
                This home screen is rendered from a component tree, the same path the assistant uses.
              </p>
            )}

            <div className="ml-auto flex shrink-0 items-center gap-2">
              {source && (
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                    source === 'claude'
                      ? 'border-accent/60 bg-accent/20 text-foreground'
                      : 'border-border bg-surface text-muted'
                  }`}
                >
                  {source === 'claude' ? 'tree from Claude' : 'tree from offline mock'}
                </span>
              )}
              <button type="button" onClick={telemetryTick} className={BUTTON}>
                <RefreshCw className="h-3 w-3" />
                Telemetry tick{tickCount > 0 ? ` · ${tickCount}` : ''}
              </button>
              <button
                type="button"
                onClick={() => setInspectorOpen((open) => !open)}
                aria-expanded={inspectorOpen}
                className={`${BUTTON} ${inspectorOpen ? 'border-accent text-foreground' : ''}`}
              >
                <PanelBottom className="h-3 w-3" />
                Pipeline
              </button>
            </div>
          </div>

          <div className="scroll-thin min-h-0 flex-1 overflow-y-auto">
            <GenerativeSurface
              turn={activeTurn}
              dataset={dataset}
              action={action}
              onMeasured={onMeasured}
            />
          </div>

          {inspectorOpen && (
            <PipelineInspector
              turn={activeTurn}
              busy={busy}
              onClose={() => setInspectorOpen(false)}
              onSendBrokenTree={() => void ask('Send a deliberately broken tree', true)}
            />
          )}
        </div>

        {assistantOpen && (
          <ChatDock
            turns={turns}
            activeTurnId={activeTurnId}
            busy={busy}
            onSubmit={(prompt) => void ask(prompt)}
            onSelectTurn={(turnId) => setActiveTurnId(turnId)}
          />
        )}
      </div>
    </main>
  )
}
