'use client'

import { Trash2 } from 'lucide-react'
import type { RecentEntry } from '@/hooks/use-browser'
import { SOCIAL_SITES, type SocialSite } from '@/lib/socials'
import { AddressForm } from '../address-form'
import { RecentList } from '../recent-list'
import { Signature } from '../signature'
import { SocialGrid } from '../social-grid'
import { SectionLabel, TabTitle } from '../ui/tab-header'

type HomeTabProps = {
  searchEngineName: string
  recent: RecentEntry[]
  onSubmit: (value: string) => void
  onOpenSite: (site: SocialSite) => void
  onReopen: (entry: RecentEntry) => void
  onClearRecent: () => void
}

export function HomeTab({
  searchEngineName,
  recent,
  onSubmit,
  onOpenSite,
  onReopen,
  onClearRecent,
}: HomeTabProps) {
  return (
    <>
      <TabTitle
        title="Accueil"
        subtitle="Toutes les versions web de tes réseaux et le web, au même endroit."
      />

      <AddressForm onSubmit={onSubmit} />
      <p className="mt-2.5 px-2 text-center text-[11px] font-medium leading-snug text-muted-foreground">
        Une adresse ouvre la page · une phrase lance une recherche {searchEngineName}
      </p>

      <SectionLabel>{SOCIAL_SITES.length} réseaux · version web</SectionLabel>
      <SocialGrid sites={SOCIAL_SITES} onOpen={onOpenSite} />

      <SectionLabel
        action={
          recent.length > 0 ? (
            <button
              type="button"
              onClick={onClearRecent}
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-bold text-muted-foreground transition-colors hover:text-foreground active:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              Effacer
            </button>
          ) : undefined
        }
      >
        Récents
      </SectionLabel>
      <RecentList entries={recent} onReopen={onReopen} />

      <Signature className="mt-8" />
    </>
  )
}
