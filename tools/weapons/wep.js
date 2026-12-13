/* Weapons prototype for Meteor Pilot. Wraps the REAL window.CR (loaded from index.html) without editing it.
   All weapon state lives on the runner (r.wp), all randomness is none (weapons are deterministic geometry),
   so replays stay exact. stepW() = CR.step() + one weapon tick. */
"use strict";
const G = require("/home/claude/meteor-pilot/tools/test/lib/game.js");

/* ---- weapon line (prototype numbers; dmg in "pulse units": a small rock is 1, mid 2, big 3) ---- */
const WEAPONS = {
  none:   null,
  pulse:  { name: "Spark Pulse",   every: 12, speed: 10, range: 300, dmg: 1, pattern: [[0, 0]], heat: 7 },
  twin:   { name: "Twin Rails",    every: 18, speed: 12, range: 320, dmg: 1, pattern: [[-9, 0], [9, 0]], heat: 11 },
  fan:    { name: "Starfan",       every: 27, speed: 10, range: 200, dmg: 1, pattern: [[0, -0.21], [0, 0], [0, 0.21]], heat: 12 },
  lance:  { name: "Lumen Lance",   every: 40, speed: 20, range: 420, dmg: 4, pattern: [[0, 0]], pierce: 9, w: 5, heat: 14 },
  seeker: { name: "Seeker Swarm",  every: 40, speed: 6.5, range: 340, dmg: 1, pattern: [[-10, -0.5], [10, 0.5]], home: 0.11, heat: 13 },
  arc:    { name: "Arc Weaver",    every: 50, arc: { reach: 140, hops: 2, hop: 90, dmg: 2, hopDmg: 1 }, heat: 15 },
  prism:  { name: "Prism Ricochet",every: 22, speed: 11, range: 520, dmg: 1, pattern: [[0, 0]], bounce: 2, heat: 10 },
  dawn:   { name: "Dawnbreaker",   every: 60, speed: 9, range: 300, dmg: 2, pattern: [[0, 0]], wave: 26, pierce: 3, eraseShots: true, heat: 16 }
};
/* rock hp by size: r 11-14 -> 1, 14-19 -> 2, 19+ -> 3 (heavies 6). Gate walls and comets are armored (bullets ping off). */
let HP_T = [14, 19, 1, 2, 3];
const hpOf = it => it.rubble ? 1 : it.r < HP_T[0] ? HP_T[2] : it.r < HP_T[1] ? HP_T[3] : HP_T[4];

