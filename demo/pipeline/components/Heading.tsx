type HeadingProps = {
  text: string
  level?: 2 | 3
}

export function Heading({ text, level = 2 }: HeadingProps) {
  if (level === 3) {
    return <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">{text}</h3>
  }

  return <h2 className="text-xl font-semibold tracking-tight text-foreground">{text}</h2>
}
