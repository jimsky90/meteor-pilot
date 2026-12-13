/* Daily-run measurements: survival, score, kills, close calls, boss time-to-kill, per weapon variant.
   usage: node measure.js [days=40] [variants=comma list of keys below] */
"use strict";
const { G, makeW, PROFILES, flyW, addRubble } = require("./wep.js");
const CR = G.loadCR(null, {});
const bot = G.makeBot(CR);
const { TPS } = CR;
const NDAYS = +(process.argv[2] || 40);
const DAYS = Array.from({ length: NDAYS }, (_, i) => i + 1);
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const mean = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
const r1 = x => Math.round(x * 10) / 10;

const VARIANTS = {
  none:        { weapon: "none" },
  pulseRaw:    { weapon: "pulse", heatMax: 0, lane: false },          /* unlimited, always firing */
  pulse1:      { weapon: "pulse", mk: 1 },
  pulse3:      { weapon: "pulse", mk: 3 },
  pulse5:      { weapon: "pulse", mk: 5 },
  twin3:       { weapon: "twin", mk: 3 },
  fan3:        { weapon: "fan", mk: 3 },
  lance3:      { weapon: "lance", mk: 3 },
  seeker3:     { weapon: "seeker", mk: 3 },
  arc3:        { weapon: "arc", mk: 3 },
  prism3:      { weapon: "prism", mk: 3 },
  dawn3:       { weapon: "dawn", mk: 3 },
  twin5:       { weapon: "twin", mk: 5 },
  fan5:        { weapon: "fan", mk: 5 },
  lance5:      { weapon: "lance", mk: 5 },
  seeker5:     { weapon: "seeker", mk: 5 },
  arc5:        { weapon: "arc", mk: 5 },
  prism5:      { weapon: "prism", mk: 5 },
  dawn5:       { weapon: "dawn", mk: 5 }
};
for (const [k, v] of Object.entries(JSON.parse(process.env.EXTRA || "{}"))) VARIANTS[k] = v;
const want = (process.argv[3] || "none,pulseRaw,pulse1,pulse3,pulse5").split(",");
const profs = (process.argv[4] || "casual,steady,good").split(",");
const res = {};
for (const v of want) {
  const WP = makeW(CR, VARIANTS[v]);
  res[v] = {};
  for (const pn of profs) {
    const runs = DAYS.map(d => { const w = VARIANTS[v].rubble ? addRubble(CR, CR.dailyWorld(d), VARIANTS[v].rubble) : CR.dailyWorld(d); const x = flyW(CR, bot, WP, w, Object.assign({ tag: pn }, PROFILES[pn]), CR.loadoutCfg("comet", {})); x.w = w; return x; });
    const T = runs.map(x => x.r.t / TPS);
    const ttk = [], killed = [0, 0], met = [0, 0];
    for (const x of runs) x.w.bosses.forEach((b, i) => {
      if (x.r.t < b.t0 + b.dur) return; met[i]++;
      if (x.r.bossKill[i] != null) { killed[i]++; ttk.push((x.r.bossKill[i] - b.t0 - 100) / TPS); }
    });
    const live = runs.map(x => x.r.t / TPS);
    res[v][pn] = {
      deathMed: r1(pct(T, 0.5)), p25: r1(pct(T, .25)), p75: r1(pct(T, .75)),
      boss1: Math.round(100 * T.filter(t => t > 60).length / T.length), boss2: Math.round(100 * T.filter(t => t > 150).length / T.length),
      scoreMed: pct(runs.map(x => x.r.score), 0.5),
      scorePerSec: r1(mean(runs.map(x => x.r.score / (x.r.t / TPS)))),
      killShare: Math.round(100 * mean(runs.map(x => (x.r.wp ? x.r.wp.killPts : 0) / Math.max(1, x.r.score)))),
      nearShare: Math.round(100 * mean(runs.map(x => x.evs.filter(e => e[1] === "near").reduce((s, e) => s + e[2].pts, 0) / Math.max(1, x.r.score)))),
      killsPerSec: r1(mean(runs.map(x => (x.r.wp ? x.r.wp.kills : 0) / (x.r.t / TPS)))),
      nearPerMin: r1(mean(runs.map(x => x.r.near / (x.r.t / TPS) * 60))),
      starsPerMin: r1(mean(runs.map(x => x.r.stars / (x.r.t / TPS) * 60))),
      hitsPerMin: r1(mean(runs.map(x => x.evs.filter(e => e[1] === "hit").length / (x.r.t / TPS) * 60))),
      ventsPerMin: r1(mean(runs.map(x => (x.r.wp ? x.r.wp.vents : 0) / (x.r.t / TPS) * 60))),
      bossKillPct: met[0] + met[1] ? Math.round(100 * (killed[0] + killed[1]) / (met[0] + met[1])) : null,
      ttkMed: ttk.length ? r1(pct(ttk, 0.5)) : null,
      scoringPerSec: r1(mean(runs.map(x => x.evs.filter(e => ["star","near","gate","power","core","kill","survived","bossDown","plate"].includes(e[1])).length / (x.r.t / TPS)))),
      plates: r1(mean(runs.map(x => x.r.wp && x.r.wp.plates || 0))),
      maxShots: Math.max(...runs.map(x => x.r.wp ? x.r.wp.maxShots || 0 : 0))
    };
    process.stderr.write(v + " " + pn + " " + JSON.stringify(res[v][pn]) + "\n");
  }
}
console.log(JSON.stringify(res, null, 1));
