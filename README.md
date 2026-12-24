# 🤖 IdleRPGMU Auto Clicker

<img width="249" height="485" alt="image" src="https://github.com/user-attachments/assets/355647dd-eb84-46cf-a886-630e3b9f7aa8" />


> Userscript for **MU Idle RPG** — automation of Classic hunt and Adventure.

Current userscript version: **8.8** (the filename is retained so existing Tampermonkey installations and the raw URL keep working).


## 🇬🇧 English

### 📖 What is this

A Tampermonkey userscript that automates routine actions in the browser-based idle-RPG **MU Idle RPG** (`idlerpgmu.com/game`).

### ✨ Features

| Feature | Description |
|---|---|
|🔄 Auto-Reset| Resets character when reaching the required level|
|🗺️ Automatic maps|Uses the last unlocked map in the game's progression list and makes it the saved destination. Choosing a map manually turns this off|
|📌 Collapsible panel|Collapses to a small header; the choice is remembered after reload|
|🎫 Auto Events|	Registers for events and claims rewards (Claim EXP → Continue → Return to Hunting)|
|💰 Pending EXP|Claims available EXP from the separate Event Rewards window|
|⛏️ Mining modes|	Choose script rotation (Chaos → BC → DS → Creation → Life → Boss) or the game's built-in renewal|
|🐾 Auto Feed Pet|	Automatically feeds your pet. Shows current apple balance (e.g., 12 / 17)|
|🧬 Pet Evolution|	Tracks pet level 100, starts evolution, and syncs the incubation timer|
|🎁 Daily Claim|	Tracks the pet's Combined Daily Claim and the separate 7-Day Rewards timer|
|📅 7-Day Rewards|	Checks the separate Daily Reward V2 window when its timer expires and claims an available day|
|🎁 Online Chest|Shows its countdown and automatically claims the Zen reward when ready, up to the game's daily limit|
|👁️ Smart Cache|	Remembers pet level, apples, and timers, displaying them even when the panel is closed|
|🌐 RU / EN	Language| toggle right in the panel|
|⚔️ Adventure route|Climbs to a chosen floor (1–20), then holds it for farming|
|⭐ Flawless replay|Optional: repeats previously cleared floors without a flawless mark|
|🏰 Daily challenges|Optional: starts Dungeon and Boss with limits for tier, attempts, and displayed win chance|
|📦 Drop alert|Checks the game's Drops history every 30 minutes and warns about new `Inventory full` entries|

### 📦 Installation

