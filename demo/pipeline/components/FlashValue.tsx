'use client'

import { useEffect, useRef, useState } from 'react'

export function useValueFlash(text: string): { flashKey: number; flashClass: string } {
  const previous = useRef(text)
  const [changes, setChanges] = useState(0)

  useEffect(() => {
    if (previous.current === text) return
    previous.current = text
    setChanges((seen) => seen + 1)
  }, [text])

  return { flashKey: changes, flashClass: changes === 0 ? '' : 'animate-value-flash rounded' }
}

export function FlashValue({ text, className }: { text: string; className?: string }) {
  const { flashKey, flashClass } = useValueFlash(text)

  return (
    <span key={flashKey} className={`${className ?? ''} ${flashClass}`.trim()}>
      {text}
    </span>
  )
}