function makeW(CR, P) {
  P = Object.assign({ weapon: "pulse", mk: 1, heatMax: 100, cool: 0.9, vent: 90, ventTo: 35, nearCool: 30, killPts: 5, armorGates: true,
    lane: true, plateHp: 10, plateMode: "direct", bossRange: true, bossShoot: true, dmgMul: 1, rateMul: 1 }, P || {});
  const { W, H, TPS } = CR;
  if (P.hp) HP_T = P.hp;
  const WD = P.weapon === "none" ? null : Object.assign({}, WEAPONS[P.weapon]);
  if (WD) {
    /* Mk levels (flat model): rate x[1, 1.12, 1.12, 1.25, 1.25]; Mk3 +60 px range (arc: +40 reach); Mk5 every 4th shot overcharged (x2 dmg) */
    const RATE = [1, 1, 1.12, 1.12, 1.25, 1.25][P.mk] * P.rateMul;
    WD.every = Math.round(WD.every / RATE);
    if (P.mk >= 3) { if (WD.arc) WD.arc = Object.assign({}, WD.arc, { reach: WD.arc.reach + 40 }); else WD.range += 60; }
    WD.over = P.mk >= 5 ? 4 : 0;
    WD.dmg = (WD.dmg || 1) * P.dmgMul;
  }
  function init(r) {
    r.wp = { cd: 20, heat: 0, vent: 0, shots: [], dmg: new Map(), kills: 0, killPts: 0, shotsFired: 0, hitsRock: 0, armorPings: 0, plate: [], bcores: [], bossDmg: 0, erased: 0, vents: 0, lastNear: 0 };
  }
  function bossNow(world, r) {
    if (!world.bosses) return null;
    for (let i = 0; i < world.bosses.length; i++) { const b = world.bosses[i]; if (r.t >= b.t0 + 100 && r.t < b.t0 + b.dur - 60 && r.bossKill[i] == null) return { b, i, p: CR.bossPos(b, r.t) }; }
    return null;
  }
  function damageRock(r, ev, a, dmg) {
    const it = a.it;
    if (P.armorGates && (it.gate >= 0 || it.streak)) { r.wp.armorPings++; return false; }
    const got = (r.wp.dmg.get(it.id) || 0) + dmg; r.wp.hitsRock++;
    const hp = it.heavy ? 6 : hpOf(it);
    if (got >= hp) {
      r.smashed.add(it.id); r.wp.kills++; const pts = P.killPts * hp; r.bonus += pts; r.wp.killPts += pts;
      ev.push({ type: "kill", x: a.x, y: a.y, pts, hp });
      return true;
    }
    r.wp.dmg.set(it.id, got); ev.push({ type: "chip", x: a.x, y: a.y, left: hp - got });
    return false;
  }
  function hitBoss(world, r, ev, bn, dmg) {
    const k = bn.i; r.wp.bossDmg += dmg;
    r.wp.pl = r.wp.pl || []; if (P.plateCap && (r.wp.pl[k] || 0) >= P.plateCap) return;
    r.wp.plate[k] = (r.wp.plate[k] || 0) + dmg;
    if (r.wp.plate[k] >= P.plateHp * (1 + 0.25 * bn.b.lvl)) { r.wp.pl[k] = (r.wp.pl[k] || 0) + 1; /* a plate breaks: a bonus core drops right away */
      r.wp.plate[k] = 0; ev.push({ type: "plate", x: bn.p.x, y: bn.p.y });
      if (P.plateMode === "drop") r.wp.bcores.push({ i: k, x: bn.p.x, y: bn.p.y + 24, t: r.t });
      else { /* a broken plate counts as one core */
        const b = world.bosses[k], hp = (r.bossHp[k] == null ? b.hp : r.bossHp[k]) - 1; r.bossHp[k] = hp; r.wp.plates = (r.wp.plates || 0) + 1;
        if (hp <= 0) { r.bossKill[k] = r.t; r.bossesDown++; const clean = !r.bossHurt[k], p2 = (300 + 200 * b.lvl) * (clean ? 2 : 1); r.bonus += p2; ev.push({ type: "bossDown", i: k, pts: p2 }); }
      }
    }
  }
  /* one weapon tick, after CR.step (positions at r.t) */
  function tick(world, r, ev) {
    if (!r.wp) init(r);
    const s = r.wp;
    if (!r.alive || !WD) return;
    /* close calls vent heat */
    if (r.near !== s.lastNear) { s.heat = Math.max(0, s.heat - P.nearCool * (r.near - s.lastNear)); s.lastNear = r.near; }
    const list = CR.active(world, r.t).filter(a => a.it.kind === "rock" && !r.smashed.has(a.it.id) && a.y > -10);
    const bn = P.bossShoot ? bossNow(world, r) : null;
    /* fire */
    if (s.vent > 0) { s.vent--; if (s.vent === 0) s.heat = P.ventTo; }
    else s.heat = Math.max(0, s.heat - P.cool);
    if (s.cd > 0) s.cd--;
    if (s.cd === 0 && s.vent === 0) {
      /* lane rule: only fire when something shootable is ahead within range (less noise, honest heat) */
      const reach = WD.arc ? WD.arc.reach : WD.range;
      const target = !P.lane || bn || list.some(a => r.y - a.y > 0 && r.y - a.y < reach && Math.abs(a.x - r.x) < (WD.arc ? reach : WD.home ? 120 : WD.wave ? 60 : 50 + (WD.pattern ? 30 * (WD.pattern.length - 1) : 0)));
      if (target) {
        s.cd = WD.every; s.heat += WD.heat; s.shotsFired++; const oc = WD.over && s.shotsFired % WD.over === 0 ? 2 : 1;
        if (P.heatMax && s.heat >= P.heatMax) { s.vent = P.vent; s.vents++; ev.push({ type: "vent" }); }
        if (WD.arc) {
          /* hitscan chain from the ship */
          let from = { x: r.x, y: r.y - 14 }, dmg = WD.arc.dmg * oc, reachA = WD.arc.reach; const done = new Set();
          for (let h = 0; h <= WD.arc.hops; h++) {
            let best = null, bd = Infinity;
            for (const a of list) { if (done.has(a.it.id) || r.smashed.has(a.it.id) || a.y > r.y) continue; if (P.armorGates && (a.it.gate >= 0 || a.it.streak)) continue; const d = Math.hypot(a.x - from.x, a.y - from.y); if (d < reachA && d < bd) { bd = d; best = a; } }
            if (!best) { if (h === 0 && bn && Math.abs(bn.p.x - r.x) < 90) hitBoss(world, r, ev, bn, dmg); break; }
            done.add(best.it.id); damageRock(r, ev, best, dmg); from = best; dmg = WD.arc.hopDmg; reachA = WD.arc.hop;
          }
        } else for (const [ox, ang] of WD.pattern) s.shots.push({ x: r.x + ox, y: r.y - 16, vx: Math.sin(ang) * WD.speed, vy: -Math.cos(ang) * WD.speed, life: Math.round((bn && P.bossRange ? 600 : WD.range) / WD.speed), dmg: WD.dmg * oc, pierce: WD.pierce || 0, bounce: WD.bounce || 0, hitIds: new Set(), w: WD.wave || WD.w || 3 });
      }
    }
    /* move + collide */
    const keep = [];
    for (const b of s.shots) {
      if (WD.home) { /* steer toward the nearest rock above */
        let best = null, bd = 200; for (const a of list) { if (a.y > b.y || r.smashed.has(a.it.id) || (P.armorGates && (a.it.gate >= 0 || a.it.streak))) continue; const d = Math.hypot(a.x - b.x, a.y - b.y); if (d < bd) { bd = d; best = a; } }
        if (!best && bn) best = { x: bn.p.x, y: bn.p.y + 5 };
        if (best) { const sp = WD.speed, dx = best.x - b.x, dy = best.y - b.y, dd = Math.hypot(dx, dy) || 1; b.vx += (dx / dd * sp - b.vx) * WD.home; b.vy += (dy / dd * sp - b.vy) * WD.home; const m = Math.hypot(b.vx, b.vy) || 1; b.vx *= sp / m; b.vy *= sp / m; }
      }
      b.x += b.vx; b.y += b.vy; b.life--;
      if (b.x < 4 || b.x > W - 4) { if (b.bounce > 0 && WD.bounce) { b.vx = -b.vx; b.bounce--; } else b.life = 0; }
      let dead = b.life <= 0 || b.y < -20;
      if (!dead) for (const a of list) {
        if (r.smashed.has(a.it.id) || b.hitIds.has(a.it.id)) continue;
        if (Math.abs(a.x - b.x) > a.it.r + b.w || Math.abs(a.y - b.y) > a.it.r + 6) continue;
        b.hitIds.add(a.it.id);
        const killed = damageRock(r, ev, a, b.dmg);
        if (WD.bounce && b.bounce > 0) { /* ricochet to the nearest other rock */
          let best = null, bd = 220; for (const c of list) { if (c === a || r.smashed.has(c.it.id) || b.hitIds.has(c.it.id)) continue; const d = Math.hypot(c.x - b.x, c.y - b.y); if (d < bd) { bd = d; best = c; } }
          if (best) { const dx = best.x - b.x, dy = best.y - b.y, dd = Math.hypot(dx, dy) || 1, sp = Math.hypot(b.vx, b.vy); b.vx = dx / dd * sp; b.vy = dy / dd * sp; b.bounce--; b.life = Math.max(b.life, 30); continue; }
        }
        if (b.pierce > 0) { b.pierce--; continue; }
        dead = true; break;
      }
      if (!dead && bn && Math.abs(b.x - bn.p.x) < 68 + b.w && Math.abs(b.y - (bn.p.y + 5)) < 20) { hitBoss(world, r, ev, bn, b.dmg); dead = true; }
      if (!dead && WD.eraseShots && bn) { /* Dawnbreaker dissolves Silence bullets it touches */
        for (const a of CR.bossActive(world, r, r.t).shots) { if (Math.abs(a.x - b.x) < b.w + a.r && Math.abs(a.y - b.y) < 8 + a.r) { r.wp.erased = (r.wp.erased || 0) + 1; a.s.__e = a.s.__e || new Set(); } }
      }
      if (!dead) keep.push(b);
    }
    s.shots = keep; if (keep.length > (s.maxShots || 0)) s.maxShots = keep.length;
    /* bonus cores from broken plates fall and are caught like normal cores */
    if (s.bcores.length) {
      const nb = [];
      for (const c of s.bcores) {
        const y = c.y + 1.9 * (r.t - c.t);
        if (y > H + 20 || r.bossKill[c.i] != null) continue;
        const reach = r.magnet > 0 ? 95 : 11 + r.cfg.hit + 6;
        if (Math.hypot(c.x - r.x, y - r.y) < reach) {
          const b = world.bosses[c.i]; r.coreCount++;
          const hp = (r.bossHp[c.i] == null ? b.hp : r.bossHp[c.i]) - 1; r.bossHp[c.i] = hp;
          const pts = 40 * r.mult; r.bonus += pts; ev.push({ type: "core", bonus: true, hp, i: c.i });
          if (hp <= 0) { r.bossKill[c.i] = r.t; r.bossesDown++; const clean = !r.bossHurt[c.i], p2 = (300 + 200 * b.lvl) * (clean ? 2 : 1); r.bonus += p2; ev.push({ type: "bossDown", i: c.i, pts: p2 }); }
          continue;
        }
        nb.push(c);
      }
      s.bcores = nb;
    }
    r.score = Math.floor(r.t / 6) + r.bonus;
  }
  function stepW(world, r, tx, sp, ty) {
    if (!r.wp) init(r);
    const ev = CR.step(world, r, tx, sp, ty);
    tick(world, r, ev);
    return ev;
  }
  function replayW(world, cfg, inputs) {
    const r = CR.newRunner(cfg); init(r);
    let tx = W / 2, ty = CR.SHIP_Y, i = 0, wait = inputs.length ? inputs[0][0] : Infinity;
    while (r.alive) {
      while (i < inputs.length && wait <= 0) { tx = inputs[i][1]; ty = inputs[i][2]; i++; wait = i < inputs.length ? inputs[i][0] : Infinity; }
      stepW(world, r, tx, cfg.speed, ty); wait--;
    }
    return { score: r.score, t: r.t, stars: r.stars, kills: r.wp.kills };
  }
  return { P, WD, init, tick, stepW, replayW };
}

