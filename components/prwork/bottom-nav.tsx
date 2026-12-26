'use client'

import {
  Bot,
  Code2,
  Globe,
  House,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export type TabId = 'home' | 'browser' | 'bot' | 'scripts' | 'settings'

export const TAB_ORDER: TabId[] = ['home', 'browser', 'bot', 'scripts', 'settings']

const TABS: Record<TabId, { label: string; icon: LucideIcon }> = {
  home: { label: 'Accueil', icon: House },
  browser: { label: 'Web', icon: Globe },
  bot: { label: 'Bot', icon: Bot },
  scripts: { label: 'Scripts', icon: Code2 },
  settings: { label: 'Réglages', icon: SlidersHorizontal },
}

export function BottomNav({
  active,
  onChange,
}: {
  active: TabId
  onChange: (tab: TabId) => void
}) {
  const index = TAB_ORDER.indexOf(active)
  return (
    <nav
      aria-label="Navigation principale"
      className="relative z-20 shrink-0 border-t border-foreground/[0.07] bg-surface/95 backdrop-blur-xl"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 8px)' }}
    >
      <div className="relative mx-auto h-[64px] w-full max-w-[430px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-4 h-8 w-1/5 transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)]"
          style={{ transform: `translateX(${index * 100}%)` }}
        >
          <div className="mx-auto h-8 w-14 rounded-full bg-primary-soft" />
        </div>

        <div className="relative grid h-full grid-cols-5">
          {TAB_ORDER.map((tab) => {
            const item = TABS[tab]
            const isActive = tab === active
            const Icon = item.icon
            return (
              <button
                key={tab}
                type="button"
                onClick={() => onChange(tab)}
                aria-current={isActive ? 'page' : undefined}
                className="group flex h-full select-none flex-col items-center justify-center gap-1 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40"
              >
                <span
                  className={cn(
                    'flex h-8 w-14 items-center justify-center rounded-full transition-transform duration-200 group-active:scale-90',
                    isActive ? 'text-primary-ink' : 'text-muted-foreground',
                  )}
                >
                  <Icon
                    className="size-[21px]"
                    strokeWidth={isActive ? 2.4 : 1.9}
                    aria-hidden="true"
                  />
                </span>
                <span
                  className={cn(
                    'text-[10.5px] leading-none transition-colors',
                    isActive ? 'font-bold text-foreground' : 'font-medium text-muted-foreground',
                  )}
                >
                  {item.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
