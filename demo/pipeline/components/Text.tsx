type TextProps = {
  text: string
  muted?: boolean
}

export function Text({ text, muted = false }: TextProps) {
  return (
    <p className={`max-w-prose text-sm leading-relaxed ${muted ? 'text-muted' : 'text-foreground'}`}>{text}</p>
  )
}
