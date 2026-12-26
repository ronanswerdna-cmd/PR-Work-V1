'use client'

import { useEffect, useState } from 'react'
import { BatteryFull, SignalHigh, Wifi } from 'lucide-react'

type BatteryLike = {
  level: number
  addEventListener: (type: 'levelchange', listener: () => void) => void
  removeEventListener: (type: 'levelchange', listener: () => void) => void
}

type NavigatorWithBattery = Navigator & { getBattery?: () => Promise<BatteryLike> }

function clockLabel() {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}

/**
 * Barre d'état Android du cadre téléphone, visible uniquement sur desktop.
 * Heure réelle et niveau de batterie réel quand l'appareil le communique.
 */
export function DeviceStatusBar() {
  const [time, setTime] = useState('')
  const [battery, setBattery] = useState<number | null>(null)

  useEffect(() => {
    setTime(clockLabel())
    const id = window.setInterval(() => setTime(clockLabel()), 20_000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const nav = navigator as NavigatorWithBattery
    if (!nav.getBattery) return

    let manager: BatteryLike | null = null
    let active = true
    const refresh = () => {
      if (manager) setBattery(Math.round(manager.level * 100))
    }

    nav
      .getBattery()
      .then((next) => {
        if (!active) return
        manager = next
        refresh()
        manager.addEventListener('levelchange', refresh)
      })
      .catch(() => {})

    return () => {
      active = false
      manager?.removeEventListener('levelchange', refresh)
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className="hidden h-9 shrink-0 items-end justify-between px-7 pb-1 text-foreground md:flex"
    >
      <span className="w-12 text-[12.5px] font-bold tabular-nums">{time}</span>
      <div className="flex items-center gap-1.5 text-foreground/85">
        <SignalHigh className="size-[15px]" strokeWidth={2.2} />
        <Wifi className="size-[15px]" strokeWidth={2.2} />
        <BatteryFull className="size-[17px]" strokeWidth={2.2} />
        {battery !== null && (
          <span className="text-[11px] font-bold tabular-nums">{battery} %</span>
        )}
      </div>
    </div>
  )
}
