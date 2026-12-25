# MU Idle RPG Adventure Auto

Tampermonkey script for the current **Adventure** interface of [MU Idle RPG](https://idlerpgmu.com/game). Version **9.4**. The filename remains unchanged so existing installations can be updated in place.

## What it automates

| Feature | Behavior |
|---|---|
| Maps | Opens Maps every 30 minutes, selects the last unlocked destination, and travels when the button is available. Choosing a map manually turns auto progression off. |
| Floors | Climbs to the selected floor (1–20), then switches to Hold. Optional flawless replay revisits earlier floors without the mark. |
| Missions | Checks the visible mission every second, claims ready rewards even while Character is open, and checks milestone prizes for 3/6/10 missions in the Missions panel. |
| Collections | Opens the event when its card says Claim, switches to All sets, and claims ready set prizes. |
| Wheel of Fortune | Uses available spins only when the window explicitly says **Free spins only**; claims a visible reward. |
| Blood Castle | Claims available EXP. When the result explicitly requires Reset before EXP can be claimed, presses **Claim Later**. Entry registration and ticket spending are not automated. |
| World boss | Opens the event periodically, uses the displayed three daily attacks, waits for the server attempt count to change between attacks, and claims an enabled reward in the event window. |
| Character Reset | Checks the actual level and presses the enabled **Reset at Lv. 400** button, with a cooldown against duplicate clicks. |
| Challenges | Uses up to three daily attempts each for Dungeon and Boss at the selected tier, only when the displayed win chance reaches the configured minimum (100% by default). Waits for the game's attempt count to update between starts. |
| Pet | Checks the pet panel, claims Combined Daily Claim, feeds below level 100, and starts evolution when available. |
| 7-Day Reward | Claims an available daily reward and displays its countdown. The 500 Apple auto bonus is granted by the game. |
| Online Chest | Reads the countdown on the Adventure shortcut, claims ready Zen, and respects the five-per-day limit. |
| Mining renewal | Opens the game's Idle dashboard and enables **Renew every 6 hours** for the active mining session. The game then manages renewal; the script does not rotate resources. |

The panel can be collapsed with **−** and expanded with **+**. The main switch and individual switches are saved in the browser. The script acts only when the Adventure floor screen is present. It can claim a ready Mission, use an enabled Character Reset button, or handle a visible event window while another panel is open. It never purchases items, upgrades the pickaxe, assembles fragments, changes the party, or starts an expedition. **First purchase** contains paid bonuses only, so it has no automatic action.

## Install or update

1. Open the installed userscript in Tampermonkey.
2. Replace its contents with [IdleRPGMU Auto Clicker (v7.0 RU-EU)-7.0.user.js](<IdleRPGMU Auto Clicker (v7.0 RU-EU)-7.0.user.js>) and save.
3. Reload the game tab. The header should say **Adventure Auto** and the console log should say `v9.4`.

If installing for the first time, create a new Tampermonkey userscript with the same file contents. The `@match` is `https://idlerpgmu.com/game*`.

## Settings and limits

- **Auto next map** is on by default. Manual selection preserves your chosen map until you turn auto progression back on.
- **Farm floor** defaults to 20. Flawless replay is off by default. Version 9.4 enables Challenges and sets the daily limit to three on its first run; afterwards the switches and limit keep your choices.
- A challenge attempt is recorded locally immediately before pressing Start and the next attempt waits for the game's counter. If the game rejects it, clear that day's `idleRPGMU_adventure_Dungeon_YYYY-MM-DD` or `idleRPGMU_adventure_Boss_YYYY-MM-DD` key in localStorage to retry.
- **Mining renewal** enables the game's option once it finds the setting. The game's checkbox remains enabled if you later switch the userscript off. Start a mining session manually once if none is active.
- **Reset at level 400** is on by default. The script never treats the “Lv. 400” requirement printed on the button as the current level; it clicks only an enabled Reset button. Character opens automatically when the level reaches 400, or periodically if the compact level display cannot be read.
- The script does not perform the retired Classic Hunt event registration or six-resource mining rotation. The game's current Adventure screen no longer exposes those controls.
- In the live game, Reset was disabled below level 400 and became enabled at level 400. One manual click changed Level 400 / Reset 1,781 to Level 1 / Reset 1,782 without a confirmation dialog. The userscript passed a simulated enabled-button test, but its automatic click still needs observation after installing it in Tampermonkey. A live Collections Claim increased completed sets from 1/49 to 2/49.
- Wheel, World boss, Blood Castle and Challenges controls were inspected in the live UI. The version 9.4 automated clicks passed simulated UI tests, but these actions have not yet been observed after installing 9.4 in Tampermonkey. Blood Castle registration and reward screens after Challenge/World boss attacks still need a live result to verify their exact controls.

## Проверка после обновления

После перезагрузки игры проверьте, что панель показывает **Adventure Auto**, выбранную карту и этаж. Если Mining уже запущен, скрипт при следующей проверке включит **Renew every 6 hours** в игровом Idle dashboard. Готовые награды Missions и Collections, а также Reset при 400-м уровне обрабатываются отдельными переключателями. Любую функцию можно выключить отдельно.

License: MIT.
