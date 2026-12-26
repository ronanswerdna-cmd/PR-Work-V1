# PR Work — Réseaux sociaux & Bot PR.SOCIAL

Application mobile-first aux couleurs de **PR.SOCIAL** (thème sombre, dégradé orange → rouge,
police Inter) qui :

- ouvre la **version web de tous les réseaux sociaux** (Instagram, TikTok, X, Facebook, YouTube,
  Threads, Snapchat, LinkedIn, Reddit, Pinterest, Telegram, WhatsApp, Discord, Twitch, Bluesky,
  Mastodon) dans un nouvel onglet ;
- contient un **onglet Bot** qui active et pilote le bot **PR TEAM** ;
- contient un **onglet Scripts** avec le script du bot prêt à installer dans Tampermonkey.

**Créé par Crypto MG.**

## Lancer le projet dans VS Code

Prérequis : Node.js 20 ou plus récent et `pnpm` (`npm install -g pnpm`).

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

Autres commandes :

```bash
pnpm typecheck    # vérifie les types TypeScript
pnpm build        # build de production
pnpm start        # sert le build de production
```

Sur mobile, l'app occupe tout l'écran. Sur desktop, elle s'affiche dans un cadre de téléphone
(430 px max) centré sur fond sombre.

## Les 5 onglets

