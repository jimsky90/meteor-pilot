/* Determinism + replay + cost check for the armed prototype: two separate VMs, 10 seeds, every weapon at Mk5. */
"use strict";
const { G, makeW, PROFILES, flyW, addRubble, WEAPONS } = require("./wep.js");
const CR = G.loadCR(null, { trapNondeterminism: true }), CR2 = G.loadCR(null, {});
const bot = G.makeBot(CR), bot2 = G.makeBot(CR2);
const SEEDS = [1, 7, 30, 57, 100, 365, 3, 12, 44, 59];
const base = { hp: [15, 20, 2, 4, 7], cool: 0.3, plateHp: 8, plateCap: 3 };
const bad = []; let ticks = 0, ms = 0, maxShots = 0, n = 0;
for (const w of Object.keys(WEAPONS).filter(k => k !== "none")) {
  const V = Object.assign({ weapon: w, mk: 5 }, base);
  const W1 = makeW(CR, V), W2 = makeW(CR2, V);
  for (const d of SEEDS) {
    const a = flyW(CR, bot, W1, addRubble(CR, CR.dailyWorld(d), { every: 45, jitter: 30 }), Object.assign({ tag: "det" }, PROFILES.steady), CR.loadoutCfg("comet", {}));
    const b = flyW(CR2, bot2, W2, addRubble(CR2, CR2.dailyWorld(d), { every: 45, jitter: 30 }), Object.assign({ tag: "det" }, PROFILES.steady), CR2.loadoutCfg("comet", {}));
    if (a.r.score !== b.r.score || a.r.t !== b.r.t || a.r.wp.kills !== b.r.wp.kills) bad.push(`${w} day ${d}: VM differs ${a.r.score}/${b.r.score}`);
    const wd = addRubble(CR, CR.dailyWorld(d), { every: 45, jitter: 30 });
    const t0 = process.hrtime.bigint();
    const re = W1.replayW(wd, CR.loadoutCfg("comet", {}), a.inputs);
    const re2 = W1.replayW(wd, CR.loadoutCfg("comet", {}), a.inputs); /* same world twice: no drift */
    ms += Number(process.hrtime.bigint() - t0) / 1e6 / 2; ticks += re.t;
    if (re.score !== a.r.score || re.t !== a.r.t || re.kills !== a.r.wp.kills) bad.push(`${w} day ${d}: replay ${re.score}/${re.t} vs live ${a.r.score}/${a.r.t}`);
    if (re2.score !== re.score) bad.push(`${w} day ${d}: replaying twice drifts`);
    maxShots = Math.max(maxShots, a.r.wp.maxShots || 0); n++;
  }
}
const nd = [...new Set(CR.__sandbox.__nondet)];
console.log(JSON.stringify({ runs: n, mismatches: bad, nondeterministicCalls: nd, replayMsPerTick: +(ms / ticks).toFixed(4), maxBulletsOnScreen: maxShots }, null, 1));
