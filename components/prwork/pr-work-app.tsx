'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useBotBridge } from '@/hooks/use-bot-bridge'
import { useBotPreferences } from '@/hooks/use-bot-preferences'
import { useBrowser, type RecentEntry } from '@/hooks/use-browser'
import { getSearchEngine, launchExternal, type SearchEngineId } from '@/lib/browser'
import type { SocialSite } from '@/lib/socials'
import { cn } from '@/lib/utils'
import { BottomNav, TAB_ORDER, type TabId } from './bottom-nav'
import { DeviceStatusBar } from './device-status-bar'
import { SplashScreen } from './splash-screen'
import { BotTab } from './tabs/bot-tab'
import { BrowserTab } from './tabs/browser-tab'
import { HomeTab } from './tabs/home-tab'
import { ScriptsTab } from './tabs/scripts-tab'
import { SettingsTab } from './tabs/settings-tab'
import { TopAppBar } from './top-app-bar'
import { Snackbar } from './ui/snackbar'

type SnackbarState = { id: number; message: string } | null

export function PrWorkApp() {
  const browser = useBrowser()
  const botBridge = useBotBridge()
  const prefs = useBotPreferences()

  const [activeTab, setActiveTab] = useState<TabId>('home')
  const [direction, setDirection] = useState(1)
  const [splashDone, setSplashDone] = useState(false)
  const [snackbar, setSnackbar] = useState<SnackbarState>(null)

  const scrollRef = useRef<HTMLDivElement>(null)
  const snackTimerRef = useRef<number | null>(null)

  const showSnackbar = useCallback((message: string) => {
    if (snackTimerRef.current) window.clearTimeout(snackTimerRef.current)
    setSnackbar({ id: Date.now(), message })
    snackTimerRef.current = window.setTimeout(() => setSnackbar(null), 2600)
  }, [])

  useEffect(() => {
    return () => {
      if (snackTimerRef.current) window.clearTimeout(snackTimerRef.current)
    }
  }, [])

  const selectTab = useCallback(
    (next: TabId) => {
      if (next === activeTab) return
      const from = TAB_ORDER.indexOf(activeTab)
      const to = TAB_ORDER.indexOf(next)
      setDirection(to > from ? 1 : -1)
      setActiveTab(next)
    },
    [activeTab],
  )

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [activeTab])

  /* --------------------------- navigateur -------------------------- */

  const handleSubmit = useCallback(
    (value: string) => {
      if (browser.navigate(value)) selectTab('browser')
    },
    [browser, selectTab],
  )

  const browserNavigate = useCallback(
    (value: string): boolean => browser.navigate(value),
    [browser],
  )

  const handleOpenSite = useCallback(
    (site: SocialSite) => {
      if (browser.openSite(site)) selectTab('browser')
    },
    [browser, selectTab],
  )

  const handleReopen = useCallback(
    (entry: RecentEntry) => {
      if (browser.reopen(entry)) selectTab('browser')
    },
    [browser, selectTab],
  )

  const handleOpenExternal = useCallback((url: string) => {
    launchExternal(url)
  }, [])

  const handleCopy = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text)
        showSnackbar('Lien copié')
      } catch {
        showSnackbar('Copie impossible sur cet appareil')
      }
    },
    [showSnackbar],
  )

  /* ---------------------------- réglages -------------------------- */

  const handleChangeEngine = useCallback(
    (id: SearchEngineId) => {
      browser.setSearchEngineId(id)
      showSnackbar(`Moteur de recherche : ${getSearchEngine(id).name}`)
    },
    [browser, showSnackbar],
  )

  const handleClearHistory = useCallback(() => {
    browser.clearRecent()
    showSnackbar('Historique effacé')
  }, [browser, showSnackbar])

  /* ------------------------------ bot ----------------------------- */

  const handleToggleBot = useCallback(
    (value: boolean) => {
      prefs.setBotEnabled(value)
      if (!value && botBridge.status?.running) botBridge.sendCommand('stop')
      showSnackbar(value ? 'Bot activé' : 'Bot désactivé')
    },
    [prefs, botBridge, showSnackbar],
  )

  const handleToggleScript = useCallback(
    (value: boolean) => {
      prefs.setScriptEnabled(value)
      if (!value && botBridge.status?.running) botBridge.sendCommand('stop')
      showSnackbar(value ? 'Script activé' : 'Script désactivé')
    },
    [prefs, botBridge, showSnackbar],
  )

  const handleSplashDone = useCallback(() => setSplashDone(true), [])

  return (
    <div className="flex min-h-dvh justify-center bg-backdrop md:items-center md:p-6">
      {/* Cadre téléphone : plein écran sur mobile, centré 430 px sur desktop */}
      <div className="relative flex h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-background md:h-[min(900px,calc(100dvh-48px))] md:rounded-[44px] md:shadow-[0_50px_120px_-30px_rgba(0,0,0,0.9)] md:ring-1 md:ring-white/10">
        <DeviceStatusBar />

        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
          <TopAppBar />

          <div className="relative min-h-0 flex-1 overflow-hidden">
            <main
              ref={scrollRef}
              aria-label="Contenu de l’application"
              className="pr-no-scrollbar h-full overflow-y-auto overscroll-contain"
            >
              <div
                key={activeTab}
                className={cn(
                  direction > 0 ? 'pr-tab-forward' : 'pr-tab-back',
                  activeTab === 'browser' ? 'h-full' : 'px-4 pb-10 pt-2',
                )}
              >
                {activeTab === 'home' && (
                  <HomeTab
                    searchEngineName={browser.searchEngine.name}
                    recent={browser.recent}
                    onSubmit={handleSubmit}
                    onOpenSite={handleOpenSite}
                    onReopen={handleReopen}
                    onClearRecent={handleClearHistory}
                  />
                )}

                {activeTab === 'browser' && (
                  <BrowserTab
                    page={browser.page}
                    canGoBack={browser.canGoBack}
                    reloadKey={browser.reloadKey}
                    searchEngine={browser.searchEngine}
                    onNavigate={browserNavigate}
                    onBack={browser.goBack}
                    onReload={browser.reload}
                    onOpenExternal={handleOpenExternal}
                    onCopy={handleCopy}
                    onOpenSite={handleOpenSite}
                  />
                )}

                {activeTab === 'bot' && (
                  <BotTab
                    botEnabled={prefs.botEnabled}
                    scriptEnabled={prefs.scriptEnabled}
                    bridge={botBridge}
                    onToggleBot={handleToggleBot}
                    onOpenScripts={() => selectTab('scripts')}
                  />
                )}

                {activeTab === 'scripts' && (
                  <ScriptsTab
                    scriptEnabled={prefs.scriptEnabled}
                    onToggleScript={handleToggleScript}
                    onNotify={showSnackbar}
                  />
                )}

                {activeTab === 'settings' && (
                  <SettingsTab
                    searchEngineId={browser.searchEngineId}
                    onChangeEngine={handleChangeEngine}
                    recentCount={browser.recent.length}
                    onClearHistory={handleClearHistory}
                  />
                )}
              </div>
            </main>
          </div>

          <BottomNav active={activeTab} onChange={selectTab} />

          {snackbar && <Snackbar key={snackbar.id} message={snackbar.message} />}
        </div>

        {!splashDone && <SplashScreen onDone={handleSplashDone} />}
      </div>
    </div>
  )
}
