// ==UserScript==
// @name         PR TEAM Bot — Jaira IG Bot (PR.SOCIAL)
// @namespace    https://pr.social/
// @version      26.23
// @description  Bot PR.SOCIAL : Commencer -> attend tâche en cours -> Ouvrir profil -> IG attend 14s -> Suivre -> ferme l'onglet -> attend 5s -> Confirmer. Reprise auto si "Tâche en cours" + "Continuer". HUD aux couleurs PR.SOCIAL et pont temps réel avec l'application PR Work (onglet Bot).
// @author       Crypto MG
// @match        https://pr.social/tasks*
// @match        https://www.instagram.com/*
// @grant        GM_openInTab
// @run-at       document-start
// ==/UserScript==

(function() {
    'use strict';

    const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));

    // ═══════════════════════════════════════════════════════════════
    // RÉGLAGES DU NOUVEAU SCÉNARIO
    // ═══════════════════════════════════════════════════════════════
    const IG_WAIT_BEFORE_FOLLOW = 14000; // onglet IG : attente avant de cliquer sur S'abonner
    const AFTER_TAB_CLOSE_WAIT  = 5000;  // pr.social : attente après fermeture de l'onglet IG, avant Confirmer
    const IG_TAB_MAX_WAIT       = 45000; // sécurité : si l'onglet ne se ferme pas

    // ═══════════════════════════════════════════════════════════════
    // PARTIE 1 : INSTAGRAM
    // ═══════════════════════════════════════════════════════════════
    if (window.location.hostname.includes('instagram.com')) {
        const MEDIA_TAG = /^(IMG|VIDEO|SOURCE|PICTURE)$/;
        const MEDIA_ATTR = /^(src|srcset|poster|data-src|data-srcset)$/i;

        try {
            const origSetAttribute = Element.prototype.setAttribute;
            Element.prototype.setAttribute = function(name, value) {
                if (MEDIA_TAG.test(this.tagName) && MEDIA_ATTR.test(name)) {
                    return;
                }
                return origSetAttribute.call(this, name, value);
            };
        } catch (e) {}

        try {
            Object.defineProperty(HTMLImageElement.prototype, 'src', {
                set() {},
                get() { return ''; },
                configurable: true
            });
            Object.defineProperty(HTMLMediaElement.prototype, 'src', {
                set() {},
                get() { return ''; },
                configurable: true
            });
            HTMLMediaElement.prototype.play = () => Promise.resolve();
        } catch (e) {}

        try {
            const isMediaUrl = (u) => {
                if (!u) return false;
                const s = String(u);
                return /\.(jpe?g|png|gif|webp|avif|mp4|webm|m4v|mp3|wav|ogg)(\?|$)/i.test(s)
                    || /\/(video|media)\//i.test(s);
            };

            const origFetch = window.fetch;
            if (typeof origFetch === 'function') {
                window.fetch = function(input, init) {
                    const url = typeof input === 'string' ? input : (input && input.url);
                    if (isMediaUrl(url)) {
                        return Promise.resolve(new Response('', { status: 204, statusText: 'No Content' }));
                    }
                    return origFetch.apply(this, arguments);
                };
            }

            const origXhrOpen = XMLHttpRequest.prototype.open;
            XMLHttpRequest.prototype.open = function(method, url) {
                this._blockedMedia = isMediaUrl(url);
                return origXhrOpen.apply(this, arguments);
            };
            const origXhrSend = XMLHttpRequest.prototype.send;
            XMLHttpRequest.prototype.send = function() {
                if (this._blockedMedia) return;
                return origXhrSend.apply(this, arguments);
            };
        } catch (e) {}

        const css = document.createElement('style');
        css.textContent = `
            img, video, picture, canvas, iframe, svg[aria-label*="vidéo" i], svg[aria-label*="video" i] {
                display: none !important;
                visibility: hidden !important;
                width: 0 !important;
                height: 0 !important;
            }
            * {
                animation: none !important;
                transition: none !important;
                background-image: none !important;
            }
        `;
        (document.head || document.documentElement).appendChild(css);

        function closeInstagramTab() {
            try {
                window.opener = null;
                window.close();
            } catch (e) {}

            setTimeout(() => {
                if (!window.closed) {
                    try { window.close(); } catch (e) {}
                }
            }, 220);

            setTimeout(() => {
                if (!window.closed) {
                    try {
                        window.location.replace('about:blank');
                    } catch (e) {}
                }
            }, 650);
        }

        function findFollowTarget() {
            const candidates = document.querySelectorAll('button, div[role="button"], a[role="button"]');
            for (const el of candidates) {
                const t = (el.innerText || el.textContent || '').trim();
                if (/^(suivre|follow|s'abonner|s’abonner)$/i.test(t)) {
                    const clickable = el.closest('button, [role="button"]') || el;
                    if (!clickable.disabled && clickable.getAttribute('aria-disabled') !== 'true') {
                        return clickable;
                    }
                }
            }
            return null;
        }

        function isFollowedState(el) {
            if (!el) return false;
            const t = (el.innerText || el.textContent || '').trim();
            return /^(abonné\(e\)|abonnée|abonné|following|requested|demandé)$/i.test(t);
        }

        async function waitForFollowButton(maxMs = 4000) {
            const start = Date.now();
            while (Date.now() - start < maxMs) {
                const btn = findFollowTarget();
                if (btn) return btn;
                await sleep(110);
            }
            return null;
        }

        async function processInstagram() {
            // 1) Attendre 14 secondes sur le profil
            await sleep(IG_WAIT_BEFORE_FOLLOW);

            // 2) Cliquer sur S'abonner
            const followBtn = await waitForFollowButton(4000);
            let clickedFollow = false;

            if (followBtn) {
                try { followBtn.focus(); } catch (e) {}
                followBtn.click();
                clickedFollow = true;

                const confirmStart = Date.now();
                while (Date.now() - confirmStart < 1500) {
                    if (isFollowedState(followBtn) || !document.body.contains(followBtn)) break;
                    await sleep(110);
                }
            }

            // 3) Fermer l'onglet Instagram
            await sleep(clickedFollow ? randInt(500, 800) : randInt(200, 400));
            closeInstagramTab();
        }

        if (document.readyState === 'complete' || document.readyState === 'interactive') {
            processInstagram();
        } else {
            window.addEventListener('DOMContentLoaded', processInstagram, { once: true });
        }
        return;
    }

    // ═══════════════════════════════════════════════════════════════
    // PARTIE 2 : JAIRA IG BOT PR.SOCIAL
    // ═══════════════════════════════════════════════════════════════
    if (window.location.hostname.includes('pr.social')) {

        const VERIFY_WAIT_MIN      = 8000;
        const VERIFY_WAIT_MAX      = 12000;
        const NEXT_TASK_MIN        = 4500;
        const NEXT_TASK_MAX        = 5500;
        const FULL_PLACES_WAIT_MIN = 800;
        const FULL_PLACES_WAIT_MAX = 1300;
        const STEP_MIN             = 1500;
        const STEP_MAX             = 2500;
        const AUTO_REFRESH_MS      = 30000;
        const STEP_WATCHDOG_MS     = 60000;
        const FAILED_TTL_MS        = 86400000;
        const MAX_EMPTY_CHECKS     = 1;

        localStorage.removeItem('botTurbo');

        let isRunning = false;
        let isPaused = false;
        let isTaskBusy = false;
        let currentAction = "Idle";
        let currentStepDetail = "En attente de démarrage";
        let refreshTimerStartedAt = Date.now();

        // Chronos par étape
        let stepStartedAt = Date.now();
        let taskStartedAt = 0;
        let currentKey = '';
        let stepLog = [];

        let tasksDone = parseInt(localStorage.getItem('botTasksDoneTotal') || '0', 10) || 0;
        let tasksFailed = parseInt(localStorage.getItem('botTasksFailedTotal') || '0', 10) || 0;

        function sanitizeBalanceHistory(raw) {
            if (!Array.isArray(raw)) return [];
            return raw
                .filter(d => d && typeof d.t === 'number' && Number.isFinite(d.v) && d.v >= 0 && d.v < 100000)
                .slice(-100);
        }

        let balanceHistory = sanitizeBalanceHistory(JSON.parse(localStorage.getItem('botBalanceHistory') || '[]'));
        let currentBalance = 0;
        let sessionStartBalance = 0;
        let sessionStartTime = Date.now();

        function pruneFailedTasks(obj) {
            const now = Date.now();
            const cleaned = {};
            if (!obj || typeof obj !== 'object') return cleaned;
            for (const key of Object.keys(obj)) {
                if (key.endsWith('_time')) continue;
                const ts = obj[key + '_time'] || 0;
                if (now - ts < FAILED_TTL_MS && obj[key] > 0) {
                    cleaned[key] = obj[key];
                    cleaned[key + '_time'] = ts;
                }
            }
            return cleaned;
        }

        let failedTasks = pruneFailedTasks(JSON.parse(localStorage.getItem('failedTasks') || '{}'));
        localStorage.setItem('failedTasks', JSON.stringify(failedTasks));

        const verifyWait = () => randInt(VERIFY_WAIT_MIN, VERIFY_WAIT_MAX);
        const nextTaskWait = () => randInt(NEXT_TASK_MIN, NEXT_TASK_MAX);
        const fullPlacesWait = () => randInt(FULL_PLACES_WAIT_MIN, FULL_PLACES_WAIT_MAX);
        const stepWait = () => randInt(STEP_MIN, STEP_MAX);

        function setStep(badgeText, detailText, key = badgeText) {
            if (key !== currentKey) {
                if (currentKey) {
                    stepLog.push({ name: currentKey, ms: Date.now() - stepStartedAt });
                    if (stepLog.length > 8) stepLog.shift();
                }
                currentKey = key;
                stepStartedAt = Date.now();
            }
            currentAction = badgeText;
            currentStepDetail = detailText;
            if (window.updateHUD) window.updateHUD();
        }

        function saveStats() {
            localStorage.setItem('botTasksDoneTotal', String(tasksDone));
            localStorage.setItem('botTasksFailedTotal', String(tasksFailed));
            localStorage.setItem('botBalanceHistory', JSON.stringify(sanitizeBalanceHistory(balanceHistory)));
        }

        function recordBalancePoint(val) {
            if (!Number.isFinite(val) || val < 0 || val >= 100000) return;
            if (balanceHistory.length === 0 || balanceHistory[balanceHistory.length - 1].v !== val) {
                balanceHistory.push({ t: Date.now(), v: val });
                if (balanceHistory.length > 100) balanceHistory.shift();
            }
        }

        function readBalance() {
            const match = document.body.innerText.match(/Aujourd['’]hui\s*\$?([\d.]+)/i)
                       || document.body.innerText.match(/\$([\d.]+)/);
            if (!match) return currentBalance;
            const parsed = parseFloat(match[1]);
            return Number.isFinite(parsed) && parsed >= 0 ? parsed : currentBalance;
        }

        function getGainPerHour() {
            if (sessionStartBalance === 0) return 0;
            const hours = (Date.now() - sessionStartTime) / 3600000;
            return hours < 0.01 ? 0 : (currentBalance - sessionStartBalance) / hours;
        }

        function markTaskAsFailed(taskName) {
            failedTasks = pruneFailedTasks(failedTasks);
            const cleanName = (taskName || 'task').replace(/[^a-zA-Z0-9]/g, '_').slice(0, 60);
            failedTasks[cleanName] = (failedTasks[cleanName] || 0) + 1;
            failedTasks[cleanName + '_time'] = Date.now();
            localStorage.setItem('failedTasks', JSON.stringify(failedTasks));
            tasksFailed++;
            saveStats();
        }

        function isTaskBlacklisted(taskName) {
            const cleanName = (taskName || 'task').replace(/[^a-zA-Z0-9]/g, '_').slice(0, 60);
            return (failedTasks[cleanName] || 0) >= 3 && (Date.now() - (failedTasks[cleanName + '_time'] || 0)) < 3600000;
        }

        function triggerAutoRefresh30s() {
            localStorage.setItem('botAutoRestart', 'true');
            localStorage.setItem('botAutoRestartPaused', isPaused ? 'true' : 'false');
            setStep("Refresh 30s", "Actualisation auto (30s)...");
            location.reload();
        }

        function shouldAutoRefresh30s() {
            return isRunning && !isTaskBusy && (Date.now() - refreshTimerStartedAt >= AUTO_REFRESH_MS);
        }

        function detectHourlyLimitBan() {
            const bodyText = (document.body.innerText || '').replace(/\s+/g, ' ');
            if (!/limite horaire atteinte|une pause pour protéger vos comptes|hourly limit/i.test(bodyText)) {
                return null;
            }

            const minMatch = bodyText.match(/(?:limite horaire atteinte[^0-9]{0,40}|protéger vos comptes[^0-9]{0,60})(\d+)\s*min/i)
                          || bodyText.match(/(\d+)\s*min\b/i);
            const secMatch = bodyText.match(/(?:limite horaire atteinte[^0-9]{0,40}|protéger vos comptes[^0-9]{0,60})(\d+)\s*s(?:ec)?\b/i)
                          || bodyText.match(/(\d+)\s*s(?:ec)?\b/i);

            let waitMs = 60000;
            if (minMatch) {
                waitMs = Math.max(15000, parseInt(minMatch[1], 10) * 60000);
            } else if (secMatch) {
                waitMs = Math.max(10000, parseInt(secMatch[1], 10) * 1000);
            }
            return waitMs;
        }

        async function waitOutHourlyLimit(initialMs) {
            isTaskBusy = false;
            const endAt = Date.now() + initialMs;
            while (Date.now() < endAt && isRunning) {
                if (shouldAutoRefresh30s()) {
                    triggerAutoRefresh30s();
                    return;
                }

                if (isPaused) {
                    setStep("PAUSE", "En pause (refresh 30s actif)");
                    await sleep(800);
                    continue;
                }

                const liveMs = detectHourlyLimitBan();
                const effectiveEnd = liveMs ? Date.now() + liveMs : endAt;
                const remSec = Math.max(1, Math.ceil((effectiveEnd - Date.now()) / 1000));
                const mins = Math.floor(remSec / 60);
                const secs = remSec % 60;
                const label = mins > 0 ? `${mins}m${secs}s` : `${secs}s`;
                const refSec = Math.max(1, Math.ceil((AUTO_REFRESH_MS - (Date.now() - refreshTimerStartedAt)) / 1000));

                setStep(`Quota ${label}`, `Limite horaire ${label} · Refresh ${refSec}s`, "Quota");
                await sleep(1000);
            }
        }

        function getActiveModalScope() {
            const panels = [...document.querySelectorAll('.tk-m, [role="dialog"], div[class*="modal"], div[class*="sheet"], div[class*="drawer"], div[class*="popup"], div[class*="bottom"]')];
            for (let i = panels.length - 1; i >= 0; i--) {
                const el = panels[i];
                if (el.id === 'hud-panel' || el.closest('#hud-panel')) continue;
                const txt = (el.innerText || '').toLowerCase();
                if (/abonnement sur|j'aime sur|j’aime sur|toutes les places sont prises|tâche suivante|en vérification|commencer|vérifier mon abonnement/i.test(txt)) {
                    return el;
                }
            }
            return null;
        }

        function isInstagramFollowModalOpen() {
            const scope = getActiveModalScope();
            if (!scope) return false;
            const headerCandidates = [...scope.querySelectorAll('h1, h2, h3, h4, div, span')].filter(el => !el.closest('#hud-panel'));
            for (const el of headerCandidates) {
                const t = (el.innerText || '').replace(/\s+/g, ' ').trim();
                if (/^abonnement sur instagram$/i.test(t)) {
                    return true;
                }
            }
            const fullTxt = (scope.innerText || '').toLowerCase();
            return fullTxt.includes('abonnement sur instagram')
                && !fullTxt.includes("j'aime sur instagram")
                && !fullTxt.includes("j’aime sur instagram")
                && !fullTxt.includes('commentaire')
                && !fullTxt.includes('telegram');
        }

        function closeModalWithX() {
            const scope = getActiveModalScope();
            const root = scope || document;

            const closeBtn = root.querySelector('button[data-action="close"]')
                || [...root.querySelectorAll('button, div[role="button"]')].find(b => {
                    if (b.closest('#hud-panel')) return false;
                    const t = (b.innerText || b.textContent || '').trim();
                    const aria = (b.getAttribute('aria-label') || '').toLowerCase();
                    return t === '×' || t === '✕' || t === 'X' || t === 'x' || /close|fermer/.test(aria);
                });

            if (closeBtn) {
                closeBtn.click();
                return true;
            }

            const overlay = document.querySelector('#app > div.ov, div[class*="overlay"]');
            if (overlay) {
                overlay.click();
                return true;
            }
            return false;
        }

        function isPlacesFull() {
            const scope = getActiveModalScope();
            if (!scope) return false;
            const txt = (scope.innerText || '').toLowerCase();
            return /toutes les places sont prises|dernière place|no places left|places full/i.test(txt);
        }

        function isTaskInVerificationState() {
            const scope = getActiveModalScope();
            if (!scope) return false;
            const txt = (scope.innerText || '').toLowerCase();
            return /en vérification|nous vérifions nous-mêmes\. aucune capture d'écran n'est nécessaire/i.test(txt)
                && !/vérifier mon abonnement/i.test(txt);
        }

        async function handleReturnToListViaX() {
            if (!isPlacesFull() && !isTaskInVerificationState()) return false;
            setStep("Fermer X", "Fermeture fenêtre (X) -> retour liste");
            await sleep(randInt(250, 450));
            closeModalWithX();
            await sleep(randInt(300, 500));
            return true;
        }

        function findInstagramActionLink() {
            const scope = getActiveModalScope() || document;
            return scope.querySelector('a[data-go="do-open"]')
                || document.querySelector('a[data-go="do-open"]')
                || [...scope.querySelectorAll('a[href*="instagram.com"]')].find(a => !a.closest('#hud-panel'));
        }

        async function waitForInstagramLink(maxAttempts = 18, intervalMs = 120) {
            for (let i = 0; i < maxAttempts; i++) {
                if (isPlacesFull()) return null;
                const link = findInstagramActionLink();
                if (link && link.href) return link;
                await sleep(intervalMs);
            }
            return null;
        }

        // Clique sur "Ouvrir le profil" (sans double onglet) puis ouvre le profil en arrière-plan
        function clickOpenProfile(link) {
            const blocker = (e) => e.preventDefault();
            link.addEventListener('click', blocker);
            try { link.click(); } catch (e) {}
            link.removeEventListener('click', blocker);

            let tab = null;
            try {
                tab = GM_openInTab(link.href, { active: false, insert: true });
            } catch (e) {}
            return tab;
        }

        // Après Commencer : attend que la tâche soit "en cours" avant de cliquer sur Ouvrir le profil
        function isTaskInProgress() {
            const scope = getActiveModalScope();
            if (!scope) return false;
            const txt = (scope.innerText || '').toLowerCase();
            const startGone = !findStartButton();
            const textOk = /en cours|in progress/i.test(txt);
            const link = findInstagramActionLink();
            const linkReady = Boolean(link && link.href && !isElementDisabled(link));
            return linkReady && (textOk || startGone);
        }

        async function waitForTaskInProgress(maxMs = 15000) {
            const startAt = Date.now();
            while (Date.now() - startAt < maxMs && isRunning) {
                if (isPlacesFull() || isTaskInVerificationState()) return 'FULL';
                if (isPaused) { await sleep(400); continue; }
                if (isTaskInProgress()) return true;
                const el = ((Date.now() - startAt) / 1000).toFixed(1);
                setStep(`En cours ${Math.floor(el)}s`, `Attente tâche "en cours" : ${el}s / ${(maxMs / 1000)}s`, "En cours");
                await sleep(120);
            }
            return false;
        }

        // Attend la fermeture de l'onglet Instagram (avec chrono affiché)
        async function waitForInstagramTabClose(tab, maxMs) {
            let closedFlag = false;
            if (tab) {
                try { tab.onclose = () => { closedFlag = true; }; } catch (e) {}
            }
            const startAt = Date.now();
            const endAt = startAt + maxMs;

            while (Date.now() < endAt && isRunning) {
                if (isPaused) {
                    setStep("PAUSE", "En pause");
                    await sleep(500);
                    continue;
                }
                if (closedFlag || (tab && tab.closed)) break;

                const el = ((Date.now() - startAt) / 1000).toFixed(1);
                const toFollow = Math.max(0, (IG_WAIT_BEFORE_FOLLOW / 1000) - (Date.now() - startAt) / 1000).toFixed(1);
                setStep(`Follow IG ${Math.floor(el)}s`, `Onglet IG ouvert ${el}s · S'abonner dans ~${toFollow}s`, "Follow IG");
                await sleep(150);
            }
        }

        // NOUVEAU : après fermeture de l'onglet IG, si "Tâche en cours" est affiché -> clic sur "Continuer"
        function findContinueButton() {
            if (!/tâche en cours/i.test(document.body.innerText || '')) return null;
            return [...document.querySelectorAll('button, a, [role="button"]')]
                .find(b => !b.closest('#hud-panel')
                    && /^continuer$/i.test((b.innerText || b.textContent || '').trim())
                    && !isElementDisabled(b)) || null;
        }

        // Secours : utilisé SEULEMENT si "Vérifier mon abonnement" n'est pas affiché.
        // Si "Tâche en cours" + "Continuer" sont visibles -> clic sur Continuer.
        async function clickContinueIfVerifyMissing(maxMs = 1500) {
            const startAt = Date.now();
            while (Date.now() - startAt < maxMs && isRunning) {
                if (isPaused) { await sleep(300); continue; }
                if (findVerifyButton()) return false;          // cas normal : rien à faire
                const contBtn = findContinueButton();
                if (contBtn) {
                    setStep("Continuer", "Tâche en cours -> clic Continuer");
                    await sleep(randInt(300, 600));
                    contBtn.click();
                    await countdownWait(randInt(350, 550), "Ouverture", "Chargement fenêtre");
                    return true;
                }
                await sleep(150);
            }
            return false;
        }

        function cleanDOM() {
            document.querySelectorAll('div[class*="modal"]').forEach(m => {
                if (m.closest('#hud-panel')) return;
                if (m.style.display === 'none' || m.getAttribute('aria-hidden') === 'true') m.remove();
            });
        }

        function getTaskScope() {
            return document.querySelector('#app, main, [class*="tasks"]') || document.body;
        }

        async function countdownWait(totalMs, badgePrefix, sentencePrefix) {
            const endAt = Date.now() + totalMs;
            while (Date.now() < endAt && isRunning) {
                if (shouldAutoRefresh30s()) {
                    triggerAutoRefresh30s();
                    return;
                }
                if (isPaused) {
                    setStep("PAUSE", "En pause (refresh 30s actif)");
                    await sleep(800);
                    continue;
                }
                const limitMs = detectHourlyLimitBan();
                if (limitMs) {
                    await waitOutHourlyLimit(limitMs);
                    return;
                }
                const remMs = Math.max(0, endAt - Date.now());
                const remSec = (remMs / 1000).toFixed(1);
                const remCeil = Math.max(1, Math.ceil(remMs / 1000));
                setStep(`${badgePrefix} ${remCeil}s`, `${sentencePrefix} : ${remSec}s`, badgePrefix);
                await sleep(Math.min(140, Math.max(35, remMs)));
            }
        }

        function getCountdownMs(el) {
            if (!el) return 0;
            const txt = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
            const match = txt.match(/(?:dans|in)\s*(\d+)\s*s/i);
            if (!match) return 0;
            const secs = parseInt(match[1], 10);
            return secs > 0 ? secs * 1000 : 0;
        }

        function isElementDisabled(el) {
            if (!el) return true;
            if (el.disabled || el.getAttribute('aria-disabled') === 'true') return true;
            const cls = (el.className || '').toString().toLowerCase();
            if (cls.includes('disabled') || cls.includes('loading')) return true;
            const txt = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
            return /(?:dans|in)\s*\d+\s*s/i.test(txt);
        }

        function findStartButton() {
            const scope = getActiveModalScope() || document;
            return scope.querySelector('button[data-go="start"]')
                || document.querySelector('button[data-go="start"]')
                || [...scope.querySelectorAll('button')].find(b => !b.closest('#hud-panel') && /^commencer|start/i.test((b.innerText || '').trim()));
        }

        async function waitAndClickStartButton(maxWaitMs = 7000) {
            const startTime = Date.now();

            while (Date.now() - startTime < maxWaitMs) {
                if (isPlacesFull()) return 'FULL';

                if (getActiveModalScope() && !isInstagramFollowModalOpen()) {
                    setStep("Mauvaise tâche", "Pas Abonnement IG -> Fermeture X");
                    closeModalWithX();
                    return 'WRONG_TASK';
                }

                const startBtn = findStartButton();
                if (startBtn) {
                    const txt = (startBtn.innerText || startBtn.textContent || '').trim();
                    const cdMs = getCountdownMs(startBtn);

                    if (cdMs > 0) {
                        await countdownWait(Math.min(cdMs + randInt(200, 450), 2500), "Start", "Commencer dans");
                        continue;
                    }

                    if (!isElementDisabled(startBtn) && /commencer|start/i.test(txt)) {
                        await countdownWait(stepWait(), "Start", "Clic Commencer dans");
                        if (!isRunning) return false;
                        if (!isInstagramFollowModalOpen()) {
                            closeModalWithX();
                            return 'WRONG_TASK';
                        }
                        startBtn.click();
                        return true;
                    }
                }

                setStep("Start...", "Vérification tâche & bouton Commencer");
                await sleep(100);
            }

            return false;
        }

        function findVerifyButton() {
            const scope = getActiveModalScope() || document;
            return scope.querySelector('button[data-go="apicheck"]')
                || document.querySelector('button[data-go="apicheck"]')
                || [...scope.querySelectorAll('button')].find(b => !b.closest('#hud-panel') && /vérifier mon abonnement|revérifi|vérifi|verify/i.test((b.innerText || '').trim()));
        }

        function hasTooFastWarning() {
            const scope = getActiveModalScope() || document.body;
            const modalText = (scope.innerText || '').toLowerCase();
            return /un peu trop vite|patienter quelques secondes|too fast/i.test(modalText);
        }

        // preDelay = false -> clique tout de suite (utilisé après les 5s d'attente)
        async function clickVerifyWhenReady(maxWaitMs = 5000, preDelay = true) {
            const startTime = Date.now();

            while (Date.now() - startTime < maxWaitMs) {
                if (isPlacesFull()) return 'FULL';

                const btn = findVerifyButton();
                if (btn) {
                    const cdMs = getCountdownMs(btn);
                    if (cdMs > 0) {
                        await countdownWait(Math.min(cdMs + randInt(200, 450), 2500), "Revérif", "Revérifier dans");
                        continue;
                    }

                    if (!isElementDisabled(btn)) {
                        if (preDelay) {
                            await countdownWait(stepWait(), "Vérif", "Clic Confirmer dans");
                            if (!isRunning) return false;
                        }
                        btn.click();
                        return true;
                    }
                }

                setStep("Vérif...", "Attente bouton Confirmer / Vérifier");
                await sleep(90);
            }

            return false;
        }

        async function runBotLoop() {
            if (currentBalance === 0) currentBalance = readBalance();
            sessionStartTime = Date.now();
            sessionStartBalance = currentBalance;
            refreshTimerStartedAt = Date.now();

            let waitingCount = 0;

            while (isRunning) {
                isTaskBusy = false;
                taskStartedAt = 0;
                const cycleStartedAt = Date.now();
                if (window.updateHUD) window.updateHUD();

                if (shouldAutoRefresh30s()) {
                    triggerAutoRefresh30s();
                    return;
                }

                if (isPaused) {
                    setStep("PAUSE", "En pause (refresh 30s actif)");
                    await sleep(800);
                    continue;
                }

                if (document.body.innerText.includes('Se connecter')) {
                    isRunning = false;
                    isPaused = false;
                    localStorage.removeItem('botAutoRestart');
                    localStorage.removeItem('botAutoRestartPaused');
                    setStep("EXPIRÉ", "Session expirée");
                    const b = document.getElementById('hud-btn');
                    const p = document.getElementById('hud-pause-btn');
                    if (b) { b.innerHTML = '▶ START'; b.classList.remove('running'); }
                    if (p) p.style.display = 'none';
                    return;
                }

                const limitMs = detectHourlyLimitBan();
                if (limitMs) {
                    await waitOutHourlyLimit(limitMs);
                    continue;
                }

                if (await handleReturnToListViaX()) {
                    await countdownWait(fullPlacesWait(), "Retour", "Retour liste dans");
                    continue;
                }

                setStep("Tri IG", "Recherche Abonnement sur Instagram");
                const scope = getTaskScope();
                const allRows = [...scope.querySelectorAll('button, div[role="button"], .row, a')].filter(el => !el.closest('#hud-panel'));

                let validTasksList = [];
                let resumeTaskEl = null;

                for (const item of allRows) {
                    const rawTxt = (item.innerText || '').trim();
                    const txt = rawTxt.toLowerCase();
                    if (txt.length < 10) continue;

                    if ((txt.match(/abonnement sur instagram/g) || []).length > 1) continue;

                    const isStrictIgFollow = /abonnement sur instagram/i.test(txt)
                        && !/j['’]aime|commentaire|capture|telegram|tiktok|youtube|facebook|twitter|vk/i.test(txt);

                    if (!isStrictIgFollow) continue;

                    const lines = rawTxt.split('\n').map(l => l.trim()).filter(Boolean);
                    const taskId = lines.slice(0, 2).join('_');
                    if (isTaskBlacklisted(taskId)) continue;

                    if (txt.includes('en cours') || txt.includes('continuer')) {
                        resumeTaskEl = item;
                        break;
                    }

                    const placesMatch = txt.match(/places?\s*:\s*([\d\s]+)/i);
                    const places = placesMatch ? parseInt(placesMatch[1].replace(/\s/g, ''), 10) || 0 : 0;
                    validTasksList.push({ element: item, places, taskId });
                }

                if (!resumeTaskEl && validTasksList.length === 0) {
                    waitingCount++;
                    if (waitingCount >= MAX_EMPTY_CHECKS) {
                        await countdownWait(stepWait(), "Refresh", "Actualisation page dans");
                        triggerAutoRefresh30s();
                        return;
                    }
                    await countdownWait(verifyWait(), `Att ${waitingCount}/${MAX_EMPTY_CHECKS}`, `Aucun Abonnement IG (${waitingCount}/${MAX_EMPTY_CHECKS})`);
                    continue;
                }

                waitingCount = 0;
                isTaskBusy = true;
                taskStartedAt = Date.now();

                let validTask = resumeTaskEl;
                let currentTaskName = "AbonnementIG";
                let isProcessingContinue = Boolean(resumeTaskEl);

                if (resumeTaskEl) {
                    currentTaskName = (resumeTaskEl.innerText || '').split('\n').slice(0, 2).join('_');
                    await countdownWait(stepWait(), "Reprise", "Ouverture tâche en cours dans");
                    if (!isRunning) return;
                    // NOUVEAU : clic sur le vrai bouton "Continuer" s'il existe
                    const contBtn = [...resumeTaskEl.querySelectorAll('button, a, [role="button"]')]
                        .find(b => /continuer/i.test((b.innerText || '').trim()));
                    (contBtn || resumeTaskEl).click();
                } else {
                    validTasksList.sort((a, b) => b.places - a.places);
                    validTask = validTasksList[0].element;
                    currentTaskName = validTasksList[0].taskId;

                    await countdownWait(stepWait(), "Ouvrir", "Ouverture Abonnement IG dans");
                    if (!isRunning) return;
                    validTask.click();
                }

                await countdownWait(randInt(350, 550), "Ouverture", "Chargement fenêtre");

                if (await handleReturnToListViaX()) {
                    isTaskBusy = false;
                    await countdownWait(fullPlacesWait(), "Retour", "Retour liste dans");
                    continue;
                }

                if (!isInstagramFollowModalOpen()) {
                    setStep("Annulé", "Pas Abonnement IG -> Fermeture X");
                    closeModalWithX();
                    isTaskBusy = false;
                    await countdownWait(stepWait(), "Retour", "Retour liste dans");
                    continue;
                }

                // ── ÉTAPE 1 : clic sur COMMENCER ──
                // NOUVEAU : en reprise (Continuer), on saute Commencer
                const startBtnPresent = isProcessingContinue ? null : findStartButton();
                if (startBtnPresent) {
                    setStep("Start...", "Vérification & clic Commencer");
                    const started = await waitAndClickStartButton(7000);
                    if (started === 'FULL' || started === 'WRONG_TASK') {
                        closeModalWithX();
                        isTaskBusy = false;
                        await countdownWait(fullPlacesWait(), "Retour", "Retour liste dans");
                        continue;
                    }
                    if (started) {
                        const inProgress = await waitForTaskInProgress(15000);
                        if (inProgress === 'FULL') {
                            closeModalWithX();
                            isTaskBusy = false;
                            await countdownWait(fullPlacesWait(), "Retour", "Retour liste dans");
                            continue;
                        }
                        if (!inProgress) {
                            setStep("Timeout", "Tâche jamais 'en cours' -> retour liste");
                            markTaskAsFailed(currentTaskName);
                            closeModalWithX();
                            isTaskBusy = false;
                            await countdownWait(stepWait(), "Retour", "Retour liste dans");
                            continue;
                        }
                        await countdownWait(randInt(300, 600), "Lien", "Clic Ouvrir profil dans");
                    }
                }

                if (await handleReturnToListViaX()) {
                    isTaskBusy = false;
                    await countdownWait(fullPlacesWait(), "Retour", "Retour liste dans");
                    continue;
                }

                setStep("Lien IG", "Recherche du lien Instagram");
                // NOUVEAU : en reprise (Continuer), pas de réouverture d'Instagram -> Vérifier directement
                if (isProcessingContinue) setStep("Reprise", "Tâche en cours -> Vérifier directement");
                const actionLink = isProcessingContinue ? null : await waitForInstagramLink(18, 120);
                if (isPlacesFull()) {
                    closeModalWithX();
                    isTaskBusy = false;
                    await countdownWait(fullPlacesWait(), "Retour", "Retour liste dans");
                    continue;
                }

                // ── ÉTAPE 2 : clic sur OUVRIR LE PROFIL ──
                // ── ÉTAPE 3 : l'onglet IG attend 14s, clique S'abonner, puis se ferme ──
                // ── ÉTAPE 4 : après fermeture, attendre 5s ──
                let instagramOpened = false;
                if (actionLink && actionLink.href) {
                    setStep("Ouvrir IG", "Clic sur Ouvrir le profil...");
                    const igTab = clickOpenProfile(actionLink);
                    instagramOpened = true;

                    await waitForInstagramTabClose(igTab, IG_TAB_MAX_WAIT);
                    if (!isRunning) return;

                    await countdownWait(AFTER_TAB_CLOSE_WAIT, "Confirme", "Clic Confirmer dans");
                    if (!isRunning) return;
                }

                if (await handleReturnToListViaX()) {
                    isTaskBusy = false;
                    await countdownWait(fullPlacesWait(), "Retour", "Retour liste dans");
                    continue;
                }

                // ── ÉTAPE 5 : clic sur CONFIRMER (Vérifier) immédiatement après les 5s ──
                // ── ÉTAPE 5b (secours) : si "Vérifier" absent mais "Tâche en cours" + "Continuer" affichés
                //    -> clic sur Continuer, puis Vérifier ──
                // NOUVEAU : en reprise, petit délai avant de cliquer sur Vérifier
                setStep("Vérif", "Clic sur Confirmer");
                if (instagramOpened) await clickContinueIfVerifyMissing(1500);
                if (!isRunning) return;
                let verifyClicked = await clickVerifyWhenReady(5000, isProcessingContinue);
                if (verifyClicked === 'FULL') {
                    closeModalWithX();
                    isTaskBusy = false;
                    await countdownWait(fullPlacesWait(), "Retour", "Retour liste dans");
                    continue;
                }

                let validated = false;
                let hardError = false;

                setStep("Contrôle", "Vérification du résultat");
                for (let attempt = 0; attempt < 2; attempt++) {
                    if (!verifyClicked) break;

                    for (let i = 0; i < 7; i++) {
                        await sleep(220);
                        if (isPlacesFull()) {
                            verifyClicked = 'FULL';
                            break;
                        }
                        if (isTaskInVerificationState()) {
                            validated = true;
                            break;
                        }
                        const latestBal = readBalance();
                        if (latestBal > currentBalance) {
                            validated = true;
                            currentBalance = latestBal;
                            break;
                        }
                        const err = document.querySelector('[class*="error"], .toast');
                        if (err && /erreur|échec|fail|annul|invalid|non détect/i.test(err.innerText)) {
                            hardError = true;
                            break;
                        }
                    }

                    if (verifyClicked === 'FULL' || validated || hardError) break;

                    const btnAfter = findVerifyButton();
                    const cdAfter = getCountdownMs(btnAfter);
                    if (hasTooFastWarning() || cdAfter > 0 || (btnAfter && /revérifi|vérifier mon abonnement/i.test(btnAfter.innerText || ''))) {
                        await countdownWait(Math.max(cdAfter, verifyWait()), "Revérif", "Attente revérification dans");
                        verifyClicked = await clickVerifyWhenReady(5000);
                        if (verifyClicked === 'FULL') break;
                    } else {
                        break;
                    }
                }

                if (verifyClicked === 'FULL') {
                    closeModalWithX();
                    isTaskBusy = false;
                    await countdownWait(fullPlacesWait(), "Retour", "Retour liste dans");
                    continue;
                }

                const errorMsg = document.querySelector('[class*="error"], .toast');
                const isError = hardError
                    || (!validated && errorMsg && /erreur|échec|fail|annul|invalid|non détect/i.test(errorMsg.innerText))
                    || (!verifyClicked && instagramOpened && !isTaskInVerificationState());

                if (!instagramOpened && !isProcessingContinue) {
                    markTaskAsFailed(currentTaskName);
                } else if (isError) {
                    markTaskAsFailed(currentTaskName);
                } else {
                    tasksDone++;
                    const newBalance = readBalance();
                    if (newBalance > currentBalance) {
                        currentBalance = newBalance;
                    }
                    recordBalancePoint(currentBalance);
                    saveStats();
                }

                await countdownWait(randInt(300, 500), "Fermer X", "Fermeture dans");
                closeModalWithX();
                cleanDOM();

                isTaskBusy = false;

                if (Date.now() - cycleStartedAt > STEP_WATCHDOG_MS) {
                    setStep("Reset", "Sécurité watchdog -> liste");
                    await sleep(500);
                }

                await countdownWait(nextTaskWait(), "Liste", "Prochaine tâche IG dans");
            }
        }

        // ═══════════════════════════════════════════════
        // INTERFACE (HUD) - THÈME BLEU (JAIRA IG BOT)
        // ═══════════════════════════════════════════════
        function buildUI() {
            const style = document.createElement('style');
            style.textContent = `
                #hud-panel {
                    position: fixed;
                    top: 110px;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 92vw;
                    max-width: 390px;
                    background: linear-gradient(165deg, #151820 0%, #07080b 100%);
                    border: 1px solid rgba(240, 90, 26, 0.55);
                    border-radius: 14px;
                    padding: 8px 10px;
                    font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
                    color: #f4f5f8;
                    z-index: 99999;
                    box-shadow: 0 8px 24px rgba(240, 90, 26, 0.28), 0 8px 24px rgba(0, 0, 0, 0.8);
                    font-size: 11px;
                    touch-action: none;
                    user-select: none;
                }

                #hud-panel.dragging {
                    transform: none;
                }

                #hud-panel.minimized {
                    width: auto;
                    max-width: none;
                    padding: 5px 9px;
                }
                #hud-panel.minimized .hud-body {
                    display: none;
                }

                .hud-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 6px;
                    margin-bottom: 6px;
                    cursor: grab;
                    touch-action: none;
                }
                #hud-panel.minimized .hud-header {
                    margin-bottom: 0;
                }

                .hud-drag-grip {
                    color: #7f8594;
                    font-size: 11px;
                    letter-spacing: -2px;
                    line-height: 1;
                }

                .hud-brand {
                    display: flex;
                    align-items: center;
                    gap: 5px;
                }

                .hud-logo {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    width: 18px;
                    height: 18px;
                    border-radius: 5px;
                    background: linear-gradient(135deg, #ff8a3d 0%, #f05a1a 48%, #dc2626 100%);
                    color: #ffffff;
                    font-size: 8px;
                    font-weight: 900;
                    letter-spacing: 0.2px;
                    box-shadow: 0 0 8px rgba(240, 90, 26, 0.55);
                }

                .hud-title {
                    font-weight: 800;
                    font-size: 11px;
                    letter-spacing: 0.6px;
                    background: linear-gradient(90deg, #ff8a3d, #f05a1a 55%, #fb923c);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    text-transform: uppercase;
                }

                .hud-status {
                    font-size: 9px;
                    font-weight: 700;
                    padding: 1px 6px;
                    border-radius: 999px;
                    text-transform: uppercase;
                }
                .hud-status.offline {
                    background: #151820;
                    border: 1px solid #2b303a;
                    color: #7f8594;
                }
                .hud-status.paused {
                    background: rgba(245, 158, 11, 0.15);
                    border: 1px solid #f59e0b;
                    color: #fbbf24;
                }
                .hud-status.active {
                    background: rgba(249, 115, 22, 0.16);
                    border: 1px solid #f05a1a;
                    color: #fb923c;
                    box-shadow: 0 0 8px rgba(240, 90, 26, 0.4);
                }

                #hud-minimize-btn {
                    background: #151820;
                    border: 1px solid rgba(249, 115, 22, 0.35);
                    color: #fb923c;
                    border-radius: 5px;
                    width: 20px;
                    height: 18px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    font-size: 11px;
                    padding: 0;
                    line-height: 1;
                }

                .hud-metrics-row {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 6px;
                    margin-bottom: 5px;
                }

                .hud-stats-inline {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    white-space: nowrap;
                    font-size: 11px;
                    font-weight: 700;
                }

                .hud-m-done { color: #fb923c; }
                .hud-m-fail { color: #fb7185; }
                .hud-m-rate { color: #fdba74; font-size: 10px; }
                .hud-m-bal  { color: #f4f5f8; }

                #balance-chart {
                    flex: 1;
                    min-width: 58px;
                    height: 22px;
                    background: #07080b;
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 4px;
                    display: block;
                }

                .hud-action {
                    font-size: 10px;
                    font-weight: 700;
                    color: #fb923c;
                    background: #151820;
                    border: 1px solid rgba(249, 115, 22, 0.3);
                    border-radius: 5px;
                    padding: 3px 7px;
                    min-width: 66px;
                    max-width: 86px;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    text-align: center;
                }

                .hud-step-bar {
                    font-size: 10px;
                    color: #adb3c0;
                    background: #0b0d12;
                    border: 1px solid rgba(255, 255, 255, 0.07);
                    border-radius: 5px;
                    padding: 3px 7px;
                    margin-bottom: 6px;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .hud-bottom-row {
                    display: flex;
                    align-items: stretch;
                    gap: 6px;
                }

                .hud-tools {
                    display: flex;
                    gap: 5px;
                    flex: 1.15;
                }

                .hud-tool-btn {
                    flex: 1;
                    height: 28px;
                    background: #151820;
                    border: 1px solid rgba(255, 255, 255, 0.11);
                    border-radius: 6px;
                    color: #fb923c;
                    font-size: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    padding: 0;
                }

                .hud-controls {
                    display: flex;
                    gap: 5px;
                    flex: 1;
                }

                #hud-btn {
                    flex: 1;
                    height: 28px;
                    background: linear-gradient(135deg, #ff8a3d 0%, #f05a1a 48%, #dc2626 100%);
                    color: #ffffff;
                    border: 1px solid rgba(255, 255, 255, 0.22);
                    border-radius: 6px;
                    font-family: inherit;
                    font-size: 11px;
                    font-weight: 800;
                    letter-spacing: 0.4px;
                    cursor: pointer;
                    text-transform: uppercase;
                    white-space: nowrap;
                    padding: 0 8px;
                    box-shadow: 0 0 10px rgba(240, 90, 26, 0.45);
                }
                #hud-btn.running {
                    background: #1d202a;
                    color: #fb923c;
                    border: 1px solid rgba(249, 115, 22, 0.35);
                    box-shadow: none;
                }

                #hud-pause-btn {
                    height: 28px;
                    padding: 0 8px;
                    background: #f59e0b;
                    color: #180a03;
                    border: 1px solid #fbbf24;
                    border-radius: 6px;
                    font-family: inherit;
                    font-size: 10px;
                    font-weight: 800;
                    cursor: pointer;
                    text-transform: uppercase;
                    display: none;
                }
                #hud-pause-btn.paused {
                    background: #fb923c;
                    color: #0b0d12;
                }
            `;
            document.head.appendChild(style);

            const panel = document.createElement('div');
            panel.id = 'hud-panel';
            panel.innerHTML = `
                <div class="hud-header" id="hud-drag-header">
                    <div class="hud-brand">
                        <span class="hud-drag-grip">⋮⋮</span>
                        <span class="hud-logo">PR</span>
                        <span class="hud-title">PR TEAM Bot</span>
                        <span class="hud-status offline" id="hud-status">OFF</span>
                    </div>
                    <button id="hud-minimize-btn" title="Réduire">□</button>
                </div>
                <div class="hud-body">
                    <div class="hud-metrics-row">
                        <div class="hud-stats-inline">
                            <span class="hud-m-done">⚑ <span id="hud-tasks">0</span></span>
                            <span class="hud-m-fail">♥ <span id="hud-failed">0</span></span>
                            <span class="hud-m-rate"><span id="hud-gainh">$0.00</span>/h</span>
                            <span class="hud-m-bal">◈ <span id="hud-balance">$0.00</span></span>
                        </div>
                        <canvas id="balance-chart" width="76" height="22"></canvas>
                        <div class="hud-action" id="hud-action">Idle</div>
                    </div>
                    <div class="hud-step-bar" id="hud-step-detail">En attente de démarrage</div>
                    <div class="hud-step-bar" id="hud-timers" style="white-space:pre-line"></div>
                    <div class="hud-bottom-row">
                        <div class="hud-tools">
                            <button class="hud-tool-btn" id="hud-export-btn" title="Exporter CSV">⤓</button>
                            <button class="hud-tool-btn" id="hud-reset-btn" title="Réinitialiser">✎</button>
                        </div>
                        <div class="hud-controls">
                            <button id="hud-btn">▶ START</button>
                            <button id="hud-pause-btn">PAUSE</button>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(panel);

            const header = document.getElementById('hud-drag-header');
            let isDragging = false, dragOffsetX = 0, dragOffsetY = 0;
            const savedPos = localStorage.getItem('hudPosition');
            if (savedPos) {
                try {
                    const pos = JSON.parse(savedPos);
                    panel.classList.add('dragging');
                    panel.style.left = pos.x + 'px';
                    panel.style.top = pos.y + 'px';
                } catch (e) {}
            }

            const startDrag = (x, y) => {
                isDragging = true;
                panel.classList.add('dragging');
                const rect = panel.getBoundingClientRect();
                panel.style.left = rect.left + 'px';
                panel.style.top = rect.top + 'px';
                dragOffsetX = x - rect.left;
                dragOffsetY = y - rect.top;
            };
            const moveDrag = (x, y) => {
                if (!isDragging) return;
                panel.style.left = Math.max(0, Math.min(x - dragOffsetX, window.innerWidth - panel.offsetWidth)) + 'px';
                panel.style.top = Math.max(0, Math.min(y - dragOffsetY, window.innerHeight - panel.offsetHeight)) + 'px';
            };
            const endDrag = () => {
                if (!isDragging) return;
                isDragging = false;
                const rect = panel.getBoundingClientRect();
                localStorage.setItem('hudPosition', JSON.stringify({ x: Math.round(rect.left), y: Math.round(rect.top) }));
            };

            header.addEventListener('mousedown', (e) => { if (e.target.id !== 'hud-minimize-btn') startDrag(e.clientX, e.clientY); });
            document.addEventListener('mousemove', (e) => moveDrag(e.clientX, e.clientY));
            document.addEventListener('mouseup', endDrag);
            header.addEventListener('touchstart', (e) => { if (e.target.id !== 'hud-minimize-btn') startDrag(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
            document.addEventListener('touchmove', (e) => { if (isDragging) { moveDrag(e.touches[0].clientX, e.touches[0].clientY); e.preventDefault(); } }, { passive: false });
            document.addEventListener('touchend', endDrag);

            document.getElementById('hud-minimize-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                panel.classList.toggle('minimized');
                e.target.textContent = panel.classList.contains('minimized') ? '_' : '□';
            });

            const canvas = document.getElementById('balance-chart');
            const ctx = canvas.getContext('2d');
            let needsDraw = true;

            function drawChart() {
                if (!needsDraw) return;
                needsDraw = false;
                const W = canvas.width, H = canvas.height;
                ctx.clearRect(0, 0, W, H);

                if (balanceHistory.length < 2) return;

                const values = balanceHistory.map(d => d.v);
                const min = Math.min(...values) * 0.99, max = Math.max(...values) * 1.01 || 0.01;
                const range = max - min || 0.001;
                const points = balanceHistory.map((d, i) => ({
                    x: (i / (balanceHistory.length - 1)) * (W - 4) + 2,
                    y: H - ((d.v - min) / range) * (H - 6) - 3
                }));

                ctx.strokeStyle = '#f05a1a';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
                ctx.stroke();
            }

            window.updateHUD = function() {
                document.getElementById('hud-tasks').textContent = tasksDone;
                document.getElementById('hud-failed').textContent = tasksFailed;
                document.getElementById('hud-balance').textContent = '$' + currentBalance.toFixed(2);
                document.getElementById('hud-action').textContent = currentAction;
                const detailEl = document.getElementById('hud-step-detail');
                if (detailEl) detailEl.textContent = currentStepDetail;
                document.getElementById('hud-gainh').textContent = '$' + getGainPerHour().toFixed(2);

                const status = document.getElementById('hud-status');
                if (isPaused) { status.textContent = 'PAUSE'; status.className = 'hud-status paused'; }
                else if (isRunning) { status.textContent = 'ACTIF'; status.className = 'hud-status active'; }
                else { status.textContent = 'OFF'; status.className = 'hud-status offline'; }

                needsDraw = true;
                requestAnimationFrame(drawChart);
            };

            // Minuteurs en direct : étape / tâche / refresh + historique des étapes
            setInterval(() => {
                const el = document.getElementById('hud-timers');
                if (!el) return;
                const s = ((Date.now() - stepStartedAt) / 1000).toFixed(1);
                const t = taskStartedAt ? Math.floor((Date.now() - taskStartedAt) / 1000) : 0;
                const r = Math.max(0, Math.ceil((AUTO_REFRESH_MS - (Date.now() - refreshTimerStartedAt)) / 1000));
                const log = stepLog.slice(-4).map(x => `${x.name} ${(x.ms / 1000).toFixed(1)}s`).join(' › ');
                el.textContent = `⏱ étape ${s}s · tâche ${t}s · refresh ${r}s` + (log ? `\n${log}` : '');
            }, 200);

            document.getElementById('hud-export-btn').addEventListener('click', () => {
                const csv = 'time,balance\n' + balanceHistory.map(d => `${new Date(d.t).toISOString()},${d.v}`).join('\n');
                const blob = new Blob([csv], { type: 'text/csv' });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = `jaira-ig-bot-${Date.now()}.csv`;
                a.click();
            });

            document.getElementById('hud-reset-btn').addEventListener('click', () => {
                if (confirm("Réinitialiser toutes les données ?")) {
                    ['botTurbo', 'botTasksDoneTotal', 'botTasksFailedTotal', 'botBalanceHistory', 'failedTasks', 'hudPosition', 'botAutoRestart', 'botAutoRestartPaused']
                        .forEach(k => localStorage.removeItem(k));
                    location.reload();
                }
            });

            const btn = document.getElementById('hud-btn');
            const pauseBtn = document.getElementById('hud-pause-btn');

            btn.addEventListener('click', () => {
                if (!isRunning) {
                    isRunning = true; isPaused = false; isTaskBusy = false;
                    refreshTimerStartedAt = Date.now();
                    btn.innerHTML = '■ STOP'; btn.classList.add('running');
                    pauseBtn.style.display = 'inline-block'; pauseBtn.textContent = 'PAUSE'; pauseBtn.classList.remove('paused');
                    updateHUD(); runBotLoop();
                } else {
                    isRunning = false; isPaused = false; isTaskBusy = false;
                    localStorage.removeItem('botAutoRestart');
                    localStorage.removeItem('botAutoRestartPaused');
                    btn.innerHTML = '▶ START'; btn.classList.remove('running');
                    pauseBtn.style.display = 'none';
                    updateHUD();
                }
            });

            pauseBtn.addEventListener('click', () => {
                if (!isRunning) return;
                isPaused = !isPaused;
                pauseBtn.textContent = isPaused ? 'GO' : 'PAUSE';
                pauseBtn.classList.toggle('paused', isPaused);
                updateHUD();
            });

            // ─── Pont PR Work : statut en direct vers l'app + commandes depuis l'onglet Bot ───
            function postBridgeStatus() {
                try {
                    document.title = (isRunning ? (isPaused ? '⏸ ' : '● ') : '○ ') + 'PR TEAM Bot · pr.social';
                    if (!window.opener || window.opener.closed) return;
                    window.opener.postMessage({
                        source: 'prteam-bot',
                        type: 'status',
                        running: isRunning,
                        paused: isPaused,
                        action: currentAction,
                        detail: currentStepDetail,
                        tasksDone: tasksDone,
                        tasksFailed: tasksFailed,
                        balance: currentBalance,
                        at: Date.now()
                    }, '*');
                } catch (e) {}
            }

            function applyBridgeCommand(command) {
                if (command === 'start' && !isRunning) btn.click();
                else if (command === 'stop' && isRunning) btn.click();
                else if (command === 'pause' && isRunning) pauseBtn.click();
            }

            window.addEventListener('message', (event) => {
                const data = event.data;
                if (!data || data.source !== 'prteam-app' || data.type !== 'command') return;
                applyBridgeCommand(data.command);
            });

            setInterval(postBridgeStatus, 600);
            postBridgeStatus();

            // Commande passée par l'URL depuis l'app : https://pr.social/tasks#prteam-run
            const hashCommand = (location.hash || '').toLowerCase();
            if (hashCommand.includes('prteam-run')) {
                setTimeout(() => { if (!isRunning) applyBridgeCommand('start'); }, 1600);
            } else if (hashCommand.includes('prteam-stop')) {
                setTimeout(() => { if (isRunning) applyBridgeCommand('stop'); }, 700);
            } else if (hashCommand.includes('prteam-pause')) {
                setTimeout(() => { if (isRunning) applyBridgeCommand('pause'); }, 700);
            }

            setTimeout(() => {
                currentBalance = readBalance();
                sessionStartBalance = currentBalance;
                recordBalancePoint(currentBalance);
                updateHUD();

                if (localStorage.getItem('botAutoRestart') === 'true') {
                    const startPaused = localStorage.getItem('botAutoRestartPaused') === 'true';
                    localStorage.removeItem('botAutoRestart');
                    localStorage.removeItem('botAutoRestartPaused');
                    setTimeout(() => {
                        if (btn) btn.click();
                        if (startPaused && pauseBtn) pauseBtn.click();
                    }, 1000);
                } else {
                    // NOUVEAU : après actualisation, si "Tâche en cours" (Abonnement IG) + "Continuer"
                    // -> lancement automatique du bot (reprise : Continuer -> Vérifier)
                    let resumeTries = 0;
                    const resumeWatcher = setInterval(() => {
                        if (isRunning) { clearInterval(resumeWatcher); return; }
                        const hasResume = /tâche en cours[\s\S]{0,120}abonnement sur instagram/i.test(document.body.innerText || '')
                            && [...document.querySelectorAll('button, a, [role="button"]')]
                                .some(b => !b.closest('#hud-panel') && /^continuer$/i.test((b.innerText || '').trim()));
                        if (hasResume) {
                            clearInterval(resumeWatcher);
                            if (btn) btn.click();
                            return;
                        }
                        if (++resumeTries >= 16) clearInterval(resumeWatcher);
                    }, 500);
                }
            }, 1200);
        }

        window.addEventListener('load', () => setTimeout(buildUI, 500));
    }

})();
