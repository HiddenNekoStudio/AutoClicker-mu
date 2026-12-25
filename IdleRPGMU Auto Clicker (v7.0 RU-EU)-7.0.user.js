// ==UserScript==
// @name         IdleRPGMU Adventure Auto (v10.0 RU/EU)
// @name:ru      IdleRPGMU Adventure Автоматизация (v10.0 RU/EU)
// @namespace    http://tampermonkey.net/
// @version      10.0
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
    const CHECK = { maps: 30000, missions: 15000, reset: 15000, worldBoss: 5 * 60000,
        challenges: 60000, pet: 30 * 60000,
        daily: 30 * 60000, mining: 30 * 60000 };
    const TEXT = {
        ru: { title: '⚔️ Adventure Auto', on: 'ВКЛ', off: 'ВЫКЛ', stage: 'Действие', map: 'Карта',
            autoMap: 'Авто следующая карта', floor: 'Фармить этаж', flawless: 'Повторять без потерь',
            missions: 'Задания и призы', collections: 'Награды Collections', wheel: 'Бесплатные Spin', bloodCastle: 'Blood Castle EXP', worldBoss: 'Атаки World boss', reset: 'Reset при уровне 400', challenges: 'Dungeon + Boss', attempts: 'Попыток за день',
            chance: 'Мин. шанс победы', pet: 'Питомец', daily: 'Награда 7 дней', chest: 'Online Chest',
            mining: 'Продление Mining игрой', expand: 'Развернуть', collapse: 'Свернуть',
            waiting: 'Ожидание Adventure', climb: 'Подъём к этажу {n}', hold: 'Фарм этажа {n}',
            replay: 'Без потерь: этаж {n}', mapOpen: 'Проверка карт', mapTravel: 'Переход: {name}',
            claim: 'Забираю: {name}', checking: 'Проверка: {name}', eventResult: 'Закрываю результат EXP', challenge: 'Испытание: {name}',
            ready: 'ГОТОВО', limit: 'Лимит 5/5', miningHint: 'Включает Renew every 6 hours для текущей добычи',
            unsupported: 'Adventure не найден', manual: 'Ручное окно' },
        en: { title: '⚔️ Adventure Auto', on: 'ON', off: 'OFF', stage: 'Action', map: 'Map',
            autoMap: 'Auto next map', floor: 'Farm floor', flawless: 'Replay for flawless',
            missions: 'Missions and prizes', collections: 'Collections rewards', wheel: 'Free Spins', bloodCastle: 'Blood Castle EXP', worldBoss: 'World boss attacks', reset: 'Reset at level 400', challenges: 'Dungeon + Boss', attempts: 'Attempts per day',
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
    let owned = null, openedAt = 0, lastAction = 0, status = '', closingOwned = false, closeAttempts = 0;
    const checkedAt = { maps: 0, missions: 0, reset: 0, worldBoss: 0, challenges: 0, pet: 0, daily: 0, mining: 0 };
    let petDue = Number(localStorage.getItem('idleRPGMU_daily_finish')) || 0;
    let dailyDue = Number(localStorage.getItem('idleRPGMU_daily_v2_finish')) || 0;
    let chestLimitRecheck = 0, chestClaimAt = 0;
    let miningSavePending = false;
    let collectionClicks = 0, collectionRetryAt = 0, wheelRetryAt = 0, lastWheelAt = 0;
    let bloodCastleRetryAt = 0;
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
            && pattern.test((b.getAttribute('aria-label') || b.textContent || '').trim()));
    }
    function heading(pattern) {
        return [...document.querySelectorAll('h1,h2,h3')].find(h => visible(h) && pattern.test(h.textContent.trim()));
    }
    function adventure() {
        const h = heading(/^(?:Floor|Этаж)\s+\d+$/i);
        return h ? h.closest('[aria-label="Adventure"]') || h.closest('main') || document.body : null;
    }
    function hasManualPanel() {
        return [...document.querySelectorAll('dialog[open], [role="dialog"]')].some(visible)
            || !!button(/^Close(?: Pet panel| Daily Reward| Online Chest| System Navigation)?$|^Закрыть$/i);
    }
    function openTask(name, control) {
        if (!control || !visible(control) || hasManualPanel()) return false;
        control.click(); owned = name; closingOwned = false; closeAttempts = 0;
        openedAt = Date.now(); lastAction = Date.now(); return true;
    }
    function ownedCloseButton() {
        if (!owned) return null;
        const pattern = owned === 'pet' ? /^Close Pet panel$|^Закрыть питомца$/i
            : owned === 'daily' ? /^Close Daily Reward$|^Закрыть ежедневную награду$/i
                : owned === 'chest' ? /^Close Online Chest$|^Закрыть сундук$/i : /^Close$|^Закрыть$/i;
        const dialogs = [...document.querySelectorAll('dialog[open], [role="dialog"]')].filter(visible);
        const labels = { maps: /Maps|Карты/i, missions: /Missions|Задания/i,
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
        const close = control && visible(control) ? control : ownedCloseButton();
        if (close) {
            close.click(); closingOwned = true; closeAttempts++; lastAction = Date.now();
        } else {
            owned = null; closingOwned = false; closeAttempts = 0; lastAction = Date.now();
        }
    }
    function due(name, interval) { return Date.now() - checkedAt[name] >= interval; }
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
            ${toggle('map-btn', 'autoMap')}
            <label>${tr('floor')}: <select id="floor-select">${Array.from({ length: 20 }, (_, i) => `<option value="${i + 1}"${farmFloor === i + 1 ? ' selected' : ''}>${i + 1}</option>`).join('')}</select></label>
            ${toggle('flawless-btn', 'flawless')}${toggle('missions-btn', 'missions')}${toggle('collections-btn', 'collections')}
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
        paint(); updateMapSelect();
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

    function mapButtons() {
        return gameButtons().filter(b => /(?:unlock Reset|откр.*сброс|Reset\s*\d+)/i.test(b.getAttribute('aria-label') || '')
            && /(?:Available|Current|Locked|Доступ|Текущ|Закрыт)/i.test(b.getAttribute('aria-label') || ''));
    }
    function mapName(b) {
        return (b.getAttribute('aria-label') || '').split(',')[0].trim()
            || b.querySelector('i')?.textContent.trim() || '';
    }
    function updateMapSelect() {
        const maps = mapButtons().filter(b => !/Locked|Закрыт/i.test(b.getAttribute('aria-label') || ''));
        if (!maps.length) return;
        if (autoMap) { selectedMap = mapName(maps[maps.length - 1]); save('map', selectedMap); }
        const select = document.getElementById('map-select'); if (!select) return;
        const names = maps.map(mapName);
        if (names.join('|') !== [...select.options].map(o => o.value).join('|')) {
            select.replaceChildren(...names.map(name => { const o = document.createElement('option'); o.value = o.textContent = name; return o; }));
        }
        if (!names.includes(selectedMap) && selectedMap) { const o = document.createElement('option'); o.value = o.textContent = selectedMap; select.appendChild(o); }
        select.value = selectedMap;
    }
    function mapTask() {
        const maps = mapButtons();
        if (maps.length) {
            updateMapSelect();
            const target = maps.find(b => mapName(b) === selectedMap);
            const current = maps.find(b => /Current|Текущ/i.test(b.getAttribute('aria-label') || ''));
            if (target && target !== current && !target.disabled && !/Locked|Закрыт/i.test(target.getAttribute('aria-label') || '')) {
                target.click(); checkedAt.maps = Date.now(); lastAction = Date.now();
                if (owned === 'maps') closeTask();
                return tr('mapTravel', { name: selectedMap });
            }
            if (owned === 'maps') closeTask(button(/^Close$|^Закрыть$/i));
            checkedAt.maps = Date.now();
            return null;
        }
        if (owned === 'maps') {
            if (Date.now() - openedAt > 8000) { closeTask(); checkedAt.maps = Date.now(); }
            return tr('mapOpen');
        }
        if (!due('maps', CHECK.maps)) return null;
        const open = button(/^Maps$|^Карты$/i);
        return openTask('maps', open) ? tr('mapOpen') : null;
    }

    function floorTask() {
        const root = adventure(); if (!root) return tr('unsupported');
        const current = Number(heading(/^(?:Floor|Этаж)\s+\d+$/i)?.textContent.match(/\d+/)?.[0]);
        const label = b => b.getAttribute('aria-label') || b.textContent || '';
        const floorButtons = gameButtons().filter(b => /^(?:Floor|Этаж)\s+\d+\b/i.test(label(b)));
        if (!floorButtons.length || !Number.isInteger(current)) return tr('waiting');
        const floors = floorButtons.map(b => ({ button: b, number: Number(label(b).match(/\d+/)?.[0]),
            flawless: /Flawless victory|Без потерь/i.test(label(b)) }));
        const target = floors.find(f => f.number === farmFloor);
        const missing = flawless && target && !target.button.disabled
            ? floors.filter(f => f.number < current && f.number <= farmFloor && !f.flawless && !f.button.disabled)
                .sort((a, b) => a.number - b.number)[0] : null;
        const desired = missing || (target && !target.button.disabled ? target : null);
        const climb = !desired;
        if (desired && desired.number !== current && Date.now() - lastAction > 1500) {
            desired.button.click(); lastAction = Date.now();
            return missing ? tr('replay', { n: desired.number }) : tr('hold', { n: desired.number });
        }
        const mode = button(climb ? /^Climb$|^Подъём$/i : /^Hold$|^Удерживать$/i, root);
        if (mode && mode.getAttribute('aria-pressed') !== 'true' && Date.now() - lastAction > 1500) {
            mode.click(); lastAction = Date.now();
        }
        return missing ? tr('replay', { n: desired.number }) : climb ? tr('climb', { n: farmFloor }) : tr('hold', { n: farmFloor });
    }

    function tabPanel(tab) {
        for (let node = tab?.parentElement; node && node !== document.body; node = node.parentElement) {
            if (node.querySelectorAll('[role="tab"]').length >= 4 && node.querySelectorAll('button').length >= 6
                && [...node.querySelectorAll('button')].some(b => /^(Close|Закрыть)$/i.test((b.getAttribute('aria-label') || b.textContent).trim()))) return node;
        }
        return tab?.closest('dialog,[role="dialog"]') || null;
    }

    function missionsTask() {
        if (!missions) return null;
        // The small mission card exposes a Claim button without opening a panel.
        const card = button(/^Mission\s+\d+\s*\/\s*10|^Задание\s+\d+\s*\/\s*10/i);
        let quick = null;
        for (let node = card?.parentElement, depth = 0; node && depth < 4; node = node.parentElement, depth++) {
            const buttons = [...node.querySelectorAll('button')];
            quick = buttons.find(b => b !== card && /^(Claim|Забрать)$/i.test((b.getAttribute('aria-label') || b.textContent).trim()));
            if (quick) break;
        }
        if (quick && !quick.disabled && visible(quick)
            && Date.now() - lastAction > 1500) {
            quick.click(); lastAction = Date.now(); return tr('claim', { name: tr('missions') });
        }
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
        if (!due('missions', CHECK.missions)) return null;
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
                closeTask(close); collectionRetryAt = Date.now() + 60000;
            }
            return owned === 'collections' ? tr('checking', { name: tr('collections') }) : null;
        }
        if (owned === 'collections') {
            if (Date.now() - openedAt > 8000) { closeTask(); collectionRetryAt = Date.now() + 60000; }
            return tr('checking', { name: tr('collections') });
        }
        if (Date.now() < collectionRetryAt) return null;
        const entry = gameButtons().find(b => {
            const name = `${b.getAttribute('aria-label') || ''} ${b.textContent || ''}`;
            return /Collections|Коллекции/i.test(name) && /Claim|Забрать|Получить/i.test(b.textContent || '');
        });
        if (!entry || !openTask('collections', entry)) return null;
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
                closeTask(button(/^Close$|^Закрыть$/i, panel)); wheelRetryAt = Date.now() + 30000;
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
        return openTask('wheel', entry) ? tr('checking', { name: tr('wheel') }) : null;
    }

    function bloodCastleTask() {
        if (!bloodCastle) return null;
        const registration = heading(/^Registration is now open$|^Регистрация открыта$/i);
        if (registration) {
            let panel = registration.closest('dialog,[role="dialog"]');
            for (let node = registration.parentElement, depth = 0; !panel && node && depth < 8; node = node.parentElement, depth++) {
                if (/Blood Castle/i.test(node.textContent || '') && button(/^Register Now$/i, node)) panel = node;
            }
            const info = panel?.textContent || '';
            const tickets = Number((info.match(/Tickets owned:\s*(\d+)/i) || [])[1]);
            const freeEntry = /Free Daily Entry|First daily entry\s*[—-]\s*Free/i.test(info);
            const register = panel && button(/^Register Now$/i, panel);
            if (register && !register.disabled && (freeEntry || tickets >= 1 && /Blood Castle Ticket\s*[×x]\s*1/i.test(info))
                && Date.now() >= bloodCastleRetryAt && Date.now() - lastAction > 1500) {
                register.click(); lastAction = Date.now();
                if (owned === 'bloodCastle') closeTask();
                bloodCastleRetryAt = Date.now() + 60000;
                return tr('checking', { name: tr('bloodCastle') });
            }
            return tr('checking', { name: tr('bloodCastle') });
        }
        const title = heading(/^Blood Castle (?:Complete|Ended)$|^Кровавый замок.*(?:заверш|окончен)/i);
        if (title) {
            const panel = title.closest('dialog,[role="dialog"]') || title.parentElement;
            if (!panel || !/Pending Experience|Ожидающ.*опыт/i.test(panel.textContent || '')) return null;
            const claim = button(/^Claim EXP$|^Забрать опыт$/i, panel);
            if (claim && !claim.disabled && Date.now() - lastAction > 1500) {
                claim.click(); lastAction = Date.now();
                return tr('claim', { name: tr('bloodCastle') });
            }
            if (claim?.disabled && /Reset your character/i.test(panel.textContent || '')
                && Date.now() >= bloodCastleRetryAt && Date.now() - lastAction > 1500) {
                const later = button(/^Claim Later$|^Забрать позже$/i, panel);
                if (later && !later.disabled) {
                    later.click(); lastAction = Date.now(); bloodCastleRetryAt = Date.now() + 30000;
                    return tr('checking', { name: tr('bloodCastle') });
                }
            }
            return owned === 'bloodCastle' ? tr('checking', { name: tr('bloodCastle') }) : null;
        }
        if (owned === 'bloodCastle') {
            if (Date.now() - openedAt > 10000) { closeTask(); bloodCastleRetryAt = Date.now() + 30000; }
            return tr('checking', { name: tr('bloodCastle') });
        }
        if (Date.now() < bloodCastleRetryAt) return null;
        const entry = gameButtons().find(b => /Blood Castle/i.test(b.getAttribute('aria-label') || b.textContent)
            && /Registration open/i.test(b.textContent || ''));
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
        const selected = gameButtons().find(b => /^(World boss|Мировой босс)$/i.test(b.textContent.trim())
            && b.getAttribute('aria-pressed') === 'true');
        if (selected) {
            let section = selected.closest('dialog,[role="dialog"]');
            for (let node = selected.parentElement, depth = 0; !section && node && depth < 8; node = node.parentElement, depth++) {
                if (/Three attacks per account daily|Три атаки.*в день/i.test(node.textContent || '')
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
        const character = button(/^Character$|^Персонаж$/i);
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
        return openTask('reset', button(/^Character$|^Персонаж$/i)) ? tr('checking', { name: tr('reset') }) : null;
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
            const starts = [...panel.querySelectorAll('button')].filter(b =>
                visible(b) && /^Start tier\s*\d+|^Начать.*\d+/i.test((b.getAttribute('aria-label') || b.textContent).trim()));
            let recognized = 0;
            for (const kind of ['Dungeon', 'Boss']) {
                if (Object.entries(challengePending).some(([other, pending]) => other !== kind && pending)) continue;
                let section = null;
                for (const candidate of starts) {
                    for (let node = candidate.parentElement, depth = 0; !section && node && node !== panel && depth < 12; node = node.parentElement, depth++) {
                        const headings = [...node.querySelectorAll('h2,h3')].map(h => h.textContent.trim());
                        if (/Attempts today/i.test(node.textContent || '')
                            && /Win chance|Шанс победы/i.test(node.textContent || '')
                            && (headings.some(text => text.toLowerCase() === kind.toLowerCase())
                                || (node.textContent || '').trim().toLowerCase().startsWith(kind.toLowerCase()))
                            && !headings.some(text => ['Dungeon', 'Boss'].some(other => other !== kind && text === other))
                            && [...node.querySelectorAll('button')].filter(b => /^Start tier\s*\d+|^Начать.*\d+/i.test(b.textContent.trim())).length === 1) section = node;
                    }
                    if (section) break;
                }
                if (!section) continue;
                recognized++;
                const count = section.textContent.match(/Attempts today:?\s*(\d+)\s+of\s+(\d+)/i);
                if (!count) continue;
                const remaining = Number(count[1]), total = Number(count[2]);
                const pending = challengePending[kind];
                if (pending && remaining < pending.remaining) challengePending[kind] = null;
                else if (pending && Date.now() - pending.at < 20000) continue;
                else if (pending) {
                    challengePending[kind] = null;
                    checkedAt.challenges = Date.now();
                    continue;
                }
                const chance = Number((section.textContent.match(/(?:Win chance|Шанс победы)[^\d]*(\d+(?:[.,]\d+)?)\s*%/i) || [])[1]?.replace(',', '.'));
                const start = button(/^Start tier\s*\d+|^Начать.*\d+/i, section);
                const tier = Number((start?.getAttribute('aria-label') || start?.textContent || '').match(/\d+/)?.[0]);
                if (!start || start.disabled || remaining < 1 || total - remaining >= maxAttempts
                    || !Number.isFinite(chance) || chance < minChance
                    || !tier || Date.now() - lastAction < 1500) continue;
                challengePending[kind] = { remaining, at: Date.now() };
                start.click(); lastAction = Date.now(); checkedAt.challenges = Date.now();
                return tr('challenge', { name: kind });
            }
            if (owned === 'challenges' && Object.values(challengePending).some(Boolean))
                return tr('checking', { name: tr('challenges') });
            if (starts.length && recognized < starts.length && Date.now() - openedAt < 12000)
                return tr('checking', { name: tr('challenges') });
            if (owned === 'challenges') closeTask(panel && button(/^Close$|^Закрыть$/i, panel));
            checkedAt.challenges = Date.now(); return null;
        }
        if (owned === 'challenges') { if (Date.now() - openedAt > 12000) closeTask(); return tr('checking', { name: tr('challenges') }); }
        if (!due('challenges', CHECK.challenges)) return null;
        if (gameButtons().some(b => /^Challenges\s+0\s*\/\s*6$/i.test(b.textContent.trim()))) {
            checkedAt.challenges = Date.now(); return null;
        }
        return openTask('challenges', button(/^Challenges(?:\s+\d+\/\d+)?$|^Испытания$/i))
            ? tr('checking', { name: tr('challenges') }) : null;
    }

    function petTask() {
        if (!pet) return null;
        const close = button(/^Close Pet panel$|^Закрыть питомца$/i);
        if (close) {
            const panel = close.closest('dialog,[role="dialog"]') || close.parentElement?.parentElement?.parentElement || document;
            const text = panel.textContent || '';
            const m = text.match(/Combined Daily Claim[^\d]*(?:Next in\s*)?(\d{1,3}:\d{2}:\d{2})/i);
            if (m) { petDue = Date.now() + clock(m[1]); save('daily_finish', petDue); }
            const dailySection = [...panel.querySelectorAll('div,section')].find(el =>
                /^Combined Daily Claim/i.test(el.textContent.trim().slice(0, 40)) && el.querySelector('button'));
            const claim = dailySection?.querySelector('button');
            if (claim && /Claim|Забрать/i.test(claim.textContent) && !claim.disabled && Date.now() - lastAction > 1500) {
                claim.click(); lastAction = Date.now(); return tr('claim', { name: tr('pet') });
            }
            const level = Number((text.match(/Level\s+(\d+)\s*\/\s*100/i) || [])[1]);
            const feed = button(/^Feed|^Кормить/i, panel);
            if (level < 100 && feed && !feed.disabled && Date.now() - lastAction > 1500) {
                feed.click(); lastAction = Date.now(); return tr('claim', { name: tr('pet') });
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
        return openTask('pet', button(/^Pet System$|^Система питомцев$/i)) ? tr('checking', { name: tr('pet') }) : null;
    }

    function dailyTask() {
        if (!daily) return null;
        const close = button(/^Close Daily Reward$|^Закрыть ежедневную награду$/i);
        if (close) {
            const panel = close.closest('dialog,[role="dialog"]') || close.parentElement?.parentElement?.parentElement || document;
            const m = (panel.textContent || '').match(/Next Reward\s*(\d{1,3}:\d{2}:\d{2})/i);
            if (m) { dailyDue = Date.now() + clock(m[1]); save('daily_v2_finish', dailyDue); }
            const claim = button(/^Claim(?: Day \d+| Reward)?$|^Забрать/i, panel);
            if (claim && !claim.disabled && Date.now() - lastAction > 1500) {
                claim.click(); lastAction = Date.now(); return tr('claim', { name: tr('daily') });
            }
            if (owned === 'daily') closeTask(close);
            checkedAt.daily = Date.now(); return null;
        }
        if (owned === 'daily') { if (Date.now() - openedAt > 8000) closeTask(); return tr('checking', { name: tr('daily') }); }
        const readyForCheck = dailyDue > 0 && dailyDue <= Date.now() && checkedAt.daily < dailyDue;
        if (!readyForCheck && !due('daily', CHECK.daily)) return null;
        return openTask('daily', button(/^Daily Reward$|^Ежедневная награда$/i)) ? tr('checking', { name: tr('daily') }) : null;
    }

    function chestEntry() {
        return button(/^Online Chest(?:\s*[·:]\s*(?:\d{1,2}:\d{2}|Claim|Ready))?$|^Онлайн сундук/i);
    }
    function chestTask() {
        if (!chest) return null;
        const close = button(/^Close Online Chest$|^Закрыть сундук$/i);
        if (close) {
            const panel = close.closest('dialog,[role="dialog"]') || close.parentElement?.parentElement?.parentElement || document;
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
            if (owned === 'chest' && (!/Chest Available|Сундук доступен/i.test(text) || Date.now() - openedAt > 15000)) closeTask(close);
            return owned === 'chest' ? tr('checking', { name: tr('chest') }) : null;
        }
        if (owned === 'chest' && Date.now() - openedAt < 3000) return tr('checking', { name: tr('chest') });
        if (owned === 'chest') closeTask();
        if (Date.now() < Math.max(chestLimitRecheck, chestClaimAt + 15000)) return null;
        const entry = chestEntry();
        if (!entry || /\d{1,2}:\d{2}/.test(entry.textContent) || /5\s*\/\s*5/.test(entry.textContent)) return null;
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
        return openTask('mining', button(/^Mining$|^Добыча$/i)) ? tr('checking', { name: tr('mining') }) : null;
    }

    function updateReadouts() {
        setText('pet-status', pet ? petDue > Date.now() ? format(petDue - Date.now()) : petDue ? tr('ready') : '…' : tr('off'));
        setText('daily-status', daily ? dailyDue > Date.now() ? format(dailyDue - Date.now()) : dailyDue ? tr('ready') : '…' : tr('off'));
        const entry = chestEntry();
        const label = entry?.getAttribute('aria-label') || entry?.textContent || '';
        setText('chest-status', !chest ? tr('off') : chestLimitRecheck > Date.now() || /5\s*\/\s*5/.test(label) ? tr('limit')
            : (label.match(/\d{1,2}:\d{2}/) || [])[0] || (entry ? tr('ready') : '…'));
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
        if (!enabled || owned === 'missions' && !missions || owned === 'collections' && !collections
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
        if (!adventure()) { setStatus(tr('unsupported')); return; }
        if (owned) {
            const task = { maps: mapTask, missions: missionsTask, collections: collectionsTask,
                wheel: wheelTask, bloodCastle: bloodCastleTask, worldBoss: worldBossTask,
                reset: resetTask, challenges: challengeTask, pet: petTask,
                daily: dailyTask, chest: chestTask, mining: miningTask }[owned];
            const result = task?.();
            setStatus(result || tr('waiting'));
            return;
        }
        // A manually opened Character panel may still contain a ready Reset button.
        if (autoReset && button(/^Reset at Lv\.\s*400\b|^Сброс.*400\b/i)) {
            const result = resetTask();
            if (result) { setStatus(result); return; }
        }
        // A ready mission is visible alongside Character and other manually opened panels.
        // missionsTask checks for Claim first, but openTask still respects a manual panel.
        if (missions) {
            const result = missionsTask();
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
        for (const task of [resetTask, bloodCastleTask, collectionsTask, wheelTask, worldBossTask, chestTask, petTask, dailyTask,
            challengeTask, mapTask, miningTask]) {
            const result = task();
            if (result) { setStatus(result); return; }
        }
        setStatus(floorTask());
    }
    function start() {
        createPanel(); setInterval(tick, INTERVAL);
        document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
        tick(); console.log('⚔️ Adventure Auto v10.0 started');
    }
    if (document.body) start();
    else new MutationObserver((observer) => { if (document.body) { observer.disconnect(); start(); } })
        .observe(document.documentElement, { childList: true, subtree: true });
})();
