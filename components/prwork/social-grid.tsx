'use client'

import type { SocialSite } from '@/lib/socials'
import { cn } from '@/lib/utils'
import { SocialGlyph } from './social-glyph'

export function SocialTile({
  site,
  onOpen,
  compact = false,
}: {
  site: SocialSite
  onOpen: (site: SocialSite) => void
  compact?: boolean
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(site)}
      aria-label={`Ouvrir ${site.name}`}
      className="group flex min-w-0 flex-col items-center gap-1.5 rounded-2xl py-1 focus-visible:outline-none"
    >
      <span
        className={cn(
          'flex items-center justify-center rounded-[18px] border border-foreground/[0.08] bg-surface-2 text-primary-ink shadow-[0_12px_22px_-16px_rgba(0,0,0,0.55)] transition-transform duration-150 group-active:scale-95 group-focus-visible:ring-4 group-focus-visible:ring-primary/25',
          compact ? 'size-12 rounded-[16px]' : 'size-14',
        )}
      >
        <SocialGlyph icon={site.icon} size={compact ? 20 : 24} />
      </span>
      <span className="max-w-full truncate text-[11px] font-semibold leading-none text-foreground">
        {site.name}
      </span>
    </button>
  )
}

export function SocialGrid({
  sites,
  onOpen,
  compact = false,
}: {
  sites: SocialSite[]
  onOpen: (site: SocialSite) => void
  compact?: boolean
}) {
  return (
    <div className="grid grid-cols-4 gap-x-2 gap-y-4">
      {sites.map((site) => (
        <SocialTile key={site.id} site={site} onOpen={onOpen} compact={compact} />
      ))}
    </div>
  )
}
