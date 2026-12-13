# Meteor Pilot: excitement plan (measured on v71, 2026-12-12)

Written for the owner, who said: "After playing it, it gets boring. Bring more excitement." The plain-English part explains why. Each fix also has exact detail for the daily engineer.
Every fix follows the owner's rules: fair, no gambling, no loot boxes or paid randomness, no pressure timers or guilt, no pay-to-win, original art, kid-safe, one offline file, and the budgets in `TECH-DIRECTION.md`.

## Summary

1. **The good parts come too late.** The first black hole, sector jump, flare and boss arrive at 0:27, 0:35, 0:48 and 1:00. A casual player's run ends at a median of **28 s**, so only 7% of casual runs reach a boss and fewer than 1 in 3 see a sector jump. The first special moment comes at 0:20, and the first power-up at 0:25.
2. **After 1:30 nothing new happens.** Rocks per second stop rising at **4.6/s** by 1:30, and the mix stays the same until 4:00 (42% plain, 33% drifting, 16% zig-zag, **0% formations**). Only the speed goes up. One of the 4 event types never shows on **55 of 55** non-calm days, because both bosses hide it. Every event after 1:35 repeats one you've already seen, and the longest stretch with no special moment is **29 s** (3:20–3:49).
3. **The player never makes a choice, and rewards are thin.** In a run, all you do is move. A steady player gets 0.6 scoring moments per second and goes 7 s at a time with none. They sit at the ×1 multiplier **53%** of the time, and only 15% of casual runs ever reach Fever.
4. **The 10th run of a day is the 1st run again.** The course is identical, and the event schedule uses the same clock times every day (2 schedules in 60 days). 60% of a steady bot's deaths happen in the same three 2-second windows of the day. All 3 missions are done by run 2–4, and run coins drop from 155 to **7** by run 6.
5. **The fix:** a hot start in the first 10 s, rising waves with readable formations, a pick-1-of-3 boost at every sector jump (you fly through the one you want), close calls that build your combo, new threats each sector and a real finale. All of it is deterministic inside `window.CR`, so daily runs, ghosts, replays and challenge links stay fair and identical for everyone.

---

## How this was measured

- **Rules engine (Node, 60 daily seeds, days 1–60):** the real `window.CR` loaded through `tools/test/lib/game.js`. I flew 3 bots built on the test suite's bot (`makeBot().aim`):
  - **casual:** horizon 30, noise 5, re-aims every 6 ticks, 1-decision reaction lag, 6% missed re-aims
  - **steady:** horizon 34, noise 3, every 4 ticks, lag 1, 2% missed
  - **good:** the suite's default bot
  - plus the game's own ghost (`CR.recordGhost`)

  Scripts are in `/home/claude/work/excite/` (`measure.js`, `measure2.js`, `first.js`, `tenth.js`). They are not part of the repo, and X-tests below turn the key ones into suite checks.
- **Real play (Playwright Chromium, 390×844):**
  - 4 daily runs flown by an in-page dodging bot through real mouse moves, with screenshots every 6 s
  - a veteran save fast-forwarded through a whole daily run (god mode, screenshots at 0:30, 1:02, 1:15, 1:30, 2:00, 2:32, 3:00, 3:20, 3:50)
  - 6 campaign missions (levels 5, 14, 18, 23, 27, 33)
  - sound cues counted by wrapping `AudioContext.createOscillator` with music off
- **What I saw on screen:** the art is good, and the juice that exists works well: near-miss slow-mo, hit-stop, boss entrance, sector card, fever glow. The campaign missions are short (32–45 s) and varied, so they aren't the boredom problem. The problem is the daily / endless run: it reads the same at 0:30, 1:30 and 3:00. There are just more single rocks, falling faster.

## Measurements (before, v71)

| What | Casual bot | Steady bot | Good bot | Notes |
|---|---|---|---|---|
| Median death (P25–P75) | **28 s** (20–39) | 57 s (42–85) | 134 s (74–181) | game ghost: 67 s |
| Runs reaching Mothership I (1:00) / II (2:30) | 7% / 0% | 43% / 3% | 83% / 40% | |
| Runs that end at the 4:00 clock (no finale) | 0% | 0% | **23%** | the run just stops |
| Median sector reached | 1 | 2 | 4 | |
| Scoring moments per second (stars, close calls, gates, power-ups, cores, clears) | 0.5 | 0.6 | 0.8 | top arcade games: 2–6/s |
| Longest stretch with no scoring moment (median run) | 6.2 s | 7.0 s | 9.8 s | |
| Runs that reach Fever | 15% | 45% | 77% | first Fever at 25 / 41 / 44 s |
| Share of flight time at ×1 multiplier | – | **53%** | – | ×2 20%, ×3 14%, ×4 5%, ×5 8% |
| Score from just staying alive | 42% | 23% | 13% | |
| Sound cues per second (browser, music off) | about 2.1 oscillators/s ≈ 1 cue/s | | | 1–5 oscillators per cue |
| Text pops on screen at once | 0–2 | | | |

