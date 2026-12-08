import type { ReactNode } from 'react'

type StackProps = {
  direction?: 'vertical' | 'horizontal'
  gap?: 'sm' | 'md' | 'lg'
  children?: ReactNode
}

// `lg` is the space between the sections of a screen, so density sets it.
const GAP = { sm: 'gap-2', md: 'gap-4', lg: 'gap-[var(--section-gap)]' }

export function Stack({ direction = 'vertical', gap = 'md', children }: StackProps) {
  const flow = direction === 'horizontal' ? 'flex-row flex-wrap items-center' : 'flex-col items-stretch'

  return <div className={`flex min-w-0 ${flow} ${GAP[gap]} [&>*]:min-w-0`}>{children}</div>
}
