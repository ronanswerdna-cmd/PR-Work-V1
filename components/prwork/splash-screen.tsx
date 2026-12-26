'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { LogoMark } from './logo-mark'
import { Signature } from './signature'

const SPLASH_DURATION = 2200
const SPLASH_LEAVE = 400

export function SplashScreen({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const leaveTimer = window.setTimeout(() => setLeaving(true), SPLASH_DURATION)
    const doneTimer = window.setTimeout(() => onDone(), SPLASH_DURATION + SPLASH_LEAVE)
    return () => {
      window.clearTimeout(leaveTimer)
      window.clearTimeout(doneTimer)
    }
  }, [onDone])

  return (
    <div
      role="status"
      aria-label="PR Work démarre, préparation de l’application"
      className={cn(
        'absolute inset-0 z-[80] flex flex-col items-center justify-center overflow-hidden bg-background',
        leaving ? 'pr-splash-leave' : 'pr-fade-in',
      )}
    >
      <div
        aria-hidden="true"
        className="pr-halo pointer-events-none absolute left-1/2 top-1/2 size-[480px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(240,90,26,0.28) 0%, rgba(240,90,26,0.1) 40%, rgba(240,90,26,0) 68%)',
        }}
      />

      <div className="relative flex flex-col items-center">
        <div className="pr-pop">
          <LogoMark size={76} glow />
        </div>
        <h1 className="pr-fade-up mt-6 text-[34px] font-extrabold leading-none tracking-[-0.045em] text-foreground [animation-delay:160ms]">
          PR Work
        </h1>
        <p className="pr-fade-up mt-2.5 text-[10.5px] font-bold uppercase tracking-[0.22em] text-primary-ink [animation-delay:260ms]">
          Réseaux sociaux &amp; Bot PR.SOCIAL
        </p>
        <Signature className="pr-fade-up mt-5 [animation-delay:340ms]" />
      </div>

      <div
        className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3.5"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 38px)' }}
      >
        <span
          aria-hidden="true"
          className="pr-spin block size-9 rounded-full border-[3px] border-primary/15 border-t-primary border-r-primary/70"
        />
        <p className="text-[12px] font-medium text-muted-foreground">Préparation de l’application…</p>
      </div>
    </div>
  )
}