| Course (same for every player) | Value |
|---|---|
| First star reaches the ship | 7.2 s |
| First special moment / first power-up / first zig-zag rock / first golden star | 20 s / 25 s / 20 s / 37 s |
| Special moments per 30 s window (0:00–4:00) | 1.8, 1.8, 1.9, **0.9**, 1.8, 1.9, 1.8, **0.9** |
| Longest gap between special moments | **29 s** (3:20 → 3:49) |
| Event types seen per day | **3 of 4** on 55/55 non-calm days (the type at 1:10 and 2:50 is always hidden by a boss) |
| Different schedules over 60 days | **2** (normal and Calm Skies): the clock times never change |
| Rocks crossing the ship's row per second, by 10 s | 0.6, 1.1, 3.2, 1.5, 2.7, 2.6, boss, boss, 2.8, 4.4, 4.4, 4.7, 4.7, 4.6, 4.0, boss, boss, 2.4, 4.6, 4.1, 4.7, 4.6, 4.6, 4.6 |

| Screen at | 0:30 | 1:30 | 3:00 | 3:50 |
|---|---|---|---|---|
| Rocks on screen | 3.7 | 8.0 | 6.2 | 4.5 |
| Stars on screen | 1.2 | 3.4 | 4.2 | 3.4 |
| Time for a rock to fall the screen | 2.9 s | 2.0 s | 1.4 s | 1.2 s |
| Zig-zag share of rocks | 19% | 19% | 18% | 20% |
| Kinds of threat in play | rock, drift, zig, 1 event | same plus flare, black hole | **same** | **same** |

| Same day, again and again | Value |
|---|---|
| Course and schedule on run 1 vs run 10 | identical (world fingerprint equal) |
| Deaths in the day's three most common 2-second windows (40 attempts × 5 days) | casual 44%, steady **60%** |
| Hits in the day's five most common seconds | 46% |
| All 3 daily missions done after run 1 / 2 / 4 (strong steady bot) | 77% / 83% / 97% |
| Run coins, runs 1→10 | 155, 136, 91, 49, 37, **7, 7, 7, 3, 3** (Fresh Fuel ends after run 5, daily cap 500) |
| Rock patterns of more than one rock (outside gates) | **0%**: every rock is its own random draw |
| How runs end (good bot) | flare 37%, rock 35%, boss 24%, gate or zig 4% (of deaths), plus 23% of runs end at the clock |

**How top arcade games compare (ideas only):**

| Game | What it does |
|---|---|
| Subway Surfers | coins in the first second, a pickup every 1–2 s, and set-piece track sections (trains, ramps, tunnels) that recombine |
| Geometry Dash | a hand-made "drop" every 5–10 s, and the music builds and lands on the beat |
| Vampire Survivors | the first level-up choice at about 15 s, then a new pick-1-of-3 every 20–40 s that changes the run's build, plus screen-filling rewards |
| Alto's Odyssey | rhythm of calm valleys and busy ridges, and chained tricks that build a combo |
| Crossy Road | first decision at 0 s and new lane types as you go |
| Brawl Stars | short matches with a big moment every 20–30 s (a gadget, a super, an event) |

Meteor Pilot has none of the "choice every 30 s", "pattern every 5 s" or "chain your skill into a combo" loops.

---

## Root causes

1. **Back-loaded content.** The set pieces sit after the point where most players die. The first 20 s have no special moment, no power-up and only 1–3 stars.
2. **A flat stream of single rocks.** There are no formations, waves or breathers, and threat types stop changing at 1:00. Difficulty only rises as speed, which feels harder but not new.
3. **No choices in a run.** Power-ups are fixed by the seed, and nothing you pick changes how the rest of the run plays.
4. **Skill pays too little.** Only stars build the combo, and close calls pay a flat 10 × mult. A daring player can't chain anything, so the multiplier rests at ×1 half the time.
5. **Every run of the day is the same run.** That includes the same death spots and the same times of events across days, and after run 4 there are no goals except the score.
6. **Weak endings.** A strong run ends at 4:00 with no finale. A casual run ends before anything exciting has happened.

