'use client'

import {
  ArrowUpRight,
  CircleAlert,
  ExternalLink,
  Pause,
  Play,
  Power,
  Square,
  Timer,
} from 'lucide-react'
import type { BotBridgeController } from '@/hooks/use-bot-bridge'
import { BOT_SCRIPT, BOT_STEPS } from '@/lib/bot-script'
import { cn } from '@/lib/utils'
import { MaterialSwitch } from '../ui/material-switch'
import { SectionLabel, TabTitle } from '../ui/tab-header'

type BotTabProps = {
  botEnabled: boolean
  scriptEnabled: boolean
  bridge: BotBridgeController
  onToggleBot: (value: boolean) => void
  onOpenScripts: () => void
}

type BotState = 'off' | 'noscript' | 'ready' | 'waiting' | 'idle' | 'running' | 'paused'

const STATE_COPY: Record<BotState, { title: string; detail: string }> = {
  off: {
    title: 'Bot désactivé',
    detail: 'Active le bot pour lancer le script PR TEAM sur pr.social.',
  },
  noscript: {
    title: 'Script désactivé',
    detail: 'Active le script dans l’onglet Scripts pour que le bot puisse travailler.',
  },
  ready: {
    title: 'Prêt à travailler',
    detail: 'Lance le bot : pr.social s’ouvre et le script démarre tout seul.',
  },
  waiting: {
    title: 'En attente du script',
    detail: 'L’onglet pr.social est ouvert. Si rien n’apparaît, installe le script dans Scripts.',
  },
  idle: {
    title: 'Bot à l’arrêt',
    detail: 'L’onglet pr.social est connecté. Clique sur Démarrer pour lancer le bot.',
  },
  running: {
    title: 'Bot en marche',
    detail: 'Le bot enchaîne les tâches dans l’onglet pr.social. Garde-le ouvert.',
  },
  paused: {
    title: 'En pause',
    detail: 'Le bot est en pause dans l’onglet pr.social. Reprends quand tu veux.',
  },
}

function getBotState(
  botEnabled: boolean,
  scriptEnabled: boolean,
  bridge: BotBridgeController,
): BotState {
  if (!botEnabled) return 'off'
  if (!scriptEnabled) return 'noscript'
  if (!bridge.tabOpen) return 'ready'
  const status = bridge.status
  if (!status) return 'waiting'
  if (status.running) return status.paused ? 'paused' : 'running'
  return 'idle'
}

function formatBalance(value: number): string {
  return `$${value.toFixed(2)}`
}

