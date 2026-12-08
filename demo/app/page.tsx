'use client'

import { ArrowLeft, PanelBottom, RefreshCw } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'

import { ChatDock } from '@/components/ChatDock'
import { GenerativeSurface, type SurfaceAction } from '@/components/GenerativeSurface'
import { PipelineInspector } from '@/components/PipelineInspector'
import { SideNav } from '@/components/SideNav'
import { createTurn, requestUi, responseOf, type ClientTiming, type Turn } from '@/components/turn'
import { DEFAULT_APPEARANCE, appearanceVars, type Appearance } from '@/pipeline/appearance'
import { AppearanceProvider } from '@/pipeline/appearanceContext'
import type { ScreenId } from '@/pipeline/screens'

import {
  advancePlayback,
  demoDataset,
  type DemoDataset,
} from '@/pipeline/data/demoDataset'

const OVERLAY_BUTTON =
  'inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#04070f]/70 px-3 py-1.5 text-[11px] font-medium text-white/85 backdrop-blur transition-colors hover:border-white/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white'

export default function Page() {
  const [turns, setTurns] = useState<Turn[]>([])
  const [activeTurnId, setActiveTurnId] = useState<string | null>(null)
  const [dataset, setDataset] = useState<DemoDataset>(demoDataset)
  const [action, setAction] = useState<SurfaceAction>({ kind: 'turn', seq: 0 })
  const [tickCount, setTickCount] = useState(0)
  const [assistantOpen, setAssistantOpen] = useState(true)
  const [inspectorOpen, setInspectorOpen] = useState(false)
  const [screen, setScreen] = useState<ScreenId>('browse')
  const [searchSeq, setSearchSeq] = useState(0)
  const [appearance, setAppearance] = useState<Appearance>(DEFAULT_APPEARANCE)

  const busy = turns.some((turn) => turn.outcome.kind === 'pending')
  const activeTurn = turns.find((turn) => turn.id === activeTurnId) ?? null
  const source = responseOf(activeTurn)?.source ?? null

  // The look the app is wearing goes out with the request and comes back with the answer,
  // so a turn can change the theme and the next turn builds on it.
  const appearanceRef = useRef(appearance)
  appearanceRef.current = appearance

  const ask = useCallback(async (prompt: string, injectInvalidTree = false) => {
    const turn = createTurn(prompt)
    setTurns((prev) => [...prev, turn])
    setActiveTurnId(turn.id)
    setAction((prev) => ({ kind: 'turn', seq: prev.seq + 1 }))

    const outcome = await requestUi({
      request: prompt,
      appearance: appearanceRef.current,
      injectInvalidTree,
    })
    if (outcome.kind === 'answered') setAppearance(outcome.response.appearance)
    setTurns((prev) => prev.map((item) => (item.id === turn.id ? { ...item, outcome } : item)))
  }, [])

  const onMeasured = useCallback((turnId: string, timing: ClientTiming) => {
    setTurns((prev) => prev.map((turn) => (turn.id === turnId ? { ...turn, timing } : turn)))
  }, [])

  const selectScreen = useCallback((id: ScreenId) => {
    setScreen(id)
    setActiveTurnId(null)
    setAction((prev) => ({ kind: 'turn', seq: prev.seq + 1 }))
  }, [])

  const search = useCallback(() => {
    setAssistantOpen(true)
    setSearchSeq((seq) => seq + 1)
  }, [])

  function advance() {
    setDataset((current) => advancePlayback(current))
    setTickCount((count) => count + 1)
    setAction((prev) => ({ kind: 'refresh', seq: prev.seq + 1 }))
  }

  return (
    <AppearanceProvider appearance={appearance}>
      <main style={appearanceVars(appearance)} className="flex h-screen min-h-0 overflow-hidden bg-bg">
      <div className="flex min-h-0 min-w-0 flex-1">
        <SideNav
          appName={dataset.app.name}
          profile={dataset.app.profile}
          screen={screen}
          showingTurn={activeTurn !== null}
          assistantOpen={assistantOpen}
          onSelectScreen={selectScreen}
          onSearch={search}
          onToggleAssistant={() => setAssistantOpen((open) => !open)}
        />

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="scroll-thin relative min-h-0 flex-1 overflow-y-auto">
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start gap-2 px-6 py-4">
              {activeTurn && (
                <button
                  type="button"
                  onClick={() => setActiveTurnId(null)}
                  className={`pointer-events-auto ${OVERLAY_BUTTON}`}
                >
                  <ArrowLeft className="h-3 w-3" />
                  Back to the home screen
                </button>
              )}

              <div className="pointer-events-auto ml-auto flex items-center gap-2">
                {source && (
                  <span
                    className={`rounded-full border px-2.5 py-1 text-[10px] font-medium backdrop-blur ${
                      source === 'claude'
                        ? 'border-accent/60 bg-accent/25 text-white'
                        : 'border-white/20 bg-[#04070f]/70 text-white/70'
                    }`}
                  >
                    {source === 'claude' ? 'tools called by Claude' : 'tools from the offline planner'}
                  </span>
                )}
                <button type="button" onClick={advance} className={OVERLAY_BUTTON}>
                  <RefreshCw className="h-3 w-3" />
                  Advance playback{tickCount > 0 ? ` · ${tickCount}` : ''}
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorOpen((open) => !open)}
                  aria-expanded={inspectorOpen}
                  className={`${OVERLAY_BUTTON} ${inspectorOpen ? 'border-accent text-white' : ''}`}
                >
                  <PanelBottom className="h-3 w-3" />
                  Pipeline
                </button>
              </div>
            </div>

            <GenerativeSurface
              screen={screen}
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
            focusSeq={searchSeq}
          />
        )}
      </div>
      </main>
    </AppearanceProvider>
  )
}