---

## Fixes, ranked by impact on excitement

**Rules for all X items:**
- Anything that changes the course or scoring lives in `window.CR`, is seeded with `mulberry32(hashStr(seed + ":tag"))`, and stores nothing on the module.
- A daily course change bumps `PB_VER` (index.html, `const PB_VER = 28`) and `CH_FMT` (`const CH_FMT = 1`) in the same round. Old challenge links then show "This challenge link is broken" (no wrong replays), and the race-your-best ghost restarts once.
- **Course changes apply only to daily and random runs:** `makeWorld(seed, tw, opt)` with `opt.v2 === true`, passed by `dailyWorld` and by the random run in `setup()`. `makeLevels` keeps calling `makeWorld(seed)`, so the 40 campaign missions, their pars and the "bot clears every mission type" test don't change.
- Every new effect respects `lowGfx()` and `calm()`, makes no new gradients or `shadowBlur` per frame, and adds no full-screen layer.

### X1. Hot start and a new daily timeline (no 20-second wait, every event type seen). Size M, touches window.CR

**What it is:**
- The first 10 seconds get a welcome star trail, a guaranteed power-up and a first small formation.
- The daily schedule is re-timed so a special moment arrives every 8–15 s, all 4 event types appear before 2:10, and nothing is hidden by a boss.

**Why it fixes boredom:** the median casual run (28 s) currently sees one event. After this it sees a star trail with a ×3 combo, a power-up, a formation, an event and the first sector jump with a boost pick (X3).

**Exact values (`opt.v2` only):**
- **0:01 welcome trail:** 6 stars at ticks 60, 68, ..., 100, `x = 180 + 70 * Math.sin(k * 0.55)` (mirrored on Mirror Day), `vy = 2.8`. They reach the ship at about 4 s, and the 6th makes ×3 by about 5.5 s. No rocks spawn within 40 px of the trail line before tick 300.
- **0:06 power-up:** a guaranteed `magnet` at tick 360 (`x` from rng in 90–270). Replace the `secs > 8` rule with `secs > 12` for random power-ups.
- **0:08:** the first X2 formation (a tier-1 "V"). Until X2 lands, place a 3-rock V at tick 480.
- New arrays in CR (seconds × TPS):
  - `V2_EVENTS = [12, 38, 96, 126, 186, 222]`: types are `order[k % 4]`, where `order` is the existing seeded shuffle. Events 5 and 6 (k = 4, 5) are "hard" repeats: shower spawns every 6 ticks instead of 8, gates gap 76 instead of 84, streaks every 26 instead of 34, star rain every 5.
  - `V2_WELLS = [30, 104, 212]`, `V2_FLARES = [45, 136, 194]`, bosses unchanged (60 s, 150 s)
  - `SECTOR_AT = [0, 25, 53, 88, 118, 178, 205, 232]`: this replaces `SECTOR_T = 35` in the app. Export as `CR.SECTOR_AT`, plus `CR.sectorAt(t)` that returns 1..8.
- **Result (checked):** no special overlaps another, the longest quiet gap drops from **29 s to 8 s**, and the first special moment moves from 20 s to **0:01** (trail), with the first event at 12 s.
- Calm Skies days keep no events, wells or flares, but do get the trail, the power-up and the formations.

**Where it goes:**
- `makeWorld` (index.html around lines 423–469): the events loop (line 428) reads `opt.v2 ? V2_EVENTS : the old 8-slot schedule`, and the welcome trail and power-up are pushed before the base loop. The `continue` while `t < next` stays.
- `setWells` / `setFlares` callers pass the V2 arrays when `opt.v2` is set.
- `firstGatesAt` (line 1090) must use the same schedule (pass `v2`).
- App: `tick()` sector logic (line 4557) uses `CR.sectorAt(me.t)`, and the Sector 3/5/7 trophies keep working.

**Cost:** about 1.2 KB. No frame cost.

**Test (`tools/test/pacing_test.js`, new, added to `run_all.py` "rules" group):** over days 1–60:
- the first special moment is ≤ 2 s
- the first event is ≤ 14 s
- no special overlaps a boss window or another special
- all 4 event types are visible on every non-calm day
- the longest gap between specials is ≤ 15 s
- daily missions with `gates` still need a visible gates event before 60 s
- the existing determinism and replay tests pass with `dailyWorld`

### X2. Waves and formations: the middle of the run breathes and changes. Size M, touches window.CR

