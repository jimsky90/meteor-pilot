# Meteor Pilot: ship and meteor art plan (reviewed on v71, 2026-12-12)

This plan covers how the ships, meteors, the Silence motherships and everything that cracks, sparks or explodes should look. It sits beside `ART-DIRECTION.md` (style rules), `TECH-DIRECTION.md` (budgets), `ECONOMY-PLAN.md` (how things are earned) and the Weapons Designer's gun work. Everything here is display only: it never changes `window.CR`, except the three new ships in A9, which need ship stats.

Concept sketches: [`art/ships.svg`](art/ships.svg), [`art/meteors.svg`](art/meteors.svg), [`art/silence.svg`](art/silence.svg). They are drawn from the same outline numbers given below, so the engineer can check a build against them.

![Ship silhouettes](art/ships.svg)

---

## Summary (for the owner)

- **The technology is good. The designs are not finished yet.** The game already has a real WebGL renderer: lit metal, glass, panel lines, and rocks with craters and a glowing underside. It costs one image per ship or meteor per frame. That is the right setup for a phone.
- **Five of the seven ships are the same ship in a different color.** Comet, Ember, Aurora, Nebula and Void all use one 44-triangle fighter mesh. Only Halo and Phantom have their own shape. At phone size (about 30 px) a player can't tell what they bought. This is the biggest single art problem.
- **Every meteor is the same brown rock.** There are 6 near-identical variants, and all 40 worlds use them. Nothing tells you that a rock is heavy, about to split, or belongs to the Silence.
- **The boss doesn't look like the villain.** The story says the Silence is "a vast dark Mothership". On screen, Husk I, II and III are the same friendly chrome saucer with a teal glass dome, 136×36 units, at the top edge. Bolt's radio window covered it in our boss screenshots.
- **Engines and lights are flat.** Flames are fixed-size gradients that don't grow with the ship: at 4× size they are pin-pricks. Each ship builds about 8 new gradients every frame, and the ghost builds more. That breaks rule 7 in TECH-DIRECTION.
- **The fix:** 12 items (A1 to A12). They give each ship its own body and personality, add six meteor families whose look tells you what they do, add a crescent "Silence" mothership that grows over the four husks, and add the visual side of guns (gun pods, muzzle flashes, cracks, fragments). The approach stays the same: generated meshes rendered once into cached images. Total size is about **+25 KB** (456 KB → about 481 KB of 700 KB). Frame cost goes **down**, because cached sprites replace per-frame gradients.
- **New ships are earned, never sold:** Lantern (beat Husk I), Talon (Kestrel's racer, after Level 30) and Dawn (beat the True Form). Real money still buys only paints, finishes and effects.

### Ranked items

| # | Item | Size | File cost | Frame cost |
|---|---|---|---|---|
| A1 | Every ship gets its own body (mesh generator + 7 redesigns) | M | +3.5 KB net | none (baked) |
| A2 | Engines and lights that feel powered (cached plasma flames, glowing strips, idle and bank) | S | +1.2 KB | **saves** about 8 gradients per ship per frame |
| A3 | Six meteor families you can read at a glance | M | +4.0 KB | none (baked); +1.6 MB memory |
| A4 | Hit, crack, split and burst (meteor damage for the guns) | M | +2.5 KB | about 1 extra drawImage per hit rock |
| A5 | The Silence: a crescent mothership that grows over 4 husks | M | +2.0 KB net | **saves** about 6 gradients and a shadowBlur per frame |
| A6 | Weapon visual hooks: mount points, gun pods, muzzle flash, bolts, hit sparks | M | +2.5 KB | up to 40 bolt sprites |
| A7 | Ship damage states (scorched, cracked and sparking at 1 shield, shield break) | S | +1.3 KB | 1 extra cached image when damaged |
| A8 | Hangar showcase: a big turning ship for menus and store shots | S | +1.5 KB | menu only |
| A9 | Three new earned ships: Lantern, Talon, Dawn | M | +2.5 KB (touches `CR.SKINS`) | none |
| A10 | Paints v2: trim color, finishes, Prismatic and Black Hole fixed | S | +0.9 KB | none |
| A11 | Ghost and wingmen as holograms, so your ship dominates | S | +0.6 KB | saves gradients |
| A12 | Canvas fallback and Low graphics keep up | S | +0.5 KB | Low: 1 drawImage per ship |

---

## How this was reviewed

- **Screenshots:** Playwright Chromium at 390×844, DPR 2. Captured: the Hangar with all ships owned, each of the 7 ships in play (full frame and a 120×120 close-up), Synthwave, Molten Gold, Black Hole and Prismatic paints, the daily run at 0:09 and 0:40, Husk I at 1:03 and 1:06, Husk II at 2:35, a hit, and death. Each ship was also rendered at 4× in a test page that loads `makeShip3D` straight from `index.html`.
- **Code read:** `makeShip3D` (21.3 KB), `makeMeteors` (18.8 KB), `drawMeteor`, `shatter`/`drawChunks`, `drawMothership`, `drawEntranceBack`/`Front`, `boomStep` and the boom FX, `COSMETICS`, `shipLook`, `TRAILS` and `crewSprite`.
- **Scripts and screenshots:** `/home/claude/work/shipart/` (`shots.py`, `ships.html`, `mksvg.py`).

---

## Current state verdict (art director's view)

| Area | Grade | What works | What doesn't |
|---|---|---|---|
| Renderer | A− | WebGL hull baked per bank step and cached (140 cap). Rocks baked to 24 sprite frames with instancing. Clean fallbacks. Context-loss recovery is in. | Only 7 materials and no glowing (emissive) material. The pitch is fixed at −0.45, so no pitch on climb or dive. |
| Ship silhouettes | D | Halo's ring and Phantom's flying wing are unique. | 5 ships share `MODELS.fighter`. At 30 px Comet, Ember, Aurora, Nebula and Void differ only in hue, and paints change hue too, so ship identity is gone. |
| Ship materials | B | Fresnel rim, environment reflection on metal, glass with a sky gradient, dark edges between panels. | No glowing panels, no trim color, panel lines are flat stripes (`fract(vM.y*6)`). Black Hole paint (`#2a1d40`) almost vanishes on dark skies. Prismatic paint drops to the **canvas** hull every frame (`glHull` refuses non-hex colors), so the legendary paint looks the cheapest. |
| Engines | C | White-hot core into the flame color, nozzle glow. | Flame size is fixed in screen units (`f = 12 + …`, nozzle glow radius 6): at hangar or turntable scale the flames look tiny. 2 linear + 2 radial gradients per frame for flames, 1 for the canopy streak, 2 for nav lights, plus 1 under-glow in `drawShip`. That's about 8 per ship and about 14 per frame with the ghost. |
| Ghost | C | Model and banking match. | Same size and model as the player at alpha .4 in solid teal (the "good" color). It competes with your ship (see `play_comet.png`). |
| Meteors | B− | Real lighting, craters, rim light, hot underside, heat trail, halo. Read well on dark navy since v28. | One family, 6 near-identical brown variants. No size or kind cues beyond radius. The weaving rock is told apart by a 2D ring overlay. X5's heavies and splitters have no look yet. |
| Rock break | C+ | Pieces are cut from the rock's own sprite (`shatter`), with embers. | Pie-slice cuts look geometric (all meet at the center). No flash of light. Every family breaks the same way. |
| Boss | D | Name plate, alarm edges, "BREAK THE CORE" stamp, light-returns wash. | A generic retro saucer: bright chrome and a friendly dome, the opposite of "the Silence". All 4 husks look the same. It uses `shadowBlur = 20` and about 6 new gradients a frame. It sits in the top lane where the radio window lands. No damage states beyond smoke particles. |
| Explosions | B | 7 boom styles, cached glow sprites in High. | The ship never breaks apart. A hit is a blink. |
| Hangar | C | Accurate 3D icons. | 44 px thumbnails in list rows. Nothing sells the ship (ART-DIRECTION item 12 is still open). |

---

## A1. Every ship gets its own body. Size M

**For the owner.** Each ship gets a shape you can recognise at a glance, even as a white blob 30 px tall. The shape says what the ship does. The fast ship is a long needle. The tough ship is wide and chunky. The tiny ship is a slim teardrop with thin blades.

**Approach.** Replace the three hand-written vertex lists with a small **part generator**, plus one short parameter block per ship. The existing `builder()` (left half, auto-mirrored), `glMesh`, cache, `warm()` and canvas hull all stay exactly as they are. Parts are only a way to write `faces` compactly.

```js
/* all parts add the LEFT half (x <= 0); builder() mirrors. Model space: x right, y forward (nose +y), z up to camera */
loft(add, st, m, x0 = 0)   // st: [[y, w, zt, zb], ...] nose→tail. Left half cross-section at each station:
                           //   T(x0, y, zt)  S(x0 - w*.72, y, zt*.72)  E(x0 - w, y, .03)  B(x0 - w*.6, y, zb)  U(x0, y, zb)
                           // quads between stations: T-S → m.top, S-E → m.side, E-B and B-U → "under". w = 0 makes a point.
wing(add, r, t, z, m, edge) // r = [x, yLead, yTrail] root, t = [x, yLead, yTrail, zTip] tip. Top quad (m) +
                           // a thin leading-edge quad 0.03 wide (edge material, usually "emit" or "trim")
fin(add, x, y0, y1, h, cant, m) // triangle (x,y0,.1)-(x,y1,.1)-(x - sin(cant)*h, y1 - .04, .1 + cos(cant)*h)
pod(add, x, y0, y1, r, m)  // 3 visible faces of a hexagonal prism (top and two upper sides) + a front cap
strip(add, pts, w, lift)   // glowing ribbon: quads of width w along pts, lifted `lift` off the surface, material "emit"
ring(add, cy, R0, R1, seg, z, m, tilt) // half ring (builder mirrors) with z += tilt * sin(a) so it reads 3D
```
Each model also lists `NOZ` (nozzles), `TIPS` (nav lights), `C0`/`C4` (canopy streak), `GLINT` (glow-strip points for A2), `MOUNT` (gun points by tier for A6) and `FLAME` (`{ len, wid }` multipliers).

**New materials** (shader `GL_FS`, `MAT_ID`, and `MAT` for the canvas hull):
- `trim` id 7: `c = uTrim` (the paint's trim color, A10), `sp = .3`, `pw = 30`.
- `emit` id 8: no lighting. `col = uEmit * 1.25 + vec3(.25) * (1.0 - edge)` (a white-hot center from the barycentric edge factor), and it skips the panel-line dark edge.
- GLSL: extend the `if (m < 1.0) … else` chain with `else if (m >= 7.0 && m < 8.0)` and `else if (m >= 8.0)`. Check emit **before** the glass branch (`m >= 5.0`), because both ranges are open-ended.
- Add `uniform vec3 uTrim; uniform vec3 uEmit;` and set them in `glRender`.
- The cache key becomes `model|body|trim|emit|q|px|dmg|gun`. Emit takes the flame color, quantized like body.

**Per-ship specs** (numbers in model units; the ship's on-screen size stays `S = 21 * scale`, so hit boxes are unchanged):

| Ship | Class shape | Hull loft `[y, w, zt, zb]` | Wings, fins, extras | Glow strips (flame color) | Nozzles and flame |
|---|---|---|---|---|---|
| **Comet** "Arrowhead" (all-rounder) | Classic arrowhead delta with twin canted tail fins. The hero shape every other ship is measured against. | `[1,0,.03,0] [.55,.1,.18,-.07] [.1,.18,.25,-.11] [-.45,.2,.2,-.1] [-.72,.15,.13,-.06]`, top hull, side trim | wing r `[.18,.15,-.5]` t `[.86,-.36,-.52,0]`, edge emit. fin x .2, y −.38…−.72, h .38, cant 20° | wing leading edges, 2 dorsal dots | 2 at ±.11, −.74. FLAME 1×1 |
| **Ember** "Lance" (speed) | A long needle with small canards and swept-back tail wings. One big engine. | `[1.18,0,.03,0] [.72,.06,.12,-.05] [.3,.11,.2,-.08] [-.2,.12,.2,-.09] [-.86,.14,.15,-.07]` | canard r `[.1,.38,.28]` t `[.26,.36,.3,.08]`. wing r `[.12,-.2,-.64]` t `[.56,-.68,-.8,0]` | 2 dorsal speed stripes x ±.03, y .9…−.6 | **1** at 0, −.88, r .1. FLAME 1.5 long × 1.6 wide |
| **Aurora** "Wisp" (tiny, slips through gaps) | A slim teardrop with two thin drooping blades. Span .64, the narrowest ship, matching its 10.5 hit radius. | `[.72,0,.03,0] [.48,.09,.14,-.06] [.12,.13,.18,-.08] [-.42,.11,.14,-.06] [-.55,.06,.1,-.04]` | blade 2 segments: r `[.13,.12,-.16]` t `[.5,-.12,-.2,.02]`, then r `[.5,-.12,-.2]` t `[.64,-.3,-.36,-.05]` (drooping tip). fin x .11, y −.42…−.56, h .2, cant 35° | blade leading edges. High only: two 12-point ribbon trails from TIPS (alpha .45, width 1.2) | 2 at ±.05, −.54. FLAME .8×.8 |
| **Nebula** "Bulwark" (heavy armor) | A wide, blunt "H" shape: armored body, side engine pods, four engines. | `[.74,.15,.1,-.05] [.46,.3,.2,-.1] [.1,.33,.26,-.12] [-.5,.33,.24,-.12] [-.7,.3,.18,-.1]` | pod x .54, y .36…−.72, r .14 (hull). stub wing r `[.33,.14,-.4]` t `[.46,.14,-.4,.06]`. 3 trim armor bands lifted .01 at y .4, .1, −.2 | 4 shield lights on the spine at y .25, .1, −.05, −.2 (lit = shields left, A2) | 6: (±.47, ±.61, −.74) and (±.12, −.72). FLAME .9×1.1 |
| **Halo** "Orbit" (Star Siphon) | Keep the pod and ring. Make the ring full and tilted, with 3 struts. | keep the current pod | `ring(cy -.08, R0 .62, R1 .8, seg 7 per half, z .08, tilt .06)`. Struts left, right and rear | inner ring edge. Its glow = siphon charge (A2) | keep. FLAME 1×1 |
| **Void** "Shard" (fast, small, armored) | A dark obsidian diamond under white armor plates, with **forward-swept** wings (the only ones). | `[1,0,.04,0] [.36,.16,.2,-.1] [-.02,.19,.22,-.12] [-.46,.21,.18,-.1] [-.72,.13,.12,-.06]`, top **dark**, side **hull** (paint goes on the armor) | wing r `[.19,-.02,-.46]` t `[.73,.1,-.05,0]`, top hull, inner third dark | ridge seam from nose to tail + wing-root seams | 2 at ±.06, −.72. FLAME 1×.9 |
| **Phantom** "Specter" (stealth, Phase Shift) | A flying wing with a 3-notch sawtooth trailing edge and no round nozzles. | flat body: ridge `[1,0,.04,0] [.3,.08,.17,-.06] [-.4,.12,.13,-.06] [-.5,0,.06,0]` | planform (left): `(0,1) (-.35,.14) (-.98,-.5) (-.82,-.62) (-.64,-.48) (-.46,-.62) (-.29,-.46) (-.14,-.58) (0,-.48)` as 4 wing panels, alternating hull and dark | slot exhaust strip at y −.5, x ±.12 | NOZ marks the slot. The flame is one wide, short sprite (FLAME .6 long × 2.6 wide) |

**Triangles:** about 120–260 per ship (today 30–84). Rendering is once per bank step, so this has no runtime cost.

**Idle and banking (all ships):**
- Hover bob: y ± 0.6 units at 0.9 Hz (`Math.sin(t * .094)`). Off in Calm.
- Idle roll sway: ± .04 rad. It reuses cached bank steps, so it costs nothing.
- Bank: keep ±.75. Add a 2D "lean" when climbing or diving: `ctx.scale(1, 1 - .04 * dy)` with dy clamped to ±1 from `targetY` motion. No new cache keys.

**Where:** `makeShip3D` replaces the `MODELS` blocks. `SKINS` gets no new fields; the model id comes from `SHIP3D.model(s.id)`, which now maps every ship id to its own model. Remove the fighter fallback mapping for the 5 ships, but keep `fighter` for crew wingmen (A11).

**Screenshot test (`tools/test/art_shots.py`, new):** add a read-only hook `window.__MP_ART = { ship(cv, id, opts) }` that draws through `SHIP3D.draw`.
- (1) Render all ships at roll 0 into a sheet → `out/art_ships.png`.
- (2) Render each as a 32×32 alpha mask. **Pairwise IoU < 0.80** for every pair (today Comet and Ember are about 1.0).
- (3) Each ship's alpha bounding-box width is within 0.9–1.25× of `2 × hit × 1.6` units, so the drawn size stays matched to the hit box.

---

## A2. Engines and lights that feel powered. Size S

**For the owner.** The engines become bright plasma with a white-hot core that stretches when you boost. Thin glowing strips run along each ship's edges and gently "breathe". Every ship feels switched on. It is also faster, because the per-frame gradients go away.

**Spec:**
- **Flame sprite**, cached once per flame color: `flameArt(col)` → 24×96 units at k 2.
  - Teardrop. Stops: 0 `#ffffff`, .18 `#fff3c4`, .5 col, 1 transparent.
  - Plus 2 "shock diamonds" (white ellipses 3×5 at 14% and 30% of the length, alpha .5).
- **Per frame**, one `drawImage` per nozzle with `lighter`:
  - Width = `5.5 * scale * FLAME.wid`.
  - Length = `(15 + 3 * sin(t * .6 + i) + boost) * scale * FLAME.len`.
  - **The flame scales with the ship** (fixes the tiny flames in the hangar and at 4×).
  - Jitter comes from a 16-value table, not `Math.random()`.
- **Nozzle glow:** the existing `glowSprite(flame)` at 12×scale. No radial gradient.
- **Canopy streak:** one cached white streak sprite rotated per frame (no linear gradient per frame).
- **Nav lights:** `glowSprite("#ff4f5a")` and `glowSprite("#3dff8c")`.
  - Both colors are already in use as nav colors. Add them to the tokens table as "nav lights only".
- **Under-glow in `drawShip`:** cached per body color via `bloomSprite`.
- **Glow-strip glints:** for each `GLINT` point, project it and draw `glowSprite(flame)` at 6×scale with `lighter` and alpha `.35 + .25 * sin(t * .05 + i)`. Calm: fixed .45.
  - Nebula's 4 shield lights: lit when `i < me.lives`, else alpha .1.
  - Halo's 6 ring glints: alpha `.2 + .6 * (stars % SIPHON_EVERY) / SIPHON_EVERY`. The ring "fills" as the siphon charges.
- **Boost:** at `me.mult > 2`, flame length +25% and the glints get +.15 alpha.

**Cost:** about +1.2 KB. The ship goes from about 8 gradients to 0 per frame, and from 6–8 to 10–14 drawImage calls.

**Where:** `SHIP3D.draw` (flames, nozzles, streak, lights), `drawShip` (under-glow).

**Test:** in play, wrap `CanvasRenderingContext2D.prototype.createLinearGradient/createRadialGradient` with counters. Over 120 frames of a calm stretch (no events), the ship path must add **0** gradients per frame. Close-up shots at scale 1 and 2.6 → `out/art_flames.png`. The flame length at 2.6 must be ≥ 2.3× the length at 1.

---

## A3. Six meteor families you can read at a glance. Size M

![Meteor families](art/meteors.svg)

**For the owner.** Meteors stop being "brown rock, brown rock". Each world gets its own kind, and special rocks look special: heavies look like dense iron, splitters look like cracked crystal, and the Silence's rocks are black and eat the light around them. A player learns "spiky violet = it will split" without reading anything. Every family keeps the hazard rule: a dark rim and a warm heat edge.

**Families** (all baked through the existing `glBuilder` → sprite frames; one draw per meteor as today):

| Family | Used for | Mesh (`rockMesh` params) | Surface (`ROCK_FS` uniforms) | Threat cue |
|---|---|---|---|---|
| **Stone** | default, all worlds | ico 4, lump .5, 18 craters (today) | `PAL` × 1.25 (today) | baseline |
| **Iron** | heavies (X5: `it.heavy`), always | ico 3, lump .22 (rounder), craters 6 shallow, **flat normals** (unshared verts → hammered facets) | base `[.42,.43,.47]`, spec .35 pow 60, heat underside ×1.6 (a red-hot leading face) | darker, metallic glints, glowing front: "heavy, go round it" |
| **Frost** | Prism Rings world (40%), gate rocks (`it.gate >= 0`, already drawn "cool") | ico 4, lump .35, 6 shallow craters | base `[.75,.88,1]` × .9, spec .6 pow 80, fake subsurface: `c += (1 - dif) * .22 * vec3(.4,.7,1)`, limb darkening kept, thin **ember melt seam** on the underside (heat ×.6) | pale but dark-rimmed, with a steam tail (`#bfe6ff`) |
| **Prism** | splitters (X5: `it.split`), always. Weaving rocks (`it.zig`) | ico 1 (80 tris), radial jitter .3, 5 vertices pushed ×1.5 (spikes), flat normals | base `[.35,.25,.55]`, **glowing facet edges** in `--void` `#c58bff` using a barycentric attribute (copy the ship shader's `edge` trick) | spiky = don't touch. A splitter's inner glow ramps up over its last 30 ticks (A4) |
| **Magma** | Red Circuit world (40%), Fever | ico 4, lump .55 | crust base `.25`, **lava veins**: `v = 1 - abs(2 * vn(vO * 5) - 1)`, `smoothstep(.86, .94, v)` → `--ember` `#ff7a3d`, white-hot where > .97. Vein brightness × `(.8 + .2 * sin(aF / uFr * 12.57))`, so the baked frames pulse for free | glowing cracks, smoke trail, stronger heat |
| **Hollow** (Silence-touched) | Quantum Void world (30%). All base rocks during a boss's entrance window and the 20 s after a husk falls | ico 4, lump .4 | base `.08` (near black), rim light swapped to `--hurt` `#ff4f62` (`pow(1 - z, 3) * .7`), thin red veins at threshold .95 | **eats light**: drawn over a cached dark halo sprite (`rgba(4,5,13,.7)` to 0 at 1.9r) instead of the warm halo |

**How the family is picked** (display only, deterministic):
```js
famOf(it) = it.heavy ? IRON : it.split || it.zig ? PRISM : it.gate >= 0 ? FROST
          : hollowWindow(t) || (W === 3 && it.id % 10 < 3) ? HOLLOW
          : W === 1 && it.id % 10 < 4 ? MAGMA : W === 2 && it.id % 10 < 4 ? FROST : STONE
```
`W` is the world index of the current theme (the world whose 4-color set it uses). Comets (`it.streak`) keep `drawComet`.

**Memory:** 7 sets (Stone ×2 variants, one each of the others) × 24 frames × 128² = 11.0 MB, against 9.4 MB today.
- Store each set as **one atlas canvas** of 768×512 (6×4 cells) and draw it with a source rect. That gives 7 canvases instead of 144 and the same pixels.
- Build Stone first (play can start), then the rest, one per `buildStep` as today.
- Low graphics: 16 frames, 96 px cells (3.6 MB).

**Canvas fallback (`renderFrame`):** the same family table drives `base`, `spec` and heat, plus vein emission (`v` from `fbm` instead of `vn`). Prism uses `R` jitter with spikes in the silhouette formula. Hollow swaps the rim color.

**Cost:** about +4 KB (uniforms, family table, the ico-1 flat path, halo sprites). No frame cost.

**Where:** `makeMeteors` (`rockMesh`, `ROCK_FS`, `glBuilder`, `renderFrame`, `draw`, `frameOf`), `drawMeteor` (pass the family).
- Drop the 2D violet ring for `it.zig`, or thin it to 1.5 px. The Prism body now carries the cue.
- Delete `TH.drawHazard`'s unused styles (ART-DIRECTION 5).

**Test:** hook `__MP_ART.rocks(cv)` draws one frame of each family on 4 skies (one per world) → `out/art_rocks.png`. For each rock:
- (1) the mean luminance of the outer 2 px ring is < .25 (the dark rim exists);
- (2) the body's mean luminance differs from the sky's by ≥ .12;
- (3) a grayscale copy keeps (1) and (2).
- Also check: `__MP_ROCKS().ready` within 6 s on 4× CPU.

---

## A4. Hit, crack, split and burst. Size M

**For the owner.** When your guns hit a meteor, you see it: a white flash, a little shove, sparks, then glowing cracks that grow with each hit. When it breaks, it breaks like *its* material. Stone crumbles into chunks and dust. Iron throws bright sparks. Ice shatters into glitter. Crystal snaps into clean shards. Magma splashes glowing blobs. A Silence rock pulls inward, then releases little teal lights: light coming back.

**Generic interface** (the Weapons Designer's code calls these, nothing else):
```js
rockHit(a, t, dirX, dirY, dmgFrac)   // dmgFrac = 1 - hp/maxHp after the hit (0..1)
rockKill(a, t, power, dirX, dirY)    // replaces shatter() for every cause (guns, nova, crew)
rockSplit(a, t, kids)                // X5 splitters and big rocks the gun system splits: kids = child items
```

**Hit (not killed):**
- **Flash:** for 3 frames, draw the same frame again with `lighter` at alpha .55, .35, .15.
- **Shove:** offset the draw position by 1.5 units along the bullet direction, easing back over 80 ms. Display only.
- **Sparks:** 5 `glowSprite` particles in the family spark color, plus 1 white. Cone ±40° around the reflected bullet direction, speed 1.5–3, life 12–18.
- **Puff:** Stone and Iron add 1 cached dust puff (24 px soft `#8d93bf`, alpha .35, 20 frames).
- **Cracks:**
  - `dmgFrac > 0` draws crack stage 1; `> .5` draws stage 2.
  - Each family has 2 crack sprites of 64×64, made once: 3 random-walk lines from near the center, width 1.6, in the family crack color, over a 1 px dark under-stroke.
  - Draw at size × .8 with `lighter`, rotated by `it.id * 1.7 + t * spinRate * .35` so it turns with the rock.
  - Stage 2 also pulses the crack alpha .7–1 at 4 Hz (Calm: steady .85).
- **Spark colors:**

| Family | Spark | Crack |
|---|---|---|
| Stone | `#ffb35c` | `#ff7a3d` |
| Iron | `#ffffff` / `#ffcc4d`* | `#ff7a3d` |
| Frost | `#bfe6ff` | `#eef0ff` |
| Prism | `#c58bff` | `#c58bff` |
| Magma | `#ff7a3d` | `#ffd696` |
| Hollow | `#ff4f62` | `#ff4f62` |

\* Gold sparks on iron are physical metal sparks, so they live at most 10 frames and smaller than 3 px. Stars own gold, so keep these tiny.

**Kill (fragments):**
- Replace pie wedges with **irregular shards**.
  - Per family, precompute once: `n` shards = 6 (r ≤ 16) or 8 (r > 16).
  - Cut lines run from an off-center point (`± .2R`) to the rim at jittered angles, each with one kink (`± .15R` at mid-length).
  - Store them as clip polygons. `drawChunks` clips with the polygon instead of `arc`.
  - Shards get the edge glow on their **cut** edges only (today's stroke).
- **Light:** one `glowSprite` flash at 2.2r (the art cap), alpha .8, ×.8 per frame.
- **Shake:** 0 for small rocks, 2 for r > 16, 4 for iron heavies. All under the close-call cap of 3, except heavies, which match "hit" pacing. Calm ×.2.
- **No hit-stop** (ART-DIRECTION 1.5: nothing else freezes).
- **Per family:**

| Family | Shards | Extras |
|---|---|---|
| Stone | 6–8 | 8 embers + 2 dust puffs |
| Iron | 4 (slower, ×.7 speed) | 14 line sparks (2 px streaks, life 14) |
| Frost | 8–10 thin | 12 glitter particles (white, twinkle) + a steam puff |
| Prism | 5 straight-cut (no kink) | 10 triangle particles (`tri: true`) in `--void` |
| Magma | 4 | 6 lava blobs (`glowSprite("#ff7a3d")` with gravity .08) + 2 smoke puffs |
| Hollow | none at first | **implode**: for 6 frames scale the sprite .8 → .55 and darken (draw a dark halo on top). Then a teal flash and 6 `--tide` light motes drifting up for 40 frames. No shards |

**Split** (X5 splitters, or the gun system splitting big rocks): the parent plays its stage-2 crack pulse for its last 30 ticks. At the split, it uses the Prism burst at half size. Each child starts with crack stage 1 fading out over 20 frames.

**Budgets:** chunks ≤ 40 (today's cap is 56; lower it). When chunks > 30, a new kill makes 3 shards. Particles per kill ≤ 16. The global ≤ 300 cap still holds.

**Cost:** about +2.5 KB. 1 extra drawImage per damaged rock. Crack sprites: 12 × 64² × 4 = 0.2 MB.

**Where:** new functions next to `shatter` (which becomes `rockKill`'s Stone path), `drawChunks`, `drawMeteor` (flash, shove, cracks), and `rocks` map state (`hitT`, `dmg`).

**Test:** a test-only `__MP_ART.rockFx(family, stage)` stages a rock at center:
- screenshots of hit frame 1, stage 1, stage 2, and kill at frames 3, 10 and 25 for each family → `out/art_rockfx.png` (a 6×6 grid);
- chunks never exceed 40 after 20 kills in 1 s;
- frame JS p95 stays inside the budget with 20 kills in 1 s.

---

## A5. The Silence: a crescent mothership that grows. Size M

![The Silence](art/silence.svg)

**For the owner.** The boss becomes a dark crescent, like a hole bitten out of the sky, with one bright red core in the gap. The core is the thing you're told to break. Each husk is a more complete version of the same body, so the story builds:
- **Husk I** is a broken shell with one arm.
- **Husk II** is the full crescent with spines.
- **Husk III** has a slowly turning crown.
- **The True Form** is an eclipse wider than the screen.

Every core you catch knocks off an armor plate, and teal light leaks through the cracks. It is never gory or scary-faced: no eyes, mouths or teeth, just shape and light.

**Spec:**
- **Body sprite:** baked once per husk with canvas 2D when the boss warning starts (`b.t0 - BOSS_WARN`), or on calm screens. It is 260×110 units at k 2 (520×220 px, 0.46 MB). Only the current husk is kept.
  - Crescent: outer half-ellipse rx 120, ry 52. Minus an inner half-ellipse rx 76, ry 30, shifted down 14.
  - Fill `#0b0a14` with a vertical gradient (made once) to `#1b1530` at the top.
  - Top rim: 1.5 px `--hurt` at alpha .8, plus a 4 px `rgba(4,5,13,.8)` outer dark edge (hazard rule).
  - Plate lines: 9 radial strokes `rgba(141,147,191,.18)`.
- **Husk differences:**
  - **I:** cut the left 60 units with a jagged 7-point edge. Dim the core 30%.
  - **II:** add 5 spines (triangles 10 wide, 14 tall) along the arc.
  - **III:** add a crown of 6 arc segments at R + 16, 4 px `#5a628f`, cached as one sprite and rotated `t * .004`.
  - **True Form:** body scale 1.35 (span about 324 of 360), plus a corona ring sprite (`--void` → `--hurt`, alpha .5) that breathes ±3% at .3 Hz (Calm: still).
- **Core:** the cached glow sprite (white → `#ff8a96` → `--hurt`) at (0, +14). Radius 18 (24 for True Form), pulse ±15%.
- **Ports:** 2 arm-tip emitters at (±100, +20). Each glows `--hurt` for the 12 ticks before a bullet with `s.t` in `(t, t + 12]` spawns on its side. Read this from `b.bullets`; it is display only. **This telegraphs the attack.**
- **Damage:** HP 5 → 5 armor plate sprites (40×22, cached) along the arc. Each caught core pops one plate:
  - it falls with `vy` 1.2, rotates ±.03/tick, has an ember edge glow and lasts 40 frames;
  - the base sprite shows a dark socket there;
  - teal hairline cracks are cached per HP: `hpLost × 2` polylines `--tide` alpha .55. This is "light leaking back in".
- **Hit flash:** the existing `bossFlash`. Redraw the body with `lighter` at `bossFlash / 12 * .6`.
- **Kill:** draw the body twice with left and right clip halves. The halves drift apart at ±1.2 and down at .8, rotating ±.02/tick for 40 frames, then the existing light wash (`lightBack`).
- **Entrance:** `drawEntranceBack`'s ellipse saucer becomes the same body sprite, filled dark with the red rim, sliding in.
- **Placement:** center at y 104, so the body spans y 58–150, below the HUD band (54). Bullets draw **above** the body.
  - Dependency: during a boss window, the radio window must sit at the bottom or shrink to one line (ART-DIRECTION 1.8: no toasts in the top lane in a boss fight). Bolt's "Ouch!" covered the husk in our screenshot `boss1.png`.

**Frame cost:** body 1 + plates ≤ 5 + core 1 + ports 2 + crown 1 = at most 10 drawImage calls and **0 gradients** (today about 6 gradients plus `shadowBlur 20` per frame).

**Cost:** about +4.5 KB new, about −2.5 KB from deleting the saucer drawing. Net about +2 KB.

**Where:** `drawMothership` (rewrite), `drawEntranceBack` (silhouette), and a new `huskArt(idx)` builder next to `escSprites`.

**Test:**
- Fast-forward to 1:03 (Husk I), 2:33 (Husk II), and a Level 30 and Level 40 finale with god mode → `out/art_husk_{1..4}.png`.
- At HP 5, 3 and 1, the body pixels must not cover any bullet's center (sample the pixel at each bullet).
- Silhouette check: the body's dark alpha bounding box is ≥ 220 units wide for Husks I–III and ≥ 300 for the True Form.

---

## A6. Weapon visual hooks. Size M (shared with the Weapons Designer)

**For the owner.** As you upgrade your guns, your ship visibly changes: small barrels at first, then glowing gun pods, then big twin pods with cooling fins. Shots flash at the barrels, and your bullets are always a cool cyan-white. Enemy fire is always red, so you can never confuse the two.

**The contract** (what the art side provides; the weapons code decides firing, damage and rates):
```js
SHIP3D.mounts(model, tier)          // → [[x, y, z], ...] model-space muzzle points for that tier (from MOUNT)
SHIP3D.muzzle(model, tier, roll, S) // → screen offsets of those points for the current bank (for bullet spawns)
fxMuzzle(x, y, tier)                // 3-frame flash sprite
fxBolt(ctx, b, tier)                // draw one player bullet
fxSpark(x, y, dirX, dirY, col)      // generic hit sparks (A4 uses it too)
```

**Mount points by ship** (left side; mirrored):

| Ship | Tier 1 | + Tier 2 | + Tier 3 |
|---|---|---|---|
| Comet | wing roots (.2, .12, .12) | mid-wing (.6, −.3, .04) | underwing pods (.42, −.2, −.03) |
| Ember | canard roots (.1, .32, .08) | wingtips (.54, −.72, 0) | (.3, −.45, −.02) |
| Aurora | blade roots (.14, .05, .1) | mid-blade (.48, −.15, .03) | (.1, .4, .08) |
| Nebula | pod fronts (.54, .36, .08) | nose corners (.2, .55, .1) | pod sides (.68, −.1, 0) |
| Halo | ring sides (.71, −.08, .09) | ring front (.5, .48, .08) | ring rear (.5, −.6, .08) |
| Void | (.19, .2, .1) | wingtips (.72, .04, 0) | (.45, −.15, −.02) |
| Phantom | inner wing (.3, .05, .06) | (.62, −.3, .03) | (.18, .4, .08) |
| Lantern / Talon / Dawn | petal roots / boom noses / hull noses | see A9 | |

**Gun pod meshes** (added to the ship's mesh by tier, so the cache key gets `|g` + tier):
- **T1:** one barrel per mount: a box .035 × .16 × .035, `metal`.
- **T2:** a hexagonal pod (`pod` r .05, length .26, `dark`) with an `emit` ring .02 wide at the muzzle, in the bolt color.
- **T3:** twin barrels per pod, plus 2 small heat fins (`fin` h .07, `trim`), plus an `emit` side strip.

Each tier adds about 20–40 triangles per mount. Up to 3 tiers × 2 extra keys per ship in the cache are fine at the 140 cap.

**Bolt look:** player fire is always cool. Add **one** new token to ART-DIRECTION 1.1: `--bolt #7cf3ff` (player shots only). The bolt's core is `#ffffff`. It is never red, orange or gold, so it never reads as danger or reward.

| Tier | Shape (cached sprite, `lighter`) | Size (units) |
|---|---|---|
| T1 | capsule, white core 1 wide, `--bolt` halo | 3 × 10 |
| T2 | longer capsule + a faint 6-unit tail | 4 × 14 |
| T3 | capsule + `--tide` outer halo + a 2-frame twinkle at spawn | 5 × 16 |

**Muzzle flash:** a cached 4-point star (long axis vertical, 8 × 14 units, white → `--bolt`) plus a 10-unit glow. It lives 3 frames (alpha 1, .6, .25) at the firing mount, alternating left and right per shot. Calm: alpha × .6.

**Hit sparks** (generic): `fxSpark` = 4 `glowSprite` dots (the given color + white), life 10–16, plus a 2-frame white ring (r 2 → 8, width 1.5). Boss plates use teal sparks.

**Budgets:** player bolts ≤ 40 on screen. Bolts draw in one `lighter` pass after meteors and before the HUD. No per-bolt gradients or `shadowBlur`.

**Cost:** about +2.5 KB (art side only).

**Where:** `makeShip3D` (MOUNT, pod parts, `mounts`/`muzzle`), and FX helpers next to `glowSprite`.

**Test:**
- With tier 1, 2 and 3 equipped, take a hangar close-up and a mid-fire frame for every ship → `out/art_guns.png` (rows = ships, columns = tiers).
- Each muzzle flash sits within 2 px of its mount's projection at roll 0 and ±.5.
- Bolt pixels contain no hue in the red band (330°–20°) or the gold band (35°–60°).

---

## A7. Ship damage states. Size S

**For the owner.** Your ship shows how hurt it is. After the first hit it has scorch marks. At its last shield it is cracked, glowing hot in the cracks, throwing sparks, and one engine sputters. You *feel* that you are one hit from the end, without looking at the HUD.

**Spec** (stage = `me.lives` vs `cfg.lives`):
- **Full:** clean.
- **Lost ≥ 1 but more than 1 left: scorched.** Shader `uDmg = 1`: darken by 45% where `vn(vM * 5) > .62` on hull and trim materials.
- **1 shield left: cracked** (`uDmg = 2`). Scorch, plus cracks where `abs(vn(vM * 14) - .5) < .025`, shown as `--ember` emissive (unlit) on hull, trim and fin.
- **Cache:** the key gets `|d` + stage. It warms the current roll ±2 steps on the frame the stage changes, then the rest lazily.
- **Runtime at 1 shield** (High):
  - every 9 frames, 2 spark particles (`#ffb35c`, `#ffffff`) at a random `TIPS` or `GLINT` point, falling;
  - every 14 frames, a cached smoke puff (24 px `#5a628f`, alpha .35) rising behind;
  - the nav light on the left side flickers;
  - one random nozzle's flame length × (.55–1) from the jitter table.
  - Calm: cracks only, no flicker or sputter.
- **Taking a hit:**
  - the hull flashes white for 2 frames (a `lighter` redraw at .6);
  - the shield bubble breaks into 8 cached hex shards (`#5aa9ff`, the shield token) flying out at 3 units/frame for 18 frames;
  - shake and hit-stop stay as in ART-DIRECTION.
- **Death:** ART-DIRECTION item 3's (c) "cut the ship into 4 hull shards" now cuts the **damaged** hull image, so the cracks carry into the explosion.
- **Phantom's Phase Shift:** while phased, draw the hull as 3 horizontal slices offset ±1.5 units, alpha .5, tinted `--tide` (`source-atop` on a reusable scratch canvas).

**Cost:** about +1.3 KB, plus one extra cached image set while damaged.

**Where:** `GL_FS` (`uDmg`), `glHull`/`warm` (key), `drawShip` (sparks, smoke), the hit handler.

**Test:** with god mode off, take a close-up at 3, 2 and 1 shields and on the hit frame for Comet and Nebula → `out/art_damage.png`. The red-orange pixel count at 1 shield must be > 3× the count at full shields.

---

## A8. Hangar showcase. Size S

**For the owner.** The Hangar opens with your ship big and slowly turning under a spotlight, with its paint and current gun pods. It is what a store screenshot should show. The list below stays for buying and equipping.

**Spec:**
- A 300×170 canvas at the top of the Ships tab (`renderHangar`).
- Ship at scale 2.6. Add a `yaw` (rotation about z) uniform to `GL_VS` used only here, so the ship turns ±.6 rad at .15 Hz. Combine it with a roll of `.3 * sin`.
- It is rendered live every frame on the menu (1 render, about 300 tris, no cache, so no cache churn).
- Background: the current theme sky, plus a soft floor ellipse (`bloomSprite` of the body color, alpha .3) and a top-left key light streak.
- Tapping a ship card swaps the model with a 220 ms crossfade.
- **Store-shot pose:** `?shot=hangar` (dev only, ignored in the store apps) freezes yaw at −.35, roll −.25, with thrust on.

**Cost:** about +1.5 KB, menu only.

**Test:** screenshot `#hangar` at 390×844 for every ship → `out/art_hangar_{id}.png`. The ship's alpha bounding box is ≥ 150 px wide at DPR 2.

---

## A9. Three new earned ships. Size M (touches `CR.SKINS`)

Following ECONOMY-PLAN's guardrails, these ships are **earned through play only, never sold**. Their paints and finishes follow the normal paint rules. Stats and abilities are proposals for the game designer to balance; the art works without the abilities.

| Ship | Role | Proposed stats | How it's earned | Look |
|---|---|---|---|---|
| **Lantern** | collector | speed 14, hit 13, lives 3. Ability "Lamp": catches stars from 3 units farther | Clear Level 10 (Husk I). Command gives you a Lantern: "Carry the light." | A short hull with 4 petal wings (front petals swept forward, rear swept back). A glowing lamp disc on its back (`emit` hexagon r .1 at (0, −.05, .24)) that pulses brighter for 10 frames on every star. Body `#eef0ff`, flame `#4fe0cf`. Mounts: petal roots |
| **Talon** | chain racer | speed 16, hit 12, lives 3. Ability "Slipstream": close-call chains (X4) last 1 s longer | Clear Level 30. Kestrel joins and hands you her spare racer | Twin booms (`pod` x .4, y .62…−.8, r .07) joined by a forward-swept wing to a short central pod. `--tide`-ish cyan strips along both booms. Body `#ff3ea5`, flame `#3ef0ff`. Mounts: boom noses |
| **Dawn** | flagship | speed 13, **hit 14**, **lives 5** | Beat the True Form (Level 40) **and** reach pilot rank 20 | Twin long hulls (`loft` with x0 .37), joined by 2 glowing "light bridges" (`emit` bars at y .05 and −.15). Outboard swept wings, 4 engines. Body `#9ad8ff`, flame `#eef0ff`. Mounts: hull noses, then wing roots, then outboard pods |

Outlines (left half) are in `art/ships.svg` (built by `mksvg.py` from the same numbers).
- **Mk II paints** (ECONOMY-PLAN mastery): Lantern `#fff1c2/#4fe0cf`, Talon `#c03ea5/#7cf3ff`, Dawn `#eef0ff/#5aa9ff`.
- The ART-DIRECTION token check is needed for `#9ad8ff` and `#c03ea5`. Both already exist as paint or Mk II colors.

**Cost:** about +2.5 KB (meshes about 1.5 KB, Hangar unlock lines, `SKINS` rows, abilities in CR).

**Test:**
- A1's IoU check includes all 10 ships.
- The rules tests (`rules_test.js`) cover each ability and that `loadoutCfg` is deterministic.
- Hangar: locked cards show "Clear Level 10" or "Clear Level 30" or "Beat the True Form" and never a price.

---

## A10. Paints v2: trim, finishes, two fixes. Size S

**For the owner.** Paints look richer: a main color, a darker trim color on armor bands and edges, and the engine color in the glowing strips. Two legendary paints are fixed. Prismatic stops dropping to the cheap fallback hull. Black Hole stops vanishing.

**Spec:**
- **Trim:** `shipLook()` returns `{ body, flame, trim }`. `trim` is the paint's own `trim` field if present. Otherwise mix(body, `#070a1a`, .55), plus 10° of hue toward the flame color, quantized like body.
- **Finishes** (ECONOMY-PLAN item 4): pass `o.shine` as uniform `uShine`:
  - Chrome: `uShine 2`, body `#c9d1e8`, env × 1.6.
  - Gold: `uShine 2`, `#ffd23e`.
  - Holo: hue cycles using the Prismatic fix below.
  - The shader multiplies `sp` and the env term by `uShine` on hull and trim.
- **Prismatic fix:** quantize the hue to 12 steps (30° each) and use the GPU cache. The color holds for about 0.5 s per step, then crossfades over 6 frames (2 drawImage calls). It warms only the current roll ±3 steps per hue. The LRU at 140 absorbs it.
- **Black Hole fix:** any body with luminance < .12 gets fresnel rim × 2.2 in `--void` and its glow strips at full strength, so the silhouette survives on dark skies.
- **Paint preview in Shop:** the swatch becomes `SHIP3D.icon(paint.body, paint.flame, model)` on a dark tile (ART-DIRECTION 12).

**Cost:** about +0.9 KB.

**Test:** close-ups of Comet in all 12 paints plus the 3 finishes → `out/art_paints.png`.
- Prismatic: `__MP_SHIP().renders` stops growing after 12 hue steps × warmed rolls.
- Black Hole: the silhouette edge contrast against `--space` is ≥ .15 luminance.

---

## A11. Ghost and wingmen as holograms. Size S

**For the owner.** The best-run ghost and the crew wingmen look like projections, not real ships, so your own ship is always the most solid thing on screen.

**Spec:**
- **Ghost:** the player's ghost model at scale .85, alpha .22.
  - Rendered once per bank step into a cached "holo" image: the hull image drawn with `source-atop` into `--void` `#c58bff` at .7 (ART-DIRECTION reserves void for the ghost), plus 1 px scanlines every 3 px (pattern made once).
  - No flame sprite, only a small `glowSprite` at each nozzle. Flag 10 px below at alpha .6.
- **Crew wingmen:** keep `crewSprite`. Give each crew member's ship a distinct model: Kestrel uses the Talon mesh, Nova the Lantern, and Vega the Comet. Apply the same holo treatment at alpha .55.

**Cost:** about +0.6 KB. It removes the ghost's per-frame gradients.

**Test:** `play_*.png` at 0:09 — the ghost's mean alpha-weighted luminance is < 40% of the player ship's.

---

## A12. Canvas fallback and Low graphics. Size S

**For the owner.** Players on older phones, or with Low graphics, still get the new shapes, and the game runs as fast as before.

**Spec:**
- The canvas hull draws the same generated faces (they're plain `{ pts, mat }`), so the shapes come for free.
- Each `(model, color, bank step, size, dmg)` is painted **once** into a sprite and kept in the same LRU as the GPU images. Low then costs 1 drawImage per ship instead of 120–260 polygon fills.
- `emit` faces fill with the flame color at full brightness, and `trim` with the trim color.
- Low graphics:
  - flames are 1 sprite per nozzle (no shock diamonds);
  - no glints;
  - no ribbon trails;
  - meteors use 16 frames at 96 px;
  - crack overlays stay (they are gameplay information);
  - no debris dust;
  - shards ≤ 4 per kill.

**Cost:** about +0.5 KB.

**Test:** `setGL(false)` (Low) screenshots of all ships → `out/art_ships_canvas.png`. The A1 IoU check passes on these too. Frame JS p95 in Low stays ≤ the v71 value + 0.5 ms.

---

## Performance summary

| | Today (v71) | After A1–A12 |
|---|---|---|
| Ship triangles | 30–84 | 120–260 (+20–40 per gun mount), all baked |
| Ship draws per frame | 1 hull + about 8 new gradients + several fills | 1 hull + 10–14 cached sprite draws, **0 gradients** |
| Ship image cache | ≤ 140 × up to 256² | same cap. Damage and gun tiers add keys, and LRU handles it |
| Rock sprites | 6 sets × 24 × 128² = 9.4 MB in 144 canvases | 7 sets = 11.0 MB in 7 atlas canvases |
| Boss | about 6 gradients + `shadowBlur 20` per frame | ≤ 10 drawImage calls, 0 gradients, one 0.46 MB sprite |
| Debris | chunks ≤ 56 | chunks ≤ 40, ≤ 16 particles per kill |
| Shaders | `GL_FS` 7 materials, `ROCK_FS` 1 look | +2 materials, damage, shine. `ROCK_FS` +family uniforms. Same cost class: one pass, no loops |
| File | 456.2 KB | about 481 KB (69% of 700) |

All baked work runs in idle slices (`warm`, `buildStep`) as today, so no new hitches during play. Frame JS budgets in `budgets.json` stay as they are. Every item must pass `frames()` in `browser_test.py` unchanged.

---

## Suggested build order (one item per round)

1. **A2** Engines and lights: small, a performance win, and it sets up the sprite helpers the rest uses.
2. **A1** Ship bodies: the biggest visual change.
3. **A10** Paints v2: trim is needed for A1's materials to look finished. Prismatic and Black Hole fixes.
4. **A6** Weapon hooks. Land it in the **same round** as the Weapons Designer's first gun build. If guns ship earlier, move A6 and A4 up.
5. **A4** Hit, crack, split, burst. With or right after the guns.
6. **A3** Meteor families. With X5 (heavies and splitters) if possible, so the new rocks get their look on day one.
7. **A7** Ship damage states.
8. **A5** The Silence mothership. Fix the radio window placement during bosses in the same round.
9. **A8** Hangar showcase, then take new store screenshots.
10. **A11** Ghost and wingmen holograms.
11. **A12** Canvas fallback parity and the Low graphics pass.
12. **A9** Three new earned ships (after the game designer signs off their stats and abilities).

## Rules every item must keep

- All colors come from the ART-DIRECTION token table. This plan adds `--bolt #7cf3ff` (player shots) and names the nav-light colors (`#ff4f5a`, `#3dff8c`) as tokens.
- Hazards keep a dark rim and warm heat. Player fire stays cool. Enemy fire stays red. Gold is only for rewards.
- No per-frame gradients or `shadowBlur` in loops. Everything glowy is a cached sprite.
- Original designs only: no ship, creature or name taken from any film, game or franchise. The Silence has no face, eyes or teeth. Destruction is rock and metal, never creatures.
- New ships are earned. Real money buys only paints, finishes and effects (looks only).
- Each item adds its screenshots to `tools/test/art_shots.py` and keeps `run_all.py` green.
