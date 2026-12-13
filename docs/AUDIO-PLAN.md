# Meteor Pilot: audio plan (measured on v71, 2026-12-12)

Written for the owner, who wants much better music and sound effects. The first part is plain English: what's weak, and what to listen for in the demos. The S-items after that have exact detail for the daily engineer.

Every item keeps the owner's rules:
- all sound is made in code (no audio files, no libraries, one offline file)
- original music only: nothing copies or imitates an existing song, melody or game soundtrack, and nothing comes from the owner's record label
- kid-safe: the Silence is spooky, never horror, and losing gets a warm "try again", never a sad trombone
- the Music and Sound FX switches, the iPhone silent-switch behavior (F6), Calm effects and battery all keep working

Budget:
- The reference engine is about 29 KB without comments and replaces about 11 KB of old audio code. Ported in the game's compact style (shorter names, no demo-only helpers), the target is **about +17 KB net**, and at most +20 KB if it's ported line for line.
- The file goes from 456 to about 473 KB, or about 488 KB after the excitement plan. That's well under the 600 KB warning.
- No round adds more than 6 KB.

## Summary

1. **The game is quiet, and the sounds are quieter than the music.** The music plays at about −28 LUFS (loudness units; phone games usually sit near −16). The sound effects peak 8–20 dB *below* the music. During a run, the black-hole warning is 7.6 LU under the music, the searchlight alarm 14 LU under it and the boss siren 15 LU under it. On a phone speaker, most warnings are simply covered up.
2. **The music is mostly bass that phones can't play.** In 3 of the 4 run themes, 74–79% of the energy is below 150 Hz, which a phone speaker barely reproduces. Under 0.5% sits in the 2–6 kHz band where phone speakers are clearest. On a phone you mostly hear a muffled thump.
3. **Each song is a 4-bar loop (8–13 s) that never changes.** Sector 5, a boss fight and Fever all sound like Sector 1. They change loudness by less than 0.6 LU and add only a little tempo (+6 bpm a sector) and one hi-hat layer. The menu loops every 12.6 s with no drums and no melody.
4. **The sound effects are beeps, and several share one sound.**
   - 18 of the 21 effects are plain oscillator beeps: no noise, filter or FM, and no stereo.
   - The "power" chime plays for 5 different things: a power-up, a purchase, a gate, a siphon and a shop buy.
   - The close-call "whoosh" also means "you can't afford that".
   - The "best" fanfare plays in 14 places.
   - The reward chimes always use the same fixed pitches (mostly a C-major arpeggio), and the star combo climbs a whole-tone ladder. Neither follows the music's key (A minor, D Phrygian, E Lydian, C♯ harmonic minor), so in 3 of the 4 worlds rewards slightly clash with the song.
5. **The fix:**
   - one mixer with a limiter and clear loudness targets, so warnings sit **+9 to +12 LU over the music** and rewards sit level with it
   - an adaptive soundtrack: 5 layers that build with sectors, waves, Fever and the boss, and change only on the beat
   - 9 original themes tied together by two motifs, "the Light" and "the Silence"
   - star and reward sounds in the song's own key
   - real warning sounds that a phone speaker can carry
   - a weapons palette for the gun update
   - voice limits so rapid fire never turns into mush

Measured after the change (reference engine, offline render, speaker EQ on):

| | Before (v71) | After (reference engine) |
|---|---|---|
| Run music loudness (integrated, Level 3) | −27.4 to −29.6 LUFS | −20.3 to −21.6 LUFS |
| Menu music | −37.5 LUFS | −21.1 LUFS |
| Black-hole warning vs. the music (run) | −7.6 LU (buried) | **+9.6 LU** |
| Solar-flare warning vs. the music | −11.5 LU | **+10.4 LU** |
| Boss entrance vs. the music | −15.1 LU (siren) | **+12.0 LU** |
| Shield hit vs. the music | −7.9 LU | +4.8 LU |
| Star pickup vs. the music | −14.8 LU | −0.1 LU, with a 14 dB margin in its own band |
| Music energy below 150 Hz | 74–79% in 3 of 4 run themes (60% in Prism Rings) | 29–52% (the bass has harmonics a phone can play) |
| Bars before the music repeats | 4 (8–13 s) | no repeat found within 38–39 s (the longest lag tested) in all 8 themes, even with the level held still |
| Loudness change from calmest to Fever | 0.6 LU, no new parts | 8.3 LU and 5 layers (pad → bass/arp → drums → lead → hot); brightness 356 → 564 Hz from Level 2 to 4 |
| Samples over full scale | 0 | 0 (−1 dB safety after the limiter) |
| Audio nodes created per second (peak) | 28–62 | 64–116 (Level 4 + weapons); JS per 25 ms tick: 0.03 ms |

## The demos (in `docs/audio/`, 2.3 MB in total)

These are recordings of the reference engine (`docs/audio/reference-engine.js`) rendered offline. The game itself stays procedural. Listen on a phone speaker first, then on headphones.