**What it is:**
- The base stream gets a 20-second rhythm: calm → build → peak → breather.
- From 0:08, readable formations replace some single rocks. New formation tiers unlock as you jump sectors, so 3:00 looks and plays differently from 0:30.

**Why it fixes boredom:** the 0% patterns and the flat 4.6 rocks/s are the core of "it all feels the same". Formations give the eye something to read and the thumb something to solve. Waves give peaks to survive and breathers to collect in, the rhythm Geometry Dash and Alto use.

**Exact values:**
- **Density wave (base stream only):** `next = t + Math.max(10, Math.round((40 - secs * 0.55 + rng() * 16) * wave))` with `wave = 1 - 0.28 * Math.sin(2 * Math.PI * (t - 480) / 1200)` for `t >= 480`. Peaks come every 20 s (±28% density).
- **Breather:** in the 2 s after each peak (phase 0.70–0.80), `kind` uses `roll < 0.45 ? "star"`, so a star shower is the reward for surviving the peak.
- **Formation cadence:** from tick 480, every `360 + rng() * 180` ticks (6–9 s), a base spawn becomes a formation.
  - Formations are timed to land in the peak phase (0.15–0.35 of the cycle). Shift them to the next peak if the slot falls elsewhere.
  - None during events, boss windows or boost lanes (X3).
- **Formation data:** one array of `[dt, dx, r, vx, zig]` rows per formation. The anchor `x0 = 60 + rng() * 240`, and rows are clamped to `[r, W - r]`. Speed is `sp + 0.2`. Tier comes from `CR.sectorAt(t)`.

| Tier (from) | Formation | Rows (dt ticks, dx px, r) | Solve |
|---|---|---|---|
| 1 (0:08) | V | (16,−64,12) (8,−32,12) (0,0,13) (8,32,12) (16,64,12) | go round the side or tuck behind the tip |
| 1 | Pair | (0,−62,14) (0,62,14) | thread the 124 px gap (ship 26 px) |
| 1 | Stair | (0,0,12) (10,40,12) (20,80,12) (30,120,12) | slide with it or cross before |
| 2 (0:53) | Snake | 6 × (k·10, 0, 11), zig 42, zf 0.05 | a wiggling train: wait or cross between |
| 2 | Pincer | (0,−150,14,+1.3) (0,150,14,−1.3) | they cross mid-screen: stay wide |
| 2 | Curtain | 7 rocks every 46 px, 1 gap of 92 px, vy −0.6 | a slow mini-gate (no gate bonus) |
| 3 (1:58) | Double V | two Vs 120 px apart, the second 30 ticks later | |
| 3 | Crossfire | (0,−120,11,+1.6) (12,120,11,−1.6) (24,−120,11,+1.6) (36,120,11,−1.6) | |
| 3 | Rain column | 10 × (k·4, rng −50..50, 8) | a 100 px column to dodge out of |

**Fairness rule in makeWorld:** after placing a formation, check its arrival at the ship row (`SHIP_Y ± 30`) with `itemPos`. There must be a free horizontal span of at least `2 * (13 + 16)` = 58 px that the ship can reach from both screen halves within the warning time (`speed 14 × ticks`). Otherwise drop the formation's middle row. Use the same rejection style as gates.

**Where it goes:** `makeWorld`, inside the base-spawn branch (lines 448–460). It's a `FORMS` table plus about 25 lines, and items get a new `form: id` field so the app can draw a faint 300 ms outline flash on the first rock of each formation (display only, `drawMeteor`).

**Cost:** about 2 KB. Rocks on screen peak at about 12 (now 8). Meteor sprites are cached, so the JS frame cost stays below 1 ms. Re-run `perf_profile.py --quick`.

**Test (pacing_test.js):**
- formations are ≥ 25% of base rocks after 1:00
- rocks per second in 1:30–4:00 vary by ≥ 30% between 10 s buckets (no flat plateau)
- a full-knowledge bot clears each of the 9 formations alone on 50 seeds with 0 hits
- the game ghost's median death stays within 55–80 s (today 67 s)
- the casual bot's median death stays ≥ 25 s

### X3. Boost lanes: pick 1 of 3 at every sector jump, by flying through it. Size M, touches window.CR

**What it is:**
- At each hyperspace jump (`SECTOR_AT`, 7 jumps), three boost orbs fall in three lanes (x = 70, 180, 290), each labelled with what it does. The one you fly through is yours for the rest of the run, and the other two fade.
- Boosts stack up to level 3. The three on offer are the same for everyone that day (seeded), and the whole offer is shown before you choose. This is a choice, not a random reward.

