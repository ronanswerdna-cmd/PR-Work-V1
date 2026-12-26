'use client'

import { useCallback, useEffect, useState } from 'react'

const BOT_KEY = 'prwork:botEnabled'
const SCRIPT_KEY = 'prwork:scriptEnabled'

function readFlag(key: string): boolean {
  try {
    return window.localStorage.getItem(key) !== 'false'
  } catch {
    return true
  }
}

function writeFlag(key: string, value: boolean) {
  try {
    window.localStorage.setItem(key, String(value))
  } catch {}
}

/** Interrupteurs « Bot activé » (onglet Bot) et « Script actif » (onglet Scripts). */
export function useBotPreferences() {
  const [botEnabled, setBotEnabledState] = useState(true)
  const [scriptEnabled, setScriptEnabledState] = useState(true)

  useEffect(() => {
    setBotEnabledState(readFlag(BOT_KEY))
    setScriptEnabledState(readFlag(SCRIPT_KEY))
  }, [])

  const setBotEnabled = useCallback((value: boolean) => {
    setBotEnabledState(value)
    writeFlag(BOT_KEY, value)
  }, [])

  const setScriptEnabled = useCallback((value: boolean) => {
    setScriptEnabledState(value)
    writeFlag(SCRIPT_KEY, value)
  }, [])

  return { botEnabled, setBotEnabled, scriptEnabled, setScriptEnabled }
}
