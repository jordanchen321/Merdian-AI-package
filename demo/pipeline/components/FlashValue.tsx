'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Counts how often the displayed text has changed since mount. The count is the
 * element key, so a changed value remounts one span and replays the flash.
 */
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
