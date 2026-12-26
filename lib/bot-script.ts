/** MÃ©tadonnÃ©es et rÃ©glages du script du bot PR TEAM. */
export const BOT_SCRIPT = {
  id: 'pr-team-bot',
  name: 'PR TEAM Bot',
  version: '0.1.0',
  base: 'Jaira IG Bot V26.22',
  url: '/scripts/pr-team-bot.user.js',
  workspaceUrl: 'https://pr.social/tasks',
  tampermonkeyUrl: 'https://www.tampermonkey.net/',
  matches: ['https://pr.social/tasks*', 'https://www.instagram.com/*'],
  delays: {
    profileWait: 14,
    afterTabClose: 5,
    igTabMax: 45,
    autoRefresh: 30,
  },
} as const

export type BotStep = {
  title: string
  detail: string
  wait?: string
}

export const BOT_STEPS: BotStep[] = [
  {
    title: 'Ouvrir la tÃ¢che',
    detail: 'Le script cherche un Â« Abonnement sur Instagram Â» avec le plus de places.',
  },
  {
    title: 'Commencer',
    detail: 'Clic sur Commencer, puis attente que la tÃ¢che passe Â« en cours Â».',
  },
  {
    title: 'Ouvrir le profil',
    detail: "Clic sur Ouvrir le profil : l'onglet Instagram s'ouvre en arriÃ¨re-plan.",
    wait: '14 s',
  },
  {
    title: 'Suivre',
    detail: "Sur Instagram, tu effectues manuellement l'action demandÃ©e, puis tu reviens sur PR Social.",
  },
  {
    title: 'Confirmer',
    detail: 'Retour sur pr.social, vÃ©rification et confirmation manuelle de la tÃ¢che.',
    wait: '5 s',
  },
  {
    title: 'VÃ©rifier',
    detail: 'ContrÃ´le du rÃ©sultat avant de passer Ã  la tÃ¢che suivante.',
  },
]

/** Commandes envoyÃ©es au script via postMessage. */
export type BotCommand = 'start' | 'stop' | 'pause'
