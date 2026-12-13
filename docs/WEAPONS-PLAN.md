# Meteor Pilot: weapons plan (measured on v71, 2026-12-12)

Written for the owner, who asked for the ship to shoot to defend itself and to keep upgrading to better, futuristic weapons. The plain-English part comes first. Each item (W1–W8) also has exact detail for the daily engineer.

Every item follows the owner's rules: no gambling, no loot boxes or random rewards, nothing that changes play sold for real money (weapons and upgrades come only from coins, rank and missions), no pressure timers or guilt, kid-safe (light blasters against rocks and the Silence's machines, never people), original names. It also follows `ECONOMY-PLAN.md` section 7 and the budgets and code rules in `TECH-DIRECTION.md`. The Art Designer owns how cracks, pops and explosions look; this plan owns the rules, numbers and timing.

## Summary

1. **Your ship fires by itself.** The player only steers, so it stays one-thumb. Small rocks pop, mid rocks crack, and big rocks take many hits, so you still dodge them. Gate walls and comets are armored. Stars, power-ups, pods and fragments are never hit by your shots.
2. **Shooting alone makes the game too easy, so the course gets busier.** In the prototype, a plain blaster doubled how long a casual player lives (26 s → 53 s). The fix has three parts:
   - rocks have hit points (HP)
   - the blaster heats up and has to cool down, and close calls cool it
   - daily and random courses get clusters of tiny "rubble" rocks to shoot

   With all three, survival with the starter blaster stays where it is today (casual 25.8 → 25.6 s, steady 55.3 → 55.7 s). Scoring moments double (0.4–0.6 → 0.9–1.0 a second), and close calls don't drop (5.9 → 8.3 a minute).
3. **Eight weapons, each with its own feel:** Spark Pulse, Twin Rails, Starfan, Seeker Swarm, Lumen Lance, Prism Ricochet, Arc Weaver, and the finale weapon Heartlight.
   - You unlock them with rank plus coins, or by finishing story chapters.
   - Each has Mk 1–5. An upgrade adds about 25–55% more survival for a steady player, never double.
   - Nothing is random and nothing is sold for money.
