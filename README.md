# MU Idle RPG Adventure Auto

Tampermonkey script for the current **Adventure** interface of [MU Idle RPG](https://idlerpgmu.com/game). Version **11.0**. The filename remains unchanged so existing installations can be updated in place.

## What it automates

| Feature | Behavior |
|---|---|
| Maps | Opens Maps every 30 seconds when unobstructed, selects the last unlocked destination, waits for a temporary travel cooldown, and travels when the button becomes available. The panel always shows the current map and floor, even before the map list is read. Choosing a map manually turns auto progression off. |
| Floors | Reads the new `Map · Floor N` heading, climbs to the selected floor (1–20), then switches to Hold. Opens Progression when a specific floor or optional flawless replay needs the floor list. |
| Missions | Checks a visible ready Claim every second and checks milestone prizes for 3/6/10 missions in the Missions panel. Incomplete missions get a full panel check every five minutes. When the shortcut says **All missions done today**, reads its countdown and waits for the next available mission. |
| Collections | Opens More → Collections periodically even when its shortcut only shows a count, switches to All sets, and claims ready set prizes. |
| Wheel of Fortune | Uses available spins only when the window explicitly says **Free spins only**; claims a visible reward. |
| Solo Blood Castle | Opens the current solo mode, reads the actual free entries, ticket entries, owned tickets and win chance. At exactly 100%, uses free entries first, then up to the two allowed ticket entries using existing tickets. Waits while a run is in progress, resumes a paused run, returns from its result, and closes the window when done. Never buys tickets. |
| World boss | Opens the Idle dashboard periodically, finds its selected World boss section even when the heading says **Boss defeated**, uses available daily attacks, and claims an enabled reward in that section. |
| Character Reset | Reads the new **Level 400 reached: open Reset** shortcut, opens the character panel and presses the enabled **Reset at Lv. 400** button, with a cooldown against duplicate clicks. |
| Challenges | Checks the `Challenges N/6` shortcut every 30 seconds, ahead of map and routine mission checks. Uses up to three daily attempts each for Dungeon and Boss at the selected tier, only when the displayed win chance reaches the configured minimum (100% by default). Reads each card's Start button and attempt counter, waiting for the counter to change before using another attempt. |
| Pet | Opens More → Pet System, switches to the Pet **Daily Reward** tab, claims **Claim all benefits**, reads **Claimed · Next in**, then checks Growth or Evolution as appropriate and closes the Pet window. It also handles a Pet window that is already open. |
| 7-Day Reward | Opens the side **Daily Reward** window, claims an available **Claim Reward** or **Claim Day** button, reads **Next Reward**, and closes the window. The 500 Apple auto bonus is granted by the game. |
| Online Chest | Gives a ready `Online Chest Claim` shortcut first priority, claims ready Zen in its window, waits briefly for the button to appear, and closes the window. An unrecognized window gets a one-minute retry delay. The `5/5` shortcut and **Daily Limit Reached** window are recognized. |
| Mining renewal | Opens More → Mining and the game's Idle dashboard, then enables **Renew every 6 hours** for the active mining session. The game then manages renewal; the script does not rotate resources. |

The panel can be collapsed with **−** and expanded with **+**. The main switch and individual switches are saved in the browser. The script scans the Adventure screen every second, but waits at least **3 seconds after an action** before the next game interaction so reward and panel state can update. It closes the menus it opened after finishing or timing out, including the Idle dashboard, and leaves manually opened menus alone. It can claim a ready Mission, use an enabled Character Reset button, or handle a visible event window while another panel is open. It never purchases items, upgrades the pickaxe, assembles fragments, changes the party, or starts an expedition. **First purchase** contains paid bonuses only, so it has no automatic action.

## Install or update

1. Open the installed userscript in Tampermonkey.
2. Replace its contents with [IdleRPGMU Auto Clicker (v7.0 RU-EU)-7.0.user.js](<IdleRPGMU Auto Clicker (v7.0 RU-EU)-7.0.user.js>) and save.
3. Reload the game tab. The header should say **Adventure Auto** and the console log should say `v11.0`.

If installing for the first time, create a new Tampermonkey userscript with the same file contents. The `@match` is `https://idlerpgmu.com/game*`.

## Settings and limits

- **Auto next map** is on by default. Manual selection preserves your chosen map until you turn auto progression back on.
- **Farm floor** defaults to 20. Flawless replay is off by default. Version 9.4 enables Challenges and sets the daily limit to three on its first run; afterwards the switches and limit keep your choices.
- Challenges uses the game's **Attempts today** counter as the authority, so older local attempt keys cannot block available attempts. If the displayed counter does not change after Start, it waits before reopening the menu.
- Version 10.4 searches Dungeon and Boss cards by their Start button, counter, chance, and title across the game's heading styles. The script waits for confirmation after pressing Start instead of immediately closing the window.
- Version 10.5 follows the current Pet tabs and closes the Pet dialog using its new **Close** button. It claims the combined daily reward before checking feeding or evolution. A ready **Hatch Pet** remains a manual action.
- Version 10.6 follows the new generic **Close** buttons in the side Daily Reward and Online Chest dialogs. Missions synchronizes its next check with the live **All missions done today** timer, and the panel shows the remaining time. Both reward dialogs are handled even if they were already open when the script resumed.
- Version 10.7 moves ready chest and Challenges ahead of routine tasks. The quick mission check can claim an immediately ready reward, but no longer opens an incomplete mission ahead of those tasks. The live game showed **Online Chest Claim** and **Challenges 3/6** during inspection; the updated script's actual clicks still need observation after installation.
- Version 10.8 finds the Online Chest shortcut when the game exposes it as a `role=button` or puts its name in the button title. A ready `Claim` indicator takes precedence over any countdown text. The live game showed a ready chest while the script displayed `…`, indicating that the old shortcut lookup failed.
- Version 10.9 recognizes the right-side Challenges shortcut even when its label and attempt counter are joined in `textContent` (`Challenges2/6`). Live inspection confirmed that the script starts a 100% Boss attempt once the Challenges window is open; this update fixes finding the shortcut to open it automatically.
- Version 11.0 follows the latest UI: Challenges reads `2 of 3 left today` and its win-chance progress bar, lowering the chosen tier until it reaches the configured win chance before spending an attempt. Missions recognizes the compact sidebar card (`Win 10 fights` and `Claim`). Wheel of Fortune is reached via More and uses the `New spin in` timer when no spins remain.
- The old scheduled Blood Castle was replaced by **Solo Blood Castle** in the downloaded game code. The current toggle now follows the solo flow; the old registration and **Claim Later** flow has been removed. The standalone **EXP Applied** result is still closed with **Continue** when it appears.
- **Mining renewal** enables the game's option once it finds the setting. The game's checkbox remains enabled if you later switch the userscript off. Start a mining session manually once if none is active.
- After opening **More**, the script remembers whether it needs Collections, Pet System, or Mining and completes that selection before scheduling another task. If the entry does not appear within 12 seconds, it closes More and retries at the next scheduled check. A manually opened More shortcut menu is dismissed when the next map check is due; a manually opened full dialog must be closed by the player first.
- **Reset at level 400** is on by default. The script never treats the “Lv. 400” requirement printed on the button as the current level; it clicks only an enabled Reset button. Character opens automatically when the level reaches 400, or periodically if the compact level display cannot be read.
- The script does not perform the retired Classic Hunt event registration or six-resource mining rotation. The game's current Adventure screen no longer exposes those controls.
- In the live game, Reset was disabled below level 400 and became enabled at level 400. One manual click changed Level 400 / Reset 1,781 to Level 1 / Reset 1,782 without a confirmation dialog. The userscript passed a simulated enabled-button test, but its automatic click still needs observation after installing it in Tampermonkey. A live Collections Claim increased completed sets from 1/49 to 2/49.
- The December 27 live UI moved floor choices into **Progression**, maps to **Map**, and Collections, Mining and Pet System into **More**. The live Maps window showed Lorencia as current, Kanturu Relics 3 as the last available destination, and Kanturu Island as locked. Version 10.3 accepts map entries that say **Available**, **Current**, or **Wait 1s**, and reads the destination title independently of its accessibility label. A manually opened Missions dialog was visible behind Maps during inspection; it still blocks automatic travel until closed. The actual automatic travel and Reset clicks need observation after installing the updated userscript.

## Проверка после обновления

После перезагрузки игры проверьте, что панель показывает **Adventure Auto**, выбранную карту и этаж. Если Mining уже запущен, скрипт при следующей проверке включит **Renew every 6 hours** в игровом Idle dashboard. Готовые награды Missions и Collections, а также Reset при 400-м уровне обрабатываются отдельными переключателями. Любую функцию можно выключить отдельно.

License: MIT.
