'use client'

import { createContext, useContext, type ReactNode } from 'react'

import { DEFAULT_APPEARANCE, type Appearance } from './appearance'

// The context only. The tables it carries live in appearance.ts, which must stay a plain
// module so the server can read them.

const AppearanceContext = createContext<Appearance>(DEFAULT_APPEARANCE)

export function useAppearance(): Appearance {
  return useContext(AppearanceContext)
}

export function AppearanceProvider({
  appearance,
  children,
}: {
  appearance: Appearance
  children: ReactNode
}) {
  return <AppearanceContext.Provider value={appearance}>{children}</AppearanceContext.Provider>
}
