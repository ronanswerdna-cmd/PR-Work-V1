
'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { registerPlugin } from '@capacitor/core'
import type { PluginListenerHandle } from '@capacitor/core'

import { BOT_SCRIPT, type BotCommand } from '@/lib/bot-script'

/* --------------------------------
   TYPES
-------------------------------- */

export type BotStatus = {
  running: boolean
  paused: boolean
  action: string
  detail: string
  tasksDone: number
  tasksFailed: number
  balance: number
  at: number
}

const BOT_ORIGIN = 'https://pr.social'
const WINDOW_NAME = 'prteam-bot'

/* --------------------------------
   PLUGIN ANDROID
-------------------------------- */

interface FloatingBridgePlugin {
  addListener(
    eventName: 'floatingCommand',
    listenerFunc: (event: { command: string }) => void
  ): Promise<PluginListenerHandle>

  startFloating(): Promise<{
    permissionRequired?: boolean
  }>

  stopFloating(): Promise<void>
}

const FloatingBridge =
  registerPlugin<FloatingBridgePlugin>('FloatingBridge')

/* --------------------------------
   VALIDATION DU STATUT DU BOT
-------------------------------- */

function isBotStatus(
  data: unknown
): data is BotStatus & {
  source: string
  type: string
} {
  if (!data || typeof data !== 'object') return false

  const value = data as Record<string, unknown>

  return (
    value.source === 'pr-team-bot' &&
    value.type === 'status' &&
    typeof value.running === 'boolean' &&
    typeof value.paused === 'boolean' &&
    typeof value.action === 'string' &&
    typeof value.detail === 'string' &&
    typeof value.tasksDone === 'number' &&
    typeof value.tasksFailed === 'number' &&
    typeof value.balance === 'number' &&
    typeof value.at === 'number'
  )
}

/* --------------------------------
   BOT BRIDGE
-------------------------------- */

export function useBotBridge() {
  const [status, setStatus] = useState<BotStatus | null>(null)
  const [tabOpen, setTabOpen] = useState(false)

  const winRef = useRef<Window | null>(null)

  /* Recevoir les statuts de PR Social */

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== BOT_ORIGIN) return
      if (!isBotStatus(event.data)) return

      const source = event.source as Window | null

      if (source && !winRef.current) {
        winRef.current = source
      }

      setStatus({
        running: event.data.running,
        paused: event.data.paused,
        action: event.data.action,
        detail: event.data.detail,
        tasksDone: event.data.tasksDone,
        tasksFailed: event.data.tasksFailed,
        balance: event.data.balance,
        at: event.data.at,
      })

      setTabOpen(true)
    }

    window.addEventListener('message', onMessage)

    return () => {
      window.removeEventListener('message', onMessage)
    }
  }, [])

  /* Vérifier si la fenêtre PR Social est fermée */

  useEffect(() => {
    const id = window.setInterval(() => {
      const win = winRef.current

      if (win && win.closed) {
        winRef.current = null
        setTabOpen(false)
      }
    }, 1200)

    return () => window.clearInterval(id)
  }, [])

  /* Envoyer une commande au bot */

  const sendCommand = useCallback(
    (command: BotCommand): boolean => {
      const win = winRef.current

      if (!win || win.closed) return false

      win.postMessage(
        {
          source: 'prteam-app',
          type: 'command',
          command,
        },
        BOT_ORIGIN
      )

      return true
    },
    []
  )

  /* Ouvrir PR Social */

  const openBot = useCallback(
    (options?: { autoStart?: boolean }) => {
      const existing = winRef.current

      if (existing && !existing.closed) {
        existing.focus()

        if (options?.autoStart) {
          existing.postMessage(
            {
              source: 'prteam-app',
              type: 'command',
              command: 'start',
            },
            BOT_ORIGIN
          )
        }

        return
      }

      const url = options?.autoStart
        ? `${BOT_SCRIPT.workspaceUrl}#prteam-run`
        : BOT_SCRIPT.workspaceUrl

      const win = window.open(url, WINDOW_NAME)

      if (win) {
        winRef.current = win
        setTabOpen(true)
      }
    },
    []
  )

  /* Revenir sur la fenêtre PR Social */

  const focusTab = useCallback(() => {
    const win = winRef.current

    if (win && !win.closed) {
      win.focus()
    }
  }, [])

  /* Démarrer l'assistant flottant Android */

  const startFloating = useCallback(async () => {
    try {
      const result = await FloatingBridge.startFloating()

      return result.permissionRequired
        ? 'permission'
        : 'started'
    } catch (error) {
      console.error(
        'PR WORK - Erreur démarrage assistant flottant:',
        error
      )

      return 'error'
    }
  }, [])

  /* Arrêter l'assistant flottant Android */

  const stopFloating = useCallback(async () => {
    try {
      await FloatingBridge.stopFloating()
      return true
    } catch (error) {
      console.error(
        'PR WORK - Erreur arrêt assistant flottant:',
        error
      )

      return false
    }
  }, [])

  /* Recevoir les commandes des boutons Android */

  useEffect(() => {
    let active = true
    let listener: PluginListenerHandle | undefined

    FloatingBridge.addListener(
      'floatingCommand',
      (event) => {
        if (!active) return

        switch (event.command) {
          case 'start':
          case 'go':
            sendCommand('start')
            break

          case 'pause':
            sendCommand('pause')
            break

          case 'stop':
            sendCommand('stop')
            break

          default:
            console.warn(
              'PR WORK - Commande Android inconnue:',
              event.command
            )
        }
      }
    )
      .then((handle) => {
        if (active) {
          listener = handle
        } else {
          handle.remove()
        }
      })
      .catch((error) => {
        console.error(
          'PR WORK - Écoute Android indisponible:',
          error
        )
      })

    return () => {
      active = false
      listener?.remove()
    }
  }, [sendCommand])

  /* Retour du contrôleur */

  return {
    status,
    tabOpen,
    openBot,
    sendCommand,
    focusTab,
    startFloating,
    stopFloating,
  }
}

export type BotBridgeController =
  ReturnType<typeof useBotBridge>