/* bots: casual / steady / good (same profiles as the excitement study) flying stepW; records inputs */
const PROFILES = {
  casual: { horizon: 30, noise: 5, every: 6, margin: 6, react: 1, lapse: 0.06, speed: 14, greed: 1.5 },
  steady: { horizon: 34, noise: 3, every: 4, margin: 8, react: 1, lapse: 0.02, speed: 14, greed: 1.2 },
  good:   { horizon: 40, noise: 1.5, every: 3, margin: 10, react: 0, lapse: 0, speed: 14, greed: 1 }
};
function flyW(CR, bot, WP, world, P, cfg, maxT) {
  const rng = G.mulberry32(G.hashStr(world.seed + ":" + P.tag));
  const r = CR.newRunner(cfg); WP.init(r);
  const evs = [], inputs = []; let tx = CR.W / 2, lag = [], last = null, since = 0;
  const ty = P.y0 || CR.SHIP_Y;
  while (r.alive && r.t < (maxT || Infinity)) {
    if (r.t % P.every === 0) {
      if (world.escort) { const e = CR.escortAt(world, r.t); P.ty = Math.round(Math.max(CR._MIN_Y || 0, e.y - 46)); } else P.ty = ty;
      let a = Math.round(bot.aim(world, r, rng, P));
      if (P.lapse && rng() < P.lapse) a = tx;
      lag.push(a);
    }
    if (lag.length > (P.react || 0)) tx = lag.shift();
    const yy = P.ty;
    if (!last || tx !== last[0] || yy !== last[1]) { inputs.push([since, tx, yy]); since = 0; last = [tx, yy]; }
    const ev = WP.stepW(world, r, tx, cfg.speed, yy);
    since++;
    for (const e of ev) evs.push([r.t, e.type, e]);
  }
  return { r, evs, inputs };
}
/* extra 'rubble' (tiny 1-hp rocks in pairs/triples) for an armed course. Own rng, re-sorted, wells and bosses recomputed. */
function addRubble(CR, world, o) {
  o = Object.assign({ from: 6, every: 70, jitter: 40, r0: 8, r1: 10 }, o || {});
  const rng = G.mulberry32(G.hashStr(world.seed + ":rubble")), W = CR.W, TPS = CR.TPS;
  const items = world.items.slice(); let id = items.length;
  for (let t = o.from * TPS; t < CR.MAX_T; t += o.every + Math.floor(rng() * o.jitter)) {
    if (world.events.some(e => t >= e.t - 30 && t < e.t + e.dur + 30)) continue;
    const n = 2 + (rng() < 0.4 ? 1 : 0), x0 = 40 + rng() * (W - 80 - 22 * (n - 1)), secs = t / TPS, sp = 2.6 + secs * 0.028, vx = (rng() - 0.5) * 0.5;
    for (let k = 0; k < n; k++) { const r = o.r0 + rng() * (o.r1 - o.r0); items.push({ id: id++, t: t + k * 4, kind: "rock", r, x: world.mirror ? W - (x0 + 22 * k) : x0 + 22 * k, vy: sp + 0.4, vx: world.mirror ? -vx : vx, zig: 0, zf: 0, spin: 0, power: null, gold: false, gate: -1, streak: false, rubble: true }); }
  }
  items.sort((a, b) => a.t - b.t || a.id - b.id);
  world.items = items;
  CR.setBosses(world, [{ t0: TPS * 60, dur: TPS * 22, lvl: 0 }, { t0: TPS * 150, dur: TPS * 22, lvl: 2 }]);
  return world;
}
module.exports = { addRubble, G, WEAPONS, makeW, PROFILES, flyW, hpOf };
