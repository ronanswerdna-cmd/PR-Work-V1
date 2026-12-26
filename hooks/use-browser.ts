'use client'

import { useCallback, useMemo, useState } from 'react'
import { getSearchEngine, launchExternal, parseInput, type SearchEngineId } from '@/lib/browser'
import { findSiteByHost, isHostEmbedBlocked, normalizeHost, type SocialSite } from '@/lib/socials'

/** Page affichée dans le navigateur intégré. */
export type BrowserPage =
  | { kind: 'start' }
  | { kind: 'web'; url: string; host: string; siteId?: string; label: string }
  | { kind: 'blocked'; url: string; host: string; siteId?: string; label: string }
  | { kind: 'search'; query: string }

export type RecentKind = 'web' | 'blocked' | 'search' | 'external'

/** Entrée de l'historique de session (conservée en mémoire uniquement). */
export type RecentEntry = {
  id: string
  kind: RecentKind
  url?: string
  query?: string
  host?: string
  siteId?: string
  label: string
  at: number
}

const START_PAGE: BrowserPage = { kind: 'start' }
const MAX_STACK = 30
const MAX_RECENT = 24

type NavState = { stack: BrowserPage[]; index: number }

function recentKey(entry: Pick<RecentEntry, 'url' | 'query'>): string {
  return entry.url ?? `q:${entry.query ?? ''}`
}

function buildPage(url: string): Extract<BrowserPage, { kind: 'web' | 'blocked' }> {
  const parsed = new URL(url)
  const host = normalizeHost(parsed.hostname)
  const site = findSiteByHost(host)
  return {
    kind: isHostEmbedBlocked(host) ? 'blocked' : 'web',
    url: parsed.toString(),
    host,
    siteId: site?.id,
    label: site?.name ?? host,
  }
}

export function useBrowser() {
  const [nav, setNav] = useState<NavState>({ stack: [START_PAGE], index: 0 })
  const [recent, setRecent] = useState<RecentEntry[]>([])
  const [reloadKey, setReloadKey] = useState(0)
  const [searchEngineId, setSearchEngineId] = useState<SearchEngineId>('duckduckgo')

  const page = nav.stack[nav.index] ?? START_PAGE
  const canGoBack = nav.index > 0
  const searchEngine = useMemo(() => getSearchEngine(searchEngineId), [searchEngineId])

  const pushPage = useCallback((next: BrowserPage) => {
    setNav((prev) => {
      const stack = [...prev.stack.slice(0, prev.index + 1), next].slice(-MAX_STACK)
      return { stack, index: stack.length - 1 }
    })
  }, [])

  const remember = useCallback((entry: Omit<RecentEntry, 'id' | 'at'>) => {
    const at = Date.now()
    const id = `${at.toString(36)}-${Math.random().toString(36).slice(2, 7)}`
    setRecent((prev) => {
      const key = recentKey(entry)
      const withoutDuplicate = prev.filter((item) => recentKey(item) !== key)
      return [{ ...entry, id, at }, ...withoutDuplicate].slice(0, MAX_RECENT)
    })
  }, [])

  /**
   * Ouvre une adresse ou lance une recherche. Renvoie false si la saisie est vide.
   * Un site qui refuse l'iframe (réseaux sociaux, moteurs…) s'ouvre directement dans sa
   * version web, dans un nouvel onglet.
   */
  const navigate = useCallback(
    (raw: string): boolean => {
      const parsed = parseInput(raw)
      if (!parsed) return false

      if (parsed.type === 'url') {
        const next = buildPage(parsed.url)
        pushPage(next)
        remember({
          kind: next.kind,
          url: next.url,
          host: next.host,
          siteId: next.siteId,
          label: next.label,
        })
        if (next.kind === 'blocked') launchExternal(next.url)
      } else {
        pushPage({ kind: 'search', query: parsed.query })
        remember({ kind: 'search', query: parsed.query, label: parsed.query })
      }
      return true
    },
    [pushPage, remember],
  )

  /**
   * Ouvre la version web d'un réseau social dans un nouvel onglet.
   * Renvoie true si l'onglet Navigateur de l'app doit s'afficher (jamais pour un réseau).
   */
  const openSite = useCallback(
    (site: SocialSite): boolean => {
      launchExternal(site.url)
      remember({
        kind: 'external',
        url: site.url,
        host: normalizeHost(new URL(site.url).hostname),
        siteId: site.id,
        label: site.name,
      })
      return false
    },
    [remember],
  )

  /** Rouvre une entrée de l'historique. Renvoie true si elle s'affiche dans l'onglet Navigateur. */
  const reopen = useCallback(
    (entry: RecentEntry): boolean => {
      if (entry.kind === 'search' && entry.query) return navigate(entry.query)
      if (entry.kind === 'external' && entry.url) {
        launchExternal(entry.url)
        return false
      }
      return entry.url ? navigate(entry.url) : false
    },
    [navigate],
  )

  const goBack = useCallback(() => {
    setNav((prev) => (prev.index > 0 ? { ...prev, index: prev.index - 1 } : prev))
  }, [])

  const goHome = useCallback(() => {
    setNav({ stack: [START_PAGE], index: 0 })
  }, [])

  const reload = useCallback(() => setReloadKey((key) => key + 1), [])

  const clearRecent = useCallback(() => setRecent([]), [])

  return {
    page,
    canGoBack,
    reloadKey,
    recent,
    searchEngine,
    searchEngineId,
    setSearchEngineId,
    navigate,
    openSite,
    reopen,
    goBack,
    goHome,
    reload,
    clearRecent,
  }
}

export type BrowserController = ReturnType<typeof useBrowser>
