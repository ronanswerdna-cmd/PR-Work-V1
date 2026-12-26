import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'PR Work — Réseaux sociaux & Bot PR.SOCIAL',
    short_name: 'PR Work',
    description:
      'Ouvre les versions web de tous tes réseaux sociaux et pilote le bot PR.SOCIAL avec son script. Créé par Crypto MG.',
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#07080b',
    theme_color: '#f05a1a',
    icons: [
      {
        src: '/logo-pr-team.png',
        sizes: '64x64',
        type: 'image/png',
      },
    ],
  }
}
