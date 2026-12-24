// ==UserScript==
// @name         IdleRPGMU Auto Clicker (v8.8 RU/EU)
// @name:ru      IdleRPGMU Автокликер (v8.8 RU/EU)
// @namespace    http://tampermonkey.net/
// @version      8.8
// @description  Classic hunt, automatic maps, Online Chest, Mining, pet, rewards and Adventure
// @description:ru  Классическая охота, карты, Online Chest, Mining, питомец и Adventure
// @author       You
// @match        https://idlerpgmu.com/game*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function() {
    'use strict';

    // ==========================================
    // 0. ЛОКАЛИЗАЦИЯ / LOCALIZATION
    // ==========================================
    const TRANSLATIONS = {
        ru: {
            title: '🤖 Автокликер', level: 'Уровень', stage: 'Этап', map: '🗺️ Карта', loading: 'загрузка...',
            autoEvents: '🎫 Авто-ивенты', petFeed: '🐾 Кормление',
            petEvolve: '🧬 Эволюция', petLevel: 'Уровень', apples: '🍎 Яблоки', dailyClaim: '🎁 Награда',
            dailyLeft: 'Осталось', dailyReady: 'ГОТОВО', mining: '⛏️ Mining (6ч)', resource: 'Ресурс',
            left: 'Осталось', status: 'Статус', on: 'ВКЛ', off: 'ВЫКЛ', waiting: 'ОЖИДАНИЕ',
            reset: 'СБРОС', resetCd: 'СБРОС (КД)', noTabs: 'нет вкладок',
            miningOff: 'ВЫКЛ', reg: 'РЕГ', claim: 'ЗАБРАТЬ', continueEvt: 'ПРОДОЛЖИТЬ', hunt: 'ОХОТА',
            later: 'позже', waitBtn: 'ждём кнопку', expApplied: 'EXP начислен', feeding: 'КОРМЛЕНИЕ',
            dailyClaiming: 'НАГРАДА', evolving: 'ЭВОЛЮЦИЯ', toMining: '→ Mining', onMining: 'на Mining',
            collect: 'СБОР', choice: 'выбор', start: 'СТАРТ', toHunt: '→ Охота', ready: '✓ готово',
            unavailable: 'недоступен', alreadyMining: 'уже копает', syncAgo: 'синк {n}м назад',
            langSwitch: 'Переключить язык', openPet: 'ОТКРЫТИЕ ПИТОМЦА',
            adventure: '⚔️ Adventure', adventureFloor: 'Фармить этаж', adventureFlawless: 'Повторять без потерь',
            adventureChallenges: 'Dungeon + Boss ежедневно', adventureAttempts: 'Попыток за день', adventureTier: 'Макс. сложность',
            adventureChance: 'Мин. шанс победы', adventureMode: 'режим Adventure',
            adventureClimb: 'подъём к этажу {n}', adventureHold: 'фарм этажа {n}',
            adventurePerfect: 'без потерь: этаж {n}', adventureChallenge: 'испытание {name}',
            adventureLowChance: 'шанс ниже порога', adventurePaused: 'ручное окно',
            petDaily: 'Питомец', weekDaily: '7 дней', incubating: 'Инкубация', mastered: 'макс. уровень',
            miningMode: 'Режим Mining', miningRotate: 'Ротация скриптом', miningBuiltIn: 'Продление игрой',
            miningBuiltInHint: 'Включи Renew every 6 hours в Idle dashboard → Mining', miningTab: 'MINING',
            dropsWarning: 'Потеряно предметов: {n}', dropsChecking: 'Проверка добычи', dropsClear: 'Скрыть',
            autoMap: 'Новая карта автоматически', collapse: 'Свернуть панель', expand: 'Развернуть панель',
            onlineChest: '🎁 Online Chest', chestLimit: 'Лимит 5/5', chestClaiming: 'СУНДУК: забираю',
            chestOpening: 'СУНДУК: открываю', chestWaiting: 'СУНДУК: ожидание'
        },
        en: {
            title: '🤖 AutoClicker', level: 'Level', stage: 'Stage', map: '🗺️ Map', loading: 'loading...',
            autoEvents: '🎫 Auto Events', petFeed: '🐾 Feed Pet',
            petEvolve: '🧬 Evolve', petLevel: 'Level', apples: '🍎 Apples', dailyClaim: '🎁 Daily',
            dailyLeft: 'Time left', dailyReady: 'READY', mining: '⛏️ Mining (6h)', resource: 'Resource',
            left: 'Left', status: 'Status', on: 'ON', off: 'OFF', waiting: 'WAITING',
            reset: 'RESET', resetCd: 'RESET (CD)', noTabs: 'no tabs',
            miningOff: 'OFF', reg: 'REG', claim: 'CLAIM', continueEvt: 'CONTINUE', hunt: 'HUNT',
            later: 'later', waitBtn: 'waiting button', expApplied: 'EXP applied', feeding: 'FEEDING',
            dailyClaiming: 'DAILY', evolving: 'EVOLVING', toMining: '→ Mining', onMining: 'on Mining',
            collect: 'COLLECT', choice: 'select', start: 'START', toHunt: '→ Hunting', ready: '✓ done',
            unavailable: 'unavailable', alreadyMining: 'already mining', syncAgo: 'sync {n}m ago',
            langSwitch: 'Switch language', openPet: 'OPEN PET',
            adventure: '⚔️ Adventure', adventureFloor: 'Farm floor', adventureFlawless: 'Replay for flawless',
            adventureChallenges: 'Daily Dungeon + Boss', adventureAttempts: 'Attempts per day', adventureTier: 'Max tier',
            adventureChance: 'Min. win chance', adventureMode: 'Adventure mode',
            adventureClimb: 'climb to floor {n}', adventureHold: 'farm floor {n}',
            adventurePerfect: 'flawless: floor {n}', adventureChallenge: 'challenge {name}',
            adventureLowChance: 'chance below threshold', adventurePaused: 'manual panel',
            petDaily: 'Pet', weekDaily: '7-day', incubating: 'Incubating', mastered: 'max level',
            miningMode: 'Mining mode', miningRotate: 'Script rotation', miningBuiltIn: 'Game renewal',
            miningBuiltInHint: 'Enable Renew every 6 hours in Idle dashboard → Mining', miningTab: 'MINING',
            dropsWarning: 'Items lost: {n}', dropsChecking: 'Checking drops', dropsClear: 'Dismiss',
            autoMap: 'Auto next map', collapse: 'Collapse panel', expand: 'Expand panel',
            onlineChest: '🎁 Online Chest', chestLimit: 'Limit 5/5', chestClaiming: 'CHEST: claiming',
            chestOpening: 'CHEST: opening', chestWaiting: 'CHEST: waiting'
        }
    };

    function detectDefaultLang() {
        const saved = localStorage.getItem('idleRPGMU_lang');
        if (saved && TRANSLATIONS[saved]) return saved;
        const nav = (navigator.language || 'en').toLowerCase();
        return (nav.startsWith('ru') || nav.startsWith('uk') || nav.startsWith('be') || nav.startsWith('kk')) ? 'ru' : 'en';
    }

    let currentLang = detectDefaultLang();

    function t(key, params) {
        let str = (TRANSLATIONS[currentLang] && TRANSLATIONS[currentLang][key]) || TRANSLATIONS.en[key] || key;
        if (params) {
            Object.keys(params).forEach(k => {
                str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), params[k]);
            });
        }
        return str;
    }

    // ==========================================
    // 1. СЕЛЕКТОРЫ / SELECTORS
    // ==========================================
    const SELECTOR_RESET = '.reset.character-reset';
    const SELECTOR_LEVEL = '.player-strip .identity span, .character-card .character-head span';
    const SELECTOR_MINING_PRIMARY = '.Mining-module__RSe5Oa__primaryAction';
    const SELECTOR_MINING_TIMER = '.Mining-module__RSe5Oa__timer';
    const SELECTOR_EVENT_MODAL = '.modal-backdrop section[role="dialog"]';
    const SELECTOR_MAP_DIALOG = 'dialog[aria-label="Maps"], dialog[aria-label="Карты"], [role="dialog"][aria-label="Maps"], [role="dialog"][aria-label="Карты"]';
    const SELECTOR_MAP_LAUNCHER = 'button[aria-label="Maps"], button[aria-label="Карты"]';
    const SELECTOR_DAILY_V2_ENTRY = 'button[class*="DailyRewardV2-module__"][class*="__entry"]';
    const SELECTOR_DAILY_V2_DIALOG = '[class*="DailyRewardV2-module__"][class*="__dialog"]';
    const SELECTOR_EVENT_REWARDS_ENTRY = 'button[class*="EventRewards-module__"][class*="__entry"]';
    const SELECTOR_EVENT_REWARDS_DIALOG = '[class*="EventRewards-module__"][class*="__modal"]';
    const SELECTOR_CHEST_ENTRY = 'button.online-chest-button';
    const SELECTOR_CHEST_DIALOG = '.modal-backdrop[role="dialog"][aria-labelledby="online-chest-title"]';
    const SELECTOR_TICKETS = '.MiningResourceSummary-module__W8RoJG__miningResource';
    
    const SELECTOR_PET_FEED = 'button.Pets-module__wel0pa__feed';
    const SELECTOR_PET_BALANCE = '.Pets-module__wel0pa__feedBalance';
    const SELECTOR_DAILY_SECTION = '.Pets-module__wel0pa__claimDaily';
    const SELECTOR_PET_IDENTITY = '.Pets-module__wel0pa__identity span';
    const SELECTOR_PET_INCUBATION = '.Pets-module__wel0pa__incubationClock';
    const SELECTOR_PET_EVOLUTION = '.Pets-module__wel0pa__evolution';
    
    const SELECTOR_PET_COMPANION = 'button.Pets-module__wel0pa__companion';
    const SELECTOR_PET_PANEL = '.Pets-module__wel0pa__identity, .Pets-module__wel0pa__feedBalance';
    const SELECTOR_PET_CLOSE = '.Pets-module__wel0pa__modalClose, button[aria-label="Close Pet panel"]';
    const SELECTOR_ADVENTURE_ROOT = '[class*="Adventure-module__"][class*="__root"]';
    const SELECTOR_ADVENTURE_PANEL = 'dialog[class*="Adventure-module__"][class*="__panel"]';
    const SELECTOR_IDLE_MODAL = 'dialog[class*="IdlePanel-module__"][class*="__modal"]';
    const SELECTOR_IDLE_LAUNCHER = 'button[class*="IdlePanel-module__"][class*="__launcher"]';

    const MINING_RESOURCES = [
        { tone: 'chaos', label: 'Chaos' }, { tone: 'blood', label: 'BC' },
        { tone: 'devil', label: 'DS' }, { tone: 'creation', label: 'Creation' },
        { tone: 'life', label: 'Life' }, { tone: 'boss', label: 'Boss' }
    ];

    // ==========================================
    // 2. НАСТРОЙКИ / SETTINGS
    // ==========================================
    const CLICK_INTERVAL = 1000;
    const RESET_COOLDOWN = 5000;
    const MINING_CYCLE_MS = 6 * 60 * 60 * 1000;
    const MINING_SYNC_INTERVAL_MS = 30 * 60 * 1000;
    const PET_CHECK_INTERVAL = 30 * 60 * 1000; // 30 МИНУТ
    const ADVENTURE_CHALLENGE_CHECK_MS = 10 * 60 * 1000;
    const DROP_SCAN_INTERVAL_MS = 30 * 60 * 1000;

    // ==========================================
    // 3. СОСТОЯНИЕ / STATE
    // ==========================================
    let isEnabled           = localStorage.getItem('idleRPGMU_auto_enabled')   !== 'false';
    let isAutoMapEnabled = localStorage.getItem('idleRPGMU_auto_map') !== 'false';
    let isPanelCollapsed = localStorage.getItem('idleRPGMU_panel_collapsed') === 'true';
    let isMiningEnabled     = localStorage.getItem('idleRPGMU_mining_enabled') !== 'false';
    let miningControlMode = localStorage.getItem('idleRPGMU_mining_mode') === 'built-in' ? 'built-in' : 'rotate';
    let isEventAutoEnabled  = localStorage.getItem('idleRPGMU_event_enabled')  !== 'false';
    let isChestEnabled = localStorage.getItem('idleRPGMU_chest_enabled') !== 'false';
    let isPetFeedEnabled    = localStorage.getItem('idleRPGMU_pet_feed_enabled') !== 'false';
    let isDailyClaimEnabled = localStorage.getItem('idleRPGMU_daily_enabled')  !== 'false';
    let isEvolveEnabled     = localStorage.getItem('idleRPGMU_evolve_enabled') !== 'false';
    let isAdventureEnabled = localStorage.getItem('idleRPGMU_adventure_enabled') !== 'false';
    let isFlawlessEnabled = localStorage.getItem('idleRPGMU_adventure_flawless') === 'true';
    let isAdventureChallengesEnabled = localStorage.getItem('idleRPGMU_adventure_challenges') === 'true';
    let adventureFarmFloor = Math.min(20, Math.max(1, Number(localStorage.getItem('idleRPGMU_adventure_floor')) || 20));
    let adventureMaxAttempts = Math.min(3, Math.max(1, Number(localStorage.getItem('idleRPGMU_adventure_attempts')) || 1));
    let adventureMaxTier = Math.min(20, Math.max(1, Number(localStorage.getItem('idleRPGMU_adventure_tier')) || 1));
    let adventureMinChance = Math.min(100, Math.max(0, Number(localStorage.getItem('idleRPGMU_adventure_chance') ?? '100')));
    let adventurePanelOwned = false, adventureLastAction = 0, adventureLastChallengeCheck = 0;
    let lastResetTime = 0;
    let mapDialogOwned = false, mapDiscovered = false, mapLastOpenAttempt = 0;
    let dailyV2Owned = false, dailyV2LastCheck = 0;
    let eventRewardsOwned = false, eventRewardsLastCheck = 0;
    let chestOwned = false, chestOpenedAt = 0, chestLastClaimAt = 0, chestLimitRecheckAt = 0;
    let dropScanOwned = false, dropScanStarted = 0, dropLastCheck = 0;
    let dropAlertCount = Number(localStorage.getItem('idleRPGMU_drop_alert')) || 0;

    let miningIndex = parseInt(localStorage.getItem('idleRPGMU_mining_index') || '0', 10);
    let miningStartedAt = parseInt(localStorage.getItem('idleRPGMU_mining_started') || '0', 10);
    let miningLastSyncAt = parseInt(localStorage.getItem('idleRPGMU_mining_sync') || '0', 10);
    let miningCycleStep = 0;
    let miningMode = null;
    let miningContinuous = localStorage.getItem('idleRPGMU_mining_continuous') === 'true';
    let eventClaimStep = 0;
    
    // Синхронизация таймеров
    let dailyFinishTime = parseInt(localStorage.getItem('idleRPGMU_daily_finish') || '0', 10);
    let dailyV2FinishTime = parseInt(localStorage.getItem('idleRPGMU_daily_v2_finish') || '0', 10);
    let lastDailyParse = 0;
    let evolveFinishTime = parseInt(localStorage.getItem('idleRPGMU_evolve_finish') || '0', 10);
    let lastEvolveParse = 0;
    
    // Кэш питомца
    let cachedPetLevel = localStorage.getItem('idleRPGMU_pet_lvl') || '?';
    let cachedPetApples = localStorage.getItem('idleRPGMU_pet_apples') || '... / ...';

    let petPanelAutoOpened = false;
    let petPanelCooldown = 0;
    let petOpenTime = 0;

    // ==========================================
    // 4. ПАНЕЛЬ / PANEL
    // ==========================================
    function createUI() {
        const existing = document.getElementById('idle-auto-panel');
        if (existing) existing.remove();

        const panel = document.createElement('div');
        panel.id = 'idle-auto-panel';
        panel.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:6px;">
                <strong style="font-size:14px;">${t('title')}</strong>
                <div style="display:flex;gap:4px;">
                    <button id="lang-toggle-btn" title="${t('langSwitch')}" style="padding:3px 8px;cursor:pointer;border:none;border-radius:4px;font-weight:bold;font-size:11px;background:#555;color:#fff;">${currentLang.toUpperCase()}</button>
                    <button id="auto-toggle-btn" style="padding:4px 10px;cursor:pointer;border:none;border-radius:4px;font-weight:bold;">ON</button>
                    <button id="panel-collapse-btn" type="button" aria-controls="auto-panel-content" aria-expanded="${!isPanelCollapsed}" title="${t(isPanelCollapsed ? 'expand' : 'collapse')}" style="padding:3px 8px;cursor:pointer;border:none;border-radius:4px;background:#555;color:#fff;font-weight:bold;">${isPanelCollapsed ? '+' : '−'}</button>
                </div>
            </div>
            <div id="auto-panel-content" style="display:${isPanelCollapsed ? 'none' : 'block'};">
            <div style="font-size:12px;margin-bottom:4px;">${t('level')}: <span id="auto-level" style="color:#4CAF50;font-weight:bold;">...</span></div>
            <div style="font-size:12px;margin-bottom:8px;">${t('stage')}: <span id="auto-stage" style="color:#FFC107;font-weight:bold;">...</span></div>

            <div style="border-top:1px solid #444;padding-top:8px;">
                <div style="font-size:12px;margin-bottom:4px;"><strong>${t('map')}</strong></div>
                <select id="map-select" style="width:100%;padding:4px;border-radius:4px;background:#222;color:#fff;border:1px solid #555;font-size:12px;">
                    <option value="">${t('loading')}</option>
                </select>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:5px;"><span style="font-size:11px;">${t('autoMap')}</span><button id="auto-map-toggle-btn" style="padding:3px 8px;cursor:pointer;border:none;border-radius:4px;font-weight:bold;font-size:11px;">ON</button></div>
            </div>

            <div style="border-top:1px solid #444;padding-top:8px;margin-top:8px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                    <strong style="font-size:12px;">${t('autoEvents')}</strong>
                    <button id="event-toggle-btn" style="padding:3px 8px;cursor:pointer;border:none;border-radius:4px;font-weight:bold;font-size:11px;">ON</button>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                    <strong style="font-size:12px;">${t('petFeed')}</strong>
                    <button id="pet-toggle-btn" style="padding:3px 8px;cursor:pointer;border:none;border-radius:4px;font-weight:bold;font-size:11px;">ON</button>
                </div>
                <div style="font-size:11px;margin-bottom:6px;">${t('apples')}: <span id="pet-apples" style="color:#9E9E9E;font-weight:bold;">${cachedPetApples}</span></div>

                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                    <strong style="font-size:12px;">${t('petEvolve')}</strong>
                    <button id="evolve-toggle-btn" style="padding:3px 8px;cursor:pointer;border:none;border-radius:4px;font-weight:bold;font-size:11px;">ON</button>
                </div>
                <div style="font-size:11px;margin-bottom:6px;display:flex;justify-content:space-between;">
                    <span>${t('petLevel')}: <span id="pet-lvl" style="color:#03A9F4;font-weight:bold;">${cachedPetLevel}</span></span>
                    <span id="evolve-status" style="color:#9E9E9E;font-weight:bold;">...</span>
                </div>

                <div style="display:flex;justify-content:space-between;align-items:center;">
                    <strong style="font-size:12px;">${t('dailyClaim')}</strong>
                    <button id="daily-toggle-btn" style="padding:3px 8px;cursor:pointer;border:none;border-radius:4px;font-weight:bold;font-size:11px;">ON</button>
                </div>
                <div style="font-size:11px;margin-top:3px;">${t('petDaily')}: <span id="daily-left" style="color:#9E9E9E;font-weight:bold;">...</span></div>
                <div style="font-size:11px;margin-top:3px;">${t('weekDaily')}: <span id="daily-v2-left" style="color:#9E9E9E;font-weight:bold;">...</span></div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:7px;">
                    <strong style="font-size:12px;">${t('onlineChest')}</strong>
                    <button id="chest-toggle-btn" style="padding:3px 8px;cursor:pointer;border:none;border-radius:4px;font-weight:bold;font-size:11px;">ON</button>
                </div>
                <div style="font-size:11px;margin-top:3px;">${t('status')}: <span id="chest-status" style="color:#9E9E9E;font-weight:bold;">...</span></div>
            </div>

            <div style="border-top:1px solid #444;padding-top:8px;margin-top:8px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                    <strong style="font-size:12px;">${t('mining')}</strong>
                    <button id="mining-toggle-btn" style="padding:3px 8px;cursor:pointer;border:none;border-radius:4px;font-weight:bold;font-size:11px;">ON</button>
                </div>
                <div style="font-size:11px;margin-bottom:3px;">${t('resource')}: <span id="mining-resource" style="color:#03A9F4;font-weight:bold;">...</span></div>
                <div style="font-size:11px;margin-bottom:3px;">${t('left')}: <span id="mining-left" style="color:#FF9800;font-weight:bold;">...</span></div>
                <div style="font-size:11px;">${t('status')}: <span id="mining-status" style="color:#9E9E9E;font-weight:bold;">...</span></div>
                <label style="display:flex;justify-content:space-between;align-items:center;margin-top:5px;font-size:11px;gap:8px;">${t('miningMode')}
                    <select id="mining-mode" style="background:#222;color:#fff;border:1px solid #555;border-radius:4px;padding:3px;">
                        <option value="rotate"${miningControlMode === 'rotate' ? ' selected' : ''}>${t('miningRotate')}</option>
                        <option value="built-in"${miningControlMode === 'built-in' ? ' selected' : ''}>${t('miningBuiltIn')}</option>
                    </select>
                </label>
                <div id="mining-mode-hint" style="font-size:10px;color:#FFC107;margin-top:3px;display:${miningControlMode === 'built-in' ? 'block' : 'none'};">${t('miningBuiltInHint')}</div>
            </div>

            <div id="drop-warning-row" style="border-top:1px solid #444;padding-top:8px;margin-top:8px;font-size:11px;color:#FF9800;display:${dropAlertCount ? 'flex' : 'none'};justify-content:space-between;gap:8px;">
                <span id="drop-warning">${t('dropsWarning', { n: dropAlertCount })}</span>
                <button id="drop-dismiss" title="${t('dropsClear')}" style="border:0;background:#555;color:#fff;border-radius:3px;cursor:pointer;">×</button>
            </div>

            <details id="adventure-settings" style="border-top:1px solid #444;padding-top:8px;margin-top:8px;font-size:12px;">
                <summary style="cursor:pointer;font-weight:bold;">${t('adventure')}</summary>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
                    <span>${t('adventure')}</span><button id="adventure-toggle-btn" style="padding:3px 8px;cursor:pointer;border:none;border-radius:4px;font-weight:bold;font-size:11px;">ON</button>
                </div>
                <label style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:8px;">${t('adventureFloor')}
                    <select id="adventure-floor" style="background:#222;color:#fff;border:1px solid #555;border-radius:4px;padding:3px;">${Array.from({ length: 20 }, (_, i) => `<option value="${i + 1}"${adventureFarmFloor === i + 1 ? ' selected' : ''}>${i + 1}</option>`).join('')}</select>
                </label>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
                    <span>${t('adventureFlawless')}</span><button id="adventure-flawless-btn" style="padding:3px 8px;cursor:pointer;border:none;border-radius:4px;font-weight:bold;font-size:11px;">OFF</button>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
                    <span>${t('adventureChallenges')}</span><button id="adventure-challenges-btn" style="padding:3px 8px;cursor:pointer;border:none;border-radius:4px;font-weight:bold;font-size:11px;">OFF</button>
                </div>
                <label style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:8px;">${t('adventureAttempts')}
                    <select id="adventure-attempts" style="background:#222;color:#fff;border:1px solid #555;border-radius:4px;padding:3px;">${[1, 2, 3].map(n => `<option value="${n}"${adventureMaxAttempts === n ? ' selected' : ''}>${n}</option>`).join('')}</select>
                </label>
                <label style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:8px;">${t('adventureTier')}
                    <input id="adventure-tier" type="number" min="1" max="20" value="${adventureMaxTier}" style="width:45px;background:#222;color:#fff;border:1px solid #555;border-radius:4px;padding:3px;">
                </label>
                <label style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:8px;">${t('adventureChance')}
                    <input id="adventure-chance" type="number" min="0" max="100" step="5" value="${adventureMinChance}" style="width:45px;background:#222;color:#fff;border:1px solid #555;border-radius:4px;padding:3px;">%
                </label>
            </details>
            </div>
        `;
        Object.assign(panel.style, {
            position: 'fixed', bottom: '10px', left: '10px', background: 'rgba(30,30,30,0.92)', color: '#fff',
            padding: '10px 15px', borderRadius: '8px', border: '1px solid #444', zIndex: '2147483646',
            pointerEvents: 'auto', fontFamily: 'Arial,sans-serif', boxShadow: '0 4px 6px rgba(0,0,0,0.3)', minWidth: '245px',
            maxHeight: 'calc(100vh - 20px)', overflowY: 'auto'
        });

        const host = document.body || document.documentElement;
        host.appendChild(panel);

        document.getElementById('panel-collapse-btn').addEventListener('click', () => {
            isPanelCollapsed = !isPanelCollapsed;
            localStorage.setItem('idleRPGMU_panel_collapsed', isPanelCollapsed);
            document.getElementById('auto-panel-content').style.display = isPanelCollapsed ? 'none' : 'block';
            updateToggleUI();
        });
        document.getElementById('auto-toggle-btn').addEventListener('click', () => { isEnabled = !isEnabled; localStorage.setItem('idleRPGMU_auto_enabled', isEnabled); updateToggleUI(); });
        document.getElementById('auto-map-toggle-btn').addEventListener('click', () => {
            isAutoMapEnabled = !isAutoMapEnabled;
            localStorage.setItem('idleRPGMU_auto_map', isAutoMapEnabled);
            if (isAutoMapEnabled) refreshMapSelect();
            updateToggleUI();
        });
        document.getElementById('mining-toggle-btn').addEventListener('click', () => { isMiningEnabled = !isMiningEnabled; localStorage.setItem('idleRPGMU_mining_enabled', isMiningEnabled); if (!isMiningEnabled) { miningCycleStep = 0; miningMode = null; } updateToggleUI(); });
        document.getElementById('mining-mode').addEventListener('change', e => {
            miningControlMode = e.target.value;
            localStorage.setItem('idleRPGMU_mining_mode', miningControlMode);
            miningCycleStep = 0; miningMode = null;
            document.getElementById('mining-mode-hint').style.display = miningControlMode === 'built-in' ? 'block' : 'none';
        });
        document.getElementById('drop-dismiss').addEventListener('click', () => {
            dropAlertCount = 0; localStorage.setItem('idleRPGMU_drop_alert', '0'); updateDropWarningUI();
        });
        document.getElementById('event-toggle-btn').addEventListener('click', () => { isEventAutoEnabled = !isEventAutoEnabled; localStorage.setItem('idleRPGMU_event_enabled', isEventAutoEnabled); updateToggleUI(); });
        document.getElementById('chest-toggle-btn').addEventListener('click', () => { isChestEnabled = !isChestEnabled; localStorage.setItem('idleRPGMU_chest_enabled', isChestEnabled); updateToggleUI(); updateChestUI(); });
        document.getElementById('pet-toggle-btn').addEventListener('click', () => { isPetFeedEnabled = !isPetFeedEnabled; localStorage.setItem('idleRPGMU_pet_feed_enabled', isPetFeedEnabled); updateToggleUI(); });
        document.getElementById('daily-toggle-btn').addEventListener('click', () => { isDailyClaimEnabled = !isDailyClaimEnabled; localStorage.setItem('idleRPGMU_daily_enabled', isDailyClaimEnabled); updateToggleUI(); });
        document.getElementById('evolve-toggle-btn').addEventListener('click', () => { isEvolveEnabled = !isEvolveEnabled; localStorage.setItem('idleRPGMU_evolve_enabled', isEvolveEnabled); updateToggleUI(); });
        document.getElementById('adventure-toggle-btn').addEventListener('click', () => { isAdventureEnabled = !isAdventureEnabled; localStorage.setItem('idleRPGMU_adventure_enabled', isAdventureEnabled); updateToggleUI(); });
        document.getElementById('adventure-flawless-btn').addEventListener('click', () => { isFlawlessEnabled = !isFlawlessEnabled; localStorage.setItem('idleRPGMU_adventure_flawless', isFlawlessEnabled); updateToggleUI(); });
        document.getElementById('adventure-challenges-btn').addEventListener('click', () => { isAdventureChallengesEnabled = !isAdventureChallengesEnabled; localStorage.setItem('idleRPGMU_adventure_challenges', isAdventureChallengesEnabled); adventureLastChallengeCheck = 0; updateToggleUI(); });
        document.getElementById('adventure-floor').addEventListener('change', e => { adventureFarmFloor = Number(e.target.value); localStorage.setItem('idleRPGMU_adventure_floor', adventureFarmFloor); });
        document.getElementById('adventure-attempts').addEventListener('change', e => { adventureMaxAttempts = Number(e.target.value); localStorage.setItem('idleRPGMU_adventure_attempts', adventureMaxAttempts); });
        document.getElementById('adventure-tier').addEventListener('change', e => { adventureMaxTier = Math.min(20, Math.max(1, Number(e.target.value) || 1)); e.target.value = adventureMaxTier; localStorage.setItem('idleRPGMU_adventure_tier', adventureMaxTier); });
        document.getElementById('adventure-chance').addEventListener('change', e => { adventureMinChance = Math.min(100, Math.max(0, Number(e.target.value) || 0)); e.target.value = adventureMinChance; localStorage.setItem('idleRPGMU_adventure_chance', adventureMinChance); });
        document.getElementById('map-select').addEventListener('change', (e) => {
            localStorage.setItem('idleRPGMU_map', e.target.value);
            isAutoMapEnabled = false; localStorage.setItem('idleRPGMU_auto_map', 'false'); updateToggleUI();
        });
        document.getElementById('lang-toggle-btn').addEventListener('click', () => {
            currentLang = currentLang === 'ru' ? 'en' : 'ru'; localStorage.setItem('idleRPGMU_lang', currentLang); createUI(); refreshMapSelect();
        });

        updateToggleUI();
    }

    function ensurePanel() {
        if (!document.getElementById('idle-auto-panel')) {
            console.log('🔧 Panel not found, recreating...');
            createUI(); refreshMapSelect();
        }
    }

    function updateToggleUI() {
        const updateBtn = (id, isOn, colorOn, colorOff) => {
            const btn = document.getElementById(id);
            if (btn) { btn.textContent = isOn ? t('on') : t('off'); btn.style.background = isOn ? colorOn : colorOff; btn.style.color = 'white'; }
        };
        updateBtn('auto-toggle-btn', isEnabled, '#4CAF50', '#f44336');
        updateBtn('auto-map-toggle-btn', isAutoMapEnabled, '#4CAF50', '#f44336');
        const collapse = document.getElementById('panel-collapse-btn');
        if (collapse) {
            collapse.textContent = isPanelCollapsed ? '+' : '−';
            collapse.title = t(isPanelCollapsed ? 'expand' : 'collapse');
            collapse.setAttribute('aria-expanded', String(!isPanelCollapsed));
        }
        updateBtn('mining-toggle-btn', isMiningEnabled, '#03A9F4', '#f44336');
        updateBtn('event-toggle-btn', isEventAutoEnabled, '#FF9800', '#f44336');
        updateBtn('chest-toggle-btn', isChestEnabled, '#FFC107', '#f44336');
        updateBtn('pet-toggle-btn', isPetFeedEnabled, '#E91E63', '#f44336');
        updateBtn('daily-toggle-btn', isDailyClaimEnabled, '#FFC107', '#f44336');
        updateBtn('evolve-toggle-btn', isEvolveEnabled, '#9C27B0', '#f44336');
        updateBtn('adventure-toggle-btn', isAdventureEnabled, '#4CAF50', '#f44336');
        updateBtn('adventure-flawless-btn', isFlawlessEnabled, '#9C27B0', '#f44336');
        updateBtn('adventure-challenges-btn', isAdventureChallengesEnabled, '#FF9800', '#f44336');
        const tl = document.getElementById('lang-toggle-btn');
        if (tl) tl.textContent = currentLang.toUpperCase();
    }

    // ==========================================
    // 5. УТИЛИТЫ / UTILS
    // ==========================================
    function getMapEntries() {
        const dialog = document.querySelector(SELECTOR_MAP_DIALOG);
        if (!dialog || !isVisible(dialog)) return [];
        return [...dialog.querySelectorAll('button.destination-map')].map(b => {
            const aria = b.getAttribute('aria-label') || '';
            const name = b.querySelector('.map-title i')?.textContent.trim() || aria.split(',')[0].trim();
            // Travel cooldown also disables a button, but does not lock its map.
            return { name, unlocked: !b.classList.contains('locked') };
        }).filter(entry => entry.name);
    }

    function refreshMapSelect() {
        const entries = getMapEntries();
        const maps = entries.filter(entry => entry.unlocked).map(entry => entry.name);
        if (maps.length === 0) return;
        let saved = getSelectedMap();
        if (isAutoMapEnabled) {
            const latest = maps[maps.length - 1];
            if (latest !== saved) {
                saved = latest;
                localStorage.setItem('idleRPGMU_map', latest);
            }
        }
        const sel = document.getElementById('map-select');
        if (!sel) { mapDiscovered = true; return; }
        const existing = Array.from(sel.options).map(o => o.value).filter(v => v);
        const same = existing.length === maps.length && existing.every((v, i) => v === maps[i]);
        if (!same) {
            sel.innerHTML = '';
            maps.forEach(name => { const opt = document.createElement('option'); opt.value = name; opt.textContent = name; sel.appendChild(opt); });
        }
        if (!maps.includes(saved)) {
            const opt = document.createElement('option'); opt.value = saved; opt.textContent = saved + ' (' + t('unavailable') + ')';
            sel.appendChild(opt);
        }
        sel.value = saved;
        mapDiscovered = true;
    }

    function getSelectedMap() { return localStorage.getItem('idleRPGMU_map') || 'Icarus'; }

    function updateStatusUI(level, stage) {
        const l = document.getElementById('auto-level'); if (l) l.textContent = level;
        const s = document.getElementById('auto-stage'); if (s) s.textContent = stage;
    }
    
    function updateMiningUI(resourceLabel, status, leftText) {
        const r = document.getElementById('mining-resource'); if (r) r.textContent = resourceLabel;
        const l = document.getElementById('mining-left'); if (l && leftText !== undefined) l.textContent = leftText;
        const s = document.getElementById('mining-status'); if (s) s.textContent = status;
    }

    function updateDropWarningUI() {
        const row = document.getElementById('drop-warning-row');
        const label = document.getElementById('drop-warning');
        if (row) row.style.display = dropAlertCount ? 'flex' : 'none';
        if (label) label.textContent = t('dropsWarning', { n: dropAlertCount });
    }

    function getLevel() {
        for (const el of document.querySelectorAll(SELECTOR_LEVEL)) {
            const m = el.textContent.match(/(?:Level|Уровень)\s*(\d+)/i);
            if (m) return m[1];
        }
        const adventureHeader = adventureRoot()?.querySelector('[class*="__top"]');
        const adventureLevel = adventureHeader?.textContent.match(/(?:Level|Уровень)\s*(\d+)/i);
        if (adventureLevel) return adventureLevel[1];
        return '?';
    }

    function closeOwnedDialog(dialog) {
        const close = dialog?.querySelector('button[aria-label="Close"], button[aria-label="Закрыть"], button[class*="__close"]');
        if (close && isVisible(close)) close.click();
    }

    function mapTick() {
        const dialog = document.querySelector(SELECTOR_MAP_DIALOG);
        if (dialog && isVisible(dialog)) {
            refreshMapSelect();
            const desired = getSelectedMap();
            const maps = [...dialog.querySelectorAll('button.destination-map')];
            const target = maps.find(b => (b.querySelector('.map-title i')?.textContent.trim() || (b.getAttribute('aria-label') || '').split(',')[0].trim()) === desired);
            if (target && !target.disabled && !target.classList.contains('selected')) {
                target.click();
                return 'MAP: ' + desired;
            }
            if (mapDialogOwned) { closeOwnedDialog(dialog); mapDialogOwned = false; }
            return 'MAP: ' + desired + (target?.classList.contains('selected') ? ' ✓' : ' ?');
        }
        mapDialogOwned = false;

        const desired = getSelectedMap();
        const arenaLabel = document.querySelector('.arena[aria-label]')?.getAttribute('aria-label') || '';
        const current = arenaLabel.replace(/^(?:Hunting in|Охота в)\s+/i, '');
        if (current === desired && mapDiscovered) return 'MAP: ' + desired + ' ✓';
        if (Date.now() - mapLastOpenAttempt < 5000) return 'MAP: ' + desired + ' ?';
        const launcher = document.querySelector(SELECTOR_MAP_LAUNCHER);
        if (launcher && !launcher.disabled) {
            launcher.click(); mapDialogOwned = true; mapLastOpenAttempt = Date.now();
            return 'MAP: ' + desired + ' …';
        }
        return 'MAP: ' + desired + ' ?';
    }

    function isVisible(el) {
        if (!el) return false;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return false;
        const s = window.getComputedStyle(el);
        return s.display !== 'none' && s.visibility !== 'hidden' && s.opacity !== '0';
    }

    function formatMs(ms) {
        const totalSec = Math.max(0, Math.floor(ms / 1000));
        const h = Math.floor(totalSec / 3600), m = Math.floor((totalSec % 3600) / 60), s = totalSec % 60;
        if (currentLang === 'ru') { return h > 0 ? `${h}ч ${m}м` : (m > 0 ? `${m}м ${s}с` : `${s}с`); }
        else { return h > 0 ? `${h}h ${m}m` : (m > 0 ? `${m}m ${s}s` : `${s}s`); }
    }

    function formatClock(ms) {
        const totalSec = Math.max(0, Math.floor(ms / 1000));
        const h = Math.floor(totalSec / 3600), m = Math.floor((totalSec % 3600) / 60), s = totalSec % 60;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }

    function parseTimeText(txt) {
        if (!txt) return 0;
        const t2 = txt.toLowerCase(); let ms = 0;
        const d = t2.match(/(\d+)\s*(?:day|дн|д(?=\s|$))/);
        const h = t2.match(/(\d+)\s*(?:hour|hr\b|h\b|час|ч(?=\s|$))/);
        const m = t2.match(/(\d+)\s*(?:minute|min\b|m\b|мин|м(?=\s|$))/);
        const s = t2.match(/(\d+)\s*(?:second|sec\b|s\b|сек|с(?=\s|$))/);
        if (d) ms += parseInt(d[1], 10) * 86400000;
        if (h) ms += parseInt(h[1], 10) * 3600000;
        if (m) ms += parseInt(m[1], 10) * 60000;
        if (s) ms += parseInt(s[1], 10) * 1000;
        return ms;
    }

    function readMiningTimer() {
        const timerEl = document.querySelector(SELECTOR_MINING_TIMER); if (!timerEl) return null;
        let elapsedMs = 0, remainingMs = 0;
        timerEl.querySelectorAll('span').forEach(span => {
            const label = (span.childNodes[0] && span.childNodes[0].textContent || '').toLowerCase();
            const strong = span.querySelector('strong'); if (!strong) return;
            const val = parseTimeText(strong.textContent);
            if (label.includes('elapsed')) elapsedMs = val;
            else if (label.includes('remaining')) remainingMs = val;
        });
        return { elapsedMs, remainingMs };
    }

    function getTabBtn(name) {
        const btns = document.querySelectorAll('nav.activity-switch button');
        for (const b of btns) { if ((b.textContent || '').trim().toLowerCase().includes(name)) return b; }
        return null;
    }
    function isTabActive(btn) { return btn ? (btn.getAttribute('aria-pressed') === 'true' || btn.classList.contains('active')) : false; }

    function findButtonIn(container, text) {
        const btns = container.querySelectorAll('button');
        for (const b of btns) { if ((b.textContent || '').trim().toLowerCase().includes(text.toLowerCase())) return b; }
        return null;
    }

    // ==========================================
    // 6. АВТО-ИВЕНТЫ / AUTO EVENTS
    // ==========================================
    function getEventNameFromModal(modal) {
        const small = modal.querySelector('small'); if (small && small.textContent.trim()) return small.textContent.trim();
        const cls = modal.className || ''; const m = cls.match(/([A-Z][a-zA-Z]+)-module/);
        if (m) return m[1].replace(/([A-Z])/g, ' $1').trim(); return null;
    }

    function getTicketCountForEvent(eventName) {
        if (!eventName) return 0;
        const tickets = document.querySelectorAll(SELECTOR_TICKETS);
        for (const tt of tickets) {
            const title = tt.getAttribute('title') || tt.getAttribute('aria-label') || '';
            if (title.toLowerCase().includes(eventName.toLowerCase())) { const b = tt.querySelector('b'); return b ? parseInt(b.textContent, 10) || 0 : 0; }
        }
        return 0;
    }

    function findEventModal() {
        const all = Array.from(document.querySelectorAll(SELECTOR_EVENT_MODAL)).filter(m => isVisible(m));
        if (all.length === 0) return null;
        for (const m of all) { const h2 = m.querySelector('h2'); const title = h2 ? h2.textContent.trim() : ''; if (/exp applied/i.test(title)) return { modal: m, state: 'exp_applied', title }; }
        for (const m of all) { const h2 = m.querySelector('h2'); const title = h2 ? h2.textContent.trim() : ''; if (/complete/i.test(title)) return { modal: m, state: 'complete', title }; }
        for (const m of all) {
            const text = m.textContent || ''; const h2 = m.querySelector('h2'); const title = h2 ? h2.textContent.trim() : '';
            if (/registration is now open/i.test(text)) return { modal: m, state: 'open', title };
            if (/registration unavailable/i.test(text)) return { modal: m, state: 'unavailable', title };
            if (/event concluded/i.test(text)) return { modal: m, state: 'concluded', title };
        }
        return null;
    }

    function tryHandleEvent() {
        if (!isEventAutoEnabled) return null;
        const found = findEventModal();
        if (!found) { if (eventClaimStep !== 0 && !document.querySelector(SELECTOR_EVENT_MODAL)) eventClaimStep = 0; return null; }
        const { modal, state, title } = found;
        const eventName = getEventNameFromModal(modal) || 'Event';

        if (state === 'exp_applied') {
            if (eventClaimStep < 2) {
                const contBtn = findButtonIn(modal, 'Continue');
                if (contBtn && !contBtn.disabled) { contBtn.click(); eventClaimStep = 2; return `✅ ${t('continueEvt')}: ${eventName}`; }
            }
            return `⏳ ${eventName}: ${t('expApplied')}`;
        }

        if (state === 'complete') {
            if (eventClaimStep === 0) {
                const claimBtn = findButtonIn(modal, 'Claim EXP') || findButtonIn(modal, 'Claim Reward')
                    || (() => { const btns = modal.querySelectorAll('button'); for (const b of btns) { const txt = (b.textContent || '').trim(); if (/^claim\s+/i.test(txt) && !/claim later/i.test(txt)) return b; } return null; })();
                if (claimBtn && !claimBtn.disabled) { claimBtn.click(); eventClaimStep = 1; return `💰 ${t('claim')}: ${eventName}`; }
                eventClaimStep = 2;
            }
            if (eventClaimStep === 1) eventClaimStep = 2;
            if (eventClaimStep === 2) {
                const returnBtn = findButtonIn(modal, 'Return to Hunting') || findButtonIn(modal, 'Return to Hunt') || findButtonIn(modal, 'Return');
                if (returnBtn && !returnBtn.disabled) { returnBtn.click(); eventClaimStep = 0; return `🏹 ${t('hunt')}: ${eventName}`; }
                const laterBtn = findButtonIn(modal, 'Claim Later') || findButtonIn(modal, 'Close');
                if (laterBtn && !laterBtn.disabled) { laterBtn.click(); eventClaimStep = 0; return `⏭️ ${eventName} (${t('later')})`; }
                return `⏳ ${eventName}: ${t('waitBtn')}`;
            }
        }

        if (state === 'open' && eventClaimStep === 0) {
            const tickets = getTicketCountForEvent(eventName);
            if (tickets > 0) {
                const regBtn = findButtonIn(modal, 'Register Now');
                if (regBtn && !regBtn.disabled) { regBtn.click(); return `🎫 ${t('reg')}: ${eventName} (${tickets})`; }
            } else {
                const laterBtn = findButtonIn(modal, 'Maybe Later');
                if (laterBtn && !laterBtn.disabled) { laterBtn.click(); return `⏭️ ${eventName} (0)`; }
            }
        }

        if ((state === 'unavailable' || state === 'concluded') && eventClaimStep === 0) {
            const laterBtn = findButtonIn(modal, 'Maybe Later') || findButtonIn(modal, 'Close');
            if (laterBtn && !laterBtn.disabled) { laterBtn.click(); return `⏭️ ${eventName} (${state})`; }
        }
        return null;
    }

    // ==========================================
    // 7. ПИТОМЕЦ И ЕЖЕДНЕВКИ / PET & DAILY
    // ==========================================
    function updatePetUI() {
        const applesEl = document.getElementById('pet-apples');
        const lvlEl = document.getElementById('pet-lvl'), evoEl = document.getElementById('evolve-status');
        
        const isPanelOpen = document.querySelector(SELECTOR_PET_PANEL);

        // Если панель открыта — читаем из DOM и обновляем кэш
        if (isPanelOpen) {
            const balanceEl = document.querySelector(SELECTOR_PET_BALANCE);
            if (balanceEl && applesEl) {
                const spans = balanceEl.querySelectorAll('span b');
                if (spans.length >= 2) {
                    const costMatch = spans[0].textContent.match(/\d+/), availMatch = spans[1].textContent.match(/\d+/);
                    if (costMatch && availMatch) {
                        const cost = parseInt(costMatch[0], 10), avail = parseInt(availMatch[0], 10);
                        cachedPetApples = `${avail} / ${cost}`;
                        localStorage.setItem('idleRPGMU_pet_apples', cachedPetApples);
                        applesEl.textContent = cachedPetApples;
                        applesEl.style.color = avail >= cost ? '#4CAF50' : '#FF9800';
                    }
                }
            }

            const identityEl = document.querySelector(SELECTOR_PET_IDENTITY);
            if (identityEl && lvlEl) {
                const match = identityEl.textContent.match(/(\d+)\s*\/\s*100/);
                if (match) {
                    cachedPetLevel = match[1];
                    localStorage.setItem('idleRPGMU_pet_lvl', cachedPetLevel);
                    lvlEl.textContent = cachedPetLevel;
                }
            }
        } else {
            // Если панель закрыта — восстанавливаем из кэша
            if (applesEl) { applesEl.textContent = cachedPetApples; applesEl.style.color = '#9E9E9E'; }
            if (lvlEl) { lvlEl.textContent = cachedPetLevel; }
        }

        if (cachedPetLevel === '100' && applesEl) {
            applesEl.textContent = t('mastered'); applesEl.style.color = '#9E9E9E';
        }
        if (!lvlEl || !evoEl) return;

        if (!isEvolveEnabled) {
            evoEl.textContent = t('off'); evoEl.style.color = '#9E9E9E'; return;
        }

        const clockEl = document.querySelector(SELECTOR_PET_INCUBATION);
        if (clockEl) {
            const match = clockEl.textContent.match(/(\d{1,3}):(\d{2}):(\d{2})/);
            if (match) {
                const remainingMs = (Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3])) * 1000;
                if (Date.now() - lastEvolveParse > 10000 || !evolveFinishTime) {
                    evolveFinishTime = Date.now() + remainingMs;
                    localStorage.setItem('idleRPGMU_evolve_finish', evolveFinishTime);
                    lastEvolveParse = Date.now();
                }
            }
            evoEl.textContent = `${t('incubating')} ${clockEl.textContent.trim()}`; evoEl.style.color = '#FF9800';
        } else {
            const evoSection = document.querySelector(SELECTOR_PET_EVOLUTION);
            const btn = evoSection?.querySelector('button');
            if (btn && !btn.disabled) {
                evoEl.textContent = t('ready'); evoEl.style.color = '#4CAF50';
            } else if (evolveFinishTime > Date.now()) {
                evoEl.textContent = `${t('incubating')} ${formatClock(evolveFinishTime - Date.now())}`;
                evoEl.style.color = '#FF9800';
            } else if (evolveFinishTime > 0) {
                evoEl.textContent = t('ready'); evoEl.style.color = '#4CAF50';
            } else if (evoSection) {
                evoEl.textContent = t('waitBtn'); evoEl.style.color = '#9E9E9E';
            } else { evoEl.textContent = '—'; evoEl.style.color = '#9E9E9E'; }
        }
    }

    function updateDailyUI() {
        const el = document.getElementById('daily-left');
        const v2 = document.getElementById('daily-v2-left');
        if (!el || !v2) return;

        if (!isDailyClaimEnabled) {
            el.textContent = v2.textContent = t('off');
            el.style.color = v2.style.color = '#9E9E9E'; return;
        }

        const v2Dialog = document.querySelector(SELECTOR_DAILY_V2_DIALOG);
        const available = v2Dialog?.querySelector('article[data-state="AVAILABLE"] button:not([disabled])');
        v2.textContent = available ? t('dailyReady')
            : dailyV2FinishTime > Date.now() ? formatClock(dailyV2FinishTime - Date.now())
                : dailyV2FinishTime ? t('dailyReady') : '...';
        v2.style.color = available ? '#4CAF50' : '#FF9800';

        const claimSection = document.querySelector(SELECTOR_DAILY_SECTION);
        
        if (claimSection) {
            const btn = claimSection.querySelector('button');
            if (btn && !btn.disabled) { el.textContent = t('dailyReady'); el.style.color = '#4CAF50'; return; }
            const b = claimSection.querySelector('b');
            if (b) {
                const match = b.textContent.match(/(\d{2}:\d{2}:\d{2})/);
                if (match) { el.textContent = match[1]; el.style.color = '#FF9800'; return; }
            }
        }

        // Таймер из памяти (если закрыто)
        if (dailyFinishTime > 0) {
            const left = dailyFinishTime - Date.now();
            if (left > 0) { el.textContent = formatClock(left); el.style.color = '#FF9800'; }
            else { el.textContent = t('dailyReady'); el.style.color = '#4CAF50'; }
        } else { el.textContent = '...'; el.style.color = '#9E9E9E'; }
    }

    function updateChestUI() {
        const status = document.getElementById('chest-status');
        if (!status) return;
        if (!isChestEnabled) { status.textContent = t('off'); status.style.color = '#9E9E9E'; return; }
        const entry = document.querySelector(SELECTOR_CHEST_ENTRY);
        const label = entry?.getAttribute('aria-label') || '';
        const remaining = label.match(/\b\d{1,2}:\d{2}\b/);
        const limit = chestLimitRecheckAt > Date.now() || /5\s*\/\s*5/.test(label);
        status.textContent = limit ? t('chestLimit') : entry?.classList.contains('available') ? t('dailyReady') : remaining?.[0] || '...';
        status.style.color = entry?.classList.contains('available') && !limit ? '#4CAF50' : '#FF9800';
    }

    function petTick() {
        if (!isPetFeedEnabled || cachedPetLevel === '100') return null;
        const feedBtn = document.querySelector(SELECTOR_PET_FEED);
        if (feedBtn && !feedBtn.disabled && isVisible(feedBtn)) { feedBtn.click(); return t('feeding'); }
        return null;
    }

    function evolveTick() {
        if (!isEvolveEnabled) return null;
        const evoSection = document.querySelector(SELECTOR_PET_EVOLUTION);
        const clockEl = document.querySelector(SELECTOR_PET_INCUBATION);

        if (clockEl) {
            const match = clockEl.textContent.match(/(\d{2}):(\d{2}):(\d{2})/);
            if (match) {
                const remainingMs = (parseInt(match[1], 10) * 3600 + parseInt(match[2], 10) * 60 + parseInt(match[3], 10)) * 1000;
                if (remainingMs > 1000) {
                    if (Date.now() - lastEvolveParse > 10000 || evolveFinishTime === 0) {
                        evolveFinishTime = Date.now() + remainingMs;
                        localStorage.setItem('idleRPGMU_evolve_finish', evolveFinishTime.toString());
                        lastEvolveParse = Date.now();
                    }
                } else {
                    evolveFinishTime = 0; localStorage.setItem('idleRPGMU_evolve_finish', '0');
                }
            }
        }

        if (evoSection) {
            const btn = evoSection.querySelector('button');
            const timeReached = (evolveFinishTime > 0 && Date.now() >= evolveFinishTime);
            if (btn && !btn.disabled && isVisible(btn)) {
                if (timeReached || evolveFinishTime === 0 || !clockEl) {
                    btn.click(); evolveFinishTime = 0; localStorage.setItem('idleRPGMU_evolve_finish', '0');
                    return t('evolving');
                }
            }
        }
        
        if (!evoSection) {
            const identityEl = document.querySelector(SELECTOR_PET_IDENTITY);
            if (identityEl && identityEl.textContent.includes('100 / 100')) {
                const allButtons = document.querySelectorAll('.Pets-module__wel0pa__shell button, .Pets-module__wel0pa__identity button');
                for (let btn of allButtons) {
                    const txt = (btn.textContent || '').toLowerCase();
                    if ((txt.includes('evolve') || txt.includes('ascend')) && !btn.disabled) { btn.click(); return t('evolving'); }
                }
            }
        }
        return null;
    }

    function dailyTick() {
        if (!isDailyClaimEnabled) return null;
        const claimSection = document.querySelector(SELECTOR_DAILY_SECTION);
        if (!claimSection) return null;

        const b = claimSection.querySelector('b'), btn = claimSection.querySelector('button');
        if (b && b.textContent.includes('Next in')) {
            const match = b.textContent.match(/(\d{2}):(\d{2}):(\d{2})/);
            if (match) {
                const remainingMs = (parseInt(match[1], 10) * 3600 + parseInt(match[2], 10) * 60 + parseInt(match[3], 10)) * 1000;
                if (remainingMs > 1000) {
                    if (Date.now() - lastDailyParse > 10000 || dailyFinishTime === 0) {
                        dailyFinishTime = Date.now() + remainingMs;
                        localStorage.setItem('idleRPGMU_daily_finish', dailyFinishTime.toString());
                        lastDailyParse = Date.now();
                    }
                } else {
                    dailyFinishTime = 0; localStorage.setItem('idleRPGMU_daily_finish', '0');
                }
            }
        }

        const timeReached = (dailyFinishTime > 0 && Date.now() >= dailyFinishTime);
        if (btn && !btn.disabled && isVisible(btn)) {
            if (timeReached || dailyFinishTime === 0 || !b) {
                btn.click(); dailyFinishTime = 0; localStorage.setItem('idleRPGMU_daily_finish', '0');
                return t('dailyClaiming');
            }
        }
        return null;
    }

    function dailyV2Tick() {
        if (!isDailyClaimEnabled) return null;
        const dialog = document.querySelector(SELECTOR_DAILY_V2_DIALOG);
        if (dialog && isVisible(dialog)) {
            const countdown = dialog.querySelector('[class*="__countdown"]')?.textContent.match(/(\d{1,3}):(\d{2}):(\d{2})/);
            if (countdown) {
                const ms = (Number(countdown[1]) * 3600 + Number(countdown[2]) * 60 + Number(countdown[3])) * 1000;
                dailyV2FinishTime = Date.now() + ms;
                localStorage.setItem('idleRPGMU_daily_v2_finish', dailyV2FinishTime);
            }
            const claim = dialog.querySelector('article[data-state="AVAILABLE"] button:not([disabled])');
            if (claim && isVisible(claim)) {
                claim.click(); dailyV2FinishTime = 0;
                localStorage.setItem('idleRPGMU_daily_v2_finish', '0');
                return t('dailyClaiming') + ' V2';
            }
            if (dailyV2Owned) { closeOwnedDialog(dialog); dailyV2Owned = false; }
            return null;
        }
        dailyV2Owned = false;
        if (dailyV2FinishTime > Date.now() + 1000) return null;
        if (Date.now() - dailyV2LastCheck < (dailyV2FinishTime ? 30000 : PET_CHECK_INTERVAL)) return null;
        const entry = document.querySelector(SELECTOR_DAILY_V2_ENTRY);
        if (!entry || !isVisible(entry)) return null;
        entry.click(); dailyV2Owned = true; dailyV2LastCheck = Date.now();
        return t('dailyClaiming') + ' V2 …';
    }

    function eventRewardsTick() {
        if (!isEventAutoEnabled) return null;
        const dialog = document.querySelector(SELECTOR_EVENT_REWARDS_DIALOG);
        if (dialog && isVisible(dialog)) {
            const claim = dialog.querySelector('button[class*="__claim"]:not([disabled])');
            if (claim && isVisible(claim)) { claim.click(); return t('claim') + ' EXP'; }
            if (eventRewardsOwned) { closeOwnedDialog(dialog); eventRewardsOwned = false; }
            return null;
        }
        eventRewardsOwned = false;
        if (Date.now() - eventRewardsLastCheck < 60000) return null;
        const entry = document.querySelector(SELECTOR_EVENT_REWARDS_ENTRY);
        if (!entry || !entry.className.includes('__pending') || !isVisible(entry)) return null;
        entry.click(); eventRewardsOwned = true; eventRewardsLastCheck = Date.now();
        return t('claim') + ' EXP …';
    }

    function onlineChestTick() {
        const dialog = document.querySelector(SELECTOR_CHEST_DIALOG);
        if (!isChestEnabled) {
            if (dialog && chestOwned) dialog.querySelector('button.armory-close')?.click();
            chestOwned = false;
            return null;
        }
        if (dialog && isVisible(dialog)) {
            const claim = dialog.querySelector('button.online-chest-claim');
            const count = dialog.querySelector('dl dd')?.textContent || '';
            if (/5\s*\/\s*5/.test(count)) {
                chestLimitRecheckAt = Date.now() + 10 * 60 * 1000;
                if (chestOwned) {
                    dialog.querySelector('button.armory-close')?.click();
                    chestOwned = false;
                }
                return null;
            }
            chestLimitRecheckAt = 0;
            if (claim && !claim.disabled && isVisible(claim)) {
                if (Date.now() - chestLastClaimAt < 15000) return t('chestWaiting');
                chestLastClaimAt = Date.now();
                claim.click();
                return t('chestClaiming');
            }
            if (chestOwned && (claim && !dialog.querySelector('.online-chest-large.available')
                || Date.now() - chestOpenedAt > 15000)) {
                const close = dialog.querySelector('button.armory-close');
                if (close && isVisible(close)) close.click();
                chestOwned = false;
            }
            return chestOwned ? t('chestWaiting') : null;
        }
        if (chestOwned && Date.now() - chestOpenedAt < 3000) return t('chestWaiting');
        chestOwned = false;
        if (chestLimitRecheckAt > Date.now()) return null;
        if (Date.now() - chestLastClaimAt < 15000) return null;
        const entry = document.querySelector(SELECTOR_CHEST_ENTRY);
        if (!entry?.classList.contains('available') || !isVisible(entry)) return null;
        if ([...document.querySelectorAll('dialog[open], [role="dialog"]')].some(isVisible)
            || document.querySelector(SELECTOR_PET_PANEL)) return null;
        entry.click(); chestOwned = true; chestOpenedAt = Date.now();
        return t('chestOpening');
    }

    function dropScanTick() {
        const modal = document.querySelector(SELECTOR_IDLE_MODAL);
        if (modal && isVisible(modal)) {
            if (!dropScanOwned) return null; // Leave the user's dashboard untouched.
            if (Date.now() - dropScanStarted > 15000) {
                closeOwnedDialog(modal); dropScanOwned = false; dropLastCheck = Date.now(); return null;
            }
            const dropsTab = modal.querySelectorAll('nav button')[2];
            if (!dropsTab) return t('dropsChecking');
            if (dropsTab.getAttribute('aria-pressed') !== 'true') {
                dropsTab.click(); return t('dropsChecking');
            }
            const body = modal.querySelector('[class*="IdlePanel-module__"][class*="__body"]');
            if (!body?.querySelector('h3')) return t('dropsChecking');
            const lines = [...body.querySelectorAll('[class*="IdlePanel-module__"][class*="__line"]')];
            const signature = line => {
                const item = line.querySelector('strong')?.textContent || '';
                const when = line.querySelector('small')?.textContent || '';
                const result = line.querySelector('b')?.textContent || '';
                return `${item}|${when}|${result}`;
            };
            const previous = localStorage.getItem('idleRPGMU_drop_seen');
            if (lines.length) {
                const end = previous ? lines.findIndex(line => signature(line) === previous) : -1;
                // If the previous entry rolled out of the 40-row history, rebaseline instead of reporting old losses.
                const newLines = end >= 0 ? lines.slice(0, end) : [];
                const lost = newLines.filter(line => line.querySelector('b[data-warn="true"]')).length;
                if (lost) {
                    dropAlertCount += lost;
                    localStorage.setItem('idleRPGMU_drop_alert', dropAlertCount);
                    updateDropWarningUI();
                }
                localStorage.setItem('idleRPGMU_drop_seen', signature(lines[0]));
            }
            closeOwnedDialog(modal); dropScanOwned = false; dropLastCheck = Date.now();
            return lostStatus();
        }
        if (dropScanOwned) { dropScanOwned = false; dropLastCheck = Date.now(); }
        if (Date.now() - dropLastCheck < DROP_SCAN_INTERVAL_MS) return null;
        if (document.querySelector(SELECTOR_PET_PANEL) || [...document.querySelectorAll('dialog[open], [role="dialog"]')].some(isVisible)) return null;
        const launcher = document.querySelector(SELECTOR_IDLE_LAUNCHER);
        if (!launcher || !isVisible(launcher)) return null;
        launcher.click(); dropScanOwned = true; dropScanStarted = Date.now();
        return t('dropsChecking');
    }

    function lostStatus() { return dropAlertCount ? t('dropsWarning', { n: dropAlertCount }) : null; }

    // ==========================================
    // 9. MINING — СИНК + ЦИКЛ / SYNC + CYCLE
    // ==========================================
    function miningTick() {
        if (!isMiningEnabled) { updateMiningUI('—', t('miningOff'), '—'); return; }
        if (miningControlMode === 'built-in') {
            updateMiningUI(MINING_RESOURCES[miningIndex]?.label || '—', t('miningBuiltIn'), '—');
            return;
        }
        const miningTab = getTabBtn('mining'), huntingTab = getTabBtn('hunting');
        if (!miningTab || !huntingTab) { updateMiningUI('—', t('noTabs'), '—'); return; }
        if (miningCycleStep > 0) { runMiningCycle(miningTab, huntingTab); return; }

        const now = Date.now();
        const needSync = (miningStartedAt === 0) || (now - miningLastSyncAt >= MINING_SYNC_INTERVAL_MS);
        const expired  = !miningContinuous && (miningStartedAt > 0) && (now - miningStartedAt >= MINING_CYCLE_MS);

        if (expired) { miningMode = 'collect'; miningCycleStep = 1; runMiningCycle(miningTab, huntingTab); return; }
        if (needSync) { miningMode = 'sync'; miningCycleStep = 1; runMiningCycle(miningTab, huntingTab); return; }

        const left = miningContinuous ? 0 : MINING_CYCLE_MS - (now - miningStartedAt);
        const sinceSync = Math.floor((now - miningLastSyncAt) / 60000);
        updateMiningUI(MINING_RESOURCES[miningIndex].label, `⏳ (${t('syncAgo', { n: sinceSync })})`, miningContinuous ? '∞' : formatMs(left));
    }

    function runMiningCycle(miningTab, huntingTab) {
        const res = MINING_RESOURCES[miningIndex];

        if (miningCycleStep === 1) {
            if (!isTabActive(miningTab)) { miningTab.click(); updateMiningUI(res.label, t('toMining'), '...'); return; }
            miningCycleStep = 2; return;
        }

        if (miningCycleStep === 2) {
            const primaryBtn = document.querySelector(SELECTOR_MINING_PRIMARY); if (!primaryBtn) return;
            const active = /stop|collect/i.test(primaryBtn.textContent || ''); const now = Date.now();

            if (miningMode === 'sync') {
                if (active) {
                    const selectedResource = document.querySelector('button[data-tone][aria-pressed="true"]');
                    const selectedIndex = MINING_RESOURCES.findIndex(item => item.tone === selectedResource?.dataset.tone);
                    if (selectedIndex >= 0) {
                        miningIndex = selectedIndex;
                        localStorage.setItem('idleRPGMU_mining_index', miningIndex);
                    }
                    const tmr = readMiningTimer();
                    miningContinuous = /continuous|непрерыв/i.test(document.querySelector(SELECTOR_MINING_TIMER)?.textContent || '');
                    localStorage.setItem('idleRPGMU_mining_continuous', miningContinuous);
                    if (tmr && tmr.elapsedMs > 0) {
                        miningStartedAt = now - tmr.elapsedMs; miningLastSyncAt = now;
                        localStorage.setItem('idleRPGMU_mining_started', miningStartedAt.toString());
                        localStorage.setItem('idleRPGMU_mining_sync', miningLastSyncAt.toString());
                    }
                    miningCycleStep = 6;
                } else { miningContinuous = false; localStorage.setItem('idleRPGMU_mining_continuous', 'false'); miningMode = 'startNew'; miningCycleStep = 4; }
                return;
            }

            if (miningMode === 'collect') {
                if (active) { primaryBtn.click(); miningContinuous = false; localStorage.setItem('idleRPGMU_mining_continuous', 'false'); updateMiningUI(res.label, t('collect'), currentLang === 'ru' ? '0м' : '0m'); miningCycleStep = 3; }
                else { miningCycleStep = 3; }
                return;
            }

            if (miningMode === 'startNew') {
                if (active) {
                    const tmr = readMiningTimer(); if (tmr) miningStartedAt = now - tmr.elapsedMs;
                    miningLastSyncAt = now;
                    localStorage.setItem('idleRPGMU_mining_started', miningStartedAt.toString());
                    localStorage.setItem('idleRPGMU_mining_sync', miningLastSyncAt.toString());
                    miningCycleStep = 6;
                } else { miningCycleStep = 4; }
                return;
            }
        }

        if (miningCycleStep === 3) {
            miningIndex = (miningIndex + 1) % MINING_RESOURCES.length;
            localStorage.setItem('idleRPGMU_mining_index', miningIndex);
            miningCycleStep = 4; updateMiningUI(MINING_RESOURCES[miningIndex].label, t('choice'), '...'); return;
        }

        if (miningCycleStep === 4) {
            const nextRes = MINING_RESOURCES[miningIndex];
            const resBtn = document.querySelector(`button[data-tone="${nextRes.tone}"]`);
            if (resBtn && resBtn.disabled) {
                miningIndex = (miningIndex + 1) % MINING_RESOURCES.length;
                localStorage.setItem('idleRPGMU_mining_index', miningIndex);
                updateMiningUI(MINING_RESOURCES[miningIndex].label, t('choice'), '...'); return;
            }
            if (resBtn) { resBtn.click(); updateMiningUI(nextRes.label, t('choice'), '...'); miningCycleStep = 5; }
            else { miningCycleStep = 5; }
            return;
        }

        if (miningCycleStep === 5) {
            const startBtn = document.querySelector(SELECTOR_MINING_PRIMARY);
            if (startBtn && isVisible(startBtn) && !/stop|collect/i.test(startBtn.textContent || '')) {
                startBtn.click(); updateMiningUI(MINING_RESOURCES[miningIndex].label, t('start'), currentLang === 'ru' ? '6ч' : '6h');
                miningCycleStep = 6; return;
            }
            return;
        }

        if (miningCycleStep === 6) {
            if (!isTabActive(huntingTab)) { huntingTab.click(); updateMiningUI(MINING_RESOURCES[miningIndex].label, t('toHunt'), '...'); return; }
            if (miningMode === 'collect' || miningMode === 'startNew') {
                miningStartedAt = Date.now(); miningLastSyncAt = Date.now();
                localStorage.setItem('idleRPGMU_mining_started', miningStartedAt.toString());
                localStorage.setItem('idleRPGMU_mining_sync', miningLastSyncAt.toString());
            }
            miningCycleStep = 0; miningMode = null; return;
        }
    }

    // ==========================================
    // 10. ADVENTURE — FLOOR ROUTE + DAILY CHALLENGES
    // ==========================================
    function adventureRoot() {
        const root = document.querySelector(SELECTOR_ADVENTURE_ROOT);
        return root && isVisible(root) ? root : null;
    }

    function adventureAttemptsUsed(kind) {
        // The game resets its challenge attempts on the UTC calendar day.
        const day = new Date().toISOString().slice(0, 10);
        return Number(localStorage.getItem(`idleRPGMU_adventure_${kind}_${day}`)) || 0;
    }

    function adventureChallengeTick(dialog) {
        if (!adventurePanelOwned || !isAdventureChallengesEnabled) return t('adventurePaused');
        const sections = [...dialog.querySelectorAll('section[data-kind="dungeon"], section[data-kind="boss"]')];
        if (!sections.length) return t('waiting');

        let lowChance = false;
        for (const section of sections) {
            const kind = section.dataset.kind;
            if (adventureAttemptsUsed(kind) >= adventureMaxAttempts) continue;
            const attemptsText = section.querySelector('header span')?.textContent || '';
            const remaining = attemptsText.match(/(\d+)\s*(?:of|из)\s*\d+/i);
            if (!remaining || Number(remaining[1]) <= 0) continue;

            const stepper = section.querySelector('[class*="__stepper"]');
            const tier = Number(stepper?.querySelector('strong')?.textContent.match(/\d+/)?.[0]);
            if (!Number.isFinite(tier)) continue;
            const stepButtons = stepper.querySelectorAll('button');
            if (tier > adventureMaxTier && stepButtons[0] && !stepButtons[0].disabled) {
                stepButtons[0].click(); adventureLastAction = Date.now(); return t('adventureChallenge', { name: kind }) + ' ↓';
            }
            if (tier < adventureMaxTier && stepButtons[1] && !stepButtons[1].disabled) {
                stepButtons[1].click(); adventureLastAction = Date.now(); return t('adventureChallenge', { name: kind }) + ' ↑';
            }

            const chanceText = section.querySelector('[class*="__chance"] b')?.textContent || '';
            const chance = Number(chanceText.replace(',', '.').match(/[\d.]+/)?.[0]);
            if (!Number.isFinite(chance) || !chanceText.includes('%')) continue;
            if (chance < adventureMinChance) { lowChance = true; continue; }
            const start = section.querySelector('button[data-primary="true"]');
            if (!start || start.disabled) continue;
            const day = new Date().toISOString().slice(0, 10);
            // Count before clicking to avoid duplicate attempts while the server responds.
            localStorage.setItem(`idleRPGMU_adventure_${kind}_${day}`, adventureAttemptsUsed(kind) + 1);
            start.click(); adventureLastAction = Date.now();
            adventureLastChallengeCheck = Date.now() - ADVENTURE_CHALLENGE_CHECK_MS + 15000;
            return t('adventureChallenge', { name: kind }) + ` · ${tier} · ${chance}%`;
        }

        const close = dialog.querySelector('button[class*="__close"], button[aria-label="Close"], button[aria-label="Закрыть"]');
        if (close) close.click();
        adventurePanelOwned = false;
        return lowChance ? t('adventureLowChance') : null;
    }

    function adventureTick(root) {
        if (!isAdventureEnabled) return t('off');
        const dialog = document.querySelector(SELECTOR_ADVENTURE_PANEL);
        if (dialog && isVisible(dialog)) {
            if (Date.now() - adventureLastAction < 1500) return t('waiting');
            return adventureChallengeTick(dialog) || t('waiting');
        }
        adventurePanelOwned = false;

        const title = root.querySelector('h1')?.textContent || '';
        if (!/^(?:Floor|Этаж)\s*\d+/i.test(title)) return title || t('waiting');
        const ladder = root.querySelector('ol[class*="__ladder"]');
        if (!ladder) return t('waiting');
        const floors = [...ladder.querySelectorAll('button')].map(button => ({
            button, number: Number(button.textContent.match(/\d+/)?.[0]),
            cleared: button.dataset.done === 'true', flawless: !!button.querySelector('svg[data-on="true"]')
        })).filter(item => Number.isInteger(item.number));
        const current = floors.find(item => item.button.getAttribute('aria-current') === 'step');
        if (!current) return t('waiting');

        if (isAdventureChallengesEnabled && Date.now() - adventureLastChallengeCheck >= ADVENTURE_CHALLENGE_CHECK_MS) {
            const nav = root.querySelector('[class*="__nav"]');
            const challenges = [...(nav?.querySelectorAll('button') || [])].find(b => /^(?:Challenges|Испытания)$/i.test(b.textContent.trim()));
            if (challenges && !challenges.disabled) {
                challenges.click(); adventurePanelOwned = true; adventureLastChallengeCheck = Date.now(); adventureLastAction = Date.now();
                return t('adventureChallenges');
            }
        }

        const target = floors.find(item => item.number === adventureFarmFloor);
        const needsClimb = !target || target.button.disabled;
        const missing = !needsClimb && isFlawlessEnabled
            ? floors.filter(item => item.number <= adventureFarmFloor && item.cleared && !item.flawless)
                .sort((a, b) => a.number - b.number)[0]
            : null;
        const desired = missing || (needsClimb ? current : target);
        const climb = needsClimb && !missing;
        const status = missing ? t('adventurePerfect', { n: desired.number })
            : climb ? t('adventureClimb', { n: adventureFarmFloor })
                : t('adventureHold', { n: adventureFarmFloor });
        if (Date.now() - adventureLastAction < 1500) return status;

        if (desired !== current && !desired.button.disabled) {
            desired.button.click(); adventureLastAction = Date.now(); return status;
        }
        const modeButtons = root.querySelectorAll('[role="group"] button[aria-pressed]');
        const mode = modeButtons[climb ? 0 : 1];
        if (mode && mode.getAttribute('aria-pressed') !== 'true' && !mode.disabled) {
            mode.click(); adventureLastAction = Date.now();
        }
        return status;
    }

    // ==========================================
    // 11. ГЛАВНЫЙ ЦИКЛ / MAIN LOOP
    // ==========================================
    let mapRefreshCounter = 0;

    function mainLoop() {
        ensurePanel();
        updatePetUI();
        updateDailyUI();
        updateChestUI();

        if (!isEnabled) { updateStatusUI(getLevel(), t('off')); updateMiningUI('—', t('miningOff'), '—'); return; }

        const level = getLevel();
        const adventure = adventureRoot();
        if (adventure) {
            updateStatusUI(level, adventureTick(adventure));
            updateMiningUI('—', t('adventureMode'), '—');
            return;
        }
        // Finish a dashboard scan before another feature opens a panel over it.
        if (dropScanOwned) {
            const result = dropScanTick();
            updateStatusUI(level, result || t('dropsChecking'));
            return;
        }
        if (chestOwned) {
            const result = onlineChestTick();
            updateStatusUI(level, result || t('chestWaiting'));
            return;
        }
        let stage = t('waiting');

        mapRefreshCounter++;
        if (mapRefreshCounter >= 30) { refreshMapSelect(); mapRefreshCounter = 0; }

        // 1. Питомец
        const isPetPanelOpen = document.querySelector(SELECTOR_PET_PANEL);
        
        if (isPetPanelOpen) {
            const evolveResult = evolveTick(); if (evolveResult) updateStatusUI(level, evolveResult);
            const dailyResult = dailyTick(); if (dailyResult) updateStatusUI(level, dailyResult);
            const petResult = petTick(); if (petResult) updateStatusUI(level, petResult);
            
            if (petPanelAutoOpened && Date.now() - petOpenTime > 2000) {
                const closeBtn = document.querySelector(SELECTOR_PET_CLOSE);
                if (closeBtn && isVisible(closeBtn)) {
                    closeBtn.click(); petPanelAutoOpened = false; petPanelCooldown = Date.now();
                }
            }
        } else {
            const now = Date.now();
            const due = (isDailyClaimEnabled && dailyFinishTime > 0 && dailyFinishTime <= now + 1000)
                || (isEvolveEnabled && evolveFinishTime > 0 && evolveFinishTime <= now + 1000);
            const interval = cachedPetLevel === '100' ? 3 * 60 * 60 * 1000 : PET_CHECK_INTERVAL;
            if ((isPetFeedEnabled && cachedPetLevel !== '100' || isDailyClaimEnabled || isEvolveEnabled)
                && now - petPanelCooldown > (due ? 30000 : interval)) {
                const compBtn = document.querySelector(SELECTOR_PET_COMPANION);
                if (compBtn && !compBtn.disabled && isVisible(compBtn)) {
                    compBtn.click(); petPanelAutoOpened = true; petOpenTime = Date.now(); petPanelCooldown = Date.now();
                    updateStatusUI(level, '🐾 ' + t('openPet'));
                    return;
                }
            }
        }

        // 2. Ивенты и отдельные награды
        const chestResult = onlineChestTick(); if (chestResult) { updateStatusUI(level, chestResult); return; }
        const eventResult = tryHandleEvent(); if (eventResult) { updateStatusUI(level, eventResult); return; }
        const rewardsResult = eventRewardsTick(); if (rewardsResult) { updateStatusUI(level, rewardsResult); return; }
        const dailyV2Result = dailyV2Tick(); if (dailyV2Result) { updateStatusUI(level, dailyV2Result); return; }
        const dropResult = dropScanTick(); if (dropResult) { updateStatusUI(level, dropResult); return; }

        // 3. Reset
        const resetBtn = document.querySelector(SELECTOR_RESET);
        if (resetBtn && !resetBtn.disabled && isVisible(resetBtn)) {
            if (Date.now() - lastResetTime > RESET_COOLDOWN) { resetBtn.click(); lastResetTime = Date.now(); stage = t('reset'); }
            else { stage = t('resetCd'); }
        }

        // 4. Карта
        if (stage !== t('reset') && stage !== t('resetCd')) {
            if (miningCycleStep > 0) { miningTick(); updateStatusUI(level, t('toMining')); return; }
            stage = isTabActive(getTabBtn('mining')) ? t('miningTab') : mapTick();
        }

        updateStatusUI(level, stage);
        if (!mapDialogOwned) miningTick();
    }

    // ==========================================
    // 12. ЗАПУСК / START
    // ==========================================
    function waitForBody(callback) {
        if (document.body) { callback(); return; }
        const observer = new MutationObserver(() => { if (document.body) { observer.disconnect(); callback(); } });
        observer.observe(document.documentElement, { childList: true, subtree: true });
        const iv = setInterval(() => { if (document.body) { clearInterval(iv); observer.disconnect(); callback(); } }, 100);
    }

    function startScript() {
        ensurePanel(); refreshMapSelect();
        setTimeout(refreshMapSelect, 500); setTimeout(refreshMapSelect, 2000); setTimeout(refreshMapSelect, 5000);
        setInterval(mainLoop, CLICK_INTERVAL);
        document.addEventListener('visibilitychange', () => { if (!document.hidden) { ensurePanel(); mainLoop(); } });
        console.log('🚀 AutoClicker v8.8 started. Lang:', currentLang);
    }

    waitForBody(startScript);

})();
