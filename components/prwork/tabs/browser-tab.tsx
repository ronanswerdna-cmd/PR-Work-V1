'use client'

import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Copy,
  ExternalLink,
  Globe,
  Lock,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react'
import type { BrowserPage } from '@/hooks/use-browser'
import { displayUrl, type SearchEngine } from '@/lib/browser'
import { findSiteById, SOCIAL_SITES, type SocialSite } from '@/lib/socials'
import { cn } from '@/lib/utils'
import { AddressForm } from '../address-form'
import { SocialGlyph } from '../social-glyph'
import { SocialGrid } from '../social-grid'

type BrowserTabProps = {
  page: BrowserPage
  canGoBack: boolean
  reloadKey: number
  searchEngine: SearchEngine
  onNavigate: (input: string) => boolean
  onBack: () => void
  onReload: () => void
  onOpenExternal: (url: string) => void
  onCopy: (text: string) => void
  onOpenSite: (site: SocialSite) => void
}

type BlockedPage = Extract<BrowserPage, { kind: 'blocked' }>

export function BrowserTab({
  page,
  canGoBack,
  reloadKey,
  searchEngine,
  onNavigate,
  onBack,
  onReload,
  onOpenExternal,
  onCopy,
  onOpenSite,
}: BrowserTabProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const pageKey =
    page.kind === 'web'
      ? `web:${page.url}#${reloadKey}`
      : page.kind === 'blocked'
        ? `blocked:${page.url}`
        : page.kind === 'search'
          ? `search:${page.query}`
          : 'start'

  useEffect(() => {
    setEditing(false)
    setLoading(page.kind === 'web')
  }, [pageKey, page.kind])

  const display =
    page.kind === 'web' || page.kind === 'blocked'
      ? displayUrl(page.url)
      : page.kind === 'search'
        ? `Rechercher « ${page.query} »`
        : 'Adresse ou recherche'

  const externalUrl =
    page.kind === 'web' || page.kind === 'blocked'
      ? page.url
      : page.kind === 'search'
        ? searchEngine.buildUrl(page.query)
        : null

  const AddressIcon =
    page.kind === 'search' || page.kind === 'start'
      ? Search
      : page.url.startsWith('https://')
        ? Lock
        : Globe

  const startEditing = () => {
    setDraft(
      page.kind === 'web' || page.kind === 'blocked'
        ? page.url
        : page.kind === 'search'
          ? page.query
          : '',
    )
    setEditing(true)
  }

  const submitDraft = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = draft.trim()
    if (!value) {
      setEditing(false)
      return
    }
    if (onNavigate(value)) setEditing(false)
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col px-3 pb-3 pt-2">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onBack}
          disabled={!canGoBack}
          aria-label="Page précédente"
          className="flex size-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors active:bg-foreground/[0.06] disabled:cursor-not-allowed disabled:text-muted-foreground/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <ArrowLeft className="size-5" strokeWidth={2.3} aria-hidden="true" />
        </button>

        {editing ? (
          <form
            onSubmit={submitDraft}
            className="flex h-11 min-w-0 flex-1 items-center gap-1 rounded-full border border-primary/60 bg-surface pl-3.5 pr-1 ring-4 ring-primary/10"
          >
            <input
              ref={inputRef}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onFocus={(event) => event.currentTarget.select()}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setEditing(false)
              }}
              aria-label="Adresse ou recherche"
              enterKeyHint="go"
              autoFocus
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent font-mono text-[12px] font-medium text-foreground outline-none"
            />
            <button
              type="submit"
              aria-label="Ouvrir l’adresse"
              className="pr-brand flex size-9 shrink-0 items-center justify-center rounded-full text-primary-foreground transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <ArrowRight className="size-[18px]" strokeWidth={2.6} aria-hidden="true" />
            </button>
          </form>
        ) : (
          <div className="flex h-11 min-w-0 flex-1 items-center rounded-full border border-foreground/[0.08] bg-surface pl-1 pr-1 shadow-[0_10px_24px_-20px_rgba(0,0,0,0.6)]">
            <button
              type="button"
              onClick={startEditing}
              aria-label={`Barre d’adresse : ${display}. Modifier`}
              className="flex h-full min-w-0 flex-1 items-center gap-2 rounded-full pl-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <AddressIcon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span
                className={cn(
                  'min-w-0 flex-1 truncate text-[12.5px]',
                  page.kind === 'start'
                    ? 'font-medium text-muted-foreground'
                    : 'font-semibold text-foreground',
                )}
              >
                {display}
              </span>
            </button>
            {page.kind !== 'start' && (
              <button
                type="button"
                onClick={onReload}
                aria-label="Recharger la page"
                className="flex size-9 shrink-0 items-center justify-center rounded-full text-foreground transition-colors active:bg-foreground/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <RefreshCw
                  className={cn('size-4', loading && 'pr-spin')}
                  strokeWidth={2.3}
                  aria-hidden="true"
                />
              </button>
            )}
          </div>
        )}

        {editing ? (
          <button
            type="button"
            onClick={() => setEditing(false)}
            aria-label="Annuler la modification"
            className="flex size-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors active:bg-foreground/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <X className="size-5" strokeWidth={2.3} aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => externalUrl && onOpenExternal(externalUrl)}
            disabled={!externalUrl}
            aria-label="Ouvrir dans un nouvel onglet"
            className="flex size-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors active:bg-foreground/[0.06] disabled:cursor-not-allowed disabled:text-muted-foreground/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <ExternalLink className="size-[19px]" strokeWidth={2.2} aria-hidden="true" />
          </button>
        )}
      </div>

      <div
        aria-hidden="true"
        className="relative mt-2 h-[3px] shrink-0 overflow-hidden rounded-full bg-foreground/[0.05]"
      >
        {page.kind === 'web' && loading ? (
          <span className="pr-progress absolute inset-y-0 left-0 w-1/2 rounded-full bg-primary" />
        ) : (
          <span
            className={cn(
              'absolute inset-0 rounded-full transition-colors',
              page.kind === 'start' ? 'bg-transparent' : 'bg-primary/30',
            )}
          />
        )}
      </div>

      <div className="relative mt-2.5 min-h-0 flex-1 overflow-hidden rounded-[24px] border border-foreground/[0.07] bg-surface shadow-[0_26px_48px_-36px_rgba(0,0,0,0.6)]">
        {page.kind === 'start' && <StartView onNavigate={onNavigate} onOpenSite={onOpenSite} />}

        {page.kind === 'web' && (
          <>
            <iframe
              key={`${page.url}-${reloadKey}`}
              src={page.url}
              title={`${page.label} — page ouverte dans le navigateur intégré`}
              className="h-full w-full border-0 bg-white"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads allow-modals"
              referrerPolicy="no-referrer"
              allow="clipboard-write"
              onLoad={() => setLoading(false)}
            />
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-surface">
                <span
                  aria-hidden="true"
                  className="pr-spin block size-8 rounded-full border-[3px] border-primary/15 border-t-primary border-r-primary/70"
                />
                <span className="sr-only">Chargement de {page.label}</span>
              </div>
            )}
            {!loading && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-3">
                <button
                  type="button"
                  onClick={() => onOpenExternal(page.url)}
                  className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-foreground/[0.1] bg-surface-3 px-3 py-1.5 text-[11px] font-bold text-foreground backdrop-blur transition-colors active:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                  Page vide ? Ouvrir dans un onglet
                </button>
              </div>
            )}
          </>
        )}

        {page.kind === 'blocked' && (
          <BlockedView page={page} onOpenExternal={onOpenExternal} onCopy={onCopy} />
        )}

        {page.kind === 'search' && (
          <SearchView
            query={page.query}
            searchEngine={searchEngine}
            onOpenExternal={onOpenExternal}
          />
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Nouvel onglet                                                       */
/* ------------------------------------------------------------------ */

function StartView({
  onNavigate,
  onOpenSite,
}: {
  onNavigate: (input: string) => boolean
  onOpenSite: (site: SocialSite) => void
}) {
  return (
    <div className="pr-no-scrollbar flex h-full flex-col overflow-y-auto px-4 pb-5 pt-5">
      <div className="flex flex-col items-center text-center">
        <span className="flex size-14 items-center justify-center rounded-[20px] bg-primary-soft text-primary">
          <Globe className="size-7" strokeWidth={2} aria-hidden="true" />
        </span>
        <h2 className="mt-3 text-[18px] font-extrabold tracking-tight text-foreground">Nouvel onglet</h2>
        <p className="mt-1 max-w-[250px] text-pretty text-[12px] font-medium leading-relaxed text-muted-foreground">
          Saisis une adresse, cherche sur le web ou ouvre la version web d’un réseau.
        </p>
      </div>

      <AddressForm
        onSubmit={(value) => onNavigate(value)}
        placeholder="Rechercher sur le web"
        className="mt-4 h-12 pl-3.5 pr-1"
      />

      <p className="mt-4 px-0.5 text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
        Raccourcis
      </p>
      <div className="mt-3">
        <SocialGrid sites={SOCIAL_SITES.slice(0, 8)} onOpen={onOpenSite} compact />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Site qui refuse l'affichage intégré                                 */
/* ------------------------------------------------------------------ */

function BlockedView({
  page,
  onOpenExternal,
  onCopy,
}: {
  page: BlockedPage
  onOpenExternal: (url: string) => void
  onCopy: (text: string) => void
}) {
  const site = page.siteId ? findSiteById(page.siteId) : undefined
  const actionLabel = `Ouvrir ${site ? site.name : page.host}`

  return (
    <div className="pr-no-scrollbar flex h-full flex-col items-center justify-center overflow-y-auto px-5 py-4 text-center">
      <span className="flex size-16 shrink-0 items-center justify-center rounded-[24px] bg-primary-soft text-primary">
        {site ? (
          <SocialGlyph icon={site.icon} size={30} />
        ) : (
          <Lock className="size-7" strokeWidth={2} aria-hidden="true" />
        )}
      </span>
      <p className="mt-3.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-primary-ink">
        Version web
      </p>
      <h2 className="mt-1 text-[21px] font-extrabold leading-tight tracking-[-0.02em] text-foreground">
        {page.label}
      </h2>
      <p className="mt-1 max-w-[260px] truncate font-mono text-[10.5px] font-medium text-muted-foreground">
        {displayUrl(page.url)}
      </p>
      <p className="mt-2.5 max-w-[270px] text-pretty text-[12.5px] font-medium leading-relaxed text-foreground/80">
        {site
          ? `La version web de ${site.name} s’ouvre dans un nouvel onglet. Si elle ne s’est pas ouverte, utilise le bouton ci-dessous.`
          : 'La version web de ce site s’ouvre dans un nouvel onglet. Si elle ne s’est pas ouverte, utilise le bouton ci-dessous.'}
      </p>

      <div className="mt-3 flex max-w-[280px] items-start gap-2 rounded-2xl bg-primary-soft px-3 py-2 text-left">
        <ShieldCheck className="mt-px size-4 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-[11.5px] font-semibold leading-snug text-foreground">
          La connexion se fait sur la page officielle. PR Work ne voit jamais tes identifiants.
        </p>
      </div>

      <button
        type="button"
        onClick={() => onOpenExternal(page.url)}
        className="pr-brand pr-glow mt-3.5 flex h-12 w-full max-w-[280px] shrink-0 items-center justify-center gap-2 rounded-full px-4 text-[13px] font-extrabold text-primary-foreground transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
      >
        <ExternalLink className="size-[18px]" aria-hidden="true" />
        {actionLabel}
      </button>
      <button
        type="button"
        onClick={() => onCopy(page.url)}
        className="mt-1.5 inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-4 text-[12px] font-bold text-muted-foreground transition-colors active:bg-foreground/[0.05] active:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <Copy className="size-4" aria-hidden="true" />
        Copier le lien
      </button>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Recherche web (les moteurs refusent aussi l'iframe)                 */
/* ------------------------------------------------------------------ */

function SearchView({
  query,
  searchEngine,
  onOpenExternal,
}: {
  query: string
  searchEngine: SearchEngine
  onOpenExternal: (url: string) => void
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-5 py-4 text-center">
      <span className="flex size-16 shrink-0 items-center justify-center rounded-[24px] bg-primary-soft text-primary">
        <Search className="size-7" strokeWidth={2} aria-hidden="true" />
      </span>
      <p className="mt-3.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted-foreground">
        Recherche web
      </p>
      <h2 className="mt-1 line-clamp-2 text-balance text-[19px] font-extrabold leading-tight tracking-[-0.02em] text-foreground">
        « {query} »
      </h2>
      <p className="mt-2.5 max-w-[260px] text-pretty text-[12.5px] font-medium leading-relaxed text-foreground/80">
        Les moteurs de recherche bloquent l’affichage intégré. La recherche s’ouvre dans un nouvel
        onglet.
      </p>
      <button
        type="button"
        onClick={() => onOpenExternal(searchEngine.buildUrl(query))}
        className="pr-brand pr-glow mt-4 flex h-12 w-full max-w-[280px] shrink-0 items-center justify-center gap-2 rounded-full px-4 text-[13px] font-extrabold text-primary-foreground transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
      >
        <Search className="size-[18px]" strokeWidth={2.4} aria-hidden="true" />
        Rechercher sur {searchEngine.name}
      </button>
      <p className="mt-2.5 text-[10.5px] font-medium text-muted-foreground">
        Tu peux changer de moteur dans Réglages.
      </p>
    </div>
  )
}
