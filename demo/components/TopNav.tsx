'use client'

import { Clapperboard, Film, Home, Search, Sparkles, Star, Tv, Trophy } from 'lucide-react'

import { FOCUS_RING } from './ui'

const LINKS = [
  { label: 'Home', Icon: Home, current: true },
  { label: 'Search', Icon: Search, current: false },
  { label: 'Watchlist', Icon: Star, current: false },
  { label: 'Originals', Icon: Clapperboard, current: false },
  { label: 'Movies', Icon: Film, current: false },
  { label: 'Series', Icon: Tv, current: false },
  { label: 'Sport', Icon: Trophy, current: false },
]

type TopNavProps = {
  appName: string
  profile: string
  assistantOpen: boolean
  onToggleAssistant: () => void
}

export function TopNav({ appName, profile, assistantOpen, onToggleAssistant }: TopNavProps) {
  return (
    <header className="z-20 flex shrink-0 items-center gap-6 border-b border-white/5 bg-[#040714]/95 px-6 py-3 backdrop-blur">
      <p className="m-0 shrink-0 text-lg font-extrabold tracking-[0.02em] text-white">
        {appName.replace('+', '')}
        <span className="text-accent">+</span>
      </p>

      <nav aria-label="Browse" className="hidden min-w-0 flex-1 items-center gap-1 lg:flex">
        {LINKS.map(({ label, Icon, current }) => (
          <button
            key={label}
            type="button"
            aria-current={current ? 'page' : undefined}
            className={`group flex items-center gap-2 rounded-md px-3 py-1.5 text-[13px] font-medium tracking-wide transition-colors ${
              current ? 'text-white' : 'text-white/70 hover:text-white'
            } ${FOCUS_RING}`}
          >
            <Icon className="h-4 w-4" aria-hidden />
            <span className="relative">
              {label}
              <span
                aria-hidden
                className={`absolute -bottom-1 left-0 h-[2px] w-full origin-left bg-white transition-transform ${
                  current ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                }`}
              />
            </span>
          </button>
        ))}
      </nav>

      <div className="ml-auto flex shrink-0 items-center gap-3">
        <button
          type="button"
          onClick={onToggleAssistant}
          aria-expanded={assistantOpen}
          className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors ${
            assistantOpen
              ? 'border-accent bg-accent/20 text-white'
              : 'border-white/20 text-white/80 hover:border-white/40 hover:text-white'
          } ${FOCUS_RING}`}
        >
          <Sparkles className="h-4 w-4" aria-hidden />
          Ask Meridian
        </button>
        <span
          className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-accent to-[#7b5cff] text-xs font-bold text-[#040714]"
          title={profile}
        >
          {profile.slice(0, 1)}
        </span>
      </div>
    </header>
  )
}
