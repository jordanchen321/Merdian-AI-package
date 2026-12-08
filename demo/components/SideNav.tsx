'use client'

import { Home, Search, Sparkles, Star, Trophy, type LucideIcon } from 'lucide-react'

import { SCREENS, type ScreenId } from '@/pipeline/screens'

import { FOCUS_RING } from './ui'

const ICONS: Record<ScreenId, LucideIcon> = {
  browse: Home,
  watchlist: Star,
  sport: Trophy,
}

const ITEM =
  'flex w-full items-center gap-5 overflow-hidden whitespace-nowrap px-6 py-2.5 text-left text-[15px] font-medium transition-colors'
const LABEL =
  'opacity-0 transition-opacity duration-150 group-hover/nav:opacity-100 group-has-[:focus-visible]/nav:opacity-100'

type SideNavProps = {
  appName: string
  profile: string
  screen: ScreenId
  showingTurn: boolean
  assistantOpen: boolean
  onSelectScreen: (id: ScreenId) => void
  onSearch: () => void
  onToggleAssistant: () => void
}

export function SideNav({
  appName,
  profile,
  screen,
  showingTurn,
  assistantOpen,
  onSelectScreen,
  onSearch,
  onToggleAssistant,
}: SideNavProps) {
  return (
    <nav
      aria-label="Primary"
      className="group/nav z-30 flex w-[72px] shrink-0 flex-col gap-6 border-r border-white/5 bg-[#010106]/95 py-5 transition-[width] duration-200 ease-out hover:w-[244px] has-[:focus-visible]:w-[244px] motion-reduce:transition-none"
    >
      <div className="flex h-9 items-center overflow-hidden px-5">
        <span className="whitespace-nowrap text-xl font-extrabold tracking-tight text-white">
          <span className="inline group-hover/nav:hidden group-has-[:focus-visible]/nav:hidden">
            {appName.slice(0, 1)}
            <span className="text-accent">+</span>
          </span>
          <span className="hidden group-hover/nav:inline group-has-[:focus-visible]/nav:inline">
            {appName.replace('+', '')}
            <span className="text-accent">+</span>
          </span>
        </span>
      </div>

      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        <li>
          <button
            type="button"
            onClick={onSearch}
            className={`${ITEM} text-white/60 hover:text-white ${FOCUS_RING}`}
          >
            <Search className="h-[22px] w-[22px] shrink-0" aria-hidden />
            <span className={LABEL}>Search</span>
          </button>
        </li>

        {SCREENS.map(({ id, label }) => {
          const Icon = ICONS[id]
          const current = !showingTurn && screen === id

          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onSelectScreen(id)}
                aria-current={current ? 'page' : undefined}
                className={`${ITEM} ${current ? 'text-white' : 'text-white/60 hover:text-white'} ${FOCUS_RING}`}
              >
                <Icon className="h-[22px] w-[22px] shrink-0" aria-hidden />
                <span className={LABEL}>{label}</span>
              </button>
            </li>
          )
        })}
      </ul>

      <div className="mt-auto flex flex-col gap-2">
        <button
          type="button"
          onClick={onToggleAssistant}
          aria-expanded={assistantOpen}
          className={`${ITEM} ${assistantOpen ? 'text-accent' : 'text-white/60 hover:text-white'} ${FOCUS_RING}`}
        >
          <Sparkles className="h-[22px] w-[22px] shrink-0" aria-hidden />
          <span className={LABEL}>Ask Meridian</span>
        </button>

        <div className="flex items-center gap-5 overflow-hidden whitespace-nowrap px-6 py-2.5">
          <span className="grid h-[26px] w-[26px] shrink-0 place-items-center rounded-md bg-gradient-to-br from-accent to-[#7b5cff] text-[11px] font-bold text-[#04070f]">
            {profile.slice(0, 1)}
          </span>
          <span className={`text-[13px] text-white/60 ${LABEL}`}>{profile}</span>
        </div>
      </div>
    </nav>
  )
}
