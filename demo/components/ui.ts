import type { StageStatus } from '@/pipeline/types'

export const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg'

export const BUTTON = `inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-surface ${FOCUS_RING}`

export const CHIP = `rounded-full border border-border bg-bg px-3 py-1 text-[11px] text-muted transition-colors hover:border-accent hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS_RING}`

export const PANE_TITLE = 'text-[11px] font-semibold uppercase tracking-[0.12em] text-muted'

export const STATUS_DOT: Record<StageStatus, string> = {
  ok: 'bg-positive',
  failed: 'bg-warning',
  skipped: 'bg-border',
  pending: 'bg-border animate-pulse',
}

export const STATUS_TEXT: Record<StageStatus, string> = {
  ok: 'text-positive',
  failed: 'text-warning',
  skipped: 'text-muted',
  pending: 'text-muted',
}

export function formatMs(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)} s`
  if (ms >= 10) return `${Math.round(ms)} ms`
  return `${ms.toFixed(1)} ms`
}