| File | Length | What to listen for |
|---|---|---|
| `01-menu-theme.mp3` | 21 s | "Hangar Lights", D Dorian, 84 bpm. Soft pads and a bell arp. The Light motif enters at 0:00. A soft beat joins at 0:06, and the answer phrase plays at 0:11. Calm, warm, not a loop that nags. |
| `02-daily-run-build.mp3` | 30 s | "Daily Course", A minor, 112 bpm, with stars and close calls on top.<br>• 0:00 pad only<br>• 0:02 bass and arp<br>• 0:06 drums<br>• 0:11 lead melody<br>• 0:16 the hyperspace riser lands on the downbeat at 0:17, and the key lifts a step<br>• 0:21 Fever: the tempo goes up 6%, the hats get busy and the pads pump with the kick<br>• 0:28 one-bar breather<br>Listen for the star pitches climbing the song's own scale. |
| `03-boss-the-silence.mp3` | 22 s | "The Silence", B Phrygian, 132 bpm.<br>• 0:00 a low horn plays the Silence motif (down a half step, then a tritone), over war-drum toms<br>• 0:04 the groove<br>• 0:07 the lead<br>• 0:12 a core breaks, with an in-key sting, then rage level<br>• 0:16 flare warning and beam<br>• 0:19 the last core and the "boss down" fanfare |
| `04-worlds-tour.mp3` | 29 s | One theme per chapter at Level 3, switching on bar lines:<br>• First Light (G Mixolydian synthwave) 0:00<br>• The Dark Belt (D Phrygian, metallic) 0:07<br>• Prism Rings (E Lydian bells, half-time) 0:13<br>• Quantum Void (C♯ harmonic minor, threes against fours) 0:20 |
| `05-finale-dawn.mp3` | 30 s | "Dawn": the Silence motif in F minor over pads (0:00–0:11). The music then turns to A♭ major and the Light motif enters with the band (0:11). The drums build at 0:21. This is the story's ending in music. |
| `06-sfx-reel.mp3` | 39 s | Every new sound effect with silence between, in this order:<br>• stars at combo ×0/3/6/10/14 (0:00)<br>• close call, then a ×3 chain (0:04)<br>• shield hit (0:05.5), shield up (0:06), power-up (0:07)<br>• Fever start and end (0:08)<br>• hyperspace (0:10)<br>• **black hole warning** (0:11)<br>• **solar flare warning** (0:13), beam (0:14)<br>• **boss entrance** (0:15)<br>• core break (0:17)<br>• coins (0:18)<br>• menu tap / back / toggle / can't afford (0:20)<br>• **blaster tier 1** (0:23), **twin tier 2** (0:23.5), **laser tier 3** (0:24), **missile** (0:25.5)<br>• rock crack small/big (0:26)<br>• rock burst small/big (0:28)<br>• enemy shot (0:29)<br>• ship lost (0:30)<br>• stings: trophy (0:31.5), rank up (0:33), victory (0:34.5), try again (0:36.5) |
| `07-before-after.mp3` | 19 s | The same 9-second moment twice: run music, 6 stars, a close call, a black-hole warning and a shield hit. First the game today, then the new engine. **Both halves are matched to the same loudness**, so you hear the design, not just "louder". (In the real game, the new mix is also about 9 dB louder.) |

## What's in the code today (v71)

All audio is in `index.html`:
- `tone()` and `sfx` (lines 2477–2509)
- `MUSIC` (2511–2612)
- the toggles (2613–2616)
- `noiseBurst` and the extra sfx (2966–2984)
- `ttsDuck` (3090)
- the death-boom sounds `BOOMS.*.snd` (3985–4034) and the shop preview at 4125
- the music driver in `tick()` (6265–6275)
- `visibilitychange` (4394–4399)

How it works now:
- `tone()` makes one oscillator and one gain per beep and connects them **straight to `ac.destination`**. SFX get no bus, no limiter and no panning.
- Music goes through `bus → lowpass → compressor(−18 dB, 4:1)`.
- Speech ducks the music to 0.35 (−9 dB). Nothing else ducks.
- `audioSession.type = "ambient"`, resume on `"interrupted"`, and suspend when hidden are all in place (F6 is done).
- `setInterval(pump, 30)` runs forever. While music is off, every tick still sets a gain target. This is cheap, but it isn't nothing.
- Calm effects changes only `crackle` and `warp`.

How it was measured: the old audio code was cut out of `index.html` unchanged, and each sound and song was rendered in an `OfflineAudioContext` in headless Chromium. Loudness uses BS.1770 K-weighted LUFS. Masking compares cue and music energy in third-octave bands over each cue's length. Repetition is the bar-to-bar spectral correlation (a loop counts as repeating when the average is 0.985 or higher). Scripts are in `/home/claude/work/audio/` (not in the repo). S1's test turns the key checks into a suite test.

---

## Fixes, ranked by impact

The reference engine `docs/audio/reference-engine.js` (37 KB with comments, about 29 KB without) is the exact spec. Every recipe below is in it, and it rendered every demo. Port it into the game as one `AUD` module in place of `tone`/`sfx`/`MUSIC`, keeping the game's style. The function names below match it.

### S1. One mixer, loudness targets and ducking (plus the shared voice helpers and the audio test hook). Size M, about 6.2 KB (net +5.6)

**For the owner.** Everything goes through one mixing desk with a safety limiter. Warnings are loud and clear, rewards sit with the music, and menu clicks stay polite. The game stops being too quiet.

**Exact design** (`create()` in the reference engine):

**Master chain:**
`master gain 1.8 → highpass → low shelf → presence peak → limiter → safety gain 0.89 (−1 dB) → destination`

| Stage | Speaker setting | Headphones setting |
|---|---|---|
| Highpass | 120 Hz, Q .7 | 28 Hz |
| Low shelf at 160 Hz | −3 dB | 0 dB |
| Presence peak at 2.8 kHz, Q .9 | +3 dB | 0 dB |

The limiter is a `DynamicsCompressor`: threshold −3, knee 0, ratio 20, attack 2 ms, release 120 ms.

**Buses:**
- **Music:** `musicIn → glue compressor (−20 dB, 2.5:1, 10 ms / 250 ms, knee 6) → musicDuck → musicVol 0.35 → master`
- **SFX:** `sfxDuck → sfxVol 1.0 → master`. Warnings (priority 0) skip `sfxDuck`, so speech never ducks them.
- **Sends:** one shared reverb, a `ConvolverNode` with a **generated** 1.2 s stereo impulse (decay `(1 − i/len)^3.2`, low-passed noise, seeded) returning at 0.55. One tempo delay: `DelayNode → lowpass 2.6 kHz → feedback 0.32`, returning at 0.45.
- **Voice (speech):** speech can't be routed through Web Audio (it's `speechSynthesis`), so the "voice bus" is the ducking rule below.

