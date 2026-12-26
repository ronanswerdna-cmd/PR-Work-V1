import { findSiteByKeyword, normalizeHost } from './socials'

export const APP_NAME = 'PR Work'
export const APP_VERSION = '2.0.0'
export const APP_AUTHOR = 'Crypto MG'

/* ------------------------------------------------------------------ */
/* Moteurs de recherche                                                */
/* ------------------------------------------------------------------ */

export type SearchEngineId = 'duckduckgo' | 'google' | 'bing' | 'brave'

export type SearchEngine = {
  id: SearchEngineId
  name: string
  note: string
  buildUrl: (query: string) => string
}

export const SEARCH_ENGINES: SearchEngine[] = [
  {
    id: 'duckduckgo',
    name: 'DuckDuckGo',
    note: 'Sans pistage',
    buildUrl: (query) => `https://duckduckgo.com/?q=${encodeURIComponent(query)}`,
  },
  {
    id: 'google',
    name: 'Google',
    note: 'Le plus utilisé',
    buildUrl: (query) => `https://www.google.com/search?q=${encodeURIComponent(query)}`,
  },
  {
    id: 'bing',
    name: 'Bing',
    note: 'Microsoft',
    buildUrl: (query) => `https://www.bing.com/search?q=${encodeURIComponent(query)}`,
  },
  {
    id: 'brave',
    name: 'Brave Search',
    note: 'Indépendant',
    buildUrl: (query) => `https://search.brave.com/search?q=${encodeURIComponent(query)}`,
  },
]

export function getSearchEngine(id: SearchEngineId): SearchEngine {
  return SEARCH_ENGINES.find((engine) => engine.id === id) ?? SEARCH_ENGINES[0]
}

/* ------------------------------------------------------------------ */
/* Lecture de la barre d'adresse                                       */
/* ------------------------------------------------------------------ */

export type ParsedInput =
  | { type: 'url'; url: string; host: string }
  | { type: 'search'; query: string }

const SCHEME = /^[a-z][a-z\d+.-]*:/i
const HOST_SHAPE =
  /^([\w-]+\.)+[a-z]{2,}(:\d{1,5})?(\/.*)?$/i
const LOCALHOST_SHAPE = /^localhost(:\d{1,5})?(\/.*)?$/i

/**
 * Transforme ce que l'utilisateur tape en adresse web ou en recherche.
 * Seuls http(s) sont acceptés : un lien javascript:, data: ou file: devient une recherche.
 */
export function parseInput(raw: string): ParsedInput | null {
  const value = raw.trim()
  if (!value) return null

  if (!/\s/.test(value)) {
    const site = findSiteByKeyword(value)
    if (site) {
      const url = new URL(site.url)
      return { type: 'url', url: url.toString(), host: normalizeHost(url.hostname) }
    }
  }

  const explicitHttp = /^https?:\/\//i.test(value)
  const hasScheme = SCHEME.test(value)
  const looksLikeHost = HOST_SHAPE.test(value) || LOCALHOST_SHAPE.test(value)

  if (explicitHttp || (!hasScheme && looksLikeHost)) {
    try {
      const url = new URL(explicitHttp ? value : `https://${value}`)
      if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        return { type: 'search', query: value }
      }
      // On retire d'éventuels identifiants pour ne pas afficher une adresse trompeuse.
      url.username = ''
      url.password = ''
      return { type: 'url', url: url.toString(), host: normalizeHost(url.hostname) }
    } catch {
      return { type: 'search', query: value }
    }
  }

  return { type: 'search', query: value }
}

/** Adresse lisible dans la barre du navigateur, sans « www. » ni « https:// ». */
export function displayUrl(url: string): string {
  try {
    const parsed = new URL(url)
    const path = parsed.pathname === '/' ? '' : parsed.pathname
    return `${normalizeHost(parsed.hostname)}${path}${parsed.search}`.replace(/\/$/, '')
  } catch {
    return url
  }
}

/** Ouvre une adresse dans le navigateur du téléphone (nouvel onglet, sans référent). */
export function launchExternal(url: string) {
  if (typeof document === 'undefined') return
  const link = document.createElement('a')
  link.href = url
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  link.remove()
}

/* ------------------------------------------------------------------ */
/* Formatage                                                           */
/* ------------------------------------------------------------------ */

export function formatClock(timestamp: number): string {
  const date = new Date(timestamp)
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}
