// ==UserScript==
// @name         IdleRPGMU Adventure Auto (v11.0 RU/EU)
// @name:ru      IdleRPGMU Adventure Автоматизация (v11.0 RU/EU)
// @namespace    http://tampermonkey.net/
// @version      11.0
// @description  Adventure maps, floors, reset at level 400, missions, collections, rewards, pet, chest and mining renewal
// @description:ru  Автоматизация карт, этажей, сброса на уровне 400, заданий, коллекций, наград, питомца и Mining
// @author       You
// @match        https://idlerpgmu.com/game*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
    'use strict';

    const INTERVAL = 1000;
    const ACTION_SETTLE_MS = 3000;
    const CLOSE_SETTLE_MS = 1800;
    const CHECK = { maps: 30000, progression: 30000, missions: 5 * 60000, collections: 5 * 60000, reset: 15000, worldBoss: 5 * 60000,
        challenges: 30000, pet: 30 * 60000,
        daily: 30 * 60000, mining: 30 * 60000 };
    const TEXT = {
        ru: { title: '⚔️ Adventure Auto', on: 'ВКЛ', off: 'ВЫКЛ', stage: 'Действие', map: 'Карта',
            autoMap: 'Авто следующая карта', floor: 'Фармить этаж', flawless: 'Повторять без потерь',
            missions: 'Задания и призы', nextMissions: 'Следующие задания', collections: 'Награды Collections', wheel: 'Бесплатные Spin', bloodCastle: 'Solo Blood Castle', worldBoss: 'Атаки World boss', reset: 'Reset при уровне 400', challenges: 'Dungeon + Boss', attempts: 'Попыток за день',
            chance: 'Мин. шанс победы', pet: 'Питомец', daily: 'Награда 7 дней', chest: 'Online Chest',
            mining: 'Продление Mining игрой', expand: 'Развернуть', collapse: 'Свернуть',
            waiting: 'Ожидание Adventure', climb: 'Подъём к этажу {n}', hold: 'Фарм этажа {n}',
            replay: 'Без потерь: этаж {n}', mapOpen: 'Проверка карт', mapTravel: 'Переход: {name}',
            claim: 'Забираю: {name}', checking: 'Проверка: {name}', eventResult: 'Закрываю результат EXP', challenge: 'Испытание: {name}',
            ready: 'ГОТОВО', limit: 'Лимит 5/5', miningHint: 'Включает Renew every 6 hours для текущей добычи',
            unsupported: 'Adventure не найден', manual: 'Ручное окно' },
        en: { title: '⚔️ Adventure Auto', on: 'ON', off: 'OFF', stage: 'Action', map: 'Map',
            autoMap: 'Auto next map', floor: 'Farm floor', flawless: 'Replay for flawless',
            missions: 'Missions and prizes', nextMissions: 'Next missions', collections: 'Collections rewards', wheel: 'Free Spins', bloodCastle: 'Solo Blood Castle', worldBoss: 'World boss attacks', reset: 'Reset at level 400', challenges: 'Dungeon + Boss', attempts: 'Attempts per day',
            chance: 'Min. win chance', pet: 'Pet', daily: '7-Day Reward', chest: 'Online Chest',
            mining: 'Game Mining renewal', expand: 'Expand', collapse: 'Collapse',
            waiting: 'Waiting for Adventure', climb: 'Climb to floor {n}', hold: 'Farm floor {n}',
            replay: 'Flawless: floor {n}', mapOpen: 'Checking maps', mapTravel: 'Travel: {name}',
            claim: 'Claiming: {name}', checking: 'Checking: {name}', eventResult: 'Closing EXP result', challenge: 'Challenge: {name}',
            ready: 'READY', limit: 'Limit 5/5', miningHint: 'Enables Renew every 6 hours for the active session',
            unsupported: 'Adventure not found', manual: 'Manual panel' }
    };
    const read = (key, fallback = true) => {
        const value = localStorage.getItem('idleRPGMU_' + key);
        return value === null ? fallback : value === 'true';
    };
    const save = (key, value) => localStorage.setItem('idleRPGMU_' + key, String(value));
    let lang = localStorage.getItem('idleRPGMU_lang') || (/^(ru|uk|be|kk)/i.test(navigator.language) ? 'ru' : 'en');
    let enabled = read('auto_enabled'), autoMap = read('auto_map'), collapsed = read('panel_collapsed', false);
    let flawless = read('adventure_flawless', false), challenges = read('adventure_challenges', false);
    let missions = read('adventure_missions'), collections = read('adventure_collections'), wheel = read('adventure_wheel');
    let bloodCastle = read('adventure_blood_castle'), worldBoss = read('adventure_world_boss'), pet = read('pet_feed_enabled');
    let autoReset = read('adventure_reset');
    let daily = read('daily_enabled'), chest = read('chest_enabled'), mining = read('mining_enabled');
    let farmFloor = Math.min(20, Math.max(1, Number(localStorage.getItem('idleRPGMU_adventure_floor')) || 20));
    let maxAttempts = Math.min(3, Math.max(1, Number(localStorage.getItem('idleRPGMU_adventure_attempts')) || 3));
    let minChance = Math.min(100, Math.max(0, Number(localStorage.getItem('idleRPGMU_adventure_chance') ?? 100)));
    if (!localStorage.getItem('idleRPGMU_events_v94')) {
        challenges = true; maxAttempts = 3;
        save('adventure_challenges', true); save('adventure_attempts', 3); save('events_v94', true);
    }
    let selectedMap = localStorage.getItem('idleRPGMU_map') || '';
    let owned = null, moreTarget = null, openedAt = 0, lastAction = 0, status = '', closingOwned = false, closeAttempts = 0;
    const checkedAt = { maps: 0, progression: 0, missions: 0, collections: 0, reset: 0, worldBoss: 0, challenges: 0, pet: 0, daily: 0, mining: 0 };
    let petDue = Number(localStorage.getItem('idleRPGMU_daily_finish')) || 0;
    let missionDue = Number(localStorage.getItem('idleRPGMU_missions_due')) || 0;
    let petClaimAt = 0, petDailyCheckedFor = 0;
    let dailyDue = Number(localStorage.getItem('idleRPGMU_daily_v2_finish')) || 0;
    let chestLimitRecheck = 0, chestClaimAt = 0, chestRetryAt = 0, dailyClaimAt = 0;
    let miningSavePending = false;
    let collectionClicks = 0, collectionRetryAt = 0, wheelRetryAt = 0, lastWheelAt = 0;
    let bloodCastleRetryAt = 0, soloEntryPending = null;
    let lastWorldAttackAt = 0, worldPending = null;
    const challengePending = { Dungeon: null, Boss: null };
    let lastResetAt = 0;

    function tr(key, args = {}) {
        return Object.entries(args).reduce((s, [k, v]) => s.replace('{' + k + '}', v), TEXT[lang]?.[key] || TEXT.en[key] || key);
    }
    function visible(el) {
        if (!el) return false;
        const r = el.getBoundingClientRect?.();
        if (r && (!r.width || !r.height)) return false;
        const style = window.getComputedStyle(el);
        return style.display !== 'none' && style.visibility !== 'hidden';
    }
    function gameButtons() {
        return [...document.querySelectorAll('button')].filter(b => !b.closest('#idle-auto-panel') && visible(b));
    }
    function button(pattern, root = document) {
        return [...root.querySelectorAll('button')].find(b => visible(b)
            && !b.closest('#idle-auto-panel')
            && (pattern.test((b.getAttribute('aria-label') || '').trim())
                || pattern.test((b.textContent || '').trim())));
    }
    function heading(pattern) {
        return [...document.querySelectorAll('h1,h2,h3')].find(h => visible(h) && pattern.test(h.textContent.trim()));
    }
    function adventure() {
        const h = heading(/\b(?:Floor|Этаж)\s+\d+\b/i);
        return h ? h.closest('[aria-label="Adventure"]') || h.closest('main') || document.body : null;
    }
    function morePopover() {
        return [...document.querySelectorAll('[role="dialog"], dialog[open]')].find(d => visible(d)
            && (/Shortcuts|Быстрый доступ/i.test(d.getAttribute('aria-label') || '')
                || (button(/^Collections\b|^Коллекции\b/i, d) && button(/^Mining$|^Добыча$/i, d)))
            && !button(/^Close$|^Закрыть$/i, d));
    }
    function hasManualPanel() {
        const shortcuts = morePopover();
        return [...document.querySelectorAll('dialog[open], [role="dialog"]')].some(d => visible(d) && d !== shortcuts)
            || !!button(/^Close(?: Pet panel| Daily Reward| Online Chest| System Navigation)?$|^Закрыть$/i);
    }
    function openTask(name, control) {
        if (!control || !visible(control) || hasManualPanel()) return false;
        control.click(); owned = name; closingOwned = false; closeAttempts = 0;
        openedAt = Date.now(); lastAction = Date.now(); return true;
    }
    function ownedCloseButton() {
        if (!owned) return null;
        const pattern = owned === 'pet' ? /^Close(?: Pet panel)?$|^Закрыть питомца$|^Закрыть$/i
            : owned === 'daily' ? /^Close(?: Daily Reward)?$|^Закрыть ежедневную награду$|^Закрыть$/i
                : owned === 'chest' ? /^Close(?: Online Chest)?$|^Закрыть сундук$|^Закрыть$/i : /^Close$|^Закрыть$/i;
        const dialogs = [...document.querySelectorAll('dialog[open], [role="dialog"]')].filter(visible);
        const labels = { maps: /Maps|Карты/i, progression: /Progression|Прогресс/i, missions: /Missions|Задания/i,
            challenges: /Challenges|Испытания/i, collections: /Collections|Коллекции/i,
            wheel: /Wheel of Fortune|Колесо удачи/i, bloodCastle: /Blood Castle|Кровавый замок/i,
            reset: /Character|Персонаж/i, pet: /Pet|Питом/i, daily: /Daily Reward|Ежеднев/i,
            chest: /Online Chest|Сундук/i, mining: /Idle dashboard|Mining|Добыча/i,
            worldBoss: /Idle dashboard|World boss|Мировой босс/i };
        const matching = dialogs.filter(d => labels[owned]?.test(`${d.getAttribute('aria-label') || ''} ${d.querySelector('h1,h2,h3')?.textContent || ''}`));
        for (const dialog of matching.reverse()) {
            const close = button(pattern, dialog);
            if (close) return close;
        }
        // The dashboard is sometimes a non-dialog overlay. A single visible Close is safe
        // while this task owns the window; never use this fallback for a manually opened one.
        const closes = gameButtons().filter(b => pattern.test((b.getAttribute('aria-label') || b.textContent || '').trim()));
        return closes.length === 1 ? closes[0] : null;
    }
    function closeTask(control) {
        if (!owned) return;
        if (owned === 'more') {
            const entry = moreTarget ? button(moreEntryPattern(moreTarget)) : null;
            const more = button(/^More$|^Ещё$/i);
            if (more && !hasManualPanel() && (entry || more.getAttribute('aria-expanded') === 'true')) more.click();
            moreTarget = null; owned = null; closingOwned = false; closeAttempts = 0; lastAction = Date.now();
            return;
        }
        const close = control && visible(control) ? control : ownedCloseButton();
        if (close) {
            close.click(); closingOwned = true; closeAttempts++; lastAction = Date.now();
        } else {
            owned = null; closingOwned = false; closeAttempts = 0; lastAction = Date.now();
        }
    }
    function due(name, interval) { return Date.now() - checkedAt[name] >= interval; }
    function moreEntryPattern(name) {
        return name === 'collections' ? /^Collections\b|^Коллекции\b/i
            : name === 'pet' ? /^Pet System$|^Система питомцев$/i
                : name === 'wheel' ? /^Wheel of Fortune$|^Колесо удачи$/i : /^Mining$|^Добыча$/i;
    }
    function revealMore(name, target) {
        const more = button(/^More$|^Ещё$/i);
        if (!openTask('more', more)) return false;
        moreTarget = target;
        setStatus(tr('checking', { name }));
        return true;
    }
    function moreTask() {
        const target = moreTarget;
        if (!target) { closeTask(); return null; }
        const entry = button(moreEntryPattern(target));
        if (entry && !entry.disabled && !hasManualPanel()) {
            entry.click(); owned = target; moreTarget = null;
            openedAt = Date.now(); lastAction = Date.now();
            return tr('checking', { name: tr(target) });
        }
        if (Date.now() - openedAt > 12000) { closeTask(); checkedAt[target] = Date.now(); }
        return tr('checking', { name: tr(target) });
    }
    function clock(text) {
        const m = text.match(/(\d{1,3}):(\d{2}):(\d{2})/);
        return m ? (Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3])) * 1000 : 0;
    }
    function format(ms) {
        const s = Math.max(0, Math.ceil(ms / 1000));
        return `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    }
    function setStatus(s) { status = s; const el = document.getElementById('auto-stage'); if (el) el.textContent = s; }
    function setText(id, value) { const el = document.getElementById(id); if (el) el.textContent = value; }

    function createPanel() {
        document.getElementById('idle-auto-panel')?.remove();
        const panel = document.createElement('div'); panel.id = 'idle-auto-panel';
        Object.assign(panel.style, { position: 'fixed', bottom: '10px', left: '10px', zIndex: '2147483646',
            background: 'rgba(25,25,30,.95)', color: 'white', padding: '10px', border: '1px solid #555',
            borderRadius: '8px', font: '12px Arial,sans-serif', minWidth: '245px', maxHeight: 'calc(100vh - 20px)', overflowY: 'auto' });
        const toggle = (id, label) => `<div style="display:flex;justify-content:space-between;align-items:center;margin:5px 0;gap:8px"><span>${tr(label)}</span><button type="button" id="${id}" style="border:0;border-radius:4px;padding:3px 8px;cursor:pointer;color:white">ON</button></div>`;
        panel.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
            <strong>${tr('title')}</strong><span><button id="lang-btn" type="button">${lang.toUpperCase()}</button>
            <button id="auto-btn" type="button">ON</button><button id="collapse-btn" type="button" aria-controls="auto-content" aria-expanded="${!collapsed}">${collapsed ? '+' : '−'}</button></span></div>
            <div id="auto-content" style="display:${collapsed ? 'none' : 'block'}">
            <div style="margin-top:7px">${tr('stage')}: <b id="auto-stage">${status}</b></div>
            <div style="margin-top:7px">${tr('map')}: <select id="map-select" style="width:100%;background:#222;color:white"><option value="">…</option></select></div>
            <div id="map-progress" style="margin-top:3px;color:#ddd">…</div>
            ${toggle('map-btn', 'autoMap')}
            <label>${tr('floor')}: <select id="floor-select">${Array.from({ length: 20 }, (_, i) => `<option value="${i + 1}"${farmFloor === i + 1 ? ' selected' : ''}>${i + 1}</option>`).join('')}</select></label>
            ${toggle('flawless-btn', 'flawless')}${toggle('missions-btn', 'missions')}<div id="missions-status">…</div>${toggle('collections-btn', 'collections')}
            ${toggle('wheel-btn', 'wheel')}${toggle('blood-castle-btn', 'bloodCastle')}
            ${toggle('world-boss-btn', 'worldBoss')}${toggle('challenges-btn', 'challenges')}
            ${toggle('reset-btn', 'reset')}
            <div style="display:flex;justify-content:space-between"><label>${tr('attempts')}: <select id="attempts-select">${[1, 2, 3].map(n => `<option${maxAttempts === n ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
            <label>${tr('chance')}: <input id="chance-input" type="number" min="0" max="100" value="${minChance}" style="width:40px">%</label></div>
            ${toggle('pet-btn', 'pet')}<div id="pet-status">…</div>
            ${toggle('daily-btn', 'daily')}<div id="daily-status">…</div>
            ${toggle('chest-btn', 'chest')}<div id="chest-status">…</div>
            ${toggle('mining-btn', 'mining')}<div style="font-size:10px;color:#ffca28">${tr('miningHint')}</div>
            </div>`;
        (document.body || document.documentElement).appendChild(panel);
        const bindings = [
            ['auto-btn', 'auto_enabled', () => enabled, v => enabled = v],
            ['map-btn', 'auto_map', () => autoMap, v => autoMap = v],
            ['flawless-btn', 'adventure_flawless', () => flawless, v => flawless = v],
            ['missions-btn', 'adventure_missions', () => missions, v => missions = v],
            ['collections-btn', 'adventure_collections', () => collections, v => collections = v],
            ['wheel-btn', 'adventure_wheel', () => wheel, v => wheel = v],
            ['blood-castle-btn', 'adventure_blood_castle', () => bloodCastle, v => bloodCastle = v],
            ['world-boss-btn', 'adventure_world_boss', () => worldBoss, v => worldBoss = v],
            ['reset-btn', 'adventure_reset', () => autoReset, v => autoReset = v],
            ['challenges-btn', 'adventure_challenges', () => challenges, v => challenges = v],
            ['pet-btn', 'pet_feed_enabled', () => pet, v => pet = v],
            ['daily-btn', 'daily_enabled', () => daily, v => daily = v],
            ['chest-btn', 'chest_enabled', () => chest, v => chest = v],
            ['mining-btn', 'mining_enabled', () => mining, v => mining = v]
        ];
        for (const [id, key, get, set] of bindings) {
            document.getElementById(id).addEventListener('click', () => { set(!get()); save(key, get()); paint(); });
        }
        document.getElementById('collapse-btn').addEventListener('click', () => {
            collapsed = !collapsed; save('panel_collapsed', collapsed);
            document.getElementById('auto-content').style.display = collapsed ? 'none' : 'block'; paint();
        });
        document.getElementById('lang-btn').addEventListener('click', () => {
            lang = lang === 'ru' ? 'en' : 'ru'; save('lang', lang); createPanel();
        });
        document.getElementById('map-select').addEventListener('change', e => {
            selectedMap = e.target.value; save('map', selectedMap);
            autoMap = false; save('auto_map', false); checkedAt.maps = 0; paint();
        });
        document.getElementById('floor-select').addEventListener('change', e => {
            farmFloor = Number(e.target.value); save('adventure_floor', farmFloor);
        });
        document.getElementById('attempts-select').addEventListener('change', e => {
            maxAttempts = Number(e.target.value); save('adventure_attempts', maxAttempts);
        });
        document.getElementById('chance-input').addEventListener('change', e => {
            minChance = Math.min(100, Math.max(0, Number(e.target.value) || 0));
            e.target.value = minChance; save('adventure_chance', minChance);
        });
        paint(); updateMapSelect(); updateMapReadout();
    }
    function paint() {
        const states = { 'auto-btn': enabled, 'map-btn': autoMap, 'flawless-btn': flawless,
            'missions-btn': missions, 'collections-btn': collections, 'wheel-btn': wheel,
            'blood-castle-btn': bloodCastle, 'world-boss-btn': worldBoss,
            'reset-btn': autoReset, 'challenges-btn': challenges, 'pet-btn': pet,
            'daily-btn': daily, 'chest-btn': chest, 'mining-btn': mining };
        for (const [id, value] of Object.entries(states)) {
            const el = document.getElementById(id);
            if (el) { el.textContent = tr(value ? 'on' : 'off'); el.style.background = value ? '#388e3c' : '#b43d3d'; }
        }
        const collapse = document.getElementById('collapse-btn');
        if (collapse) { collapse.textContent = collapsed ? '+' : '−'; collapse.title = tr(collapsed ? 'expand' : 'collapse'); collapse.setAttribute('aria-expanded', String(!collapsed)); }
    }

    function mapLabel(b) { return `${b.getAttribute('aria-label') || ''} ${b.textContent || ''}`.trim(); }
    function mapButtons() {
        return gameButtons().filter(b => /(?:unlock\s*Reset|откр.*сброс|Reset\s*[\d,]+)/i.test(mapLabel(b))
            && (b.classList?.contains('destination-map')
                || /(?:Available|Current|Locked|Wait\s*\d|Travel|Доступ|Текущ|Закрыт)/i.test(mapLabel(b))));
    }
    function mapLocked(b) { return /Locked|Закрыт|Заблокирован/i.test(mapLabel(b)); }
    function mapName(b) {
        const title = b.querySelector('i')?.textContent?.trim();
        return title || (b.getAttribute('aria-label') || b.textContent || '')
            .split(/,?\s*(?:unlock\s*Reset|откр.*сброс|Reset\s*[\d,]+)/i)[0].trim();
    }
    function currentMap() {
        const match = heading(/\b(?:Floor|Этаж)\s+\d+\b/i)?.textContent.trim()
            .match(/^(.+?)\s*[·•]\s*(?:Floor|Этаж)\s+(\d+)/i);
        return match ? { name: match[1].trim(), floor: Number(match[2]) } : null;
    }
    function updateMapReadout() {
        const current = currentMap();
        if (!current) return;
        setText('map-progress', `${current.name} · ${lang === 'ru' ? 'этаж' : 'floor'} ${current.floor}/20`);
        const select = document.getElementById('map-select');
        if (!select) return;
        if (!selectedMap) { selectedMap = current.name; save('map', selectedMap); }
        if (![...select.options].some(o => o.value === selectedMap)) {
            const option = document.createElement('option'); option.value = option.textContent = selectedMap;
            select.appendChild(option);
        }
        select.value = selectedMap;
    }
    function updateMapSelect() {
        // Disabled may mean a short travel cooldown, not a locked destination.
        const maps = mapButtons().filter(b => !mapLocked(b));
        if (!maps.length) return;
        if (autoMap && selectedMap !== mapName(maps[maps.length - 1])) {
            selectedMap = mapName(maps[maps.length - 1]); save('map', selectedMap);
        }
        const select = document.getElementById('map-select'); if (!select) return;
        const names = maps.map(mapName);
        if (!names.includes(selectedMap) && selectedMap) names.push(selectedMap);
        if (names.join('|') !== [...select.options].map(o => o.value).join('|')) {
            select.replaceChildren(...names.map(name => { const o = document.createElement('option'); o.value = o.textContent = name; return o; }));
        }
        select.value = selectedMap;
    }
    function mapTask() {
        const maps = mapButtons();
        if (maps.length) {
            updateMapSelect();
            const target = maps.find(b => mapName(b) === selectedMap);
            const current = maps.find(b => /Current|Текущ/i.test(mapLabel(b)));
            if (target && target !== current && mapName(target) !== currentMap()?.name
                && !target.disabled && !mapLocked(target)) {
                target.click(); checkedAt.maps = Date.now(); lastAction = Date.now();
                if (owned === 'maps') closeTask();
                return tr('mapTravel', { name: selectedMap });
            }
            if (target && target.disabled && !mapLocked(target) && target !== current
                && mapName(target) !== currentMap()?.name && owned === 'maps'
                && Date.now() - openedAt < 10000) return tr('mapOpen');
            if (owned === 'maps') closeTask(button(/^Close$|^Закрыть$/i));
            checkedAt.maps = target && target.disabled && !mapLocked(target) ? Date.now() - CHECK.maps + 5000 : Date.now();
            return null;
        }
        if (owned === 'maps') {
            if (Date.now() - openedAt > 8000) { closeTask(); checkedAt.maps = Date.now(); }
            return tr('mapOpen');
        }
        if (!due('maps', CHECK.maps)) return null;
        // The More shortcuts popover can remain open after a manual visit. Dismiss it
        // before opening Maps; it is not a blocking game dialog.
        if (morePopover()) {
            const more = button(/^More$|^Ещё$/i);
            if (more) { more.click(); lastAction = Date.now(); return tr('mapOpen'); }
        }
        const open = button(/^Maps?$|^Карты$/i);
        return openTask('maps', open) ? tr('mapOpen') : null;
    }

    function floorTask() {
        const root = adventure() || heading(/^Progression$|^Прогресс$/i)?.closest('dialog,[role="dialog"]');
        if (!root) return tr('unsupported');
        const currentHeading = heading(/\b(?:Floor|Этаж)\s+\d+\b/i);
        const label = b => b?.getAttribute('aria-label') || b?.textContent || '';
        const floorButtons = gameButtons().filter(b => /^(?:Floor|Этаж)\s+\d+\b/i.test(label(b)));
        const current = Number(currentHeading?.textContent.match(/(?:Floor|Этаж)\s+(\d+)/i)?.[1]
            || label(floorButtons.find(b => /\bCurrent\b|\bТекущ/i.test(label(b)))).match(/(?:Floor|Этаж)\s+(\d+)/i)?.[1]);
        if (!Number.isInteger(current)) return tr('waiting');
        if (!floorButtons.length && owned === 'progression') {
            if (Date.now() - openedAt > 10000) { closeTask(); checkedAt.progression = Date.now(); }
            return tr('checking', { name: tr('map') });
        }
        if (!floorButtons.length && (flawless || current > farmFloor) && due('progression', CHECK.progression)) {
            const opener = button(/\b(?:Floor|Этаж)\s+\d+\b/i, root);
            if (openTask('progression', opener)) return tr('checking', { name: tr('map') });
        }
        const floors = floorButtons.map(b => ({ button: b, number: Number(label(b).match(/\d+/)?.[0]),
            flawless: /Flawless victory|Без потерь/i.test(label(b)) }));
        const target = floors.find(f => f.number === farmFloor);
        const missing = flawless && target && !target.button.disabled
            ? floors.filter(f => f.number < current && f.number <= farmFloor && !f.flawless && !f.button.disabled)
                .sort((a, b) => a.number - b.number)[0] : null;
        const desired = missing || (target && !target.button.disabled ? target : null);
        const climb = !desired && (floorButtons.length > 0 || current < farmFloor);
        if (desired && desired.number !== current && Date.now() - lastAction > 1500) {
            desired.button.click(); lastAction = Date.now();
            return missing ? tr('replay', { n: desired.number }) : tr('hold', { n: desired.number });
        }
        const mode = button(climb ? /^Climb$|^Подъём$/i : /^Hold$|^Удерживать$/i, root);
        if (mode && mode.getAttribute('aria-pressed') !== 'true' && Date.now() - lastAction > 1500) {
            mode.click(); lastAction = Date.now();
            return climb ? tr('climb', { n: farmFloor }) : tr('hold', { n: farmFloor });
        }
        if (owned === 'progression') { closeTask(); checkedAt.progression = Date.now(); }
        return missing ? tr('replay', { n: desired.number }) : climb ? tr('climb', { n: farmFloor }) : tr('hold', { n: farmFloor });
    }

    function tabPanel(tab) {
        for (let node = tab?.parentElement; node && node !== document.body; node = node.parentElement) {
            if (node.querySelectorAll('[role="tab"]').length >= 4 && node.querySelectorAll('button').length >= 6
                && [...node.querySelectorAll('button')].some(b => /^(Close|Закрыть)$/i.test((b.getAttribute('aria-label') || b.textContent).trim()))) return node;
        }
        return tab?.closest('dialog,[role="dialog"]') || null;
    }
    function missionShortcut() {
        return gameButtons().find(b => /^(?:Mission\s+\d+\s*\/\s*10|All missions done today|New missions in|Задание\s+\d+\s*\/\s*10)/i
            .test((b.getAttribute('aria-label') || b.textContent || '').trim()))
            || gameButtons().find(b => /^(?:Win \d+ fights|Defeat [\d,]+ monsters|Daily challenges:\s*\d+|Open \d+ Online Chest)/i
                .test((b.getAttribute('aria-label') || b.textContent || '').trim()));
    }
    function syncMissionDue() {
        const shortcut = missionShortcut();
        const label = shortcut?.getAttribute('aria-label') || shortcut?.textContent || '';
        if (!/All missions done today|Все задания.*сегодня/i.test(label)) {
            if (missionDue && /^(?:Mission|Задание)\s+\d+/i.test(label)) {
                missionDue = 0; save('missions_due', 0);
            }
            return false;
        }
        const remaining = clock(label);
        if (remaining) {
            const dueAt = Date.now() + remaining;
            if (Math.abs(dueAt - missionDue) > 5000) { missionDue = dueAt; save('missions_due', missionDue); }
        }
        return true;
    }

    function missionsTask(quickOnly = false) {
        if (!missions) return null;
        // The small mission card exposes a Claim button without opening a panel.
        const card = missionShortcut();
        let quick = null;
        for (let node = card?.parentElement, depth = 0; node && depth < 4; node = node.parentElement, depth++) {
            const buttons = [...node.querySelectorAll('button')];
            quick = buttons.find(b => b !== card && /^(Claim|Забрать)$/i.test((b.getAttribute('aria-label') || b.textContent).trim()));
            if (quick) break;
        }
        if (!quick && card && !hasManualPanel()) quick = button(/^Claim$|^Забрать$/i, adventure() || document);
        if (quick && !quick.disabled && visible(quick)
            && Date.now() - lastAction > 1500) {
            quick.click(); lastAction = Date.now(); return tr('claim', { name: tr('missions') });
        }
        if (quickOnly) return null;
        const selected = [...document.querySelectorAll('[role="tab"][aria-selected="true"]')]
            .find(b => /^(Missions|Задания)$/i.test(b.textContent.trim()));
        if (selected) {
            const panel = tabPanel(selected);
            const claim = panel && button(/^(Claim|Забрать|Prize for \d+ missions)$/i, panel);
            if (claim && !claim.disabled && Date.now() - lastAction > 1500) {
                claim.click(); lastAction = Date.now(); return tr('claim', { name: tr('missions') });
            }
            if (owned === 'missions') closeTask(panel && button(/^Close$|^Закрыть$/i, panel));
            checkedAt.missions = Date.now(); return null;
        }
        if (owned === 'missions') { if (Date.now() - openedAt > 8000) closeTask(); return tr('checking', { name: tr('missions') }); }
        if (syncMissionDue()) return null;
        if (missionDue > Date.now() && !missionShortcut()) return null;
        const label = missionShortcut()?.getAttribute('aria-label') || missionShortcut()?.textContent || '';
        const ready = /\bClaim\b|\bReady\b|Забрать|Готово/i.test(label);
        if (!due('missions', ready ? 15000 : CHECK.missions)) return null;
        return openTask('missions', card) ? tr('checking', { name: tr('missions') }) : null;
    }

    function collectionsTask() {
        if (!collections) return null;
        const title = heading(/^Collections$|^Коллекции$/i);
        if (title) {
            const panel = title.closest('dialog,[role="dialog"]') || title.parentElement?.parentElement;
            if (!panel || !button(/^Close$|^Закрыть$/i, panel)) return null;
            const allSets = button(/^All sets$|^Все наборы$/i, panel);
            if (owned === 'collections' && allSets
                && (allSets.getAttribute('aria-pressed') === 'false' || allSets.getAttribute('aria-selected') === 'false')
                && Date.now() - lastAction > 1500) {
                allSets.click(); lastAction = Date.now();
                return tr('checking', { name: tr('collections') });
            }
            const claims = panel && [...panel.querySelectorAll('button')].filter(b =>
                /^(Claim|Claim reward|Забрать|Получить)$/i.test((b.getAttribute('aria-label') || b.textContent).trim())
                && !b.disabled && visible(b));
            if (claims?.length && collectionClicks < 20 && Date.now() - lastAction > 1500) {
                claims[0].click(); collectionClicks++; lastAction = Date.now();
                return tr('claim', { name: tr('collections') });
            }
            if (owned === 'collections' && (!claims?.length || collectionClicks >= 20)) {
                const close = panel && button(/^Close(?: Collections)?$|^Закрыть$/i, panel);
                closeTask(close); checkedAt.collections = Date.now(); collectionRetryAt = Date.now() + 60000;
            }
            return owned === 'collections' ? tr('checking', { name: tr('collections') }) : null;
        }
        if (owned === 'collections') {
            if (Date.now() - openedAt > 8000) { closeTask(); checkedAt.collections = Date.now(); collectionRetryAt = Date.now() + 60000; }
            return tr('checking', { name: tr('collections') });
        }
        if (Date.now() < collectionRetryAt || !due('collections', CHECK.collections)) return null;
        const entry = gameButtons().find(b => {
            const name = `${b.getAttribute('aria-label') || ''} ${b.textContent || ''}`;
            return /Collections|Коллекции/i.test(name) && (/Claim|Забрать|Получить|\d+\s*\/\s*\d+/i.test(b.textContent || ''));
        });
        if (!entry) return revealMore(tr('collections'), 'collections') ? tr('checking', { name: tr('collections') }) : null;
        if (!openTask('collections', entry)) return null;
        collectionClicks = 0;
        return tr('checking', { name: tr('collections') });
    }

    function wheelTask() {
        if (!wheel) return null;
        const title = heading(/^Wheel of Fortune$|^Колесо удачи$/i);
        if (title) {
            const panel = title.closest('dialog,[role="dialog"]') || title.parentElement?.parentElement;
            if (!panel || !button(/^Close$|^Закрыть$/i, panel)) return null;
            const info = panel.textContent || '';
            // The game explicitly labels these as earned, free spins. Never use a paid control.
            const free = /Free spins only|Только бесплатные вращения/i.test(info);
            const remaining = Number((info.match(/Spins today\s*(\d+)|Вращени[йя] сегодня\s*(\d+)/i) || []).slice(1).find(Boolean));
            const claim = button(/^Claim$|^Забрать$/i, panel);
            if (claim && !claim.disabled && Date.now() - lastAction > 1500) {
                claim.click(); lastAction = Date.now(); return tr('claim', { name: tr('wheel') });
            }
            const spin = button(/^Spin$|^Крутить$/i, panel);
            if (free && remaining > 0 && spin && !spin.disabled && Date.now() - lastWheelAt > 8000
                && Date.now() - lastAction > 1500) {
                lastWheelAt = Date.now(); spin.click(); lastAction = Date.now();
                return tr('checking', { name: tr('wheel') });
            }
            if (owned === 'wheel' && remaining === 0 && Date.now() - lastWheelAt > 8000) {
                const next = (info.match(/New spin in\s*(\d{1,3}:\d{2}:\d{2})/i) || [])[1];
                closeTask(button(/^Close$|^Закрыть$/i, panel));
                wheelRetryAt = Date.now() + (next ? Math.min(clock(next), 30 * 60000) : 5 * 60000);
            }
            return owned === 'wheel' ? tr('checking', { name: tr('wheel') }) : null;
        }
        if (owned === 'wheel') {
            if (Date.now() - openedAt > 30000) { closeTask(); wheelRetryAt = Date.now() + 30000; }
            return tr('checking', { name: tr('wheel') });
        }
        if (Date.now() < wheelRetryAt) return null;
        const entry = gameButtons().find(b => /Wheel of Fortune|Колесо удачи/i.test(b.getAttribute('aria-label') || b.textContent)
            && /Spins:\s*[1-9]\d*|Вращени[йя]:\s*[1-9]\d*/i.test(b.textContent || ''));
        if (entry) return openTask('wheel', entry) ? tr('checking', { name: tr('wheel') }) : null;
        const moreEntry = button(/^Wheel of Fortune$|^Колесо удачи$/i);
        if (!moreEntry) return revealMore(tr('wheel'), 'wheel') ? tr('checking', { name: tr('wheel') }) : null;
        return openTask('wheel', moreEntry) ? tr('checking', { name: tr('wheel') }) : null;
    }

    function soloBloodCastlePanel() {
        const title = heading(/^Solo Blood Castle$|^Одиночный Кровавый замок$/i);
        for (let node = title; node && node !== document.body; node = node.parentElement) {
            if (/Free entries|Бесплатные входы/i.test(node.textContent || '')
                && button(/^Close$|^Закрыть$/i, node)) return node;
        }
        return null;
    }
    function soloEntryCounts(panel) {
        const rows = [...panel.querySelectorAll('dt')];
        const count = pattern => {
            const row = rows.find(dt => pattern.test(dt.textContent.trim()));
            return Number(row?.nextElementSibling?.textContent?.match(/\d+/)?.[0]);
        };
        return { free: count(/^Free entries$/i), ticket: count(/^Ticket entries$/i), ownedTickets: count(/^Tickets owned$/i) };
    }
    function bloodCastleTask() {
        if (!bloodCastle) return null;
        const panel = soloBloodCastlePanel();
        if (panel) {
            if (!owned) { owned = 'bloodCastle'; openedAt = Date.now(); }
            const info = panel.textContent || '';
            const counts = soloEntryCounts(panel);
            const chanceBar = [...panel.querySelectorAll('[role="progressbar"]')].find(el => /Win chance/i.test(el.getAttribute('aria-label') || ''));
            const chance = Number(chanceBar?.getAttribute('aria-valuenow')
                ?? chanceBar?.getAttribute('aria-valuetext')?.match(/\d+/)?.[0]
                ?? info.match(/Win chance\s*[·:]?\s*(\d+)\s*%/i)?.[1]);
            const close = button(/^Close$|^Закрыть$/i, panel);
            if (soloEntryPending) {
                const changed = counts[soloEntryPending.kind] < soloEntryPending.left;
                if (changed || /In progress|Paused|Victory|Defeat|Time is up|Entry refunded/i.test(info)) soloEntryPending = null;
                else if (Date.now() - soloEntryPending.at < 20000) return tr('checking', { name: tr('bloodCastle') });
                else { soloEntryPending = null; bloodCastleRetryAt = Date.now() + 60000; }
            }
            // The game advances an active run itself. Never abandon it or close its locked window.
            if (/In progress/i.test(info) || panel.querySelector('[data-status="active"], [data-status="finished"]'))
                return tr('checking', { name: tr('bloodCastle') });
            const resume = button(/^Resume$|^Продолжить$/i, panel);
            if (resume && !resume.disabled && Date.now() - lastAction > 1500) {
                resume.click(); lastAction = Date.now(); return tr('checking', { name: tr('bloodCastle') });
            }
            const back = button(/^Back$|^Назад$/i, panel);
            if (back && !back.disabled && Date.now() - lastAction > 1500) {
                back.click(); lastAction = Date.now(); return tr('claim', { name: tr('bloodCastle') });
            }
            const free = button(/^Enter$|^Войти$/i, panel);
            const ticket = button(/^Enter\s*[·•-]\s*1 Ticket$|^Войти\s*[·•-]\s*1 билет/i, panel);
            const kind = counts.free > 0 && free && !free.disabled ? 'free'
                : counts.free === 0 && counts.ticket > 0 && counts.ownedTickets > 0 && ticket && !ticket.disabled ? 'ticket' : null;
            const control = kind === 'free' ? free : ticket;
            if (kind && chance === 100 && Date.now() >= bloodCastleRetryAt && Date.now() - lastAction > 1500) {
                soloEntryPending = { kind, left: counts[kind], at: Date.now() };
                control.click(); lastAction = Date.now();
                return tr('checking', { name: tr('bloodCastle') });
            }
            if (owned === 'bloodCastle' && !soloEntryPending && !resume && !back) {
                closeTask(close); bloodCastleRetryAt = Date.now() + 30 * 60000;
            }
            return tr('checking', { name: tr('bloodCastle') });
        }
        if (owned === 'bloodCastle') {
            if (Date.now() - openedAt > 12000) { closeTask(); bloodCastleRetryAt = Date.now() + 60000; }
            return tr('checking', { name: tr('bloodCastle') });
        }
        if (Date.now() < bloodCastleRetryAt) return null;
        const entry = gameButtons().find(b => /^Solo Blood Castle\b/i.test((b.getAttribute('aria-label') || b.textContent || '').trim()));
        return openTask('bloodCastle', entry) ? tr('checking', { name: tr('bloodCastle') }) : null;
    }

    function eventResultTask() {
        const title = heading(/^EXP Applied$|^Опыт применён$/i);
        if (!title) return null;
        let panel = title.closest('dialog,[role="dialog"]');
        if (!panel) {
            for (let node = title.parentElement, depth = 0; node && depth < 8; node = node.parentElement, depth++) {
                if (/Event Reward/i.test(node.textContent || '') && button(/^Continue$|^Продолжить$/i, node)) {
                    panel = node; break;
                }
            }
        }
        if (!panel || !/Event Reward/i.test(panel.textContent || '')) return null;
        const proceed = button(/^Continue$|^Продолжить$/i, panel);
        if (!proceed || proceed.disabled) return tr('eventResult');
        if (Date.now() - lastAction < 1200) return tr('eventResult');
        proceed.click(); lastAction = Date.now();
        if (owned === 'bloodCastle') { owned = null; closingOwned = false; closeAttempts = 0; }
        return tr('eventResult');
    }

    function worldBossTask() {
        if (!worldBoss) return null;
        const selected = [...document.querySelectorAll('[role="tab"][aria-selected="true"]')]
            .find(b => /^(World boss|Мировой босс)$/i.test(b.textContent.trim()))
            || gameButtons().find(b => /^(World boss|Мировой босс)$/i.test(b.textContent.trim())
                && b.getAttribute('aria-pressed') === 'true');
        if (selected) {
            let section = selected.closest('dialog,[role="dialog"]') || tabPanel(selected);
            for (let node = selected.parentElement, depth = 0; !section && node && depth < 8; node = node.parentElement, depth++) {
                if (/Three attacks per account daily|Три атаки.*в день|Boss defeated/i.test(node.textContent || '')
                    && button(/^Close$|^Закрыть$/i, node)) section = node;
            }
            if (!section) {
                if (owned === 'worldBoss' && Date.now() - openedAt > 10000) closeTask();
                return tr('checking', { name: tr('worldBoss') });
            }
            const claim = button(/^Claim\b|^Забрать\b/i, section);
            if (claim && !claim.disabled && Date.now() - lastAction > 1500) {
                claim.click(); lastAction = Date.now();
                return tr('claim', { name: tr('worldBoss') });
            }
            const attack = button(/^Attack\s*[·-]|^Атаковать\b/i, section);
            const label = attack?.getAttribute('aria-label') || attack?.textContent || '';
            const remaining = Number((label.match(/(\d+)\s*\/\s*3\s*$/) || [])[1]);
            if (worldPending !== null && remaining < worldPending) worldPending = null;
            if (worldPending !== null && Date.now() - lastWorldAttackAt > 20000) worldPending = null;
            if (remaining > 0 && attack && !attack.disabled && worldPending === null
                && Date.now() - lastWorldAttackAt > 3000 && Date.now() - lastAction > 1500) {
                worldPending = remaining; lastWorldAttackAt = Date.now();
                attack.click(); lastAction = Date.now();
                return tr('checking', { name: tr('worldBoss') });
            }
            if (owned === 'worldBoss' && (!attack || remaining === 0)) {
                closeTask(button(/^Close$|^Закрыть$/i, section));
                checkedAt.worldBoss = Date.now();
            }
            return owned === 'worldBoss' ? tr('checking', { name: tr('worldBoss') }) : null;
        }
        if (owned === 'worldBoss') {
            if (Date.now() - openedAt > 10000) { closeTask(); checkedAt.worldBoss = Date.now(); }
            return tr('checking', { name: tr('worldBoss') });
        }
        if (!due('worldBoss', CHECK.worldBoss)) return null;
        const entry = gameButtons().find(b => /^World boss\b|^Мировой босс\b/i.test((b.getAttribute('aria-label') || b.textContent).trim()));
        return openTask('worldBoss', entry) ? tr('checking', { name: tr('worldBoss') }) : null;
    }

    function currentLevel() {
        const shortcut = button(/^Level\s*\d+\s+reached:\s*open Reset$/i);
        if (shortcut) return Number(shortcut.getAttribute('aria-label')?.match(/^Level\s*(\d+)/i)?.[1]);
        const character = button(/^Character$|^Персонаж$|^View\s+\S+|^Hero$/i);
        for (let node = character, depth = 0; node && depth < 4; node = node.parentElement, depth++) {
            const summary = node.textContent || '';
            if (summary.length > 500) break;
            const match = summary.match(/(?:Level|Уровень)\s*(\d{1,3})\b/i);
            if (match) return Number(match[1]);
        }
        return null;
    }
    function resetTask() {
        if (!autoReset) return null;
        const reset = button(/^Reset at Lv\.\s*400\b|^Сброс.*400\b/i);
        if (reset) {
            if (!reset.disabled && Date.now() - lastResetAt > 5000) {
                lastResetAt = Date.now(); reset.click(); lastAction = Date.now();
                return tr('claim', { name: tr('reset') });
            }
            if (owned === 'reset' && Date.now() - lastResetAt > 1500) closeTask(button(/^Close$|^Закрыть$/i));
            checkedAt.reset = Date.now(); return null;
        }
        if (owned === 'reset') {
            if (Date.now() - openedAt > 10000) { closeTask(); checkedAt.reset = Date.now(); }
            return tr('checking', { name: tr('reset') });
        }
        const level = currentLevel();
        if (level !== null && level < 400) return null;
        if (level === null && !due('reset', CHECK.reset)) return null;
        if (Date.now() - lastResetAt < 5000) return null;
        const open = button(/^Level\s*400\s+reached:\s*open Reset$|^Character$|^Персонаж$|^Hero$/i);
        return openTask('reset', open) ? tr('checking', { name: tr('reset') }) : null;
    }
    function challengeEntry() {
        // The icon's title and 3/6 counter are separate spans. textContent
        // can be "Challenges3/6" although it looks like "Challenges 3/6".
        return gameButtons().find(b => [b.getAttribute('aria-label'), b.getAttribute('title'), b.textContent]
            .some(label => /^Challenges\s*(?:\d+\s*\/\s*\d+)?$|^Испытания\s*(?:\d+\s*\/\s*\d+)?$/i
                .test((label || '').trim())));
    }
    function challengeTask() {
        if (!challenges) return null;
        const selected = [...document.querySelectorAll('[role="tab"][aria-selected="true"]')]
            .find(b => /^(Challenges|Испытания)$/i.test(b.textContent.trim()));
        if (selected) {
            const panel = tabPanel(selected);
            if (!panel) {
                if (owned === 'challenges' && Date.now() - openedAt > 12000) closeTask();
                return tr('checking', { name: tr('challenges') });
            }
            const startPattern = /^Start tier\s*\d+|^Начать.*\d+/i;
            const starts = [...panel.querySelectorAll('button')].filter(b =>
                visible(b) && (startPattern.test((b.getAttribute('aria-label') || '').trim())
                    || startPattern.test((b.textContent || '').trim())));
            // An already open Challenges tab is actionable as well. Keep ownership
            // until the attempt count changes and all eligible attempts are handled.
            if (starts.length && !owned) { owned = 'challenges'; openedAt = Date.now(); }
            let recognized = 0;
            for (const kind of ['Dungeon', 'Boss']) {
                if (Object.entries(challengePending).some(([other, pending]) => other !== kind && pending)) continue;
                let section = null, start = null;
                for (const candidate of starts) {
                    for (let node = candidate.parentElement, depth = 0; !section && node && node !== panel && depth < 12; node = node.parentElement, depth++) {
                        const text = node.textContent || '';
                        const cardStarts = [...node.querySelectorAll('button')].filter(b => starts.includes(b));
                        if (/Attempts today|\d+\s+of\s+\d+\s+left today/i.test(text) && /Win chance|Шанс победы/i.test(text)
                            && cardStarts.length === 1) {
                            const headings = [...node.querySelectorAll('h1,h2,h3,h4,h5,strong')]
                                .map(h => h.textContent.trim());
                            const belongs = headings.some(h => h.toLowerCase() === kind.toLowerCase())
                                || text.trim().toLowerCase().startsWith(kind.toLowerCase());
                            if (belongs) { section = node; start = candidate; }
                        }
                    }
                    if (section) break;
                }
                if (!section) continue;
                recognized++;
                const count = section.textContent.match(/Attempts today:?\s*(\d+)\s+of\s+(\d+)|(\d+)\s+of\s+(\d+)\s+left today/i);
                if (!count) continue;
                const remaining = Number(count[1] || count[3]), total = Number(count[2] || count[4]);
                const pending = challengePending[kind];
                if (pending && remaining < pending.remaining) challengePending[kind] = null;
                else if (pending && Date.now() - pending.at < 20000) continue;
                else if (pending) {
                    challengePending[kind] = null;
                    checkedAt.challenges = Date.now();
                    continue;
                }
                const chanceBar = [...section.querySelectorAll('[role="progressbar"]')].find(bar =>
                    /Win chance|Шанс победы/i.test(bar.getAttribute('aria-label') || ''));
                const chance = Number((section.textContent.match(/(?:Win chance|Шанс победы)[^\d]*(\d+(?:[.,]\d+)?)\s*%/i) || [])[1]?.replace(',', '.')
                    ?? chanceBar?.getAttribute('aria-valuenow') ?? chanceBar?.getAttribute('aria-valuetext')?.match(/[\d.]+/)?.[0]);
                const tier = Number((start?.textContent || start?.getAttribute('aria-label') || '').match(/\d+/)?.[0]);
                if (remaining > 0 && total - remaining < maxAttempts && Number.isFinite(chance)
                    && chance < minChance && tier && Date.now() - lastAction > 1500) {
                    const lower = [...section.querySelectorAll('button')].find(b =>
                        !b.disabled && /^Tier\s+\d+$/i.test((b.getAttribute('aria-label') || b.textContent || '').trim())
                        && Number((b.getAttribute('aria-label') || b.textContent).match(/\d+/)?.[0]) === tier - 1);
                    if (lower) {
                        lower.click(); lastAction = Date.now();
                        return tr('checking', { name: `${kind} tier ${tier - 1}` });
                    }
                }
                if (!start || start.disabled || remaining < 1 || total - remaining >= maxAttempts
                    || !Number.isFinite(chance) || chance < minChance
                    || !tier || Date.now() - lastAction < 1500) continue;
                challengePending[kind] = { remaining, at: Date.now() };
                if (!owned) { owned = 'challenges'; openedAt = Date.now(); }
                start.click(); lastAction = Date.now(); checkedAt.challenges = Date.now();
                return tr('challenge', { name: kind });
            }
            if (owned === 'challenges' && Object.values(challengePending).some(Boolean))
                return tr('checking', { name: tr('challenges') });
            if (owned === 'challenges' && starts.length && recognized < starts.length && Date.now() - openedAt < 30000)
                return tr('checking', { name: tr('challenges') });
            if (owned === 'challenges') closeTask(panel && button(/^Close$|^Закрыть$/i, panel));
            checkedAt.challenges = Date.now(); return null;
        }
        if (owned === 'challenges') { if (Date.now() - openedAt > 12000) closeTask(); return tr('checking', { name: tr('challenges') }); }
        if (!due('challenges', CHECK.challenges)) return null;
        if (gameButtons().some(b => /^Challenges\s*0\s*\/\s*6$/i.test(b.textContent.trim()))) {
            checkedAt.challenges = Date.now(); return null;
        }
        return openTask('challenges', challengeEntry())
            ? tr('checking', { name: tr('challenges') }) : null;
    }

    function petPanel() {
        return [...document.querySelectorAll('dialog[open], [role="dialog"]')].find(d => visible(d)
            && (/^Pet$|^Питомец$/i.test(d.getAttribute('aria-label') || '')
                || /^Pet$|^Питомец$/i.test(d.querySelector('h1,h2,h3')?.textContent?.trim() || ''))
            && button(/^Close(?: Pet panel)?$|^Закрыть$/i, d));
    }
    function petTask() {
        if (!pet) return null;
        const panel = petPanel();
        if (panel) {
            const close = button(/^Close(?: Pet panel)?$|^Закрыть$/i, panel);
            if (!owned) { owned = 'pet'; openedAt = Date.now(); }
            const tabs = [...panel.querySelectorAll('[role="tab"]')];
            const dailyTab = tabs.find(tab => /^Daily Reward$|^Ежедневная награда$/i.test(tab.textContent.trim()));
            if (petDailyCheckedFor !== openedAt && dailyTab && dailyTab.getAttribute('aria-selected') !== 'true') {
                dailyTab.click(); lastAction = Date.now();
                return tr('checking', { name: tr('pet') });
            }
            const text = panel.textContent || '';
            if (petDailyCheckedFor !== openedAt) {
                const claimed = button(/^Claimed\b|^Получено\b/i, panel);
                const m = (claimed?.textContent || text).match(/Next in\s*(\d{1,3}:\d{2}:\d{2})/i);
                if (m) { petDue = Date.now() + clock(m[1]); save('daily_finish', petDue); }
                const claim = button(/^Claim all benefits$|^Забрать все награды$/i, panel);
                if (claim && !claim.disabled && Date.now() - petClaimAt > 15000 && Date.now() - lastAction > 1500) {
                    claim.click(); petClaimAt = lastAction = Date.now();
                    return tr('claim', { name: tr('pet') });
                }
                if (petClaimAt && !claimed && Date.now() - petClaimAt < 15000)
                    return tr('checking', { name: tr('pet') });
                petDailyCheckedFor = openedAt;
            }
            const level = Number((text.match(/Level\s+(\d+)\s*\/\s*100/i) || [])[1]);
            const growthTab = tabs.find(tab => /^Growth$|^Рост$/i.test(tab.textContent.trim()));
            if (level < 100 && growthTab && growthTab.getAttribute('aria-selected') !== 'true') {
                growthTab.click(); lastAction = Date.now();
                return tr('checking', { name: tr('pet') });
            }
            const feed = button(/^Feed|^Кормить/i, panel);
            if (level < 100 && feed && !feed.disabled && Date.now() - lastAction > 1500) {
                feed.click(); lastAction = Date.now(); return tr('claim', { name: tr('pet') });
            }
            const evolutionTab = tabs.find(tab => /^Evolution$|^Эволюция$/i.test(tab.textContent.trim()));
            if (level === 100 && !/Evolution complete|Инкубация завершена/i.test(text)
                && evolutionTab && evolutionTab.getAttribute('aria-selected') !== 'true') {
                evolutionTab.click(); lastAction = Date.now();
                return tr('checking', { name: tr('pet') });
            }
            const evolve = button(/^Evolve|^Эволюция/i, panel);
            if (level === 100 && !/Evolution in progress|Инкубация/i.test(text) && evolve && !evolve.disabled && Date.now() - lastAction > 1500) {
                evolve.click(); lastAction = Date.now(); return tr('claim', { name: tr('pet') });
            }
            if (owned === 'pet') closeTask(close);
            checkedAt.pet = Date.now(); return null;
        }
        if (owned === 'pet') { if (Date.now() - openedAt > 8000) closeTask(); return tr('checking', { name: tr('pet') }); }
        if (!due('pet', petDue && petDue <= Date.now() ? 30000 : CHECK.pet)) return null;
        const entry = button(/^Pet System$|^Система питомцев$/i);
        if (!entry) return revealMore(tr('pet'), 'pet') ? tr('checking', { name: tr('pet') }) : null;
        return openTask('pet', entry) ? tr('checking', { name: tr('pet') }) : null;
    }

    function dailyTask() {
        if (!daily) return null;
        const panel = rewardPanel('Daily Reward');
        if (panel) {
            const close = button(/^Close(?: Daily Reward)?$|^Закрыть$/i, panel);
            if (!owned) { owned = 'daily'; openedAt = Date.now(); }
            const m = (panel.textContent || '').match(/Next Reward\s*(\d{1,3}:\d{2}:\d{2})/i);
            if (m) { dailyDue = Date.now() + clock(m[1]); save('daily_v2_finish', dailyDue); }
            const claim = button(/^Claim(?: Day \d+| Reward)?$|^Забрать/i, panel);
            if (claim && !claim.disabled && Date.now() - dailyClaimAt > 15000 && Date.now() - lastAction > 1500) {
                claim.click(); dailyClaimAt = lastAction = Date.now(); return tr('claim', { name: tr('daily') });
            }
            if (dailyClaimAt && !m && Date.now() - dailyClaimAt < 15000)
                return tr('checking', { name: tr('daily') });
            if (owned === 'daily') closeTask(close);
            checkedAt.daily = Date.now(); return null;
        }
        if (owned === 'daily') { if (Date.now() - openedAt > 8000) closeTask(); return tr('checking', { name: tr('daily') }); }
        const readyForCheck = dailyDue > 0 && dailyDue <= Date.now() && checkedAt.daily < dailyDue;
        if (!readyForCheck && !due('daily', CHECK.daily)) return null;
        return openTask('daily', button(/^Daily Reward$|^Ежедневная награда$/i)) ? tr('checking', { name: tr('daily') }) : null;
    }

    function rewardPanel(name) {
        const dialog = [...document.querySelectorAll('dialog[open], [role="dialog"]')].find(d => visible(d)
            && (d.getAttribute('aria-label') === name || d.querySelector('h1,h2,h3')?.textContent?.trim() === name)
            && button(/^Close(?: Daily Reward| Online Chest)?$|^Закрыть$/i, d));
        if (dialog) return dialog;
        const legacy = button(name === 'Daily Reward' ? /^Close Daily Reward$/i : /^Close Online Chest$/i);
        return legacy?.closest('dialog,[role="dialog"]') || legacy?.parentElement?.parentElement?.parentElement || null;
    }
    function chestEntry() {
        // The shortcut can be a role=button and its accessible title may be
        // separate from the visible "Claim" label. Check both, not just one.
        return [...document.querySelectorAll('button,[role="button"]')].find(b =>
            !b.closest('#idle-auto-panel') && visible(b) &&
            /Online\s*Chest|Онлайн\s*сундук/i.test([
                b.getAttribute('aria-label'), b.getAttribute('title'), b.textContent
            ].filter(Boolean).join(' ')) && !b.closest('dialog,[role="dialog"]'));
    }
    function chestShortcutState(entry) {
        const label = [entry?.getAttribute('aria-label'), entry?.getAttribute('title'), entry?.textContent]
            .filter(Boolean).join(' ');
        return { label, ready: /\bClaim\b|\bReady\b|Забрать|Получить|Готово/i.test(label),
            limit: /5\s*\/\s*5|daily limit|дневн.*лимит/i.test(label) };
    }
    function chestTask() {
        if (!chest) return null;
        const panel = rewardPanel('Online Chest');
        if (panel) {
            const close = button(/^Close(?: Online Chest)?$|^Закрыть$/i, panel);
            if (!owned) { owned = 'chest'; openedAt = Date.now(); }
            const text = panel.textContent || '';
            if (/5\s*\/\s*5/.test(text)) {
                chestLimitRecheck = Date.now() + 10 * 60000;
                if (owned === 'chest') closeTask(close);
                return null;
            }
            const claim = button(/^Claim\s*[\d,. ]*\s*Zen$|^Забрать\s*[\d,. ]+/i, panel);
            if (claim && !claim.disabled && Date.now() - chestClaimAt > 15000) {
                chestClaimAt = Date.now(); claim.click(); lastAction = Date.now();
                return tr('claim', { name: tr('chest') });
            }
            if (owned === 'chest' && Date.now() - openedAt < 5000 && !claim)
                return tr('checking', { name: tr('chest') });
            if (owned === 'chest' && (!/Chest Available|Сундук доступен/i.test(text) || Date.now() - openedAt > 15000)) {
                if (!chestClaimAt || Date.now() - chestClaimAt > 15000) chestRetryAt = Date.now() + 60000;
                closeTask(close);
            }
            return owned === 'chest' ? tr('checking', { name: tr('chest') }) : null;
        }
        if (owned === 'chest' && Date.now() - openedAt < 3000) return tr('checking', { name: tr('chest') });
        if (owned === 'chest') closeTask();
        if (Date.now() < Math.max(chestLimitRecheck, chestClaimAt + 15000, chestRetryAt)) return null;
        const entry = chestEntry();
        const state = chestShortcutState(entry);
        if (!entry || state.limit || !state.ready && /\d{1,2}:\d{2}/.test(state.label)) return null;
        return openTask('chest', entry) ? tr('checking', { name: tr('chest') }) : null;
    }

    function miningTask() {
        if (!mining) return null;
        const renew = [...document.querySelectorAll('input[type="checkbox"]')].find(input =>
            /Renew every 6 hours/i.test(input.getAttribute('aria-label') || input.closest('label')?.textContent || ''));
        if (renew) {
            if (miningSavePending) {
                if (Date.now() - lastAction < 500) return tr('checking', { name: tr('mining') });
                const saveButton = button(/^Save$|^Сохранить$/i);
                if (saveButton && !saveButton.disabled) saveButton.click();
                miningSavePending = false; lastAction = Date.now();
                return tr('checking', { name: tr('mining') });
            }
            if (!renew.checked && !miningSavePending) { renew.click(); miningSavePending = true; lastAction = Date.now(); return tr('checking', { name: tr('mining') }); }
            if (owned === 'mining') closeTask(ownedCloseButton());
            checkedAt.mining = Date.now(); return null;
        }
        if (owned === 'mining') {
            const automation = button(/^Automation$|^Автоматизация$/i);
            if (automation) { automation.click(); lastAction = Date.now(); return tr('checking', { name: tr('mining') }); }
            if (Date.now() - openedAt > 12000) { closeTask(); checkedAt.mining = Date.now(); }
            return tr('checking', { name: tr('mining') });
        }
        if (!due('mining', CHECK.mining)) return null;
        const entry = button(/^Mining$|^Добыча$/i);
        if (!entry) return revealMore(tr('mining'), 'mining') ? tr('checking', { name: tr('mining') }) : null;
        return openTask('mining', entry) ? tr('checking', { name: tr('mining') }) : null;
    }

    function updateReadouts() {
        if (mapButtons().length) updateMapSelect();
        updateMapReadout();
        const missionsDone = syncMissionDue();
        setText('missions-status', !missions ? tr('off') : missionsDone && missionDue > Date.now()
            ? `${tr('nextMissions')}: ${format(missionDue - Date.now())}` : missionsDone ? '…'
                : missionShortcut() ? tr('ready') : '…');
        setText('pet-status', pet ? petDue > Date.now() ? format(petDue - Date.now()) : petDue ? tr('ready') : '…' : tr('off'));
        setText('daily-status', daily ? dailyDue > Date.now() ? format(dailyDue - Date.now()) : dailyDue ? tr('ready') : '…' : tr('off'));
        const entry = chestEntry();
        const state = chestShortcutState(entry);
        setText('chest-status', !chest ? tr('off') : chestLimitRecheck > Date.now() || state.limit ? tr('limit')
            : state.ready ? tr('ready') : (state.label.match(/\d{1,2}:\d{2}/) || [])[0] || '…');
    }
    function tick() {
        if (!document.getElementById('idle-auto-panel')) createPanel();
        updateReadouts();
        if (enabled) {
            const eventResult = eventResultTask();
            if (eventResult) { setStatus(eventResult); return; }
        }
        if (closingOwned) {
            if (Date.now() - lastAction < CLOSE_SETTLE_MS) return;
            const close = ownedCloseButton();
            if (close && closeAttempts < 3) { closeTask(close); return; }
            owned = null; closingOwned = false; closeAttempts = 0;
            if (!enabled) { setStatus(tr('off')); return; }
        }
        if (!enabled || owned === 'more' && !({ collections, pet, mining, wheel }[moreTarget])
            || owned === 'missions' && !missions || owned === 'collections' && !collections
            || owned === 'wheel' && !wheel || owned === 'bloodCastle' && !bloodCastle
            || owned === 'worldBoss' && !worldBoss
            || owned === 'reset' && !autoReset || owned === 'challenges' && !challenges
            || owned === 'pet' && !pet || owned === 'daily' && !daily
            || owned === 'chest' && !chest || owned === 'mining' && !mining) {
            if (owned) {
                closeTask();
                if (owned) return;
            }
            if (!enabled) { setStatus(tr('off')); return; }
        }
        // Keep watching for result dialogs, but let the game finish each action before
        // deciding that a reward disappeared or the current panel is ready to close.
        if (Date.now() - lastAction < ACTION_SETTLE_MS) return;
        if (owned) {
            const task = { more: moreTask, maps: mapTask, missions: missionsTask, collections: collectionsTask,
                wheel: wheelTask, bloodCastle: bloodCastleTask, worldBoss: worldBossTask,
                reset: resetTask, progression: floorTask, challenges: challengeTask, pet: petTask,
                daily: dailyTask, chest: chestTask, mining: miningTask }[owned];
            const result = task?.();
            setStatus(result || tr('waiting'));
            return;
        }
        for (const [active, panel, task] of [[daily, rewardPanel('Daily Reward'), dailyTask],
            [chest, rewardPanel('Online Chest'), chestTask], [pet, petPanel(), petTask]]) {
            if (active && panel) { const result = task(); setStatus(result || tr('waiting')); return; }
        }
        if (!adventure()) { setStatus(tr('unsupported')); return; }
        // A manually opened Character panel may still contain a ready Reset button.
        if (autoReset && button(/^Reset at Lv\.\s*400\b|^Сброс.*400\b/i)) {
            const result = resetTask();
            if (result) { setStatus(result); return; }
        }
        // A ready mission is visible alongside Character and other manually opened panels.
        // missionsTask checks for Claim first, but openTask still respects a manual panel.
        if (missions) {
            const result = missionsTask(true);
            if (result) { setStatus(result); return; }
        }
        // These self-contained event windows can be handled without closing a manual panel.
        if (bloodCastle) {
            const result = bloodCastleTask();
            if (result) { setStatus(result); return; }
        }
        if (wheel && heading(/^Wheel of Fortune$|^Колесо удачи$/i)) {
            const result = wheelTask();
            if (result) { setStatus(result); return; }
        }
        if (worldBoss && heading(/^World boss$|^Мировой босс$/i)) {
            const result = worldBossTask();
            if (result) { setStatus(result); return; }
        }
        if (challenges && [...document.querySelectorAll('[role="tab"][aria-selected="true"]')]
            .some(tab => /^(Challenges|Испытания)$/i.test(tab.textContent.trim()))) {
            const result = challengeTask();
            if (result) { setStatus(result); return; }
        }
        if (hasManualPanel()) { setStatus(tr('manual')); return; }
        for (const task of [chestTask, challengeTask, mapTask, resetTask, missionsTask, bloodCastleTask, collectionsTask,
            wheelTask, worldBossTask, petTask, dailyTask, miningTask]) {
            const result = task();
            if (result) { setStatus(result); return; }
        }
        setStatus(floorTask());
    }
    function start() {
        createPanel(); setInterval(tick, INTERVAL);
        document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
        tick(); console.log('⚔️ Adventure Auto v11.0 started');
    }
    if (document.body) start();
    else new MutationObserver((observer) => { if (document.body) { observer.disconnect(); start(); } })
        .observe(document.documentElement, { childList: true, subtree: true });
})();