4. **The daily run stays fair: everyone flies the same "weapon of the day" at Mk 3.**
   - Your own weapons fly in the story missions and in Free Flight.
   - The course, ghost, challenge links and race-your-best stay identical for everyone.
   - A new player gets to try a weapon they haven't unlocked yet, which makes the daily a tasting menu.
   - "Classic" (dodge only, today's exact game) stays available as its own mode with its own best score.
5. **Motherships get shot too.** Each armor plate you break counts as one core, up to 3 of the 5. You still have to catch at least 2 cores, so catching stays the heart of the fight. Fights get shorter and busier (13.2 s → 7.6–11 s), and two new boss moments fill the time.
6. **All 13 mission types still make sense, and the bot clears the same 39 of 40 missions as before.**
   - Escort, Rescue and Heist get clear rules: shots pass through friends and loot.
   - In Race, Kestrel flies with the same weapon as you.
   - In Close-call missions the Silence jams your blasters, so they stay pure dodging.
7. **Cost:** about 18 KB of code over 8 rounds. Frame cost is tiny (at most 9 shots on screen). It is deterministic: 80 armed runs replayed exactly in two separate engines.

---

## How this was measured

- **Engine:** the real `window.CR`, loaded from `index.html` through `tools/test/lib/game.js`, unchanged. Weapons were added as a wrapper. `stepW()` runs `CR.step()` and then one weapon tick, and all weapon state lives on the runner (`r.wp`). This is the same structure the real build should use.
- **Bots:** the three bots from the excitement study (`casual`, `steady`, `good`), built on the suite's `makeBot().aim`. They dodge but never aim at rocks, so the numbers show what shooting does for a player who only steers. That is the one-thumb promise.
- **Daily runs:**
  - days 1–50 for the casual and steady bots
  - days 1–40 for the good bot
  - campaign: all 40 missions with the suite's 8 clear strategies, before and after
- **Scripts** are in `/home/claude/work/weapons/` and are not part of the repo:
  - `wep.js`: the weapon engine, rubble and bots
  - `measure.js`: daily runs and per-weapon sweeps
  - `missions.js`: all 13 mission types, with an unarmed and an armed Kestrel
  - `determinism.js`: two VMs, replay, cost

  W-test items below turn the key checks into suite tests.

## Prototype results

### Before and after on the daily course

The steady bot is the "regular player". Ranges cover the 7 weapons that can be the weapon of the day.

| What | Today (no weapons) | Plain blaster, no limits | Starter blaster + HP + heat, no rubble | **Armed course, Spark Pulse Mk 1 (W1)** | **Daily loadout, any weapon Mk 3 (W4)** | Your best weapon at Mk 5 (Free Flight) |
|---|---|---|---|---|---|---|
| Casual median survival | 25.8 s | 52.7 s | 38.3 s | **25.6 s** | 26.9–36.4 s | 30.2–41.4 s |
| Steady median survival | 55.3 s | 96.2 s | 84.1 s | **55.7 s** | 58.2–68.6 s | 68.5–88.4 s |
| Good bot survival / reaches boss II | 121 s / 35% | 182 s / 75% | – | 113 s / 32% | 136 s / 40% (Pulse) | – |
| Steady median score | 2,581 | 10,312 | 5,524 | 3,277 | 3,564–5,502 | 5,428–8,061 |
| Scoring moments per second (casual / steady) | 0.4 / 0.6 | – | 0.6 / 0.7 | **0.9 / 1.0** | 1.1–1.7 | 1.1–1.8 |
| Close calls per minute (casual / steady) | 5.9 / 6.3 | 4.0 / 4.7 | 5.3 / 5.6 | **8.3 / 7.8** | 5.6–7.3 / 5.4–7.3 | 4.9–7.2 |
| Share of score from shooting (steady) | 0% | 4% | 3% | 7% | 8–15% | 9–16% |
| Mothership time to kill (median) | 13.2 s | 13.2 s* | 8.9 s | 8.9–11 s | 7.6–11 s | 6.7–11 s |
| Motherships destroyed when the fight is reached | 100% | 100% | 100% | 100% | 100% | 100% |

\* With no limits, bullets stopped at their 300 px range and never reached the Mothership. W3 gives full range during a fight.

Each column fixes a problem in the one before it:

- **No limits** doubles survival and halves close calls. Shooting would replace dodging.
- **HP and heat alone** still give +50% survival.
- **Rubble** brings survival back to today's level, roughly doubles scoring moments, and even raises close calls (more small things to skim).
- **Classic check:** a dodge-only pilot on the armed course dies sooner (casual 21.2 s, steady 40.9 s). That's why Classic keeps today's course with no rubble (W4).

### Each weapon, steady bot, armed course (median survival in seconds, 50 days)

| Weapon | Mk 1 | Mk 3 | Mk 5 | Mk5 ÷ Mk1 | Kills per second (Mk 3) | Heat vents per minute (Mk 3) | Boss time to kill (Mk 3) |
|---|---|---|---|---|---|---|---|
| Spark Pulse | 55.7 | 58.2 | 68.5 | 1.23 | 0.5 | 4.1 | 8.8 s |
| Twin Rails | 65.3 | 68.5 | 85.0 | 1.30 | 0.6 | 8.3 → target 2–6 (heat 9 in the final table) | 8.5 s |
| Starfan | 56.7 | 68.6 | 88.1 | 1.55 | 0.6 | 3.0 | 8.8 s |
| Seeker Swarm | 57.0 | 65.2 | 84.2 | 1.48 | 0.8 | 0.1 | 7.7 s |
| Lumen Lance | 67.3 | 65.3 | 86.4 | 1.28 | 0.8 | 0.1 | 7.6 s |
| Prism Ricochet | 66.5 | 58.2 | 72.0 | 1.08 | 1.1 | 3.1 | 11 s |
| Arc Weaver | 53.6 | 58.2 | 70.0 | 1.31 | 1.1 | 0 | 11 s |
| Heartlight (finale) | 67.1 | 87.4 | 88.4 | 1.32 | 0.8 | 0 | 11 s |

- **First pass (before balancing):** Arc Weaver, Seeker Swarm and the finale weapon nearly doubled survival because they choose their own targets. After tuning, all weapons sit in one band, and the finale weapon is at the top of it, as a reward should be.
- **Casual bot at Mk 1 / 3 / 5:** 25.6–33.5 s / 26.9–36.4 s / 30.2–41.4 s.

### Campaign: all 40 missions, all 13 types (the suite's bot and 8 strategies)

| Mission type | Missions | Cleared before | Cleared with Spark Pulse Mk 1 | Cleared with Mk 5 (Seeker, Lance) | Notes |
|---|---|---|---|---|---|
| Survive | 7 | 7 | 7 | 7 | score +6–15% |
| Stars | 7 | 7 | 7 | 7 | shots pass through stars |
| Score | 6 | 6 | 6 | 6 | first-try score +0–9%, so pars +10% (W1) |
| Close calls | 3 | 2 | 2 | 2–3 | close calls fall up to 40% with strong weapons, so blasters are jammed here (W1) |
| Gates | 4 | 4 | 4 | 4 | walls armored; gates flown 4,4,4,4 → 4,4,4,4 |
| Golden star | 3 | 3 | 3 | 3 | |
| Finale (Mothership) | 4 | 4 | 4 | 4 | bosses down 4/4 |
| Rescue | 1 | 1 | 1 | 1 | pods saved 4 → 4 |
| Race the Rival | 1 | 1 | 1 | 1 | Kestrel's target 591 → armed Kestrel 621 (Mk 1), 696 / 771 (Mk 5): still beaten |
| Escort | 1 | 1 | 1 | 1 | Light Ship hp 3 → 3; blocks 23 → 17–20 (your shots cover it instead) |
| Blackout | 1 | 1 | 1 | 1 | |
| Heist | 1 | 1 | 1 | 1 | fragments 5 → 5–6 |
| Beacon | 1 | 1 | 1 | 1 | |
| **All** | **40** | **39** | **39** | **39–40** | 3-star totals unchanged (117 → 117 with Mk 1) |

### Determinism, replays and cost

- **Two VMs:** 8 weapons × Mk 5 × 10 daily seeds = 80 armed runs flown in two separate VMs. The score, time and kills are identical.
- **Replays:** each run replays exactly from its inputs. Replaying twice on the same world object doesn't drift.
- **No clock or randomness:** none called (the suite's trap was on).
- **Engine cost:** 0.035 ms per tick for the whole engine with weapons in Node. The weapon tick adds 0.017 ms, and most of that is a second `CR.active()` call, which the real build reuses from `step()`.
- **Shots on screen:** at most 9 (Mk 5).

---

## The rules (what the player sees)

| Thing | What a shot does |
|---|---|
| Rubble (tiny rocks in clusters of 2–3, r 8–10) | 1 hit: pop |
| Small rock (r < 15) | 2 hits |
| Mid rock (15 ≤ r < 20) | 4 hits (cracks after 1 and 3) |
| Big rock (r ≥ 20) | 7 hits: in practice you dodge it, or pour fire on it for a while |
| Heavy (X5, r 30) | 12 hits |
| Splitter (X5) | 5 hits. Shot before it splits, it breaks clean with no children and pays ×2 |
| Gate walls, warned comets, boss bullets, black holes, solar beams | **Armored:** a shot pings off with a spark. Dodging stays the only answer. |
| Stars, gold stars, power-ups, cores, beacon motes, escape pods, heist fragments, the Light Ship | **Passed through:** shots never hurt anything good |
| Mothership hull | Armor plates, see W3 |

- **Points:** a kill pays 5 × the rock's hits: rubble 5, small 10, mid 20, big 35, heavy 60.
  - Kills don't use the combo multiplier, don't build the combo, don't start Fever, and pay no coins or XP.
  - A close call pays 10 × multiplier (×5 with X4 chains). So skimming a rock at ×3 or better beats shooting it, and dodging stays the skill that scores.
- **Heat:**
  - A bar under the ship.
  - Each shot adds heat, and heat cools by 0.3 per tick (18 per second).
  - At 100 the blaster vents for 1.5 s (no shots), then resumes at 35.
  - **Each close call takes 30 heat off.**
  - A Nova power-up vents to 0 instantly.
- **Lane rule:** the blaster fires only when something shootable is in its lane and range, or a Mothership is up. That means less noise, honest heat, and fewer wasted sounds.

---

## Items, ranked by impact

**Rules for all W items:**
- **Rules engine:** anything that changes the course, hits or scoring lives in `window.CR`, keeps all state on the runner (`r.wp`) or world, and uses no `Math.random` or `Date`.
- **Version bumps:** a round that touches the daily course or scoring bumps `PB_VER` by 1, and `CH_FMT` by 1 if the link format changes. Old links then say "This challenge link is broken", as the X items do. When a W round and an X round share a version, bump once.
- **Graphics settings:** every effect respects `lowGfx()` and `calm()`. No per-frame gradients or `shadowBlur`, and no new full-screen layer.

### W1. Blasters online: the starter weapon, rock HP, heat and the armed course. Size M, touches window.CR (PB_VER +1)

**What it is:** every ship gets the Spark Pulse at Mk 1 in every mode. Rocks get HP. The heat bar arrives. Daily and random courses (`opt.v2` from X1) gain rubble clusters. Campaign courses stay as they are (no rubble), and three mission rules change.

**Exact values (CR):**
- **`WEAPONS` table** (W1 needs only `pulse`; W5 adds the rest):
  `pulse: { every: 12, speed: 10, range: 300, dmg: 1, pattern: [[0, 0]], heat: 7, w: 3 }`
  - `every` is ticks between shots
  - `speed` is px per tick
  - `range` is px from the nose
  - `pattern` is `[x offset, angle]` per bolt
  - `w` is the hit half-width
- **HP:** `hpOf(it) = it.rubble ? 1 : it.heavy ? 12 : it.split ? 5 : it.r < 15 ? 2 : it.r < 20 ? 4 : 7`.
- **Armored:** `it.gate >= 0 || it.streak`. A hit on an armored item adds an event `{ type: "ping" }` and removes the bolt.
- **Runner state:** in `newRunner`, `r.wp = { cd: 20, heat: 0, vent: 0, shots: [], dmg: new Map(), kills: 0, killPts: 0, vents: 0, lastNear: 0, plate: [], pl: [] }`. `cfg.weapon = { id: "pulse", mk: 1 }` comes from `loadoutCfg`.
- **Weapon tick:** at the end of `step()` (index.html line 986, before `r.score = ...`), reusing `list` from line 821:
  1. Vent heat for new close calls: `heat -= 30 * (r.near - lastNear)`.
  2. Cool `0.3` per tick unless venting.
  3. Count the cooldown down.
  4. Fire if the lane holds a target:
     - lane: `0 < r.y - a.y < range` and `|a.x - r.x| < 50 + 30 * (bolts - 1)`
     - or the Mothership fight window is open
  5. Move the bolts.
  6. Check each bolt against unsmashed, non-armored rocks with `|dx| < r + w` and `|dy| < r + 6`.
  7. On a kill: `r.smashed.add(id)`, `r.bonus += 5 * hp`, event `{ type: "kill", x, y, hp, pts }`. Otherwise event `{ type: "chip", left }`.
  8. Overheat: at `heat >= 100`, `vent = 90`, event `{ type: "vent" }`. When the vent ends, heat is 35.
  9. The Nova power-up sets heat to 0 (line 837 branch).

  `smashed` rocks already can't hit, be near-missed or be swallowed, so nothing else in `step()` changes.
- **Rubble (`makeWorld`, `opt.v2` only), own rng `mulberry32(hashStr(seed + ":rubble"))`:**
  - From 0:06, every `45 + floor(rng() * 30)` ticks: a cluster of 2 (60%) or 3 rocks, spaced 22 px apart and 4 ticks apart.
  - `r = 8 + rng() * 2`, `vy = sp + 0.4`, `vx = (rng() - 0.5) * 0.5`, `rubble: true`.
  - Skip slots within 30 ticks of an event, a boss window (`hiddenAt`) or X3's clear-sky window. Keep rubble 40 px clear of X1's welcome trail before tick 300.
  - Items are sorted by `t` before `setBosses` / `setWells` run, because `active()` relies on that order.
  - Mirror Day flips them like every other item.
- **Ghost:** `recordGhost` passes the same weapon (Mk 1 Pulse until W4), so the ghost pops rocks too.
- **Campaign rules (`makeLevels`, no CR change):**
  - Missions of type `close` (4, 24, 34) set `world.jam = true`, and the weapon doesn't fire. The radio line: "The Silence jammed our blasters. Fly by skill, pilot!"
  - Pars on armed missions: `par = round(par * 1.1, 50)`, `par3 = round(par * 1.3, 50)`.
  - Race: `recordRival(world, weapon)` records Kestrel with the player's weapon and Mk. Cache by `weapon + mk` per level.

**Where it goes:** CR `newRunner` (677), `step` (803–989), `makeWorld` (423–469), `recordGhost` (1057), `loadoutCfg` (1124), `replay` (1132, nothing new: `cfg` carries the weapon). In `makeLevels`: `get()` (1268) for `jam`, pars and the rival.

**App, the minimum for W1 (full feel in W2):**
- Draw `me.wp.shots` as one cached 3×10 sprite each.
- On `kill`: the existing smash burst, scaled by `hp`, plus a merged floater "POP +10".
- On `chip`: 3 sparks.
- A plain heat arc under the ship.

**Cost:** about 3 KB.
- Bolts on screen: ≤ 3 at Mk 1.
- Rocks on screen at peak: +2–3 rubble.
- Frame: one more loop over ≤ 3 bolts × visible rocks, < 0.05 ms.

**Tests (rules_test.js, new section "weapons"):**
- determinism in two VMs and replay equality on the 10 seeds with the weapon on
- replaying twice on one world doesn't drift
- no `kill` event ever for an armored item, star, power-up, pod, fragment or mote
- a rock that was killed never causes a `hit` afterwards
- a scripted run with 3 close calls cuts heat by 90
- every mission type is still cleared (existing check, now armed)
- level 4 / 24 / 34 fire 0 shots
- pacing (`pacing_test.js` from X1): the casual and steady bots' median daily survival stays within ±15% of the last recorded numbers, and close calls per minute are ≥ 90% of them

### W2. Feel it: hits, cracks, pops, sound, haptics, the heat bar and the first minute. Size M, display only (no window.CR)

**What it is:** shooting has to feel great without filling the screen with noise. It also has to be learned in the first minute without a single menu.

**Feedback (exact; the Art Designer draws the art):**
- **Muzzle:**
  - a 2-frame flash sprite at the nose per bolt
  - a bolt is a cached 3×10 glow sprite in the weapon's color, drawn with one `drawImage`
  - Low graphics: no flash, 2×8 sprite
- **Hit flash:** the rock draws a white overlay for 60 ms (a cached white silhouette per meteor size bucket, or `globalAlpha` on the existing sprite). Calm: 30 ms at half alpha.
- **Crack stages:** `stage = Math.min(2, Math.floor(3 * dmg / hp))`. 0 none, 1 hairline cracks, 2 glowing cracks. The Art Designer supplies 2 crack overlays per size bucket, cached.
- **Kill pop:**
  - pooled particles: rubble 5, small 7, mid 10, big 14, heavy 18
  - Low graphics: half
  - pool cap 60, no new objects per frame
  - floater merges by v71's rule: "POP ×6 +30"
- **Ping on armor:** a tiny white spark and a soft metallic tick (−26 dB), at most 1 every 10 ticks.
- **Sounds (Web Audio, existing `sfx` style, all under the music bus):**
  - shot: a soft 1,400 Hz blip, 25 ms, −24 dB, played on every 3rd shot only
  - chip: 900 Hz tick
  - kill: a pop whose pitch falls with size (rubble 1,320 Hz, small 1,100, mid 880, big 660, heavy 440), on the music's key when X9 lands
  - vent: a 300 ms noise "hiss"
  - cooled: a 2-note "ping-ping"
  - plate break: the core sound one octave down
- **Haptics (`vibrate`):**
  - big or heavy kill: 8 ms
  - plate break: 20 ms
  - turret pod down (W3): `[15, 30, 15]`
  - none per shot or per rubble kill
- **Heat bar:** a 28 px arc under the ship, 3 px thick.
  - teal below 70, orange from 70, red blinking while venting
  - "COOLING" text under the ship for the first 3 vents ever (`save.tips.vent`)
  - Calm: no blink
- **Combo integration:** kills don't touch the combo. The combo HUD stays about stars and close calls, and a close call shows its heat vent as a small "−30" tick on the bar, so players see that daring cools the guns.

**First minute (extend the existing `TIPS` tutorial at index.html line 4756, display only):**
- Tip 4 after tip 3: "**Your blasters fire by themselves.** Small rocks pop. Big rocks: dodge!"
- Bolt's radio line at the first rubble kill of a new pilot: "Ha! Blasters online. You steer, they shoot."
- The first time a big rock (r ≥ 20) is in the lane, a 1 s ring around it with "DODGE" (once ever, `save.tips.big`).
- The first vent: Vega says "Too hot! Close calls cool it down."
- Level 1's brief gets one line: "Your ship fires on its own. Just steer."

**Settings:**
- No auto-fire toggle (it's always on, which is the one-thumb promise).
- New: **"Classic: dodge only"** (off). It switches the daily to the Classic plan (W4) and turns blasters off in Free Flight. In the campaign it's ignored: missions are tuned armed, and Close-call missions are already unarmed.
- "Low graphics" already halves the particles above.

**Where it goes:** the app `tick()` event loop (line 4442: `kill`, `chip`, `ping`, `vent`, `plate`), `drawMeteor` (5354: flash and crack overlay), a new `drawShots()` after the meteors, `hud()` (heat bar), `sfx` (2492), `TIPS` (4756), Settings render.

**Cost:** about 3 KB.
- Frame: ≤ 9 bolt `drawImage` calls plus ≤ 60 particles from a pool.
- Re-run `perf_profile.py --quick`: p50 JS must stay < 1.5 ms (High) and < 1 ms (Low).

**Tests:**
- browser smoke: a run with blasters shows no console errors
- Settings shows the Classic switch, with no sideways scroll at 360 px
- the frame budget is unchanged (High and Low)
- with Calm on, no blink and no flash above 50% alpha

### W3. Motherships vs blasters: armor plates, turret pods and the Last Stand. Size M, touches window.CR (PB_VER +1)

**What it is:** your shots crack the Mothership's armor, and a broken plate knocks out one core's worth of its power. Catching cores still matters: at most 3 of the 5 can come from plates. Tougher Motherships get two gun pods you can shoot off, and every Mothership has a desperate Last Stand.

**Exact values:**
- **Fight window:** `t0 + BOSS_ENTER` to `t0 + dur - BOSS_LEAVE`. While it's open, bolts fly to the top of the screen (range 600) and the lane rule always fires.
- **Hull hitbox:** `|x - bp.x| < 68 + w` and `|y - (bp.y + 5)| < 20` (matches `drawMothership`).
- **Plates:** 8 damage × `(1 + 0.25 * lvl)`. A break:
  - sets `bossHp[i] -= 1`
  - pays `r.bonus += 60`
  - adds event `{ type: "plate", i, hp }`
  - can kill the boss, with the same `bossDown` code and the same clean bonus
  - **cap: 3 plates per Mothership** (`r.wp.pl[i]`)
- **Turret pods (`lvl >= 1`: the 2:30 daily boss and the finales of worlds 2–4):**
  - in `buildBoss`, the `fan` pattern alternates its origin between the pods at `ox = bp.x ± 60`, and each bullet gets `src: 0 | 1`; other patterns get `src: -1`
  - pod HP `12 * (1 + 0.25 * lvl)`, hitbox circle r 17 at `(bp.x ± 60, bp.y + 8)`
  - a pod down sets `r.podKill[i][k] = r.t`, pays +120, event `{ type: "podDown", i, k }`
  - `bossActive(world, r, t)` skips bullets with `s.src === k && s.t > r.podKill[i][k]`
  - pods take damage only, never the plate count
- **Last Stand (all Motherships, when `bossHp[i] <= 2`):**
  - `buildBoss` also builds `b.lastCores`: cores every 100 ticks (instead of 130) from `start + 50`
  - `bossActive` uses `lastCores` instead of `cores` once the runner's `bossHp[i] <= 2`. The switch tick is stored in `r.lastStand[i]`, and only cores with `t >= r.lastStand[i]` count.
  - the boss's bullets after that tick are drawn red (display), and the radio says "It's breaking! Grab the light!"
- **Classic and jammed runs:** no plates, no pods (bolts don't exist). The Last Stand still happens from caught cores.

**Measured (plates only; pods and Last Stand are new):** median time to kill 13.2 s → 8.9–11 s at Mk 1, 7.6–11 s at Mk 3, 6.7–11 s at Mk 5. 100% of reached Motherships are still destroyed. A 22 s fight leaves 11–15 s for the pods and the Last Stand.

**Where it goes:** `buildBoss` (572: `src`, `lastCores`), `bossActive` (630), `step` boss block (934–964), the W1 weapon tick (hull and pods). App: `drawMothership` (5505) draws plate cracks (`r.wp.plate[i]`), missing pods and the red Last Stand bullets, plus the `plate` / `podDown` handlers.

**Cost:** about 2 KB. No frame cost beyond 2 extra sprites.

**Tests:**
- replay equality on boss seeds
- a scripted fight breaks at most 3 plates
- a boss is never killed without at least 2 caught cores
- pod bullets stop after the pod falls, and only for that runner (a second runner on the same world still sees them)
- the finale missions (10 / 20 / 30 / 40) are still cleared by the bot
- the Mothership kill rate when reached stays ≥ 95% for the steady bot

### W4. Fair dailies: the weapon of the day, armed ghosts, and Classic as its own mode. Size S, touches window.CR (PB_VER +1, CH_FMT +1)

**The decision:** the daily run uses a fixed **Daily Loadout**, the same weapon at the same Mk for everyone. Your own weapons fly in the campaign and in Free Flight (random courses). This must land **before** W5, when players start owning different weapons.

**Why, and not separate boards:**
- **The gap is too big.** Between weapons and Mk levels, the steady bot's survival ranges from 54 s to 88 s (×1.6). With personal weapons, the daily would rank gear, not flying.
- **Separate boards would split the game.** Each weapon × Mk combination (40 of them) would need its own ghost, race-your-best and challenge-link compatibility. Friends' links would stop comparing, and there's no online leaderboard to sort it out.
- **It's a gift to new players.** On day 1, a rookie flies an Mk 3 Seeker Swarm in the daily: a free test flight, not a paywall. Owning and upgrading weapons then matters where progression should matter: the 40-mission story and Free Flight.
- **It's the game's existing promise:** "same course for everyone".

**Exact values:**
- `CR.dailyWeapon(day)` picks the day's weapon with `rng = mulberry32(hashStr("arms-" + day))`:
  - it picks from `["pulse", "twin", "fan", "seeker", "lance", "prism", "arc"]` (never Heartlight, the story finale's reward)
  - it re-picks once if the pick equals `dailyWeapon(day - 1)`
  - Calm Skies days: `pulse`
  - Mk is always 3
- **`dailyCfg(cfg, day)`** replaces `cfg.weapon` with `{ id: dailyWeapon(day), mk: 3 }`. It's used by `setup(daily)`, `recordGhost` for daily worlds, `encodeRun` / `chalRun` and `decodeRun`.
  - Ships and the 4 existing upgrades stay as today. They already apply to the daily and are encoded in links; changing that is out of scope.
- **Start screen:** "Today's blaster: Seeker Swarm Mk III", with a 2-word feel line ("Homing swarm") and a "Try it" note if not owned.
- **Classic plan:** `dailyWorld(day, "classic")` builds today's course with no rubble (`opt.v2`, with `opt.armed = false`), and the runner has no weapon.
  - Its own best: `save.best[day]` becomes `{ c, cl }`. This fits X7's `{ c, od, sh }`; add `cl`.
  - Its own race-your-best (`save.pbC`) and its own ghost (recorded unarmed).
- **Challenge link:** add 1 byte after the day, the mode (0 armed daily, 1 Classic), and `CH_FMT` +1. `decodeRun` rejects other values.

**Where it goes:** CR next to `dailyWorld` (1143), `recordGhost`. App: `setup(daily)` (3389), `showStart()` (4154), the PB block (3370), `payload` / `decodeRun` (5056–5090), `gameOver()` best handling.

**Cost:** about 1.2 KB.

**Tests:**
- `dailyWeapon` identical across VMs for days 1–365, never `dawn`, never the same 2 days running
- a challenge link round-trips in both modes
- an old link is reported as broken (not mis-replayed)
- an old save with `best[day] = 9020` loads as `{ c: 9020 }`
- the Classic plan's world fingerprint equals today's v2 course without rubble

### W5. The weapon line: seven more weapons with their own feel. Size M, touches window.CR (PB_VER +1, since dailies use them)

**What it is:** the full armory. Each weapon solves the sky differently, and all sit in one fair power band (see the measured table).

| Id | Name | Feel | Stats at Mk 1 (`every` ticks · speed · range · dmg · heat) | Signature |
|---|---|---|---|---|
| `pulse` | **Spark Pulse** | steady single shots | 12 · 10 · 300 · 1 · 7 | the reliable starter |
| `twin` | **Twin Rails** | two parallel bolts, ±9 px | 18 · 12 · 320 · 1 · 9 | covers a wider lane |
| `fan` | **Starfan** | 3 bolts at −12°, 0°, +12° | 27 · 10 · 200 · 1 · 12 | short range, wide cone: crowd control |
| `seeker` | **Seeker Swarm** | 2 micro-missiles that curve to the nearest rock above (or the Mothership) | 40 · 6.5 · 340 · 1 · 13, turn rate 0.11 | finds targets for you |
| `lance` | **Lumen Lance** | a charged beam that pierces up to 9 rocks, half-width 5 | 40 · 20 · 420 · 4 · 14 | one-shots mid rocks in a line |
| `prism` | **Prism Ricochet** | a bolt that bounces to the next rock within 220 px (2 bounces) and off the screen sides | 22 · 11 · 520 · 1 · 10 | chain reactions |
| `arc` | **Arc Weaver** | a lightning arc to the nearest rock within 140 px, then 2 hops of 90 px (dmg 2, then 1, 1) | 50 · hitscan · 140 · 2 · 15 | no travel time |
| `heart` | **Heartlight** (finale) | a wide wave of light (half-width 26) that pierces 3 and does ×2 damage to Silence machines (plates, pods) | 60 · 9 · 300 · 2 · 16 | the story's reward |

**Mk levels (the same for every weapon, which keeps them easy to read):**
- **Mk 2:** fire rate ×1.12
- **Mk 3:** +60 px range (Arc: +40 px reach). This is the daily loadout level.
- **Mk 4:** fire rate ×1.25 (in total)
- **Mk 5:** Overcharge. Every 4th shot does ×2 damage and is drawn brighter.
- **Never at any level:** new bolts. The measured Mk5 ÷ Mk1 survival ratio is 1.08–1.55. In the first draft, Mk 5 added bolts and +1 damage, which gave ×2.0–2.6, so that model was dropped.

**How in-run boosts stack on top (W7 and power-ups):**
- `interval = max(6, round(every / (mkRate * boostRate * surgeRate)))`, and the total multiplier is capped at ×1.9.
- Heat per shot is multiplied by `(1 - 0.2 * heatSinkLv)`.
- In-run pickups never raise damage, so HP stays readable: "a mid rock is 4 Pulse hits".

**Where it goes:**
- the `WEAPONS` table and pattern types (`bolts`, `home`, `pierce`, `bounce`, `arc`, `wave`) in the W1 weapon tick
- homing reads the same `list`
- the arc is hitscan, picking the nearest-first by distance with ties broken by item id (deterministic)
- `loadoutCfg(shipId, up, weapon)` gets a third parameter `{ id, mk }`, which is validated against `WEAPONS` and clamped to Mk 1–5

**Cost:** about 3 KB. Shots on screen ≤ 9 (measured), Arc has 0 (hitscan, drawn as a 120 ms polyline).

**Tests (new `tools/test/weapons_test.js`, rules group, about 60 s):**
- for each weapon at Mk 3, the steady bot's median daily survival over 30 days is within ±25% of Spark Pulse Mk 3
- Mk5 ÷ Mk1 ≤ 1.6 for every weapon
- the casual bot with the daily loadout is ≥ 90% and ≤ 140% of its Classic median
- close calls per minute are ≥ 85% of Classic
- determinism in two VMs for all 8 weapons at Mk 5 on 10 seeds, plus replay equality, as in the prototype
- the Arc's target order is stable when two rocks are equally close

### W6. The Armory: unlocks, upgrades and saves. Size M, app only (no window.CR, no PB bump)

**What it is:** a new **Armory** tab in the Hangar.
- Each weapon shows a card with its name, a 2-word feel, a 3-second looping preview (the existing preview canvas pattern), its Mk pips and the exact next cost.
- You equip one weapon. It flies in missions and Free Flight, never in the daily (W4).

**Unlock path (no randomness, everything shown in advance):**

| Weapon | How you get it | Cost |
|---|---|---|
| Spark Pulse | start | free |
| Twin Rails | Pilot rank 3 | 250 ◉ |
| Starfan | clear mission 10 (Chapter 1's Mothership). Bolt builds it: "Made you something!" | free |
| Seeker Swarm | Pilot rank 6 | 600 ◉ |
| Lumen Lance | clear mission 20 (Nova's rescue). Nova's thank-you gift | free |
| Prism Ricochet | Pilot rank 9 | 900 ◉ |
| Arc Weaver | clear mission 30. Kestrel's gift when she joins the crew | free |
| Heartlight | clear mission 40 "Dawn" | free |

**Mk upgrades (every weapon):**

| Level | Cost | Rank needed (`UP_RANK`) |
|---|---|---|
| Mk 2 | 150 ◉ | 3 |
| Mk 3 | 300 ◉ | 6 |
| Mk 4 | 500 ◉ | 10 |
| Mk 5 | 800 ◉ | 15 |

- **Prices fit the guardrails:** all are ≤ 900 per level, rank-gated, coin-only, and never sold for money.
- **Totals:** 1,750 ◉ per weapon. The whole armory is 15,750 ◉ (1,750 for unlocks plus 8 × 1,750).
- **Effect on the economy:** this is about 22 more days of goals for a regular player (who earns about 700 ◉ a day). It pushes "catalog finished" from about day 70 to about day 90, and it gives strong players' piled-up coins a real use. The cheapest next step is always ≤ 300 ◉, which meets "a visible next goal within 3 days".
- **Before merging, re-run the economy model** (`tools/econ`). Check that played days with nothing new stay ≤ 1 in 7, and that strong-player unspent coins on day 30 stay below 2,000.
- **Kills pay no coins and no XP,** so `runXP`, run coins and the 500 daily cap are untouched.
- **Collection milestones** don't count weapons (they're gear, not cosmetics).

**Save fields (type repair in the save block, next to `save.up`, line 2335):**
```js
save.wpn = isObj(save.wpn) ? save.wpn : {};
save.wpn.own = Array.isArray(save.wpn.own) ? save.wpn.own.filter(id => WEAPON_IDS.includes(id)) : [];
if (!save.wpn.own.includes("pulse")) save.wpn.own.unshift("pulse");
save.wpn.mk = isObj(save.wpn.mk) ? save.wpn.mk : {};
for (const id of save.wpn.own) save.wpn.mk[id] = Number.isInteger(save.wpn.mk[id]) ? Math.max(1, Math.min(5, save.wpn.mk[id])) : 1;
save.wpn.on = save.wpn.own.includes(save.wpn.on) ? save.wpn.on : "pulse";
save.set.classic = save.set.classic === true;
```

**Migration for existing players** (`MIGRATIONS[1]`, line 2331; runs once):
- grant the story weapons already earned: `levels[10] >= 1` → `fan`, `[20]` → `lance`, `[30]` → `arc`, `[40]` → `heart`
- show one "New: the Armory" card on the next start screen, listing what they got
- nobody loses anything, and no coins are taken
- add the fixture `tools/test/fixtures/save-v7x-weapons.json`

**Where it goes:** `renderHangar()` (3454, new tab), `buy()` (a `"wpn"` kind), `loadout()` (2352: passes `save.wpn.on` and its Mk), `finishLevel()` (3662: story unlock toasts), `nextUnlockHTML()`.

**Cost:** about 3.5 KB.

**Tests:**
- browser: the Armory tab opens, buys Twin Rails at rank 3, equips it, and a mission flies with it
- no sideways scroll at 360 px
- old fixtures (v17, v25, v45) load with `wpn.own = ["pulse"]`
- a save with `levels[20] = 2` gets `lance`
- a corrupted `wpn` (string, null, huge Mk) repairs to safe values

### W7. Weapon boosts in the sector-jump lanes, and the Surge power-up. Size S, touches window.CR (PB_VER +1). Needs X3

**What it is:** in-run pickups that make a run's build feel different, and they're the same for everyone on the daily course.

**Exact values:**
- **Two new ids in X3's boost pool:**
  - **Overclock** (`rate`): fire rate +10% per level, max 3
  - **Heat Sink** (`sink`): heat per shot −20% per level, and each close call vents +10 more, max 3

  The X3 offer stays 3 of the pool, seeded (`seed + ":boost" + i`). The pool grows from 6 to 8, so the chance of any one boost appearing changes, but every offer is shown before you choose. It is never a random reward.
- **Surge power-up:** add to `POWERS` on `opt.v2` courses (`["shield", "magnet", "nova", "surge"]`, chosen by the same seeded roll).
  - 6 s with no heat and fire rate ×1.5
  - the ship glows in the weapon's color
  - Classic plan: Surge becomes a Magnet (same item, `cfg` has no weapon)
- **Stacking and caps** as in W5. Nova still vents to 0.

**Where it goes:** X3's boost table, the W1 weapon tick (`boostRate`, `sink`), `makeWorld` power roll (line 457, v2 only), the app's power icons.

**Cost:** about 0.8 KB.

**Tests:**
- replay equality with boosts taken
- the cap holds (`interval >= 6`)
- Surge never appears on Classic, campaign or v1 courses
- the X3 test "every orb catchable" still passes

### W8. Weapon goals: trophies, daily missions and bonus goals. Size S, touches window.CR (missions list only)

**What it is:** gives the armory a purpose beyond numbers, and points players at shooting *and* dodging together.

**Exact values:**
- **`MISSION_POOL` additions** (daily, same for all):
  - `{ id: "pop", text: "Pop ${n} rocks in one run", of: r => r.wp ? r.wp.kills : 0, sizes: [15, 30, 50] }`
  - `{ id: "cool", text: "Cool your blaster with ${n} close calls", of: r => r.near, sizes: [3, 6, 10] }`

  Both are only offered on non-Classic days. Classic runs simply don't progress "pop".
- **Trophies (fixed coins, existing trophy style):**
  - "First Pop" (10)
  - "Plate Breaker": break 3 plates on one Mothership (40)
  - "Gunsmith": any weapon at Mk 5 (60)
  - "Full Armory": own all 8 (60)
  - "Cool Head": 20 close calls in a run without venting (40)
- **X10 bonus pool:** "Pop 40 rubble", "Break a turret pod", "Last Stand: catch 2 cores".

**Where it goes:** CR `MISSION_POOL` (1079), the app's trophy list, `checkMissions()`, X10 `bounties`.

**Cost:** about 1 KB.

**Tests:** missions stay deterministic; the steady bot clears "pop" mid size on 55 of 60 days with the daily loadout within 3 runs.

---

## How weapons fit the EXCITEMENT-PLAN (X1–X10)

| X item | How it meets the weapons |
|---|---|
| X1 Hot start | Rubble starts at 0:06, right after the guaranteed power-up, so a new pilot's first pop comes in the first 8 s. Rubble keeps 40 px off the welcome trail. `opt.v2` is the switch for both. |
| X2 Waves and formations | Formation rocks use the normal HP table. Shooting a hole in a Curtain or a V is a new kind of solve. The fairness check must still pass **with weapons off** (Classic), so no formation needs shooting. Rubble skips formation slots. |
| X3 Boost lanes | Gets Overclock and Heat Sink (W7). Boost orbs are passed through by shots. |
| X4 Close-call chains | Every close call vents 30 heat, so a chain of 3 vents a full bar. That makes dodging the way to shoot more. |
| X5 New threats | Splitter: 5 HP, and shot before it splits it breaks clean (no children) for ×2 points. Heavy: 12 HP. Comet pairs stay armored. No runner-spawned rocks are needed, so the world stays immutable. |
| X6 Perfect clears | Unchanged: kills never break or make a perfect. |
| X7 Flight plans | Classic becomes a fourth plan card. Overdrive and Star Hunt use the Daily Loadout. |
| X8 Light Gate finale | In the last 12 s, heat is frozen ("Overdrive finale"): blasters can't overheat for the crescendo. Display plus 1 line in the weapon tick. |
| X9 Music | Kill pops are tuned to the track's key, and Surge adds the arp layer. |
| X10 Bonus goals | Gets the W8 weapon goals. |

## Suggested combined build order (one item per round)

X1 is being built now (round 1).

| Round | Item | Why here |
|---|---|---|
| 1 | **X1** Hot start, new timeline, `opt.v2` | In progress. Adds the switch W1 needs. |
| 2 | **X4** Close-call chains | Small. Sets up the "close calls cool the guns" link. |
| 3 | **W1** Blasters online (Pulse, HP, heat, rubble, mission rules) | The core of the feature. Needs `opt.v2`. Everyone has the same weapon, so it's fair from day one. |
| 4 | **W2** Feel and the first minute | Shooting must feel good before anything is built on it. Display only. |
| 5 | **X2** Waves and formations | Formations now get shot at, so check readability with bolts on screen. |
| 6 | **W4** Daily Loadout, armed ghost, Classic plan | Must land before anyone owns different weapons. |
| 7 | **W3** Motherships vs blasters | Bosses are the most-seen set piece, and this gives the new phases. |
| 8 | **X3** Boost lanes | |
| 9 | **W7** Weapon boosts and Surge | Rides on X3. |
| 10 | **W5** The weapon line | The engine for 7 more weapons. The Daily Loadout starts rotating. |
| 11 | **W6** The Armory | Unlocks and upgrades: the long-term goal the owner asked for. |
| 12 | **X6** Perfect clears | |
| 13 | **X9** Music and camera | |
| 14 | **X5** New threats | The splitter and heavy HP rules are already defined here. |
| 15 | **X8** Light Gate finale | Including the frozen heat. |
| 16 | **X7** Flight plans | Classic folds into the plan cards. |
| 17 | **W8** Weapon goals | |
| 18 | **X10** Bonus goals | Includes the W8 entries. |

**Version bumps:**
- `PB_VER` bumps in rounds 3, 6, 7, 9 and 10, on top of the X rounds that already bump.
- `CH_FMT` bumps in round 6 (and in X7's round).
- Rounds 4, 11 and 17 don't change replays.

## Size and budget check

- **Total added:** about 18 KB (W1 3.0, W2 3.0, W3 2.0, W4 1.2, W5 3.0, W6 3.5, W7 0.8, W8 1.0). With X1–X10 (about 15 KB), the file goes from 456 KB to about **489 KB**, under the 600 KB warning. Every round stays under the 6 KB warning.
- **Frame cost:**
  - ≤ 9 bolts and ≤ 60 pooled particles
  - all sprites cached, no new gradients or `shadowBlur`
  - weapon logic reuses `step()`'s `active()` list
  - measured: the whole engine runs at 0.035 ms per tick in Node
  - check `perf_profile.py --quick` after W1, W2 and W5
- **Save:** one new object (`save.wpn`) and one setting. The key `cometrun:v2` is unchanged, with one migration and one new fixture.

## Targets to hit by the end

| Measure | Today | Target |
|---|---|---|
| Casual median daily survival (Daily Loadout) | 25.8 s | 25–36 s (no more than +40%) |
| Steady median daily survival (Daily Loadout) | 55.3 s | 55–70 s |
| Scoring moments per second (steady) | 0.6 | ≥ 1.1 (with X items: ≥ 1.5) |
| Close calls per minute (steady) | 6.3 | ≥ 5.4 (85%) |
| Share of score from shooting (steady) | 0% | 5–16%: dodging and stars stay the main score |
| Mothership time to kill (daily) | 13.2 s | 8–11 s, with 2+ caught cores always needed |
| Mk5 ÷ Mk1 survival, any weapon | – | ≤ 1.6 |
| Mission types the bot clears | 13 of 13 (39/40 missions) | 13 of 13 (39/40 or better) |
| Replay and determinism | exact | exact (two VMs, 8 weapons) |
