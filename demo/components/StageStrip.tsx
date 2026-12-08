import { STAGE_LABELS } from '@/pipeline/stages'
import type { StageReport } from '@/pipeline/types'

import { totalMs } from './turn'
import { formatMs, STATUS_DOT } from './ui'

/** Six dots in pipeline order plus the total. The wrapping control carries the label. */
export function StageStrip({ stages }: { stages: readonly StageReport[] }) {
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden className="flex items-center gap-1">
        {stages.map((stage) => (
          <span
            key={stage.id}
            title={`${STAGE_LABELS[stage.id]}: ${stage.status}`}
            className={`h-2 w-2 rounded-full ${STATUS_DOT[stage.status]}`}
          />
        ))}
      </span>
      <span className="font-mono text-[10px] text-muted">{formatMs(totalMs(stages))}</span>
    </span>
  )
}