1. Install the **[Tampermonkey](https://www.tampermonkey.net/)** extension for your browser.
2. Open the [raw script link](https://github.com/HiddenNekoStudio/AutoClicker-mu/raw/refs/heads/main/IdleRPGMU%20Auto%20Clicker%20(v7.0%20RU-EU)-7.0.user.js).
3. Tampermonkey will ask to install — confirm.
4. Open `https://idlerpgmu.com/game` — the script starts automatically.

### 🎛️ Control Panel

The panel shows the current level and stage, a map selector with an Auto next map switch, separate Pet and 7-Day reward timers, Online Chest status and switch, Mining mode, and a dismissible warning if new drops are lost to a full inventory. The Adventure controls are in the expandable section below. Use the `−` button in the header to collapse the panel and `+` to expand it; automation keeps running while collapsed.

### ⚙️ Configuration

All settings are in the **"2. НАСТРОЙКИ / SETTINGS"** block at the top:

| Parameter | Default | Description |
|---|---|---|
| `CLICK_INTERVAL` | `1000` ms | Main loop frequency |
| `RESET_COOLDOWN` | `5000` ms | Anti double-reset guard |
| `MINING_CYCLE_MS` | `6h` | Mining session duration |
| `MINING_SYNC_INTERVAL_MS` | `30 min` | Sync period with in-game timer |
| `PET_CHECK_INTERVAL`	|`30 min`|	How often the script opens the Pet panel |

The saved game page exposes the map list only while Maps is open. The script briefly opens it to discover destinations. While viewing Mining, the stage says `MINING` and leaves the last chosen Hunting map alone. The level display reads the character summary; the Reset button's “Lv. 400” is a requirement, not the current level. The Daily toggle controls both the Pet daily benefit and 7-Day Rewards. Event Rewards uses the Auto Events toggle. Continuous Mining is detected during timer sync and is not stopped by the six-hour cycle.

**Automatic map progression** is on by default. In Classic hunt, the script reads the game's ordered Maps list, saves the last unlocked destination, and travels there when the travel button becomes available. Temporary travel cooldown does not count as a locked map. Selecting a map manually turns automatic progression off so the chosen map stays selected; turn **Auto next map** back on to resume progression. While Adventure is open, Classic hunt map clicks remain paused.

**Mining mode:** `Script rotation` keeps the six-resource cycle and is the default for existing installations. `Game renewal` stops all script Mining clicks; turn on **Renew every 6 hours** in the game's **Idle dashboard → Mining** and save there. Use one renewal method at a time. The game's option renews the currently selected resource and does not rotate resources.

**Pet and daily status:** at pet level 100, feeding is skipped and the panel shows its incubation timer when known. The pet panel is checked less often until its daily claim or incubation is due. The two daily rewards have separate countdowns. The 500 Apple daily bonus shown by the game is delivered automatically and needs no click.

**Online Chest:** on by default in Classic hunt. The script reads the chest button's countdown without repeatedly opening its window. When the button becomes ready, it opens the chest, claims the Zen reward, and closes only the window it opened. It waits for the game's 60-minute cycle and respects the limit of five chests per day; the game controls availability. Use the Online Chest switch to disable this action independently.

**Drop alert:** the script briefly opens its own Idle dashboard and reads the game's last 40 equipment drops every 30 minutes in Classic hunt. Its first read sets a baseline: old `Inventory full` entries are not reported as new. Dismiss an alert with ×. If more than 40 drops occur between reads, older unseen losses may fall out of history. Configure the game's **Auto Loot** to prevent future losses; the script never recycles equipment by itself.

The broad `Close Modals` feature was removed. Event, map, pet, dashboard, and reward windows are closed only by the feature that opened them.

Classic hunt, Mining, the Pet panel, 7-Day Reward and Online Chest windows were inspected in the live game. The chest's waiting state and countdown were visible; the ready/claim state was checked against the saved game code and screenshots, but a live claim was not available during inspection. Verify actions after installing this version; disable an individual toggle if its corresponding flow changes in a future game update.

### ⚔️ Adventure

Open the **Adventure** section at the bottom of the script panel. Floor routing is on by default and targets floor **20**: `Climb` advances through locked floors, then `Hold` farms the selected floor. Set **Farm floor** to any floor from 1 to 20 to farm it instead. **Replay for flawless** is off by default; when enabled, the script returns to previously cleared floors missing a flawless mark and holds each until it gains the mark.

**Daily Dungeon + Boss** is off by default because starting a challenge consumes an attempt and pauses normal hunting. When enabled, it checks the game's Challenges panel, uses at most **1 attempt per type per UTC day**, limits the tier to **1**, and requires the displayed win chance to be **100%**. Change these settings in the same section. The displayed chance is an estimate based on a small in-game simulation, not a guarantee of victory. An attempt is counted locally just before the script presses Start; failed requests can therefore require a manual retry.

While Adventure is active, classic Reset, Maps, Event and Mining clicks are paused. The panel shows Adventure status instead of `MAP ?` and `no tabs`. Switching back to Classic hunt resumes the previous behavior. Skills unlock with Reset progression; this script does not change the party, talents, or skills.

### 🧹 Full Reset

Open console (`F12`) and run:

```javascript
['idleRPGMU_auto_enabled','idleRPGMU_auto_map','idleRPGMU_panel_collapsed','idleRPGMU_chest_enabled',
 'idleRPGMU_mining_enabled','idleRPGMU_mining_mode',
 'idleRPGMU_event_enabled','idleRPGMU_pet_feed_enabled','idleRPGMU_daily_enabled',
 'idleRPGMU_evolve_enabled','idleRPGMU_mining_index','idleRPGMU_mining_started',
 'idleRPGMU_mining_continuous','idleRPGMU_daily_v2_finish','idleRPGMU_drop_alert','idleRPGMU_drop_seen',
 'idleRPGMU_mining_sync','idleRPGMU_map','idleRPGMU_lang','idleRPGMU_daily_finish',
 'idleRPGMU_evolve_finish','idleRPGMU_pet_lvl','idleRPGMU_pet_apples'].forEach(k => localStorage.removeItem(k));
location.reload();
```

To reset Adventure preferences too, remove keys starting with `idleRPGMU_adventure_` from this site's localStorage. This includes the daily attempt counters.

## 📄 License / Лицензия

MIT — use freely, contribute back if you improve it.
