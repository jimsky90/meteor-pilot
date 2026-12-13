/* Campaign clearability before/after weapons: all 40 levels, all 13 mission types, the suite's 8 bot strategies.
   usage: node missions.js [variant json] */
"use strict";
const { G, makeW, flyW } = require("./wep.js");
const CR = G.loadCR(null, {});
const LV = G.loadLevels(CR);
const bot = G.makeBot(CR);
const V = JSON.parse(process.argv[2] || '{"weapon":"pulse","mk":1}');
const STRATS = [{}, { y0: 600 }, { margin: 14, every: 2 }, { margin: 6, close: 6 }, { y0: 600, margin: 6, close: 5 }, { margin: 16, horizon: 55, every: 1 }, { y0: 500 }, { margin: 4, close: 8, every: 1 }];
const BASE = { speed: 14, horizon: 40, greed: 1, noise: 1.5, every: 3, margin: 10, close: 0, react: 0 };
/* the game's ghost re-implemented on stepW, so Kestrel can fly armed too */
function recordGhostW(WP, world, tag, slip) {
  const rng = G.mulberry32(G.hashStr(world.seed + tag));
  const g = CR.newRunner(); WP.init(g); const scores = [0];
  let aim = g.x, lapse = 0;
  while (g.alive) {
    if (lapse > 0) lapse--; else if (g.t % 6 === 0) { aim = CR._ghostAim(world, g, rng); if (rng() < slip + g.t / CR.TPS * 0.0004) lapse = 22 + Math.floor(rng() * 20); }
    WP.stepW(world, g, aim, 3.0, CR.SHIP_Y); scores.push(g.score);
  }
  return { t: g.t, scores, score: g.score };
}
function run(WP, armedRival) {
  const out = [];
  for (let n = 1; n <= LV.COUNT; n++) {
    const L = LV.get(n), c = CR.loadoutCfg("comet", {}); c.lives = Math.max(1, c.lives - L.shieldCut);
    let Lx = L;
    if (armedRival && L.type === "race") {
      const kr = recordGhostW(WP, L.world, ":kestrel", 0.045);
      Lx = Object.assign({}, L, { rival: kr, goal: CR.rivalScore(kr, L.durT) + 1 });
    }
    let best = null, firstTry = null;
    for (let k = 0; k < STRATS.length; k++) {
      const x = flyW(CR, bot, WP, L.world, Object.assign({ tag: "clear" + k }, BASE, STRATS[k]), c, L.durT);
      const rt = LV.rate(Lx, x.r, x.r.alive && x.r.t >= L.durT);
      if (k === 0) firstTry = { met: rt.met, stars: rt.stars, score: x.r.score, near: x.r.near, kills: x.r.wp ? x.r.wp.kills : 0, escHp: x.r.escHp, pods: x.r.pods, frags: x.r.frags, blocks: x.r.blocks, gates: x.r.gates, t: x.r.t, bossDown: x.r.bossesDown };
      if (rt.met) { best = { stars: rt.stars, tries: k + 1 }; break; }
    }
    out.push({ n, type: L.type, goal: Lx.goal, par: L.par, cleared: !!best, stars: best ? best.stars : 0, tries: best ? best.tries : 9, first: firstTry });
  }
  return out;
}
const before = run(makeW(CR, { weapon: "none" }), false);
const WP = makeW(CR, V);
const after = run(WP, false);
const afterArmed = run(WP, true);
const types = [...new Set(before.map(x => x.type))];
const rows = types.map(ty => {
  const b = before.filter(x => x.type === ty), a = after.filter(x => x.type === ty), aa = afterArmed.filter(x => x.type === ty);
  const sum = (arr, f) => arr.reduce((s, x) => s + f(x), 0);
  return { type: ty, levels: b.length, clearedBefore: sum(b, x => x.cleared), clearedAfter: sum(a, x => x.cleared), clearedArmedRival: sum(aa, x => x.cleared),
    starsBefore: sum(b, x => x.stars), starsAfter: sum(a, x => x.stars), triesBefore: sum(b, x => x.tries), triesAfter: sum(a, x => x.tries),
    firstScoreB: Math.round(sum(b, x => x.first.score) / b.length), firstScoreA: Math.round(sum(a, x => x.first.score) / a.length),
    nearB: sum(b, x => x.first.near), nearA: sum(a, x => x.first.near), killsA: sum(a, x => x.first.kills),
    extra: ty === "escort" ? `escHp ${b.map(x => x.first.escHp)}→${a.map(x => x.first.escHp)}, blocks ${sum(b, x => x.first.blocks)}→${sum(a, x => x.first.blocks)}` :
      ty === "rescue" ? `pods ${b.map(x => x.first.pods)}→${a.map(x => x.first.pods)}` : ty === "heist" ? `frags ${b.map(x => x.first.frags)}→${a.map(x => x.first.frags)}` :
      ty === "gates" ? `gates ${b.map(x => x.first.gates)}→${a.map(x => x.first.gates)}` : ty === "close" ? `near ${b.map(x => x.first.near)}→${a.map(x => x.first.near)} goals ${b.map(x => x.goal)}` :
      ty === "race" ? `goal ${b[0].goal} → armed Kestrel ${aa[0].goal}` : ty === "finale" ? `bossDown ${sum(b, x => x.first.bossDown)}→${sum(a, x => x.first.bossDown)} of ${b.length}` : "" };
});
console.log(JSON.stringify({ variant: V, rows, perLevel: before.map((b, i) => [b.n, b.type, b.stars, after[i].stars, afterArmed[i].stars]) }, null, 1));
