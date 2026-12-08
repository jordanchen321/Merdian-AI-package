'use client'

import { createContext, useContext, type CSSProperties, type ReactNode } from 'react'

// What the assistant is allowed to change about how the app looks. Every field here is a
// closed set or a colour, because a tool call has to be checkable before it reaches the
// DOM: an open-ended "style" string would be a hole straight through the validator.
//
// The values reach the page as CSS custom properties on one wrapper element, which is why
// a change restyles everything at once without a single component re-reading its props.

export type ThemeMode = 'midnight' | 'noir' | 'dusk' | 'aurora'
export type Density = 'compact' | 'standard' | 'cinematic'
export type Corners = 'sharp' | 'soft' | 'round'

export type Appearance = {
  mode: ThemeMode
  accent: string
  density: Density
  corners: Corners
}

export const DEFAULT_APPEARANCE: Appearance = {
  mode: 'midnight',
  accent: '#0063e5',
  density: 'standard',
  corners: 'soft',
}

type Palette = {
  bg: string
  surface: string
  surfaceHover: string
  border: string
  text: string
  textMuted: string
  glow: string
}

export const THEMES: Record<ThemeMode, Palette> = {
  midnight: {
    bg: '#040714',
    surface: '#0f1726',
    surfaceHover: '#1a2439',
    border: '#1f2b42',
    text: '#f0f3fa',
    textMuted: '#9aa7bd',
    glow: '#0d1830',
  },
  noir: {
    bg: '#050505',
    surface: '#151515',
    surfaceHover: '#212121',
    border: '#2b2b2b',
    text: '#f5f5f5',
    textMuted: '#a1a1a1',
    glow: '#1a1a1a',
  },
  dusk: {
    bg: '#120818',
    surface: '#21112a',
    surfaceHover: '#2e1839',
    border: '#3b2149',
    text: '#f8f1fb',
    textMuted: '#bba6c6',
    glow: '#2a1138',
  },
  aurora: {
    bg: '#04110f',
    surface: '#0c201d',
    surfaceHover: '#143029',
    border: '#1c3e37',
    text: '#eff9f6',
    textMuted: '#93b8ae',
    glow: '#0a2a2a',
  },
}

// Density is a tile width before it is anything else. The row gap and the space between
// sections follow it, so one word changes the whole rhythm of the page.
export const DENSITY: Record<Density, { tile: number; railGap: number; sectionGap: number }> = {
  compact: { tile: 180, railGap: 8, sectionGap: 24 },
  standard: { tile: 248, railGap: 10, sectionGap: 32 },
  cinematic: { tile: 340, railGap: 14, sectionGap: 44 },
}

export const CORNERS: Record<Corners, { tile: number; card: number }> = {
  sharp: { tile: 0, card: 4 },
  soft: { tile: 4, card: 12 },
  round: { tile: 14, card: 20 },
}

export function appearanceVars(appearance: Appearance): CSSProperties {
  const palette = THEMES[appearance.mode]
  const density = DENSITY[appearance.density]
  const corners = CORNERS[appearance.corners]

  return {
    '--bg': palette.bg,
    '--surface': palette.surface,
    '--surface-hover': palette.surfaceHover,
    '--border': palette.border,
    '--text': palette.text,
    '--text-muted': palette.textMuted,
    '--glow': palette.glow,
    '--accent': appearance.accent,
    '--tile-w': `${density.tile}px`,
    '--rail-gap': `${density.railGap}px`,
    '--section-gap': `${density.sectionGap}px`,
    '--radius-tile': `${corners.tile}px`,
    '--radius-card': `${corners.card}px`,
  } as CSSProperties
}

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
