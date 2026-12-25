# MU Idle RPG Adventure Auto

Tampermonkey script for the current **Adventure** interface of [MU Idle RPG](https://idlerpgmu.com/game). Version **10.0**. The filename remains unchanged so existing installations can be updated in place.

## What it automates

| Feature | Behavior |
|---|---|
| Maps | Opens Maps every 30 minutes, selects the last unlocked destination, and travels when the button is available. Choosing a map manually turns auto progression off. |
| Floors | Climbs to the selected floor (1–20), then switches to Hold. Optional flawless replay revisits earlier floors without the mark. |
| Missions | Checks the visible mission every second, claims ready rewards even while Character is open, and checks milestone prizes for 3/6/10 missions in the Missions panel. |
| Collections | Opens the event when its card says Claim, switches to All sets, and claims ready set prizes. |
| Wheel of Fortune | Uses available spins only when the window explicitly says **Free spins only**; claims a visible reward. |
| Blood Castle | Registers while the registration window is open for a **Free Daily Entry** or a one-ticket entry with at least one ticket owned. Claims available EXP; when Reset is required first, presses **Claim Later**. Closes the **EXP Applied** result with **Continue** after the game has already applied the EXP. Never buys tickets. |
| World boss | Opens the Idle dashboard periodically, finds its selected World boss section even when the heading says **Boss defeated**, uses available daily attacks, and claims an enabled reward in that section. |
| Character Reset | Checks the actual level and presses the enabled **Reset at Lv. 400** button, with a cooldown against duplicate clicks. |
| Challenges | Uses up to three daily attempts each for Dungeon and Boss at the selected tier, only when the displayed win chance reaches the configured minimum (100% by default). Finds each card from its Start button, reads the game's attempt count, and waits for it to change between starts. Closes an unrecognized panel after 12 seconds. |
| Pet | Checks the pet panel, claims Combined Daily Claim, feeds below level 100, and starts evolution when available. |
| 7-Day Reward | Claims an available **Claim Reward** or **Claim Day** button and displays its countdown. The 500 Apple auto bonus is granted by the game. |
| Online Chest | Reads the countdown on the Adventure shortcut, claims ready Zen, and respects the five-per-day limit. |
| Mining renewal | Opens the game's Idle dashboard and enables **Renew every 6 hours** for the active mining session. The game then manages renewal; the script does not rotate resources. |

The panel can be collapsed with **−** and expanded with **+**. The main switch and individual switches are saved in the browser. The script scans the Adventure screen every second, but waits at least **3 seconds after an action** before the next game interaction so reward and panel state can update. It closes the menus it opened after finishing or timing out, including the Idle dashboard, and leaves manually opened menus alone. It can claim a ready Mission, use an enabled Character Reset button, or handle a visible event window while another panel is open. It never purchases items, upgrades the pickaxe, assembles fragments, changes the party, or starts an expedition. **First purchase** contains paid bonuses only, so it has no automatic action.

## Install or update

1. Open the installed userscript in Tampermonkey.
2. Replace its contents with [IdleRPGMU Auto Clicker (v7.0 RU-EU)-7.0.user.js](<IdleRPGMU Auto Clicker (v7.0 RU-EU)-7.0.user.js>) and save.
3. Reload the game tab. The header should say **Adventure Auto** and the console log should say `v10.0`.

If installing for the first time, create a new Tampermonkey userscript with the same file contents. The `@match` is `https://idlerpgmu.com/game*`.

## Settings and limits

- **Auto next map** is on by default. Manual selection preserves your chosen map until you turn auto progression back on.
- **Farm floor** defaults to 20. Flawless replay is off by default. Version 9.4 enables Challenges and sets the daily limit to three on its first run; afterwards the switches and limit keep your choices.
- Challenges uses the game's **Attempts today** counter as the authority, so older local attempt keys cannot block available attempts. If the displayed counter does not change after Start, it waits before reopening the menu.
- **Mining renewal** enables the game's option once it finds the setting. The game's checkbox remains enabled if you later switch the userscript off. Start a mining session manually once if none is active.
- **Reset at level 400** is on by default. The script never treats the “Lv. 400” requirement printed on the button as the current level; it clicks only an enabled Reset button. Character opens automatically when the level reaches 400, or periodically if the compact level display cannot be read.
- The script does not perform the retired Classic Hunt event registration or six-resource mining rotation. The game's current Adventure screen no longer exposes those controls.
- In the live game, Reset was disabled below level 400 and became enabled at level 400. One manual click changed Level 400 / Reset 1,781 to Level 1 / Reset 1,782 without a confirmation dialog. The userscript passed a simulated enabled-button test, but its automatic click still needs observation after installing it in Tampermonkey. A live Collections Claim increased completed sets from 1/49 to 2/49.
- The December 25 downloaded HTML and scripts were checked against the live game. Live UI showed **Claim Reward** on Daily Reward; one manual click changed Day 2 to **Claimed**. Pet's **Claim all benefits** changed its status to the next countdown, and Mining's renewal checkbox was already enabled. Challenges showed **0/6** available attempts at inspection, so automatic Starts cannot be observed until attempts refresh. Version 10.0 recognizes the live **EXP Applied** result, whose **Continue** button closed it in the browser. The new action pacing passed a simulated ready mission test; automatic timing in the live game needs observation after installing the update.

## Проверка после обновления

После перезагрузки игры проверьте, что панель показывает **Adventure Auto**, выбранную карту и этаж. Если Mining уже запущен, скрипт при следующей проверке включит **Renew every 6 hours** в игровом Idle dashboard. Готовые награды Missions и Collections, а также Reset при 400-м уровне обрабатываются отдельными переключателями. Любую функцию можно выключить отдельно.

License: MIT.
