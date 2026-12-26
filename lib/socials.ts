import {
  siBluesky,
  siDiscord,
  siFacebook,
  siInstagram,
  siMastodon,
  siPinterest,
  siReddit,
  siSnapchat,
  siTelegram,
  siThreads,
  siTiktok,
  siTwitch,
  siWhatsapp,
  siX,
  siYoutube,
} from 'simple-icons'

/** Icône d'un réseau : tracé simple-icons, ou monogramme texte (ex. « in »). */
export type SocialIcon = { path: string } | { text: string }

export type SocialSite = {
  id: string
  name: string
  tagline: string
  /** Version web du réseau (site ou web app officielle). */
  url: string
  /** Mots reconnus dans la barre d'adresse (« insta », « twitter »…). */
  aliases: string[]
  /** Domaines appartenant au réseau. */
  hosts: string[]
  icon: SocialIcon
  /** Le site refuse d'être affiché dans une iframe (X-Frame-Options / CSP). */
  embedBlocked: boolean
}

export const SOCIAL_SITES: SocialSite[] = [
  {
    id: 'instagram',
    name: 'Instagram',
    tagline: 'Photos, Reels et stories',
    url: 'https://www.instagram.com/',
    aliases: ['insta', 'ig'],
    hosts: ['instagram.com', 'instagr.am'],
    icon: { path: siInstagram.path },
    embedBlocked: true,
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    tagline: 'Vidéos courtes et tendances',
    url: 'https://www.tiktok.com/',
    aliases: ['tik tok', 'tik'],
    hosts: ['tiktok.com'],
    icon: { path: siTiktok.path },
    embedBlocked: true,
  },
  {
    id: 'x',
    name: 'X',
    tagline: 'Posts et actualités en direct',
    url: 'https://x.com/',
    aliases: ['twitter'],
    hosts: ['x.com', 'twitter.com'],
    icon: { path: siX.path },
    embedBlocked: true,
  },
  {
    id: 'facebook',
    name: 'Facebook',
    tagline: 'Amis, pages et groupes',
    url: 'https://www.facebook.com/',
    aliases: ['fb'],
    hosts: ['facebook.com', 'fb.com'],
    icon: { path: siFacebook.path },
    embedBlocked: true,
  },
  {
    id: 'youtube',
    name: 'YouTube',
    tagline: 'Vidéos, chaînes et lives',
    url: 'https://www.youtube.com/',
    aliases: ['yt'],
    hosts: ['youtube.com', 'youtu.be'],
    icon: { path: siYoutube.path },
    embedBlocked: true,
  },
  {
    id: 'threads',
    name: 'Threads',
    tagline: 'Conversations et sujets du moment',
    url: 'https://www.threads.net/',
    aliases: [],
    hosts: ['threads.net', 'threads.com'],
    icon: { path: siThreads.path },
    embedBlocked: true,
  },
  {
    id: 'snapchat',
    name: 'Snapchat',
    tagline: 'Messages éphémères et stories',
    url: 'https://web.snapchat.com/',
    aliases: ['snap'],
    hosts: ['snapchat.com'],
    icon: { path: siSnapchat.path },
    embedBlocked: true,
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    tagline: 'Réseau professionnel',
    url: 'https://www.linkedin.com/',
    aliases: ['linked in'],
    hosts: ['linkedin.com'],
    // L'icône LinkedIn n'est plus fournie par simple-icons : monogramme « in ».
    icon: { text: 'in' },
    embedBlocked: true,
  },
  {
    id: 'reddit',
    name: 'Reddit',
    tagline: 'Communautés et discussions',
    url: 'https://www.reddit.com/',
    aliases: [],
    hosts: ['reddit.com', 'redd.it'],
    icon: { path: siReddit.path },
    embedBlocked: true,
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    tagline: 'Idées et inspirations visuelles',
    url: 'https://www.pinterest.com/',
    aliases: [],
    hosts: ['pinterest.com', 'pin.it'],
    icon: { path: siPinterest.path },
    embedBlocked: true,
  },
  {
    id: 'telegram',
    name: 'Telegram',
    tagline: 'Messagerie et canaux (web)',
    url: 'https://web.telegram.org/',
    aliases: ['tg'],
    hosts: ['telegram.org', 't.me'],
    icon: { path: siTelegram.path },
    embedBlocked: true,
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    tagline: 'Discussions sur WhatsApp Web',
    url: 'https://web.whatsapp.com/',
    aliases: [],
    hosts: ['whatsapp.com', 'wa.me'],
    icon: { path: siWhatsapp.path },
    embedBlocked: true,
  },
  {
    id: 'discord',
    name: 'Discord',
    tagline: 'Serveurs et messagerie (web)',
    url: 'https://discord.com/channels/@me',
    aliases: [],
    hosts: ['discord.com', 'discord.gg'],
    icon: { path: siDiscord.path },
    embedBlocked: true,
  },
  {
    id: 'twitch',
    name: 'Twitch',
    tagline: 'Lives et streaming',
    url: 'https://www.twitch.tv/',
    aliases: [],
    hosts: ['twitch.tv'],
    icon: { path: siTwitch.path },
    embedBlocked: true,
  },
  {
    id: 'bluesky',
    name: 'Bluesky',
    tagline: 'Réseau social décentralisé',
    url: 'https://bsky.app/',
    aliases: ['bsky'],
    hosts: ['bsky.app'],
    icon: { path: siBluesky.path },
    embedBlocked: true,
  },
  {
    id: 'mastodon',
    name: 'Mastodon',
    tagline: 'Réseau social fédéré',
    url: 'https://mastodon.social/',
    aliases: [],
    hosts: ['mastodon.social', 'mastodon.online'],
    icon: { path: siMastodon.path },
    embedBlocked: true,
  },
]

/**
 * Autres sites vérifiés comme refusant l'affichage en iframe, en plus des réseaux.
 * Un site absent de cette liste est d'abord tenté dans le navigateur intégré ;
 * le bouton « Ouvrir la version web » reste disponible en cas de blocage.
 */
export const EXTRA_BLOCKED_HOSTS = [
  'google.com',
  'bing.com',
  'duckduckgo.com',
  'search.brave.com',
  'github.com',
]

export function normalizeHost(host: string): string {
  return host.toLowerCase().replace(/^www\./, '')
}

function hostMatches(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`)
}

export function findSiteByHost(host: string): SocialSite | undefined {
  const clean = normalizeHost(host)
  return SOCIAL_SITES.find((site) => site.hosts.some((domain) => hostMatches(clean, domain)))
}

export function findSiteById(id: string): SocialSite | undefined {
  return SOCIAL_SITES.find((site) => site.id === id)
}

/** Texte saisi seul dans la barre d'adresse (« instagram », « twitter »…). */
export function findSiteByKeyword(keyword: string): SocialSite | undefined {
  const lower = keyword.toLowerCase()
  return SOCIAL_SITES.find(
    (site) =>
      site.id === lower || site.name.toLowerCase() === lower || site.aliases.includes(lower),
  )
}

export function isHostEmbedBlocked(host: string): boolean {
  const clean = normalizeHost(host)
  const site = findSiteByHost(clean)
  if (site) return site.embedBlocked
  return EXTRA_BLOCKED_HOSTS.some((domain) => hostMatches(clean, domain))
}