**Why it fixes boredom:** it adds the Vampire Survivors / Archero "choose your build" loop without menus or pauses, so it stays one-thumb. Every 30 s there's a decision with a visible payoff, and the 10th run of a day can be a different build from the 1st.

**Exact values:**
- **Orbs:** kind `"boost"`, `r = 16`, `vy = 2.4`, spawned at `SECTOR_AT[i] * TPS - 150` so they cross the ship row about 1.3 s after the jump card.
  - No base rocks or formations spawn from 200 ticks before to 60 ticks after the spawn (a 4.3 s clear sky, which also makes the jump itself breathe).
  - Catch radius `r + hit + 6`.
  - First orb caught sets `r.boostDone.add(i)` and the rest of that set can't be caught.
- **Offer:** `rng = mulberry32(hashStr(seed + ":boost" + i))`, pick 3 distinct ids from the 6 in the pool. `HULL` is only offered at jumps 3 and 6.

| Id | Name (HUD icon) | Per level (max 3) |
|---|---|---|
| `reach` | Star Magnet | star catch reach +10 px |
| `keep` | Combo Shield | +1 Combo Guard charge (`r.keep++`) |
| `dare` | Daredevil | close-call band +4 px and close-call points +50% |
| `surge` | Star Surge | stars +20% (multiplies `starMul`) |
| `fuse` | Fever Fuse | Fever +1.5 s, and Fever starts at ×4 from level 2 |
| `hull` | Hull Patch | +1 shield now (cap as the shield power-up; max 2 picks) |

- Picking a boost already at level 3 pays +300 instead.
- **Runner fields:** `r.boost = { reach:0, keep:0, dare:0, surge:0, fuse:0, hull:0 }` and `r.boostDone = new Set()`.
- **Event:** `{ type: "boost", id, lv, x, y }`.
- **The ghost:** in `ghostAim`, cost −8 for the lane `Math.floor(rng() * 3)` drawn once per jump, so ghosts show different builds.
- **The test bot:** add the same −8 for a lane, so the suite's bot exercises boosts.

**App (display):**
- At the jump the card reads "SECTOR 4 · CHOOSE A BOOST". Each orb is a cached sprite (the `glowSprite` pattern) with a 2-letter glyph, a 1-word label under it and level pips.
- **On catch:** 250 ms slow-mo (reuse `slowMs`), a ring, `sfx.power()` plus a rising fifth, and the banner "STAR SURGE II".
- A row of up to 6 boost icons (14 px) sits under the score bar.
- Results add "Build: Star Surge II · Daredevil I". Trophies: "Full Build" (one boost at level 3) and "Collector" (5 different boosts in a run).

**Where it goes:**
- `makeWorld` (orb spawn and clear window)
- `step()`: a new branch next to `power` at line 832, plus `catchStar` / near / fever reading `r.boost`
- `newRunner`
- `ghostAim`
- app `tick()` event loop (line 4442), `drawPower` sibling, `hud()`, `gameOver()`

**Cost:** about 3 KB.

**Test:**
- replay equality on 10 seeds with the bot taking a different lane each jump
- the offer is identical in two VMs
- every orb is catchable from x = 180 within its fall time at the slowest ship speed (13)
- `hull` never takes lives above `max(MAX_LIVES, cfg.lives + 1)`

### X4. Close-call chains build the combo. Size S, touches window.CR

**What it is:** a close call now counts as a combo step, like a star. Close calls within 1.5 s of each other chain: CLOSE ×2, ×3, up to ×5. A chain of 3 gives a longer slow-mo, and a chain of 5 is "DAREDEVIL!" (+150).

**Why it fixes boredom:** it turns dodging, the thing you do 100% of the time, into scoring. Skilled, daring play reaches Fever without waiting for stars. This is Alto's trick chains and Tony Hawk's manuals.

**Exact values:**
- In the `near` branch (line 869):
  - `r.combo++; r.mult = Math.min(5, 1 + Math.floor(r.combo / 3))`
  - `r.chain = r.t - r.lastNear <= 90 ? Math.min(5, r.chain + 1) : 1; r.lastNear = r.t`
  - `np = 10 * r.mult * r.chain * (phase ? 2 : 1) * (1 + 0.5 * r.boost.dare)`
  - at chain 5: `r.bonus += 150` and event `{ type: "daredevil" }`
  - Fever can start from a close call: call the same fever check as `catchStar`. Move it into a helper `comboUp(world, r, ev)`.
