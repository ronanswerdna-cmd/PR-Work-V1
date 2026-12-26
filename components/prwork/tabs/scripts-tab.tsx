'use client'

import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Download,
  FileCode2,
  ShieldCheck,
} from 'lucide-react'
import { BOT_SCRIPT, BOT_STEPS } from '@/lib/bot-script'
import { LogoMark } from '../logo-mark'
import { MaterialSwitch } from '../ui/material-switch'
import { SectionLabel, TabTitle } from '../ui/tab-header'

type ScriptsTabProps = {
  scriptEnabled: boolean
  onToggleScript: (value: boolean) => void
  onNotify: (message: string) => void
}

const INSTALL_STEPS = [
  'Installe Tampermonkey dans ton navigateur.',
  'Appuie sur « Installer le script » puis sur Installer.',
  'Active le bot dans l’onglet Bot.',
  'Ouvre pr.social/tasks : le HUD PR TEAM apparaît et le bot démarre.',
]

export function ScriptsTab({ scriptEnabled, onToggleScript, onNotify }: ScriptsTabProps) {
  const [showCode, setShowCode] = useState(false)
  const [code, setCode] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!showCode || code !== null) return
    let active = true
    fetch(BOT_SCRIPT.url)
      .then((res) => (res.ok ? res.text() : Promise.reject(new Error('Lecture impossible'))))
      .then((text) => {
        if (active) setCode(text)
      })
      .catch(() => {
        if (active) setCode('')
      })
    return () => {
      active = false
    }
  }, [showCode, code])

  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(id)
  }, [copied])

  const copyCode = async () => {
    try {
      const res = await fetch(BOT_SCRIPT.url)
      if (!res.ok) throw new Error('Lecture impossible')
      const text = await res.text()
      await navigator.clipboard.writeText(text)
      setCopied(true)
      onNotify('Code du script copié')
    } catch {
      onNotify('Copie impossible sur cet appareil')
    }
  }

  return (
    <>
      <TabTitle title="Scripts" subtitle="Le script du bot PR TEAM, prêt à installer." />

      {/* Carte du script */}
      <section className="pr-card overflow-hidden" aria-label="Script PR TEAM Bot">
        <div className="flex items-center gap-3.5 p-4">
          <LogoMark size={52} />
          <div className="min-w-0 flex-1">
            <h2 className="text-[17px] font-extrabold leading-tight tracking-[-0.02em] text-foreground">
              {BOT_SCRIPT.name}
            </h2>
            <p className="mt-1 text-[11.5px] font-medium leading-snug text-muted-foreground">
              Version {BOT_SCRIPT.version} · {BOT_SCRIPT.base}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-primary-ink">
                pr.social
              </span>
              <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-primary-ink">
                instagram.com
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3.5 border-t border-foreground/[0.06] px-4 py-3.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-primary-soft text-primary">
            <FileCode2 className="size-5" strokeWidth={2.1} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p id="script-enabled-label" className="text-[14px] font-semibold leading-snug text-foreground">
              Script actif
            </p>
            <p className="mt-0.5 text-pretty text-[11.5px] font-medium leading-snug text-muted-foreground">
              Autorise l’onglet Bot à lancer le script sur pr.social.
            </p>
          </div>
          <MaterialSwitch
            checked={scriptEnabled}
            onChange={onToggleScript}
            labelledBy="script-enabled-label"
          />
        </div>

        <div className="flex flex-col gap-2 border-t border-foreground/[0.06] p-4">
          <a
            href={BOT_SCRIPT.url}
            target="_blank"
            rel="noopener noreferrer"
            className="pr-brand pr-glow flex h-12 w-full items-center justify-center gap-2 rounded-full px-4 text-[13.5px] font-extrabold text-primary-foreground transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
          >
            Installer le script
            <ArrowUpRight className="size-[18px]" strokeWidth={2.5} aria-hidden="true" />
          </a>
          <p className="px-1 text-center text-[11px] font-medium leading-snug text-muted-foreground">
            Tampermonkey reconnaît le fichier .user.js et propose l’installation.
          </p>

          <div className="mt-1 grid grid-cols-2 gap-2">
            <a
              href={BOT_SCRIPT.url}
              download="pr-team-bot.user.js"
              className="flex h-11 items-center justify-center gap-1.5 rounded-full bg-surface-3 px-3 text-[12.5px] font-bold text-foreground transition-colors active:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <Download className="size-4" aria-hidden="true" />
              Télécharger
            </a>
            <button
              type="button"
              onClick={copyCode}
              className="flex h-11 items-center justify-center gap-1.5 rounded-full bg-surface-3 px-3 text-[12.5px] font-bold text-foreground transition-colors active:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              {copied ? (
                <Check className="size-4 text-success" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
              {copied ? 'Copié' : 'Copier'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowCode((value) => !value)}
            aria-expanded={showCode}
            className="flex h-10 items-center justify-center gap-1.5 rounded-full px-4 text-[12px] font-bold text-muted-foreground transition-colors active:bg-foreground/[0.05] active:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <Code2 className="size-4" aria-hidden="true" />
            {showCode ? 'Masquer le code' : 'Voir le code du script'}
          </button>

          {showCode && (
            <pre className="pr-no-scrollbar mt-1 max-h-64 overflow-auto rounded-2xl border border-foreground/[0.07] bg-background p-3 font-mono text-[10.5px] leading-relaxed text-muted-foreground">
              {code === null
                ? 'Chargement du script…'
                : code.length === 0
                  ? 'Impossible de lire le script sur cet appareil.'
                  : code}
            </pre>
          )}
        </div>
      </section>

      {/* Installation */}
      <SectionLabel>Installation</SectionLabel>
      <ol className="pr-card overflow-hidden">
        {INSTALL_STEPS.map((step, index) => (
          <li
            key={step}
            className={[
              'flex items-start gap-3 px-4 py-3',
              index > 0 ? 'border-t border-foreground/[0.06]' : '',
            ].join(' ')}
          >
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[11px] font-extrabold text-primary-ink">
              {index + 1}
            </span>
            <span className="min-w-0 flex-1 pt-0.5 text-pretty text-[12.5px] font-semibold leading-snug text-foreground">
              {step}
            </span>
          </li>
        ))}
      </ol>
      <a
        href={BOT_SCRIPT.tampermonkeyUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2.5 flex h-11 items-center justify-center gap-1.5 rounded-full bg-surface px-4 text-[12px] font-bold text-primary-ink transition-colors active:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        Ouvrir le site de Tampermonkey
        <ArrowUpRight className="size-4" aria-hidden="true" />
      </a>

      {/* Ce que fait le script */}
      <SectionLabel>Ce que fait le script</SectionLabel>
      <section className="pr-card p-4" aria-label="Étapes automatiques du script">
        <ul className="flex flex-col gap-2.5">
          {BOT_STEPS.map((step) => (
            <li key={step.title} className="flex items-start gap-2.5">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                <Check className="size-3" strokeWidth={3} aria-hidden="true" />
              </span>
              <p className="min-w-0 flex-1 text-pretty text-[12.5px] font-semibold leading-snug text-foreground">
                {step.title}
                {step.wait ? (
                  <span className="ml-1.5 font-mono text-[10.5px] font-medium text-primary-ink">
                    ({step.wait})
                  </span>
                ) : null}
              </p>
            </li>
          ))}
        </ul>
        <div className="mt-3.5 flex items-start gap-2 rounded-2xl bg-background px-3 py-2.5">
          <ShieldCheck className="mt-px size-4 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-pretty text-[11.5px] font-semibold leading-snug text-foreground">
            Le script tourne uniquement sur pr.social/tasks et instagram.com. Il ne s’exécute pas
            sur les autres sites.
          </p>
        </div>
      </section>
    </>
  )
}
