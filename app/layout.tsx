import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'PR Work — Réseaux sociaux & Bot PR.SOCIAL',
  description:
    'PR Work : ouvre les versions web de tous tes réseaux sociaux (Instagram, TikTok, X, Facebook, YouTube…) et pilote le bot PR.SOCIAL avec son script installé, depuis un seul endroit. Créé par Crypto MG.',
  applicationName: 'PR Work',
  authors: [{ name: 'Crypto MG' }],
  creator: 'Crypto MG',
  appleWebApp: {
    capable: true,
    title: 'PR Work',
    statusBarStyle: 'black-translucent',
  },
  formatDetection: { telephone: false },
  icons: {
    icon: [{ url: '/logo-pr-team.png', type: 'image/png' }],
    apple: [{ url: '/logo-pr-team.png', type: 'image/png' }],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  colorScheme: 'dark',
  themeColor: '#07080b',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" className={`${inter.variable} bg-background`}>
      <body className="font-sans">{children}</body>
    </html>
  )
}