**Loudness targets** (alone, short-term max, speaker EQ on). Use these trims (`TRIM` in the engine, measured):

| Class | Target | Sounds and their trim |
|---|---|---|
| Warnings (P0) | −13 LUFS | hit 1.26, blackHole 1.1, flare 1.35, boss 1.89, dead 1.18 (−14), beam 1.91 (−15), shieldDown 1.77 (−16) |
| Big rewards (P1) | −16 to −18 | power 1.52, fever 0.96, core 1.03, shield 1.52, warp 1.44 |
| Frequent (P1/P2) | −19 to −23 | star 1.94, near 3.4, coin 2.77, crack 3.14, blaster 2.41, twin 2.08, laser 1.75, missile 1.1, burst 1.32, enemyShot 3.14, feverOut 2.22 |
| UI (P3) | −24 to −26 | tap 2.41, back 2.36, deny 1.67 |
| Music bed | −19 to −21.5 integrated at Level 3 | all themes measured −20.3 to −21.6 |
| Full mix in a busy run | about −16 LUFS, peak ≤ −1 dBFS | demo 02 measured −16.0 / −1.8 dBFS |

**Ducking** (`duck(kind, on, t)`): the music duck is the minimum of the active ducks. Attack uses `setTargetAtTime` with a time constant of 0.03 s, release 0.25 s.

| Kind | Music level | Other effect | When |
|---|---|---|---|
| `voice` | 0.32 (−10 dB) | non-warning SFX ×0.65 (−3.7 dB) | while speech is held (replace `MUSIC.want.duck` in `ttsDuck()`) |
| `alert` | 0.5 (−6 dB) | | for the cue's length: black hole 1.2 s, flare 0.9 s, boss 2.2 s |
| `hit` | 0.6 (−4.4 dB) | | for 0.35 s |
| `sting` | 0.55 (−5 dB) | | for 1.4 s |

The existing `want.dim` hit-stop lowpass (650 Hz) stays. Apply it to `musicIn`.

**Switches:**
- Music Off sets `musicVol` to 0 and stops `pump()` scheduling.
- SFX Off makes `sfx()` and `sting()` return before making any node.
- Keep the `save.muted` and `save.musicOff` names, and `toggleSfx` / `toggleMusic`.
- The `AudioContext` is still made in `audio()` inside a tap (iOS unlock), and `audioSession.type = "ambient"` stays.

**Where it goes:** replace `tone()` and `audio()`'s callers with `AUD.sfx` (lines 2477–2509, 2966–2984), and make `MUSIC.init` use the new buses.

**Test hook:**
```js
window.__MP_AUDIO = {
  names: [...],                // every SFX name
  render: async spec => ...    // builds an OfflineAudioContext, runs the SAME AUD code into it and returns the samples
};
```
This is read-only, like `__MP_STATE`. `docs/audio/offline-render-harness.js` is the template.

**Cost:**
- 6.2 KB: the mixer is 2.8 KB, the test hook 0.4 KB, and the shared voice helpers that every later item uses 3 KB (`tone`, `bell`, `noiseHit`, `kick`/`snare`/`hat`/`tom`/`crash`). Net +5.6 KB after removing `tone()`.
- Nodes: about 14 made once at start, plus 2 per SFX (pan and trim)
- The convolver is the biggest CPU cost in the whole design: about 23% of the engine's audio-thread time (offline: 9.1 s vs 7.0 s to render 30 s). S9 turns it off on Low graphics.

**Test: new `tools/test/audio_test.py`** (Playwright, using `__MP_AUDIO.render`). Add it to `run_all.py` SUITES and add an `"audio"` block to `budgets.json`:
- every SFX name renders with no NaN
- peak ≤ −0.9 dBFS
- short-term max loudness within ±3 LU of its class target
- nothing completely silent
- black hole, flare and boss are each **≥ +6 LU** over the Level 3 music in the cue window, with **≥ 10 dB** third-octave SNR in their loudest band
- with the music switch off, `render` of a 4-bar run makes 0 music nodes
- with SFX off, `sfx()` makes 0 nodes

### S2. The adaptive music engine: layers that follow the run, changes on the beat. Size M, about 8.4 KB (replaces about 5 KB of `MUSIC` engine code; net +3.4)

**For the owner.** The music now tells you how the run is going:
- quiet pads while you warm up
- the bass and arp as you settle in
- drums when the waves build
- the melody at the peaks
- an all-out "hot" layer in Fever and at the end of a boss fight

The music breathes out for one bar when the rocks thin, lifts its key at each hyperspace jump, and every change lands on the beat.

**Exact design** (`pump`, `onBar`, `playStep`, `jump`, `level`, `breather` in the reference engine):

- **Scheduler:** a lookahead of `until = currentTime + 0.12`, run by `setInterval(…, 25)`. **Start the interval only while `ac.state === "running"` and music is wanted, and clear it otherwise** (S9). Step = a 16th note, `sd = 60 / bpm / 4`, and a bar is 16 steps.
- **Layers:** 6 persistent layer strips, each `gain → lowpass → pump gain → panner → musicIn`. Notes only create oscillators plus one envelope gain.

  | Layer | Pan | Reverb send | Delay send |
  |---|---|---|---|
  | pad | 0 | .25 | |
  | bass | 0 | none | |
  | arp | −.25 | .18 | .35 |
  | lead | +.12 | .22 | .3 |
  | drum | 0 | none | |
  | fx | 0 | .5 | .25 |

- **Levels (0–4) open the layers** (`GATE`):

  | Level | Adds | Brightness (layer lowpass) |
  |---|---|---|
  | 0 | pad | 900 Hz |
  | 1 | bass, arp, light hats | 1500 |
  | 2 | kick and snare | 2600 |
  | 3 | lead melody, 8th-note hats with open hats on the off-beat, the kick "pumps" pad/arp/lead (0.45 → 1 over 0.22 s, not in Calm) | 5000 |
  | 4 | busy hats, arp ×1.25, Fever tempo ×1.06 | 9000 |

  Pad and arp brightness are this value ×1 and ×2. Brightness glides with `setTargetAtTime(…, 0.4)`.
