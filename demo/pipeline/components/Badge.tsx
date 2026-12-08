import { badgeClass, type Tone } from './format'

type BadgeProps = {
  text: string
  tone?: Tone
}

export function Badge({ text, tone = 'neutral' }: BadgeProps) {
  return <span className={badgeClass(tone)}>{text}</span>
}
