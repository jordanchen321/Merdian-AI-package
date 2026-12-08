'use client'

import { Clapperboard, Film, Home, Search, Sparkles, Star, Trophy, Tv } from 'lucide-react'

import { FOCUS_RING } from './ui'

const LINKS = [
  { label: 'Search', Icon: Search, current: false },
  { label: 'Home', Icon: Home, current: true },
  { label: 'Watchlist', Icon: Star, current: false },
  { label: 'Originals', Icon: Clapperboard, current: false },
  { label: 'Movies', Icon: Film, current: false },
  { label: 'Series', Icon: Tv, current: false },
  { label: 'Sport', Icon: Trophy, current: false },
]

type SideNavProps = {
  appName: string
  profile: string
  assistantOpen: boolean
  onToggleAssistant: () => void
}

export function SideNav({ appName, profile, assistantOpen, onToggleAssistant }: SideNavProps) {
  return (
    <nav
      aria-label="Primary"
      className="group/nav z-30 flex w-[72px] shrink-0 flex-col gap-6 border-r border-white/5 bg-[#010106]/95 py-5 transition-[width] duration-200 ease-out hover:w-[244px] focus-within:w-[244px] motion-reduce:transition-none"
    >
      <div className="flex h-9 items-center overflow-hidden px-5">
        <span className="whitespace-nowrap text-xl font-extrabold tracking-tight text-white">
          <span className="inline group-hover/nav:hidden group-focus-within/nav:hidden">
            {appName.slice(0, 1)}
            <span className="text-accent">+</span>
          </span>
          <span className="hidden group-hover/nav:inline group-focus-within/nav:inline">
            {appName.replace('+', '')}
            <span className="text-accent">+</span>
          </span>
        </span>
      </div>

      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {LINKS.map(({ label, Icon, current }) => (
          <li key={label}>
            <button
              type="button"
              aria-current={current ? 'page' : undefined}
              className={`flex w-full items-center gap-5 overflow-hidden whitespace-nowrap px-6 py-2.5 text-left text-[15px] font-medium transition-colors ${
                current ? 'text-white' : 'text-white/60 hover:text-white'
              } ${FOCUS_RING}`}
            >
              <Icon className="h-[22px] w-[22px] shrink-0" aria-hidden />
              <span className="opacity-0 transition-opacity duration-150 group-hover/nav:opacity-100 group-focus-within/nav:opacity-100">
                {label}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-col gap-2">
        <button
          type="button"
          onClick={onToggleAssistant}
          aria-expanded={assistantOpen}
          className={`flex w-full items-center gap-5 overflow-hidden whitespace-nowrap px-6 py-2.5 text-left text-[15px] font-medium transition-colors ${
            assistantOpen ? 'text-accent' : 'text-white/60 hover:text-white'
          } ${FOCUS_RING}`}
        >
          <Sparkles className="h-[22px] w-[22px] shrink-0" aria-hidden />
          <span className="opacity-0 transition-opacity duration-150 group-hover/nav:opacity-100 group-focus-within/nav:opacity-100">
            Ask Meridian
          </span>
        </button>

        <div className="flex items-center gap-5 overflow-hidden whitespace-nowrap px-6 py-2.5">
          <span className="grid h-[26px] w-[26px] shrink-0 place-items-center rounded-md bg-gradient-to-br from-accent to-[#7b5cff] text-[11px] font-bold text-[#04070f]">
            {profile.slice(0, 1)}
          </span>
          <span className="text-[13px] text-white/60 opacity-0 transition-opacity duration-150 group-hover/nav:opacity-100 group-focus-within/nav:opacity-100">
            {profile}
          </span>
        </div>
      </div>
    </nav>
  )
}