- **Changes are quantized:**
  - Level, song and key changes apply on the next bar line (`onBar`).
  - `breather()` mutes the drums for the next bar.
  - The fill is the last 8 steps of every 4th bar (snare 8ths, then 16ths), from Level 2.
  - A crash plays every 8 bars at Level 2 and up.
  - A new song starts on the next bar of the old one, so the beat never stumbles.
- **Hyperspace:** `jump(t)` schedules:
  - a band-passed noise riser (300 → 5000 Hz, Q 3)
  - a sawtooth swell (70 → 560 Hz)

  Both land **exactly on a downbeat**: the next bar line, or the one after if fewer than 8 steps are left. A sub drop (44 → 30 Hz) and a crash play on landing. Then the key lifts (+2 semitones; +2 again from +5; it wraps from +7 back down to 0). Calm plays a single bell on the landing.
- **Variation without randomness:**
  - The song form is AABA (16 bars).
  - Every second time round, the arp pattern shifts by an 8th and the melody climbs an octave.
  - The Void kit adds seeded octave glitches.

  Measured: no theme repeats within 16 bars, and 7 of 8 don't repeat within 39 s.
- **What drives the level.** The adapter replaces `tick()` lines 6265–6275 and keeps the `MUSIC.want` shape:

  | Situation | Song and level |
  |---|---|
  | Menus | `menu` at Level 1, then 2 after one loop |
  | Daily run | `daily` with the kit of the sector's world (`theme.world`). Level = 1 in the first 3 s (2 once X1's hot start lands), 2 from 0:10, and +1 at X2 wave peaks (phase .15–.35). `breather()` at the breather (.70–.80). Fever = 4 (and `fever(true)`). |
  | Campaign level | its chapter song `w0`–`w3` (`curLevel.w`), with the same level rules |
  | Boss alive | `boss`: Level 2, Level 3 after the first core, Level 4 for the last core |
  | Results screen | keeps the run's song at Level 1, so Retry drops straight back into the beat (this keeps today's behavior) |
  | Dying | `stop()` at the next bar, with the `dim` lowpass |
  | Paused | music bus to 0 (as now) |

  **This replaces the music half of X9** (`docs/EXCITEMENT-PLAN.md`). X9 keeps its camera and star-streak parts and supplies `CR.wavePhase(t)`.

**Cost:**
- About 8.4 KB of engine (the voice helpers it uses are counted in S1)
- Nodes per second at Level 0/1/2/3/4: 8 / 43 / 64 / 82 / 98 (old engine: 28–62)
- JS per 25 ms tick: 0.03 ms on average

**Test** (`audio_test.py`):
- render `daily` at Levels 0–4: loudness never falls from one level to the next, L4 is at least 6 LU louder than L0, and the L4 spectral centroid is at least 1.3× the L2 one (measured: 8.3 LU, 1.58×)
- no clipping or NaN
- `jump()` returns a time that is a whole number of bars from the song start (±1 ms)
- a song switch requested mid-bar starts on the next bar line
- 80 s of every song at Level 3: the bar-to-bar correlation stays under 0.985 for every lag of 16 bars or fewer
- `breather()`: the next bar has no kick energy (40–120 Hz band at least 20 dB down)

### S3. Original themes and two leitmotifs: menu, daily, four chapters, the Silence, Dawn, credits and stings. Size M, about 5.9 KB (net +3.8)

**For the owner.** Every place in the game gets its own tune. The story gets two musical ideas:
- **the Light**: a rising, hopeful phrase, used in the menu, the stings and the credits
- **the Silence**: a cold drop down a half step and then a tritone, used in the boss fights

In the finale "Dawn", the Silence's notes warm into the Light, and the music turns from minor to major. That's the story in sound.

**Exact data** (`SONGS`, `STINGS`, `KITS` in the reference engine). Degrees are steps of the song's mode (7 = an octave up). `"deg:len"` gives the length in 16ths, and `b`/`#` alter a note by a half step.

- **The Light:** `0:3 4:3 5:2 7:6 6:2 | 5:3 4:3 2:2 4:8 | 0:3 4:3 5:2 7:4 9:4 | 8:3 7:3 6:2 4:8`
- **The Silence:** `7:6 6#:2 4b:8 | 0:4 1:4 0:8 | 7:6 6#:2 4b:8 | 3:4 1:4 1:4 0:4`

| Song | Used for | Key / mode | bpm | Chords A / B (degrees, one per bar) | Kit |
|---|---|---|---|---|---|
| `menu` "Hangar Lights" | all menus, map, shop, hangar | D Dorian | 84 | 0 3 0 4 / 2 6 3 4; Light motif, then its answer | menu: triangle pads, FM bell arp, soft rim. Capped at Level 2 |
| `daily` "Daily Course" | daily and endless runs | A minor (+2 each jump) | 112 | 0 5 6 4 / 3 0 5 6 | the sector's world kit |
| `w0` "First Light" | chapter 1, sector world 0 | G Mixolydian | 108 | 0 6 3 0 / 5 3 6 4 | synthwave: detuned saws, square arp, clap |
| `w1` "The Dark Belt" | chapter 2 | D Phrygian | 120 | 0 1 0 6 / 5 6 1 0 | industrial: square bass ±14 cents, saw arp, metal hats |
| `w2` "Prism Rings" | chapter 3 | E Lydian | 96 | 0 1 0 1 / 5 2 4 1 | crystal: sine choir pad, FM bells, rim |
| `w3` "Quantum Void" | chapter 4 | C♯ harmonic minor | 100 | 0 5 3 4 / 0 4 5 4; arp in threes over fours | void: dark saws, octave glitches, sine theremin lead |
| `boss` "The Silence" | every Mothership fight | B Phrygian | 132 | 0 0 1 0 / 5 1 5 6; Silence motif on a brass lead | boss: horn lead, tom fills, 2-bar intro of toms and motif |
| `dawn` "Dawn" | finale win and the ending | F minor → A♭ major | 88 → 96 | I: 0 5 3 4 (Silence motif) / L: 0 3 5 4 (Light motif); the band joins section by section | crystal |
| `credits` "Lightrunners" | credits roll (ending, line 4852) | D major | 92 | 0 3 5 4 / 3 4 2 5 | menu kit, capped at Level 3 |