- **Display:**
  - floater "CLOSE ×3 +90" (the merge logic from v71 already handles repeats)
  - `sfx.near` pitch `900 * 1.12^chain`
  - chain ≥ 3: `SLOW_LEN` 420 ms for that one and `shake = 4`
  - chain 5: `showBanner("DAREDEVIL!", "+150", "#4fe0cf")`, a ring and `vibrate([15, 30, 15])`
- **Target:** the steady bot's ×1 share drops from 53% to ≤ 38%, and its scoring moments rise from 0.6/s to ≥ 0.9/s.

**Where it goes:** `step()` near branch, `catchStar` (shared helper), `newRunner` (`chain: 0, lastNear: -999`), and the app `tick()` near handler (line 4456).

**Cost:** about 0.6 KB.

**Test:** replay equality; the chain never goes above 5; a scripted run with 5 close calls 60 ticks apart reaches chain 5 and gets +150 exactly once per chain; steady-bot ×1 share ≤ 40% over 30 days (pacing_test).

### X5. New threats each sector: splitters, heavies and comet pairs. Size M, touches window.CR

**What it is:** threats that change as you go deeper:
- **Splitter rocks** from Sector 3 crack and burst into two small rocks halfway down.
- **Heavy rocks** from Sector 4 are huge and slow, a moving wall to weave round, and pay triple for a close call.
- **Comet pairs** from Sector 6: the warned comets come in twos.

**Why it fixes boredom:** the 0:30 / 1:30 / 3:00 screens finally differ in kind, not just speed. This is Crossy Road's new lane types.

**Exact values (base stream, `opt.v2`):**
- **Splitter:** 8% of base rocks from `sectorAt >= 3`.
  - Parent: `r = 19`, `split = t + Math.round((260 + r) / vy)`. Pushed with `until = split`, and `active()` skips it when `t >= it.until`.
  - Two children: `t = split`, `y0 = 260`, `r = 10`, `vx = ±1.4`, `vy = parent.vy + 0.3`.
  - `itemPos` adds `(it.y0 || 0) + it.r` to y when `y0` is set.
  - The app draws glowing cracks on the parent for the last 30 ticks before it splits, and a puff and `sfx.zap()` softly at the split.
- **Heavy:** 5% from `sectorAt >= 4`: `r = 30`, `vy = sp * 0.65`, `vx = 0`. A close call on a heavy pays ×3 (`it.heavy`).
- **Comet pairs:** in streaks events from Sector 6, each comet gets a twin 70 px to the side, 10 ticks later, with its own warning line.
- **Mirror Day** flips the children's `vx`.

