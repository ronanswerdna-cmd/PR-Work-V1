'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { LogoMark } from './logo-mark'

export function TopAppBar() {
  const [online, setOnline] = useState(true)

  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    update()
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])

  return (
    <header
      className="relative z-20 shrink-0 bg-background"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="flex h-[58px] items-center justify-between px-4">
        <div className="flex items-center gap-2.5">
          <LogoMark size={34} />
          <div className="flex min-w-0 flex-col">
            <span className="text-[19px] font-black leading-none tracking-[-0.035em] text-foreground">
              PR Work
            </span>
            <span className="mt-1 text-[9.5px] font-bold uppercase leading-none tracking-[0.16em] text-muted-foreground">
              par Crypto MG
            </span>
          </div>
        </div>

        <div
          role="status"
          aria-live="polite"
          aria-label={online ? 'Statut réseau : en ligne' : 'Statut réseau : hors ligne'}
          className={cn(
            'inline-flex h-8 shrink-0 items-center gap-2 rounded-full pl-2.5 pr-3 transition-colors duration-300',
            online ? 'bg-primary-soft' : 'bg-foreground/[0.05]',
          )}
        >
          <span className="relative flex size-2 items-center justify-center" aria-hidden="true">
            {online && <span className="pr-ping-soft absolute size-2 rounded-full bg-success" />}
            <span
              className={cn(
                'relative size-2 rounded-full',
                online ? 'bg-success' : 'bg-muted-foreground/50',
              )}
            />
          </span>
          <span
            className={cn(
              'text-[10.5px] font-extrabold uppercase tracking-[0.1em]',
              online ? 'text-foreground' : 'text-muted-foreground',
            )}
          >
            {online ? 'En ligne' : 'Hors ligne'}
          </span>
        </div>
      </div>
    </header>
  )
}