export function BotTab({
  botEnabled,
  scriptEnabled,
  bridge,
  onToggleBot,
  onOpenScripts,
}: BotTabProps) {
  const state = getBotState(botEnabled, scriptEnabled, bridge)
  const copy = STATE_COPY[state]
  const live = bridge.status
  const isOn = state === 'running' || state === 'paused' || state === 'idle' || state === 'waiting'

  return (
    <>
      <TabTitle title="Bot" subtitle="Active le bot PR TEAM : il travaille sur pr.social avec le script." />

      {/* Carte d'état */}
      <section
        aria-label="État du bot"
        className={cn(
          'relative overflow-hidden rounded-[18px] border bg-surface',
          state === 'running'
            ? 'border-primary/50 shadow-[0_18px_40px_-22px_rgba(240,90,26,0.65)]'
            : 'border-foreground/[0.07]',
        )}
      >
        <div className="flex items-center justify-between gap-2 px-4 pt-4">
          <span className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-muted-foreground">
            Bot PR.SOCIAL
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-background px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-primary-ink">
            <span
              aria-hidden="true"
              className={cn(
                'size-1.5 rounded-full',
                state === 'running'
                  ? 'bg-success'
                  : state === 'paused'
                    ? 'bg-warning'
                    : state === 'off' || state === 'noscript'
                      ? 'bg-muted-foreground'
                      : 'bg-primary',
              )}
            />
            {state === 'running'
              ? 'Actif'
              : state === 'paused'
                ? 'Pause'
                : state === 'off' || state === 'noscript'
                  ? 'Off'
                  : 'Prêt'}
          </span>
        </div>

        <div className="px-4 pb-4 pt-2.5">
          <h2 className="text-[24px] font-extrabold leading-tight tracking-[-0.03em] text-foreground">
            {copy.title}
          </h2>
          <p className="mt-1.5 text-pretty text-[12.5px] font-medium leading-relaxed text-muted-foreground">
            {copy.detail}
          </p>

          {isOn && (
            <div className="mt-3.5 grid grid-cols-3 gap-2">
              <Stat label="Validées" value={String(live?.tasksDone ?? 0)} />
              <Stat label="Échecs" value={String(live?.tasksFailed ?? 0)} tone="danger" />
              <Stat label="Solde" value={formatBalance(live?.balance ?? 0)} />
            </div>
          )}

          {live && (live.action || live.detail) && (
            <div className="mt-2.5 flex items-start gap-2 rounded-2xl bg-background px-3 py-2.5">
              <Timer className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate font-mono text-[11px] font-semibold text-primary-ink">
                  {live.action}
                </p>
                <p className="mt-0.5 line-clamp-2 text-pretty text-[11.5px] font-medium leading-snug text-muted-foreground">
                  {live.detail}
                </p>
              </div>
            </div>
          )}

          <div className="mt-4 flex flex-col gap-2">
            {state === 'off' && (
              <p className="rounded-2xl bg-primary-soft px-3.5 py-3 text-[12px] font-semibold leading-snug text-foreground">
                Le bot n’agit que si tu l’actives. Rien ne démarre tout seul.
              </p>
            )}

            {state === 'noscript' && (
              <button
                type="button"
                onClick={onOpenScripts}
                className="pr-brand pr-glow flex h-12 w-full items-center justify-center gap-2 rounded-full px-4 text-[13.5px] font-extrabold text-primary-foreground transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
              >
                <Power className="size-[18px]" aria-hidden="true" />
                Activer le script
              </button>
            )}

            {state === 'ready' && (
              <>
                <button
                  type="button"
                  onClick={() => bridge.openBot({ autoStart: true })}
                  className="pr-brand pr-glow flex h-12 w-full items-center justify-center gap-2 rounded-full px-4 text-[13.5px] font-extrabold text-primary-foreground transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
                >
                  <Play className="size-[18px]" fill="currentColor" aria-hidden="true" />
                  Lancer le bot
                </button>
                <p className="px-1 text-center text-[11px] font-medium leading-snug text-muted-foreground">
                  Ouvre pr.social/tasks dans un nouvel onglet et démarre le script.
                </p>
              </>
            )}

            {isOn && (
              <>
                {state === 'running' && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => bridge.sendCommand('pause')}
                      className="flex h-11 items-center justify-center gap-2 rounded-full bg-surface-3 px-3 text-[13px] font-extrabold text-foreground transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25"
                    >
                      <Pause className="size-4" fill="currentColor" aria-hidden="true" />
                      Pause
                    </button>
                    <button
                      type="button"
                      onClick={() => bridge.sendCommand('stop')}
                      className="flex h-11 items-center justify-center gap-2 rounded-full bg-danger/15 px-3 text-[13px] font-extrabold text-danger transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-danger/25"
                    >
                      <Square className="size-4" fill="currentColor" aria-hidden="true" />
                      Arrêter
                    </button>
                  </div>
                )}

                {(state === 'paused' || state === 'idle' || state === 'waiting') && (
                  <button
                    type="button"
                    onClick={() => {
                      if (state === 'waiting') bridge.openBot({ autoStart: true })
                      else bridge.sendCommand('start')
                    }}
                    className="pr-brand pr-glow flex h-12 w-full items-center justify-center gap-2 rounded-full px-4 text-[13.5px] font-extrabold text-primary-foreground transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
                  >
                    <Play className="size-[18px]" fill="currentColor" aria-hidden="true" />
                    {state === 'paused' ? 'Reprendre' : state === 'waiting' ? 'Démarrer le script' : 'Démarrer'}
                  </button>
                )}

                {state === 'running' && (
                  <button
                    type="button"
                    onClick={() => bridge.focusTab()}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-surface-3 px-4 text-[12.5px] font-bold text-foreground transition-colors active:bg-surface-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25"
                  >
                    <ExternalLink className="size-4" aria-hidden="true" />
                    Voir l’onglet pr.social
                  </button>
                )}

                {state !== 'running' && (
                  <button
                    type="button"
                    onClick={() => bridge.openBot()}
                    className="flex h-10 w-full items-center justify-center gap-1.5 rounded-full px-4 text-[12px] font-bold text-muted-foreground transition-colors active:bg-foreground/[0.05] active:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  >
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                    Ouvrir / revoir l’onglet pr.social
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Activer / désactiver le bot */}
      <SectionLabel>Interrupteur</SectionLabel>
      <section className="pr-card overflow-hidden" aria-label="Activer le bot">
        <div className="flex items-center gap-3.5 px-4 py-4">
          <span
            className={cn(
              'flex size-10 shrink-0 items-center justify-center rounded-[14px]',
              botEnabled ? 'pr-brand text-primary-foreground' : 'bg-primary-soft text-primary',
            )}
          >
            <Power className="size-5" strokeWidth={2.3} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p id="bot-enabled-label" className="text-[14.5px] font-semibold leading-snug text-foreground">
              Activer le bot
            </p>
            <p className="mt-0.5 text-pretty text-[11.5px] font-medium leading-snug text-muted-foreground">
              {botEnabled
                ? 'Le bot peut lancer le script sur pr.social depuis cet onglet.'
                : 'Le bot est désactivé : aucune tâche ne sera lancée.'}
            </p>
          </div>
          <MaterialSwitch
            checked={botEnabled}
            onChange={onToggleBot}
            labelledBy="bot-enabled-label"
          />
        </div>
      </section>

      {/* Script */}
      <SectionLabel>Script utilisé</SectionLabel>
      <section className="pr-card overflow-hidden" aria-label="Script du bot">
        <div className="flex items-center gap-3 px-4 py-3.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-primary-soft text-primary">
            <Square className="size-[17px]" strokeWidth={2.4} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-bold leading-tight text-foreground">
              {BOT_SCRIPT.name} · v{BOT_SCRIPT.version}
            </p>
            <p className="mt-0.5 truncate text-[11.5px] font-medium text-muted-foreground">
              {scriptEnabled ? 'Script actif dans PR Work' : 'Script désactivé dans PR Work'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenScripts}
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full bg-surface-3 px-3 text-[11.5px] font-bold text-foreground transition-colors active:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            Scripts
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </button>
        </div>
        {!scriptEnabled && (
          <div className="flex items-start gap-2 border-t border-foreground/[0.06] bg-warning/10 px-4 py-2.5">
            <CircleAlert className="mt-px size-3.5 shrink-0 text-warning" aria-hidden="true" />
            <p className="text-[11.5px] font-semibold leading-snug text-warning">
              Le script est désactivé : le bot ne peut pas travailler tant qu’il n’est pas réactivé.
            </p>
          </div>
        )}
      </section>

      {/* Déroulé */}
      <SectionLabel>Déroulé automatique</SectionLabel>
      <ol className="pr-card overflow-hidden">
        {BOT_STEPS.map((step, index) => (
          <li
            key={step.title}
            className={cn(
              'flex items-start gap-3 px-4 py-3',
              index > 0 && 'border-t border-foreground/[0.06]',
            )}
          >
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[11px] font-extrabold text-primary-ink">
              {index + 1}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="text-[13.5px] font-bold leading-tight text-foreground">
                  {step.title}
                </span>
                {step.wait && (
                  <span className="rounded-full bg-background px-2 py-0.5 font-mono text-[10px] font-semibold text-primary-ink">
                    {step.wait}
                  </span>
                )}
              </span>
              <span className="mt-1 block text-pretty text-[11.5px] font-medium leading-snug text-muted-foreground">
                {step.detail}
              </span>
            </span>
          </li>
        ))}
      </ol>

      {/* Réglages du script */}
      <SectionLabel>Minuteurs du script</SectionLabel>
      <div className="flex flex-wrap gap-2">
        <Chip>Profil IG {BOT_SCRIPT.delays.profileWait} s</Chip>
        <Chip>Après fermeture {BOT_SCRIPT.delays.afterTabClose} s</Chip>
        <Chip>Sécurité onglet {BOT_SCRIPT.delays.igTabMax} s</Chip>
        <Chip>Refresh auto {BOT_SCRIPT.delays.autoRefresh} s</Chip>
      </div>

      <p className="mt-4 px-1.5 text-pretty text-[11px] font-medium leading-snug text-muted-foreground">
        Le bot s’exécute dans l’onglet pr.social, pas dans PR Work. Cet onglet affiche son état en
        direct grâce au pont du script.
      </p>
    </>
  )
}

function Stat({
  label,
  value,
  tone = 'default',
}: {
  label: string
  value: string
  tone?: 'default' | 'danger'
}) {
  return (
    <div className="rounded-2xl bg-background px-2.5 py-2.5 text-center">
      <p
        className={cn(
          'text-[17px] font-extrabold leading-none tracking-tight tabular-nums',
          tone === 'danger' ? 'text-danger' : 'text-foreground',
        )}
      >
        {value}
      </p>
      <p className="mt-1 text-[10.5px] font-semibold leading-none text-muted-foreground">{label}</p>
    </div>
  )
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-foreground/[0.08] bg-surface px-3 py-1.5 text-[11.5px] font-bold text-muted-foreground">
      {children}
    </span>
  )
}
