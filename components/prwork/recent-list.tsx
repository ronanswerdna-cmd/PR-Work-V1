'use client'

import { useState } from 'react'
import { ChevronDown, Globe, History, Search } from 'lucide-react'
import type { RecentEntry } from '@/hooks/use-browser'
import { formatClock } from '@/lib/browser'
import { findSiteById } from '@/lib/socials'
import { cn } from '@/lib/utils'
import { SocialGlyph } from './social-glyph'

const COLLAPSED_COUNT = 5

function describeEntry(entry: RecentEntry): string {
  if (entry.kind === 'search') return 'Recherche web'
  if (entry.kind === 'external') return `${entry.host ?? 'Lien'} · nouvel onglet`
  return entry.host ?? 'Page web'
}

function EntryIcon({ entry }: { entry: RecentEntry }) {
  const site = entry.siteId ? findSiteById(entry.siteId) : undefined
  if (site) return <SocialGlyph icon={site.icon} size={19} />
  if (entry.kind === 'search') {
    return <Search className="size-[18px]" strokeWidth={2.2} aria-hidden="true" />
  }
  return <Globe className="size-[18px]" strokeWidth={2.1} aria-hidden="true" />
}

export function RecentList({
  entries,
  onReopen,
}: {
  entries: RecentEntry[]
  onReopen: (entry: RecentEntry) => void
}) {
  const [expanded, setExpanded] = useState(false)

  if (entries.length === 0) {
    return (
      <div className="pr-card flex flex-col items-center px-5 py-7 text-center">
        <span className="flex size-12 items-center justify-center rounded-[16px] bg-primary-soft text-primary">
          <History className="size-[22px]" strokeWidth={2.1} aria-hidden="true" />
        </span>
        <p className="mt-3 text-[13.5px] font-bold text-foreground">
          Aucune page ouverte pour l’instant
        </p>
        <p className="mt-1 max-w-[230px] text-pretty text-[12px] font-medium leading-relaxed text-muted-foreground">
          Choisis un réseau ou lance une recherche : tes dernières pages s’afficheront ici.
        </p>
      </div>
    )
  }

  const visible = expanded ? entries : entries.slice(0, COLLAPSED_COUNT)
  const hiddenCount = entries.length - COLLAPSED_COUNT

  return (
    <section className="pr-card overflow-hidden" aria-label="Pages récentes">
      <ul className="divide-y divide-foreground/[0.06]">
        {visible.map((entry) => (
          <li key={entry.id}>
            <button
              type="button"
              onClick={() => onReopen(entry)}
              className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors active:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/35"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-primary-soft text-primary">
                <EntryIcon entry={entry} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] font-bold leading-tight text-foreground">
                  {entry.label}
                </span>
                <span className="mt-0.5 block truncate text-[11.5px] font-medium text-muted-foreground">
                  {describeEntry(entry)}
                </span>
              </span>
              <span className="shrink-0 self-start pt-0.5 font-mono text-[10.5px] font-medium tabular-nums text-muted-foreground">
                {formatClock(entry.at)}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {entries.length > COLLAPSED_COUNT && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="flex h-11 w-full items-center justify-center gap-1.5 border-t border-foreground/[0.06] text-[12px] font-bold text-muted-foreground transition-colors active:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/35"
        >
          {expanded ? 'Réduire' : `Voir les ${hiddenCount} autres`}
          <ChevronDown
            className={cn('size-4 transition-transform', expanded && 'rotate-180')}
            aria-hidden="true"
          />
        </button>
      )}
    </section>
  )
}
