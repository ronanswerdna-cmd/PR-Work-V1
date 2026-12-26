'use client'

import { Globe, History } from 'lucide-react'
import { APP_VERSION, SEARCH_ENGINES, type SearchEngineId } from '@/lib/browser'
import { cn } from '@/lib/utils'
import { LogoMark } from '../logo-mark'
import { Signature } from '../signature'
import { SectionLabel, TabTitle } from '../ui/tab-header'

type SettingsTabProps = {
  searchEngineId: SearchEngineId
  onChangeEngine: (id: SearchEngineId) => void
  recentCount: number
  onClearHistory: () => void
}

export function SettingsTab({
  searchEngineId,
  onChangeEngine,
  recentCount,
  onClearHistory,
}: SettingsTabProps) {
  const pagesLabel =
    recentCount === 0
      ? 'Aucune page ouverte'
      : `${recentCount} page${recentCount > 1 ? 's' : ''} ouverte${recentCount > 1 ? 's' : ''}`

  return (
    <>
      <TabTitle title="Réglages" subtitle="Navigateur, réseaux et préférences" />

      {/* Moteur de recherche */}
      <SectionLabel>Moteur de recherche</SectionLabel>
      <section className="pr-card overflow-hidden" role="radiogroup" aria-label="Moteur de recherche">
        <div className="divide-y divide-foreground/[0.06]">
          {SEARCH_ENGINES.map((engine) => {
            const checked = engine.id === searchEngineId
            return (
              <button
                key={engine.id}
                type="button"
                role="radio"
                aria-checked={checked}
                onClick={() => onChangeEngine(engine.id)}
                className="flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors active:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/35"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[14.5px] font-semibold leading-snug text-foreground">
                    {engine.name}
                  </span>
                  <span className="mt-0.5 block text-[12px] font-medium text-muted-foreground">
                    {engine.note}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-[22px] shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                    checked ? 'border-primary' : 'border-foreground/20',
                  )}
                >
                  {checked && <span className="size-2.5 rounded-full bg-primary" />}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Réseaux */}
      <SectionLabel>Réseaux sociaux</SectionLabel>
      <section className="pr-card overflow-hidden" aria-label="Versions web des réseaux">
        <div className="flex items-center gap-3.5 px-4 py-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-primary-soft text-primary">
            <Globe className="size-5" strokeWidth={2.1} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[14.5px] font-semibold leading-snug text-foreground">
              Versions web
            </p>
            <p className="mt-0.5 text-pretty text-[12px] font-medium leading-snug text-muted-foreground">
              Chaque réseau s’ouvre dans sa version web officielle, dans un nouvel onglet. La
              connexion reste sur le site du réseau.
            </p>
          </div>
        </div>
      </section>

      {/* Historique de session */}
      <SectionLabel>Données de session</SectionLabel>
      <section className="pr-card overflow-hidden" aria-label="Historique de session">
        <div className="flex items-center gap-3.5 px-4 py-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-primary-soft text-primary">
            <History className="size-5" strokeWidth={2.1} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[14.5px] font-semibold leading-snug text-foreground">Historique</p>
            <p className="mt-0.5 text-[12px] font-medium text-muted-foreground">{pagesLabel}</p>
          </div>
          <button
            type="button"
            onClick={onClearHistory}
            disabled={recentCount === 0}
            className="shrink-0 rounded-full bg-surface-3 px-3.5 py-2 text-[11.5px] font-bold text-foreground transition-colors active:bg-surface-2 disabled:cursor-not-allowed disabled:text-muted-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            Effacer
          </button>
        </div>
      </section>
      <p className="mt-2.5 px-1.5 text-pretty text-[11px] font-medium leading-snug text-muted-foreground">
        L’historique reste uniquement le temps de la session : rien n’est envoyé sur un serveur et
        tout s’efface à la fermeture.
      </p>

      {/* À propos */}
      <SectionLabel>À propos</SectionLabel>
      <section className="pr-card p-4" aria-label="À propos de PR Work">
        <div className="flex items-center gap-3.5">
          <LogoMark size={46} />
          <div className="min-w-0">
            <h2 className="text-[17px] font-extrabold leading-tight tracking-tight text-foreground">
              PR Work
            </h2>
            <p className="mt-0.5 text-[12px] font-medium text-muted-foreground">
              Réseaux sociaux &amp; Bot PR.SOCIAL · version {APP_VERSION}
            </p>
          </div>
        </div>
        <p className="mt-3.5 text-pretty text-[12.5px] font-medium leading-relaxed text-muted-foreground">
          Ouvre les versions web de tous tes réseaux sociaux et pilote le bot PR TEAM grâce à son
          script installé dans Tampermonkey. Le bot agit uniquement dans l’onglet pr.social.
        </p>
        <div className="mt-4 border-t border-foreground/[0.07] pt-4">
          <Signature />
        </div>
      </section>
    </>
  )
}