**Where it goes:** `makeWorld` base branch, `itemPos`, `active`, `refreshWells` (which uses `it.t` and `vy`, so use the child's own fields), and the app's `drawMeteor` (crack glow), `drawCometWarn`.

**Cost:** about 1.8 KB. Up to 2 extra rocks on screen.

**Test:**
- splitter children never spawn within `hitR + 20` px of the ship row
- black-hole swallow math is still deterministic with `y0` items
- the full-knowledge bot clears 50 seeded splitters and heavies alone with 0 hits
- determinism and replay pass

### X6. Perfect clears and rewards that feel big. Size S, touches window.CR (scoring only)

**What it is:** get through an event, black hole or flare without a hit and it's a **PERFECT** clear for double points. Every clear sends a burst of glowing star-bits flying into the score counter, and the score thumps.

**Why it fixes boredom:** survivals currently pay a quiet "+100" banner. A perfect bonus adds a risk/reward goal to every set piece, and the burst makes rewards land physically, like coins in Subway Surfers.

**Exact values:**
- **CR:** `r.lastHitT` is set in `hurt()`.
  - At each survived end (lines 977–985): `const perfect = r.lastHitT < start`, `pts = perfect ? 200 : 100`, event `survived` with `perfect`.
  - Count `r.perfects`.
- **App:**
  - banner "PERFECT CLEAR +200" in gold
  - 14 cached glow sprites fly along a quadratic curve from the banner to the score, 520 ms, ease-in
  - the score text scales 1.25 → 1 over 220 ms when they land
  - `sfx.best()` up a third
  - Low graphics: 6 sprites; Calm: no flight, number only
- **Score milestones** every 2,500: a short white stamp "5,000!" for 600 ms at the score bar, with a 3-note sting (display only).
- New daily mission in `MISSION_POOL`: `{ id: "perfect", sizes: [1, 2, 3] }`, "Clear 2 events perfectly".

**Cost:** about 1.2 KB. A burst is ≤ 14 sprites for 0.5 s.

**Test:** replay equality; a perfect is only paid when there were no hits inside `[start, end]`; the mission is clearable on every day 1–60 by the steady bot within 5 runs.

### X7. Flight plans: three courses a day. Size M, touches window.CR (seed and parameters only)

**What it is:** the start screen offers today's three flight plans. All are the same for everyone, and each has its own best and ghost:
- **Cruise:** today's course, as now.
- **Overdrive:** a different seed, everything 15% faster, harder event repeats from the start, score ×1.5. Unlocks after reaching Sector 3 once.
- **Star Hunt:** a different seed, 1.6× stars, golden stars ×2, half the power-ups. Unlocks after 5 daily runs.

**Why it fixes boredom:** run 10 of the day can be a different course with a different feel. Overdrive is the opt-in "heat" that experts want (as in Hades and Brawl Stars modes). There are no timers and no pressure: all three are simply there each day.

**Exact values:**
- `dailyWorld(day, plan)` with seed `"comet-" + day + (plan ? ":" + plan : "")`.
- `plan === "od"`: `sp *= 1.15`, events use the hard variant, `r.cfg.scoreMul = 1.5`. Apply it as `r.score = Math.floor((Math.floor(r.t / 6) + r.bonus) * mul)`.
- `"sh"`: `roll < 0.38` for stars, `0.0225` power share, `gs *= 2`.
- **Save fields:** `save.best[day]` becomes `{ c, od, sh }`. Add a type repair in the save block, migrate the old number to `.c`, and add the fixture `save-v7x.json`.
- Missions count on any plan.
- **Challenge link payload:** add a 1-byte plan, `CH_FMT + 1`.

**Where it goes:** `dailyWorld`, `makeWorld` (`opt.plan`), `newRunner` / `step` score line, `setup(daily)`, `showStart()` (three cards, 360 px safe), `gameOver()`, the challenge `payload` / `decodeRun`.

**Cost:** about 2.5 KB.

**Test:**
- the three plans give three different world fingerprints, each identical in two VMs
- replay equality per plan
- an old save with `best[day] = 9020` loads as `{ c: 9020 }`
- a challenge link round-trips with the plan
- the new screen passes the no-sideways-scroll check (add a step to `browser_test.py`)

### X8. A real finale at 3:48: the Light Gate. Size S, touches window.CR

**What it is:** the last 12 seconds of the course become a crescendo:
- star rain plus a final wave
- the Light Gate opening at the top
- if you reach 4:00, a **COURSE CLEAR** celebration with a big bonus, instead of the run just stopping

**Why it fixes boredom:** 23% of strong players' runs end on the clock with no moment at all. Their best run should end on their biggest moment.

**Exact values:**
- **CR:** at `t = MAX_T - 12 * TPS` (3:48):
  - star-rain items every 6 ticks
  - a tier-3 formation at 3:50 and 3:54
  - no wells or flares after 3:45
- At `r.t === MAX_T - 1` and alive: `r.bonus += 1000 + 250 * r.lives`, event `{ type: "courseClear" }`. Set the bonus before the final score line.
- **App:** use the boss-down light wash (`lightBack`), `hitStop(300)`, the banner "COURSE CLEAR", a results stamp, the trophy "Gatecrasher" and Vega's radio line "You flew the whole course. The gate is open!"

**Where it goes:** `makeWorld` (`opt.v2`), `step()` before `r.score = ...`, app `tick()`, `gameOver()`.

**Cost:** about 0.8 KB.

**Test:** the finish bonus is paid once, only if alive at `MAX_T - 1`; replay equality; the good bot's runs that reach 4:00 show `courseClear`.

### X9. Music and camera follow the waves. Size S, display only (no window.CR)

**What it is:** the soundtrack builds into each X2 peak and drops in the breather. The camera leans in a little at peaks, and the star streaks get longer as speed rises.

**Why it fixes boredom:** this is how Geometry Dash makes a run feel like a song. The waves and sectors are already there, so the senses should feel them.

**Exact values:**
- `MUSIC.want.wave = phase` (from `CR.wavePhase(t)`, a tiny pure helper exported with X2).
- **Build (0.0–0.15):** the hat layer on and the low-pass opens from 1100 to 2600 Hz.
- **Peak (0.15–0.35):** kick doubles (`"x.x.x.x.x.x.x.x."`) and the arp volume ×1.3.
- **Breather (0.70–0.80):** drums mute for one bar.
- Camera scale 1.0 → 1.03 over the peak (`camera()`, ease in/out, off with `calm()`).
- Starfield streak length `= 4 + vy * 3` px.
- At each sector jump, a "SPEED +8%" line under the sector card.

**Where it goes:** `MUSIC` pump (line 2596ff), `camera()` (line 5992), `drawBackground` speed lines, `drawJumpCard()`.

**Cost:** about 0.8 KB. Nothing new per frame beyond 2 numbers.

**Test:** browser smoke still passes; the frame-time budget is unchanged (High and Low); with Calm effects on, the camera scale stays at 1.0.

### X10. Bonus goals after the daily missions. Size S, touches window.CR (a pure list only)

**What it is:**
- Once today's 3 missions are done, a "Bonus goals" card shows one more goal at a time from a fixed list of 6 for the day, the same for everyone. Examples: "Pick Daredevil twice", "Chain a ×4 close call", "Perfect-clear the black hole", "Reach Sector 5 on Overdrive".
- Each pays XP only (not coins, so the 500 coin cap holds), and all 6 earn the day's cosmetic stamp in the trophy book.

**Why it fixes boredom:** from run 4 on there is nothing left to chase except a score. These goals point players at the new systems (boosts, chains, perfects, plans), so later runs have a purpose. No guilt, no timers: unfinished goals simply aren't shown tomorrow.

**Exact values:**
- `CR.bounties(day)` uses `mulberry32(hashStr("bounty-" + day))` and picks 6 from a 14-entry pool (`of: r => ...`, using the new runner fields).
- Each pays 40 XP. The last one also gives the "Day Hunter" stamp (cosmetic, stated up front).

**Where it goes:** CR next to `missions()`, the app's `checkMissions()`, `missionHTML()` and `nextGoalHTML()`.

**Cost:** about 1.2 KB.

**Test:** deterministic across VMs; every bounty is clearable by the steady bot on days 1–60 within 10 runs; it pays XP only.

---

## Size and budget check

- Total added: about 15 KB (X1 1.2, X2 2.0, X3 3.0, X4 0.6, X5 1.8, X6 1.2, X7 2.5, X8 0.8, X9 0.8, X10 1.2). The file goes from 456 KB to about **471 KB**, well under the 600 KB warning and the 700 KB limit.
- Every item is under the 6 KB per-round warning.
- **Frame cost:**
  - rocks on screen peak at about 12–14 (now 8)
  - all new sprites are cached
  - no new gradients, `shadowBlur` or full-screen layers
  - JS per frame should stay under 1.5 ms p50
  - check with `perf_profile.py --quick` after X2, X3 and X5

## Suggested build order (one item per daily round)

| Round | Item | Why this order |
|---|---|---|
| 1 | **X1** Hot start and new daily timeline | Fixes the first 30 s for every player. Adds `opt.v2`, `SECTOR_AT` and the pacing test that later items extend. |
| 2 | **X4** Close-call chains | Small, and it changes every second of play. |
| 3 | **X2** Waves and formations | The biggest change to the middle of the run. Needs X1's `sectorAt`. |
| 4 | **X3** Boost lanes | Builds on `SECTOR_AT` and the clear-sky windows. |
| 5 | **X6** Perfect clears and reward bursts | Quick win once there are more set pieces. |
| 6 | **X9** Music and camera follow the waves | Display-only polish on X2. No `PB_VER` bump. |
| 7 | **X5** New threats each sector | Late-run variety once the structure is in. |
| 8 | **X8** The Light Gate finale | Short. Gives strong runs an ending. |
| 9 | **X7** Flight plans | The biggest repeat-play feature. Needs the save migration and a fixture. |
| 10 | **X10** Bonus goals | Ties the new systems into goals for later runs. |

**After each round:**
- Re-run the pacing script (`pacing_test.js`) and record the new numbers at the bottom of this file.
- Bump `PB_VER` and `CH_FMT` in each round that changes the course or scoring: rounds 1, 2, 3, 4, 5, 7, 8 and 9.
- Rounds 6 and 10 don't change replays.

**Targets to hit by round 10:**

| Measure | Before | Target |
|---|---|---|
| First special moment | 20 s | ≤ 2 s |
| Longest quiet gap | 29 s | ≤ 15 s |
| Steady-bot scoring moments per second | 0.6 | ≥ 1.0 |
| Steady-bot time at ×1 | 53% | ≤ 38% |
| Casual runs that see a choice (boost lane at 0:25) | 0% | ≥ 50% |
| Formations | 0% | ≥ 25% of rocks after 1:00 |
| Event types seen per day | 3 of 4 | 4 of 4 |
| Same-day death clustering (top-3 windows, steady bot) | 60% | ≤ 45% (builds and plans differ) |