Bass and arp patterns are in the table rows of `SONGS`: 16 characters, digits are chord tones, `o` is the root an octave up. Every melody was checked against its chords: long notes are chord tones or 7ths/9ths, except the Silence motif's tritone, which is a deliberate clash.

**Stings** (`sting(name, t)`) play in the **current song's key**, shifted to the relative major for minor songs, starting on the next 8th note. They duck the music 5 dB for 1.4 s.
- `victory` `0:3 4:3 5:2 7:8` plus a I chord, on a brass wave (mission won, NEW BEST)
- `bossDown` `0:3 4:3 5:2 7:4 9:4 7:12`
- `coreBreak` (a fast arp up 1, 3, 5, 8, 10, 12, 15 on bells)
- `rankUp` `0:2 2:2 4:2 7:6`
- `trophy` `4:2 7:2 9:2 11:6` on bells (replaces `sfx.best` for trophies)
- `defeat` `4:4 2:4 1:4 0:12`, soft bells, major key: it lands home, kind not sad

**Where it goes:** the `SONGS`/`STINGS`/`KITS` tables replace `STY` (line 2514). Call sites:
- `gameOver` → `defeat` / `victory`
- boss core events (4499) → `coreBreak`; boss down → `bossDown`
- trophy unlock (4643) → `trophy`
- rank-up → `rankUp`
- the ending (4852–4858) → `dawn`, then `credits`

**Cost:** about 4.6 KB of data (songs 2.7, kits 1.3, stings 0.6) plus the 1.3 KB `sting()`/`duck()` code, replacing `STY` (2.1 KB). No runtime cost beyond S2.

**Test:**
- every lead line sums to bars × 16 steps
- every chord degree is 0–6
- every sting renders within −20 to −14 LUFS short-term
- a data check: no lead note of 4 steps or longer sits a minor 2nd above a chord tone, except in `boss` and in `dawn` section I

### S4. Stars, close calls and rewards in the song's key, with one sound per meaning. Size S, about 2.6 KB (net +1.6)

**For the owner.** Catching stars now plays a little tune that climbs with your combo and always fits the music. Every kind of reward has its own sound, so you can tell what happened without looking.

**Exact recipes** (`sfx()` cases). `key` is the song's current key, and `rf(n)` = mtof(key + n).