| Onglet   | Rôle                                                                                     |
| -------- | ---------------------------------------------------------------------------------------- |
| Accueil  | Barre adresse / recherche, **16 réseaux en version web**, récents                        |
| Web      | Navigateur intégré (barre d'adresse, précédent, recharger) + recherche web               |
| Bot      | **Activer le bot**, état en direct (validées, échecs, solde, étape), Démarrer / Pause / Arrêter, lancer pr.social |
| Scripts  | **Script PR TEAM** : installer dans Tampermonkey, télécharger, copier, voir le code      |
| Réglages | Moteur de recherche, versions web, historique de session, à propos                        |

## Le bot PR TEAM (script Tampermonkey)

Le bot ne s'exécute pas dans PR Work : il s'exécute dans l'onglet **pr.social/tasks** grâce au
script `public/scripts/pr-team-bot.user.js`.

### Installation (côté utilisateur, dans le navigateur)

1. Installe l'extension **Tampermonkey** (Chrome, Firefox, Edge, Kiwi…).
2. Dans PR Work → onglet **Scripts** → **« Installer le script »** (ou télécharge le fichier
   `pr-team-bot.user.js` et glisse-le dans Tampermonkey).
3. Onglet **Bot** → laisse **« Activer le bot »** sur ON.
4. Appuie sur **« Lancer le bot »** : `pr.social/tasks` s'ouvre dans un nouvel onglet, le HUD
   **PR TEAM Bot** apparaît et le script démarre tout seul.

### Ce que fait le script

1. Cherche une tâche « Abonnement sur Instagram ».
2. Clique sur **Commencer** et attend que la tâche soit « en cours ».
3. Clique sur **Ouvrir le profil** (onglet Instagram en arrière-plan).
4. Sur Instagram : attend **14 s**, clique sur **S'abonner**, ferme l'onglet.
5. Retour sur pr.social : attend **5 s**, clique sur **Confirmer**.
6. Vérifie le résultat, puis passe à la tâche suivante (refresh auto toutes les 30 s).

Réglages modifiables en tête du script (`IG_WAIT_BEFORE_FOLLOW`, `AFTER_TAB_CLOSE_WAIT`,
`IG_TAB_MAX_WAIT`, `AUTO_REFRESH_MS`).

### Pont en direct PR Work ⇄ script

- Le script envoie son statut à l'app (`window.opener.postMessage`) toutes les 600 ms : l'onglet
  **Bot** affiche donc l'étape en cours, les tâches validées / échouées et le solde **en direct**.
- L'onglet **Bot** envoie les ordres `start`, `pause`, `stop` au script (`postMessage`).
- Au lancement, l'app ouvre `https://pr.social/tasks#prteam-run` : le script lit le paramètre
  d'URL et démarre automatiquement. (`#prteam-stop` et `#prteam-pause` existent aussi.)
- Le HUD du script a été repeint aux couleurs PR.SOCIAL (fond sombre, accents orange, police Inter).

## Structure des fichiers

```
app/
  layout.tsx            Métadonnées, police Inter, viewport, icône logo
  page.tsx              Point d'entrée -> <PrWorkApp />
  globals.css           Tokens de couleurs PR.SOCIAL, cartes, dégradé de marque, animations
  manifest.ts           Manifest PWA (nom, logo, couleurs sombres)
components/prwork/
  pr-work-app.tsx       Coquille de l'app : cadre téléphone, onglets, snackbar, pont bot
  top-app-bar.tsx       Barre du haut : logo PR TEAM, « par Crypto MG », statut en ligne
  bottom-nav.tsx        Navigation basse (5 onglets)
  splash-screen.tsx     Écran de démarrage (logo + halo orange)
  device-status-bar.tsx Barre d'état du cadre téléphone (desktop)
  logo-mark.tsx         Logo PR TEAM (public/logo-pr-team.png)
  signature.tsx         Texte « Créé par Crypto MG »
  address-form.tsx      Champ adresse / recherche
  social-grid.tsx       Grille de raccourcis réseaux (versions web)
  social-glyph.tsx      Logo monochrome d'un réseau
  recent-list.tsx       Historique de session
  tabs/
    home-tab.tsx        Onglet Accueil
    browser-tab.tsx     Onglet Web (iframe, version web, recherche)
    bot-tab.tsx         Onglet Bot (activation, état en direct, contrôles)
    scripts-tab.tsx     Onglet Scripts (installer / télécharger / copier / voir le code)
    settings-tab.tsx    Onglet Réglages
  ui/                   Briques réutilisables (switch, snackbar, titres)
hooks/
  use-browser.ts        État du navigateur : pile de pages, récents
  use-bot-bridge.ts     Pont postMessage avec le script (statut + commandes)
  use-bot-preferences.ts Interrupteurs « Bot activé » / « Script actif »
lib/
  socials.ts            Les 16 réseaux, domaines, versions web, icônes
  browser.ts            Moteurs de recherche, lecture de la barre d'adresse, liens externes
  bot-script.ts         Infos du script, étapes du bot, minuteurs
public/
  logo-pr-team.png      Logo PR TEAM
  scripts/pr-team-bot.user.js   Script Tampermonkey du bot (modifiable ici)
```

## Personnaliser

- **Ajouter, retirer ou modifier un réseau** : `lib/socials.ts` (`SOCIAL_SITES`). Chaque entrée
  contient le nom, la description, l'URL de la **version web**, les domaines (`hosts`), les mots
  reconnus dans la barre d'adresse (`aliases`) et l'icône (paquet `simple-icons`, ou
  `{ text: 'in' }` pour un monogramme).
- **Modifier le comportement du bot** : `public/scripts/pr-team-bot.user.js` (ouvre-le dans
  VS Code ; c'est du JavaScript classique avec l'en-tête `==UserScript==`). Les constantes de temps
  sont regroupées en haut du fichier.
- **Changer les couleurs ou la police** : tokens dans `app/globals.css` (`@theme inline`), police
  dans `app/layout.tsx`.
- **Changer le logo** : remplace `public/logo-pr-team.png`.
- **Changer la signature** : constante `APP_AUTHOR` dans `lib/browser.ts`.

## Pourquoi les réseaux ouvrent-ils dans un nouvel onglet ?

Les grands réseaux sociaux interdisent l'affichage de leurs pages dans une `iframe`
(`X-Frame-Options`, `Content-Security-Policy: frame-ancestors`) : une application web ne peut donc
pas les afficher « à l'intérieur » de son propre onglet. PR Work ouvre donc leur **version web
officielle** dans un nouvel onglet, ce qui permet une connexion normale et sécurisée sur le site du
réseau (PR Work ne voit jamais les identifiants). Le navigateur intégré (iframe) reste disponible
pour les sites qui l'autorisent.

## Données

Aucun serveur, aucun compte, aucune base de données. L'historique de session reste en mémoire ;
seuls deux interrupteurs (Bot activé / Script actif) sont mémorisés dans le navigateur
(`localStorage`).
