import { CircleCheck, Info, OctagonAlert, TriangleAlert } from 'lucide-react'
import { CALLOUT } from './surface'

type CalloutProps = {
  title: string
  text: string
  tone?: 'neutral' | 'positive' | 'warning' | 'critical'
}

const TONE = {
  neutral: { edge: 'border-l-border', mark: 'text-muted', Icon: Info },
  positive: { edge: 'border-l-positive', mark: 'text-positive', Icon: CircleCheck },
  warning: { edge: 'border-l-warning', mark: 'text-warning', Icon: TriangleAlert },
  critical: { edge: 'border-l-critical', mark: 'text-critical', Icon: OctagonAlert },
}

export function Callout({ title, text, tone = 'neutral' }: CalloutProps) {
  const { edge, mark, Icon } = TONE[tone]

  return (
    <div className={`flex gap-3 rounded-r-lg border-l-2 bg-surface p-4 ${CALLOUT} ${edge}`}>
      <Icon aria-hidden className={`mt-0.5 h-4 w-4 shrink-0 ${mark}`} />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="max-w-prose text-sm leading-relaxed text-muted">{text}</p>
      </div>
    </div>
  )
}