| Sound | Recipe | Variation |
|---|---|---|
| `star` (combo c) | FM bell (carrier f, modulator 3.5f, index 2.2f decaying with τ = dur/5, 0.28 s) plus a sine at 2f for 50 ms. f = key + 24 + major pentatonic[c mod 5] + 12·⌊c/5⌋, wrapped into MIDI 79–100. From ×5 add a bell a fifth up (+30 ms). From ×10 add the octave and a 0.35 reverb send. | ±0.4% pitch |
| `near` (X4 chain n) | Band-passed noise sweep 700 → 3200 Hz (Q 1.4, 0.14 s, 60 ms attack), then a bell at rf(19 + pent[n]) 70 ms later | ±3% |
| `power` (power-up only) | 5-note rising major arp (0 4 7 12 16) on alternating triangle and square, 45 ms apart, plus an air shimmer (noise highpass 6 kHz) | |
| `shield` (shield gained, siphon) | FM sweep: carrier rf(12) → rf(31) over 0.3 s, modulator ×2, index 400 → 30 | |
| `coin` (coins, purchases) | Bell at rf(31 + 0/4/7, chosen at random) plus a 20 ms square tick | ±3% |
| `fever` | Saw rf(−12) → rf(12) rising over 0.4 s, a band-passed noise riser 500 → 6000 Hz, then a brass chord (0 4 7 12) at 0.45 s. The music switches to Level 4 and ×1.06 on the next bar. | |
| `feverOut` | 3 falling bells (12, 7, 3) | |
| `deny` (can't afford, locked) | Two soft squares, 233 → 220 Hz | |
| `tap` / `back` / `toggle` | sine 1200 Hz 30 ms plus an 8 ms noise tick / sine 820 Hz / triangle 660 ↔ 990 Hz glide (on goes up, off goes down) | ±3% |

**Re-map the call sites:**
- `sfx.power` at 3488/3894 (purchases) → `coin`
- 4447 (siphon) → `shield`
- 4449 (gate) → `near` with chain 2, plus `coin`
- `sfx.near` at 3487/3491/3494/3499/3505 (can't afford or locked) → `deny`
- `sfx.best` → `trophy` / `rankUp` / `victory` by meaning
- `sfx.mission` (pods) → `coin` plus `star` with combo 7
- `sfx.blip` (radio typewriter) → `radio`: square, 25 ms, gain 0.012. Keep it quiet.

The death-boom shop sounds (`BOOMS.*.snd`) move onto the SFX bus unchanged, so they get the limiter and the trims.

**Cost:** 2.6 KB, replacing about 1 KB of `sfx`. 6–10 nodes per sound.

**Test:**
- the `star` pitch for combo 0–14 is non-decreasing (FFT peak) and every pitch class is in the song's major pentatonic
- `deny` and `near` have spectral centroids at least 1 octave apart
- 20 stars in 100 ms create at most 4 voices (S7)

### S5. Warnings and set pieces that cut through on a phone speaker. Size S, about 3.6 KB (net +1.5)

**For the owner.** Warnings get a "radar ping" in the range a phone speaker plays best, as well as the deep rumble you feel on headphones. You hear the black hole, the flare and the boss even with the music up.

**Exact recipes:**

| Sound | Recipe |
|---|---|
| `blackHole` (60 ticks before a well) | A sine 70 → 45 Hz over 1.4 s with 5 Hz amplitude wobble (LFO depth 0.5) for headphones. A detuned saw 330 → 110 Hz (±12 cents) underneath. **Two 2-tone pings** (triangle 1250 Hz, 90 ms, then 940 Hz, 120 ms, at 0 and 0.32 s) for speakers. Alert duck 1.2 s. |
| `flare` | 3 rising saw chirps (700 / 850 / 1000 → 2100 / 2300 / 2500 Hz, 120 ms each, 150 ms apart), a highpass 5 kHz sizzle (0.7 s, 300 ms attack) and a 1568 Hz triangle "lock-on" at 0.48 s. Alert duck 0.9 s. |
| `beam` (flare beam fires) | FM laser: saw carrier 1500 → 180 Hz, modulator 2250 → 270 Hz, index 600, lowpass 4 kHz, 0.3 s, plus a sine thump 90 → 50 Hz |
| `boss` (Mothership entrance; replaces `siren` + `rumble` at 4532) | A brass horn plays the Silence cell at MIDI 35: 0 (0.7 s), −1 (0.25 s), −6 (1.2 s), ±8 cents, with an octave doubling. 3 square pulses at 880 Hz, 0.5 s apart, for speakers. A low noise swell 200 → 1200 Hz. Alert duck 2.2 s. Then `play("boss")` on the next bar (its 2-bar intro is toms plus the motif). |
| `hit` (shield lost) | A sine thump 120 → 42 Hz (0.22 s), a square crunch 220 → 90 Hz (70 ms) and a lowpass noise 2200 → 400 Hz (0.18 s). Hit duck 0.35 s. |
| `dead` | A sine 90 → 30 Hz (0.6 s), lowpass noise 3000 → 150 Hz (0.9 s), then 3 bells falling by thirds. Gentle, not a buzzer. |
| `warp` (ship whoosh at the jump) | A saw 110 → 900 Hz, band-passed noise 400 → 4000 Hz, then a lowpass noise exhale. Calm: one bell. Paired with the musical `jump()` from S2. |
| `core` (boss core caught) | 6 random high sine partials (2–6 kHz, 50–150 ms), highpass noise from 3 kHz (0.35 s) and a bell at rf(24). Paired with the `coreBreak` sting. |
| `shieldDown` (searchlight "spotted", escort hit) | A triangle that falls a fifth (rf(19) → rf(7)) plus a short square. Replaces `alarm`. |
| blackout start (4539) | Not covered in this round; see the note below |

**Blackout start (line 4539):** keep it, but route it through `AUD.sfx("shieldDown")` plus a `level(0)` music dip for 2 bars.

**Masking measured with the reference engine** (cue vs. Level 3 music in its own window, with the duck):

| Cue | Run (LU) | Boss (LU) | Third-octave SNR in its loudest band |
|---|---|---|---|
| blackHole | +9.6 | +9.0 | 27 dB |
| flare | +10.4 | +9.6 | 27 dB |
| boss | +12.0 | +11.2 | 18 dB |
| hit | +4.8 | +4.0 | 29 dB |

Before: −7.6 to −15.7 LU.

**Cost:** 3.6 KB, replacing about 2.1 KB (the rest of `sfx`, `noiseBurst`, `crackle`, `launch`, `warp`). At most 33 nodes for the boss entrance, once.

**Test:**
- each warning is ≥ +6 LU over the Level 3 music and has ≥ 10 dB SNR in at least one band between 800 Hz and 4 kHz (the speaker band)
- `boss` lasts 2.2–2.8 s
- the `hit` duck returns to ≥ 0.95 within 1 s

### S6. Weapons: blaster, twin, laser, missile, rock crack and rock burst. Size S, about 1.5 KB. Land it with the first gun build

**For the owner.** Each gun tier sounds bigger than the last. Hitting a rock "ticks" by its size, and breaking one goes "crunch-boom". Rapid fire stays crisp because sounds take turns.

**Exact recipes:**

| Sound | Recipe | Limits |
|---|---|---|
| `blaster` (tier 1) | Square 1700 → 520 Hz over 45 ms, plus a 20 ms highpass tick from 5 kHz. 4-step round-robin pitch ×1, 1.06, .97, 1.03, ×(1 ± 3%). | max 2 voices |
| `twin` (tier 2) | Two pews 14 ms apart, panned ±.25: square 1500/1620 → 480 Hz, 50 ms | max 2 |
| `laser` (tier 3, held) | One voice per press, held: 2 saws at 220 Hz (+9 cents) through a bandpass at 1.8 kHz (Q 6), its cutoff wobbled by a 12 Hz LFO (±500 Hz), plus an 880 Hz sine hum. 30 ms attack, 50 ms release. **No new nodes per shot.** | 1 |
| `missile` | Sine thump 150 → 60 Hz (0.1 s), a lowpass noise puff at 900 Hz and a whoosh (band-passed noise 600 → 2400 Hz, 0.45 s) | 2 |
| `crack` (hit, rock not broken; size s) | Band-passed noise at 2.6 kHz, Q 2, 30 ms, plus a triangle ping at 900/s Hz (50 ms). Big rocks sound low, small rocks high. | 3 |
| `burst` (rock broken) | Sine 95/√s → 38 Hz, 0.18·s s long. Lowpass noise 4200 → 280 Hz, 0.3·s s. 3 debris ticks (band-passed 1.8–4.2 kHz, Q 4, at random times 30–130 ms). Big rocks (`big`) add a bell. | 3 |
| `enemyShot` | Triangle 330 → 160 Hz, 0.12 s: low and soft, so player fire (high, bright) and enemy fire (low, round) can't be confused. This matches the art rule (cool vs. red). | |

**If shots arrive faster than 8 a second,** play every 2nd shot at −6 dB. If 3 or more `burst`s arrive within 100 ms, play one burst with `big: true` instead.

**Where it goes:** the Weapons Designer's fire, hit and break events. The art hooks (`fxMuzzle`, `fxBolt`, A6) fire at the same moments.

**Cost:** +1.5 KB.
- Blaster at 8 shots/s: about 64 nodes/s.
- Laser: 6 nodes per press.
- Measured with level-4 music plus 1 SFX every 0.3 s: 107–116 nodes/s.

**Test:**
- 40 blaster shots in 2 s create ≤ 2 overlapping voices and no clipping
- `crack` with size 0.7 vs 1.6 differ in peak pitch by at least ×2
- `laser` with dur 2 makes exactly 6 nodes

### S7. Voice limits, priorities and variety. Size S, about 1 KB

**For the owner.** When the screen is busy, the important sounds always play, and repeated sounds never sound like a machine gun of identical copies.

**Exact rules** (`admit()`, `PRI`, `CAP`):

- **Priorities:**
  - P0 warnings: hit, dead, blackHole, flare, boss, beam, shieldDown
  - P1 rewards: star, near, power, fever, shield, core
  - P2 action: coin, crack, burst, weapons
  - P3 UI
- **Caps:** at most **12 live SFX**. Per sound: star 4, near 2, crack 3, burst 3, blaster 2, twin 2, coin 3, tap 2.
- **When full:** drop the new sound if it isn't more important than the least important live one. Otherwise steal that live voice from the list. It isn't stopped; it decays by itself within 0.4 s.
- **Variety:**
  - ±3% random pitch on every repeatable sound
  - a 4-step round-robin on the blaster
  - random debris and shatter partials
  - star pitch follows the combo
  - coin picks 1 of 3 chord tones
  - the radio blip keeps its ±4%

**Cost:** +1 KB and nothing per frame.

**Test:**
- fire 30 stars in 50 ms: live star voices stay ≤ 4
- with 12 P2 sounds live, a `blackHole` still plays and a `tap` is dropped
- 10 `coin`s produce at least 3 distinct peak pitches

### S8. Speaker or headphones EQ, and stereo by position. Size S, about 0.8 KB

**For the owner.** A new setting, "Sound for: Auto / Phone speaker / Headphones".
- **Speaker** trims the deep bass a phone can't play and lifts the clear middle.
- **Headphones** keeps the full bass and adds gentle stereo, so sounds come from where they happen on screen.

**Exact:**
- **Speaker:** highpass 120 Hz, low shelf −3 dB at 160 Hz, presence +3 dB at 2.8 kHz.
- **Headphones:** highpass 28 Hz, flat.
- **Auto** picks Speaker on touch phones (`IOS` or Android with `matchMedia("(pointer: coarse)")`) and Headphones elsewhere. The web can't reliably detect headphones. Later, the Capacitor shell can report the audio route (`AVAudioSession.currentRoute`, `AudioManager.isWiredHeadsetOn` / Bluetooth A2DP) through `NATIVE`.
- **Stereo:** SFX pan = clamp(x/W · 2 − 1, −1, 1) × 0.35. Most phone speakers are nearly mono, so nothing important is panned past ±0.35.
- **Bass on speakers:** the bass already carries harmonics (saw through a lowpass at 1.6–2.6× its cutoff), and the kick has a 320 → 110 Hz click that phones can play.

Add the setting to the Settings list (line 4188ff) next to Music and Sound FX: `{ k: "out", name: "Sound for", opts: [["auto","Auto"],["speaker","Phone speaker"],["phones","Headphones"]] }`.

**Cost:** +0.8 KB, no runtime cost.

**Test:**
- the same 4 s render in each mode: Speaker has at least 6 dB less energy below 100 Hz than Headphones
- Speaker has at least 2 dB more energy at 2–4 kHz
- an SFX at x = W has its right channel at least 3 dB louder than its left

### S9. Calm effects, battery and phone behavior. Size S, about 0.9 KB

**For the owner.** Calm effects now also makes the sound gentler. The game uses less battery when it isn't making sound, and nothing changes about how the iPhone silent switch works.

**Calm effects** (`calm()`):
- the music is capped at Level 3: no Fever pump or busy hats, and no sidechain "pump" at all
- no fills
- hyperspace and Fever use a single bell instead of risers
- noise bursts are about −6 dB (`hit`, `near`, `dead`, `burst`)
- weapon volumes ×0.6
- **Warnings stay at full level** (accessibility): only their noise layers are softer

**Battery:**
- The scheduler interval runs only while the context is running and a song is playing. Today `setInterval(pump, 30)` runs forever.
- When Music is off and no SFX has played for 10 s on a menu, call `ac.suspend()`. The next `audio()` (every tap already calls it) resumes it.
- Suspend when hidden (F6) stays.
- On Low graphics, skip the convolver (`noVerb`; saves about 23% of audio-thread time) and halve the hats.
- One noise buffer (1 s, seeded), one reverb impulse and the PeriodicWaves (`pulse`, `brass`) are made once.
- Every one-shot node is stopped explicitly, so it is collected.

**iPhone (Safari and the Capacitor WKWebView):**
- keep `navigator.audioSession.type = "ambient"`: it respects the silent switch and mixes with the player's own music
- create and resume the context only inside taps
- keep `resumeAudio` in `__MP_APP` for `appStateChange`
- test with the silent switch on and off, during a call and after Siri
- warnings keep their haptic (`vibrate`), so a player in silent mode still feels them

**Android (Chrome and the WebView):**
- `new AudioContext({ latencyHint: "interactive" })`
- the same tap unlock
- media volume controls it

**Cost:** +0.9 KB.

**Test:**
- with Calm on, renders of `daily` at Level 4 never use more than Level 3 layers (no busy hats in the 8–12 kHz band on odd 16ths)
- `hit` noise is at least 5 dB lower than with Calm off, and `blackHole` is within 1 LU of Calm off
- in the browser test, after 12 s on the menu with music off, `ac.state === "suspended"`, and a tap resumes it

---

## Size and budget check

Sizes are measured from the reference engine with comments and indentation removed.

| Item | Size | Replaces | Net |
|---|---|---|---|
| S1 mixer, voice helpers, test hook | 6.2 KB | `tone()` (0.6 KB) | +5.6 |
| S2 music engine | 8.4 KB | `MUSIC` engine code (5.0 KB) | +3.4 |
| S3 songs, kits, stings | 5.9 KB | `STY` (2.1 KB) | +3.8 |
| S4 rewards and UI | 2.6 KB | part of `sfx` (1.0 KB) | +1.6 |
| S5 warnings and set pieces | 3.6 KB | rest of `sfx`, `noiseBurst` and extras (2.1 KB) | +1.5 |
| S6 weapons | 1.5 KB | | +1.5 |
| S7 voice limits | 1.0 KB | | +1.0 |
| S8 output EQ setting | 0.8 KB | | +0.8 |
| S9 calm and battery | 0.9 KB | | +0.9 |
| **Total as written** | **about 31 KB** | **about 11 KB** | **about +20 KB** |
| **Port target** (game style, shorter names) | about 27 KB | | **about +17 KB** |

Every round stays under the 6 KB growth warning: the largest is S1 at +5.6 KB.

**Per frame:** nothing new in `draw()`. Music runs on its own 25 ms timer, taking about 0.03 ms of JS per tick, and `tick()` only sets 6 numbers.

**Audio thread:** about 1.4× the old engine's render time with the reverb on, 1.1× with it off (offline, same machine). On a 2018 phone this is a few percent of one core.

**Memory:** about 0.4 MB of buffers (a 1 s noise buffer and a 1.2 s stereo impulse at 44.1 kHz), made once.

## Suggested build order (one item per round)

This fits alongside the excitement plan (X1–X10) and the art plan (A1–A12), one audio item per daily round.

| Round | Audio item | Lands with | Why this order |
|---|---|---|---|
| 1 | **S1** Mixer, loudness, ducking, `__MP_AUDIO` and `audio_test.py` | X1 | Fixes "buried warnings" at once, and every later item needs the buses and the test. |
| 2 | **S4** Rewards in key, one sound per meaning | X4 close-call chains | The `near` chain pitch is part of X4. |
| 3 | **S2** Adaptive music engine (with the old `STY` songs mapped onto kits) | X2 waves | The layers need the wave phase. Until X9, the level comes from sector and Fever only. |
| 4 | **S3** Original themes, leitmotifs, stings | X3 | Pure data on top of S2. |
| 5 | **S5** Warnings and set pieces | X6 | Boss and flare cues get their final sound before X5 adds threats. |
| 6 | (X9 round) wire `CR.wavePhase` into `AUD` levels | X9 | Drops X9's music half; X9 keeps camera and streaks. |
| 7 | **S7** Voice limits and variety | X5 | Splitters and heavies raise the SFX density. |
| 8 | **S8** Speaker/headphones setting and stereo | X8 | |
| 9 | **S9** Calm and battery | X7 | |
| with A6 | **S6** Weapons palette | first gun build + A6 + A4 | If guns ship earlier, move S6 (and S7) up to that round. |

**After each round:**
- run `python3 tools/test/run_all.py` (including `audio_test.py`)
- listen on a phone speaker and on headphones, with the silent switch both ways on iPhone
- add the round's measured loudness numbers to the bottom of this file

## Files

- `docs/audio/reference-engine.js`: the complete reference implementation (mixer, music engine, songs, kits, stings, all SFX with trims and voice caps). It runs in an `AudioContext` or an `OfflineAudioContext`.
- `docs/audio/offline-render-harness.js`: renders the engine offline in a browser page (used for the demos, and the template for `__MP_AUDIO.render` in S1).
- `docs/audio/01…07-*.mp3`: the demos above (96 kbps MP3, 2.3 MB in total).

## S10: Every level has its own music and sound (owner request, 2026-12-13)
The owner wants each of the 40 story levels to sound different, not only each chapter. Build it on S2 (adaptive engine) and S3 (chapter themes, the Light and Silence motifs):
- **One theme per chapter, 10 variations each.** Generate each level's music from its chapter theme plus a small, fixed per-level recipe kept as data in the MISSIONS table (about 30–60 bytes a level): key or mode shift, tempo (±12 BPM), lead instrument (one of 6 synth voices), drum pattern (one of 8), arp shape, bass rhythm, and one signature fill or motif fragment. Seed it from the level number so it's identical for everyone.
- **Mission type flavors the mix:** Blackout is sparse with a heartbeat pulse; Escort is warm and steady; Heist is muted and tense with a ticking hi-hat; Race is faster with a driving kick; Rescue adds a hopeful bell answer when a pod is caught; Light the Beacon swells as the star count rises; boss levels (10, 20, 30, 40) switch to the Silence theme for the fight.
- **Level ambience:** one looping ambience bed per world (a hum, wind, crystal shimmer or static), with one short world sting on launch and a level-specific victory sting from the level's motif fragment.
- **Daily run:** follows the current sector's world, so each hyperspace jump changes the music on the beat.
- **Budget:** about 3–4 KB of data and code on top of S2/S3. No audio files.
- **Test:** offline-render the first 8 bars of all 40 levels and check that no two levels are identical (compare note and instrument fingerprints), that each sits within the loudness targets, and that nothing clips.
