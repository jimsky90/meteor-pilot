/* Meteor Pilot audio: reference engine for docs/AUDIO-PLAN.md (S1-S8).
   Procedural only: no files, no libraries. Runs in a live AudioContext or an OfflineAudioContext.
   Every scheduling call takes an explicit time, so the same code renders the owner's demos and the tests.
   API:  const A = MPA.create(ctx, { dest, speaker, calm, seed })
         A.pump(until)                 schedule music up to `until` (live: every 25 ms with until = currentTime + 0.12)
         A.play(song, { level, lift, kit, at })   start or switch song on the next bar
         A.level(x)  0..4             layers by intensity (applied on bar lines; brightness glides)
         A.breather()                 drums out for one bar (X2 breather)
         A.jump(t)                    hyperspace: riser that lands on a downbeat, then lifts the key; returns landing time
         A.sting(name, t)             victory | defeat | rankUp | trophy | coreBreak | bossDown : in the current key, on the next 8th
         A.sfx(name, o)               o = { t, x (-1..1 pan), combo, chain, size, tier, big }
         A.duck(kind, on, t)          "voice" (speech), "alert" (warnings), "hit"
         A.stop(t)                    fade music out over one beat */
const MPA = (() => {
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const MODES = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], dor: [0, 2, 3, 5, 7, 9, 10], phr: [0, 1, 3, 5, 7, 8, 10],
    lyd: [0, 2, 4, 6, 7, 9, 11], mix: [0, 2, 4, 5, 7, 9, 10], hmin: [0, 2, 3, 5, 7, 8, 11] };
  const PENT = [0, 2, 4, 7, 9]; /* star ladder: major pentatonic of the song's key, so a combo never sounds wrong */
  const rnd = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ---------------- SONGS (original; data only). Degrees are scale steps of the song's mode, 7 = octave.
     ch: one chord root per bar. lead: "deg:len" in 16ths, "-" = rest, b/# = flat/sharp. bass/arp: 16 chars, digit = chord tone (3 = octave), o = root up an octave ---------------- */
  const LIGHT = "0:3 4:3 5:2 7:6 6:2 5:3 4:3 2:2 4:8 0:3 4:3 5:2 7:4 9:4 8:3 7:3 6:2 4:8"; /* the game's theme: "the Light" */
  const SILENCE = "7:6 6#:2 4b:8 0:4 1:4 0:8 7:6 6#:2 4b:8 3:4 1:4 1:4 0:4"; /* the Silence: down a half step, then a tritone */
  const SONGS = {
    menu: { bpm: 84, key: 50, mode: "dor", kit: "menu", form: "ABAB", cap: 2,
      A: { ch: [0, 3, 0, 4], lead: LIGHT }, B: { ch: [2, 6, 3, 4], lead: "4:4 2:2 0:2 2:8 1:4 2:2 1:2 0:8 3:3 4:3 5:2 7:8 8:3 7:3 6:2 4:8" },
      bass: "0.......0.....o.", arp: "0..2..1..3..2...", k: "x.........x.....", s: "........x.......", h: "..x...x...x...x." },
    daily: { bpm: 112, key: 57, mode: "min", kit: 0, form: "AABA",
      A: { ch: [0, 5, 6, 4], lead: "4:2 4:2 3:2 4:4 6:2 7:4 6:2 4:2 3:2 2:4 0:6 4:2 4:2 3:2 4:4 6:2 8:4 7:3 6:3 4:2 4:8" },
      B: { ch: [3, 0, 5, 6], lead: "3:6 5:2 7:8 6:2 7:2 6:4 4:8 5:6 7:2 9:8 8:3 7:3 6:2 8:8" },
      bass: "0.00.0o.0.00.0o.", arp: "0213021313021320" },
    w0: { bpm: 108, key: 55, mode: "mix", kit: 0, form: "AABA", /* First Light */
      A: { ch: [0, 6, 3, 0], lead: "0:2 2:2 4:4 6:2 5:2 4:4 6:4 5:2 3:2 3:8 3:2 4:2 5:4 7:2 9:2 7:4 6:6 5:2 4:8" },
      B: { ch: [5, 3, 6, 4], lead: "7:8 9:8 10:8 7:8 8:6 9:2 10:8 11:8 8:8" },
      bass: "0..0..0.0..0..o.", arp: "0.1.2.1.3.2.1.2." },
    w1: { bpm: 120, key: 50, mode: "phr", kit: 1, form: "AABA", /* The Dark Belt */
      A: { ch: [0, 1, 0, 6], lead: "0:3 1:3 0:2 -1:8 1:3 3:3 5:2 3:8 4:3 2:3 0:2 2:8 6:4 5:4 3:8" },
      B: { ch: [5, 6, 1, 0], lead: "5:8 7:8 6:8 8:4 7:4 8:8 10:8 7:6 6:2 7:8" },
      bass: "00.0o.0.00.0o.1.", arp: "0..0..2...0..1.." },
    w2: { bpm: 96, key: 52, mode: "lyd", kit: 2, form: "AABA", /* Prism Rings */
      A: { ch: [0, 1, 0, 1], lead: "4:4 3:2 4:2 6:8 5:4 4:2 1:2 3:8 7:4 6:2 4:2 2:8 8:4 5:4 3:8" },
      B: { ch: [5, 2, 4, 1], lead: "9:8 7:8 6:8 4:8 8:8 6:8 5:12 -:4" },
      bass: "0.......0...1...", arp: "0.1.2.3.2.1.3.2." },
    w3: { bpm: 100, key: 49, mode: "hmin", kit: 3, form: "AABA", /* Quantum Void: threes against fours */
      A: { ch: [0, 5, 3, 4], lead: "4:6 2:2 0:8 5:6 4:2 2:8 3:6 5:2 7:8 6:4 4:4 6:8" },
      B: { ch: [0, 4, 5, 4], lead: "7:12 6:4 4:16 5:8 7:8 6:16" },
      bass: "0..0..0..0..0.o.", arp: "012012012012012." },
    boss: { bpm: 132, key: 47, mode: "phr", kit: "boss", form: "AABA", intro: 2, /* The Silence */
      A: { ch: [0, 0, 1, 0], lead: SILENCE }, B: { ch: [5, 1, 5, 6], lead: "7:4 8:4 7:8 6:4 5:4 4:8 5:4 6:4 7:8 8:6 7:2 7:8" },
      bass: "0.00.00.0.00o.0o", arp: "0101210101213210", k: "x...x...x...x.x.", s: "....x.......x...", h: "x.x.x.x.x.x.x.x." },
    dawn: { bpm: 88, key: 53, mode: "min", kit: 2, form: "ILL", /* the finale: the Silence's notes warm into the Light */
      I: { ch: [0, 5, 3, 4], lead: SILENCE, keep: 1 }, L: { key: 56, mode: "maj", ch: [0, 3, 5, 4], lead: LIGHT, lift: 2, bpm: 96 },
      bass: "0.......0...0...", arp: "0.1.2.3.2.1.2.1." },
    credits: { bpm: 92, key: 50, mode: "maj", kit: "menu", form: "AABA", cap: 3,
      A: { ch: [0, 3, 5, 4], lead: LIGHT }, B: { ch: [3, 4, 2, 5], lead: "4:8 5:8 6:8 4:8 2:8 4:8 5:16" },
      bass: "0...0...0...o...", arp: "0.2.1.3.0.2.1.3." }
  };
  /* stings: short phrases in the CURRENT key and a major mode, on the next 8th note */
  const STINGS = {
    victory: { mode: "maj", notes: "0:3 4:3 5:2 7:8", chord: [0, 2, 4, 7], inst: "brass" },
    defeat: { mode: "maj", notes: "4:4 2:4 1:4 0:12", chord: [0, 2, 4], inst: "bell", soft: 1 }, /* kind, not sad: lands home */
    rankUp: { mode: "maj", notes: "0:2 2:2 4:2 7:6", chord: [0, 4, 7], inst: "brass" },
    trophy: { mode: "maj", notes: "4:2 7:2 9:2 11:6", chord: [4, 7], inst: "bell" },
    coreBreak: { mode: "maj", notes: "0:1 2:1 4:1 7:1 9:1 11:1 14:6", chord: [0, 4, 7], inst: "bell" },
    bossDown: { mode: "maj", notes: "0:3 4:3 5:2 7:4 9:4 7:12", chord: [0, 2, 4, 7], inst: "brass" }
  };

  /* ---------------- KITS: the sound of each world ---------------- */
  const KITS = {
    menu: { pad: ["triangle", 6, .07, .9, 1800], bass: ["triangle", 0, .2, 0, 900], arp: ["bell", 0, .07, 0, 5000], lead: ["triangle", 0, .1, .04, 3000],
      kick: .35, snare: "rim", hat: .25, vib: .4 },
    0: { pad: ["sawtooth", 8, .045, .35, 1300], bass: ["sawtooth", 0, .15, 0, 1100, 1], arp: ["square", 0, .045, 0, 3200], lead: ["sawtooth", 6, .07, .02, 3400],
      kick: .9, snare: "clap", hat: .5, vib: .25 },
    1: { pad: ["square", 0, .03, .5, 600], bass: ["square", 14, .1, 0, 800, 1], arp: ["sawtooth", 0, .05, 0, 2000], lead: ["pulse", 0, .06, .02, 2600],
      kick: 1, snare: "snare", hat: .6, metal: 1, vib: .15 },
    2: { pad: ["sine", 7, .08, 1.1, 3500], bass: ["triangle", 0, .22, 0, 1400], arp: ["bell", 0, .08, 0, 6000], lead: ["triangle", 0, .1, .03, 4000],
      kick: .6, snare: "rim", hat: .35, vib: .3 },
    3: { pad: ["sawtooth", 12, .04, .8, 800], bass: ["sawtooth", 14, .13, 0, 900, 1], arp: ["square", 0, .045, 0, 2600], lead: ["sine", 0, .11, .05, 3000],
      kick: .85, snare: "clap", hat: .45, glitch: 1, vib: 1 },
    boss: { pad: ["sawtooth", 10, .05, .4, 900], bass: ["sawtooth", 14, .14, 0, 1000, 1], arp: ["sawtooth", 0, .04, 0, 2400], lead: ["brass", 0, .08, .03, 2200],
      kick: 1, snare: "snare", hat: .55, toms: 1, vib: .2 }
  };
  /* layer gates by intensity: [pad, bass, arp, drums, lead, extra] */
  const GATE = { pad: 0, bass: 1, arp: 1, kick: 2, snare: 2, hat: 1, lead: 3, hot: 4 };

  function create(ctx, opt) {
    opt = opt || {};
    const R = rnd(opt.seed || 7), calm = () => !!opt.calm;
    const G = v => { const n = ctx.createGain(); n.gain.value = v; return n; };
    const F = (type, f, q) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; if (q != null) n.Q.value = q; return n; };
    const P = v => { if (!ctx.createStereoPanner) return G(1); const n = ctx.createStereoPanner(); n.pan.value = v; return n; };
    /* ---- MIXER (S3) ---- */
    const master = G(1.8), safety = G(.89), lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .12;
    const hp = F("highpass", opt.speaker ? 120 : 28, .7), pres = F("peaking", 2800, .9); pres.gain.value = opt.speaker ? 3 : 0;
    const lowShelf = F("lowshelf", 160); lowShelf.gain.value = opt.speaker ? -3 : 0;
    master.connect(hp).connect(lowShelf).connect(pres).connect(lim).connect(safety).connect(opt.dest || ctx.destination); /* -1 dB after the limiter: no sample over full scale */
    const musicIn = G(1), glue = ctx.createDynamicsCompressor();
    glue.threshold.value = -20; glue.ratio.value = 2.5; glue.attack.value = .01; glue.release.value = .25; glue.knee.value = 6;
    const musicDuck = G(1), musicVol = G(opt.music == null ? .35 : opt.music);
    musicIn.connect(glue).connect(musicDuck).connect(musicVol).connect(master);
    const sfxDuck = G(1), sfxVol = G(opt.sfx == null ? 1 : opt.sfx);
    sfxDuck.connect(sfxVol).connect(master);
    /* one shared reverb (generated impulse) and one tempo delay; Low graphics / battery saver skips the reverb */
    const verb = G(1), dly = G(1);
    if (!opt.noVerb) {
      const len = Math.floor(ctx.sampleRate * 1.2), ir = ctx.createBuffer(2, len, ctx.sampleRate), r2 = rnd(99);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { lp += .45 * ((r2() * 2 - 1) - lp); d[i] = lp * Math.pow(1 - i / len, 3.2); } }
      const cv = ctx.createConvolver(); cv.buffer = ir; verb.connect(cv).connect(G(.55)).connect(master);
    }
    const dl = ctx.createDelay(1.5), fb = G(.32), dlf = F("lowpass", 2600);
    dly.connect(dl).connect(dlf).connect(fb).connect(dl); dlf.connect(G(.45)).connect(master);
    let noise = null;
    function noiseBuf() {
      if (noise) return noise;
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0), r = rnd(5);
      for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1; return noise;
    }
    const waves = {};
    function wave(name) {
      if (waves[name]) return waves[name];
      const n = 24, re = new Float32Array(n), im = new Float32Array(n);
      for (let k = 1; k < n; k++) im[k] = name === "pulse" ? Math.sin(Math.PI * k * .25) * 2 / (Math.PI * k) : name === "brass" ? 1 / Math.pow(k, 1.15) * (k % 2 ? 1 : .7) : 0;
      return waves[name] = ctx.createPeriodicWave(re, im);
    }
    function setType(o, type) { if (type === "pulse" || type === "brass") o.setPeriodicWave(wave(type)); else o.type = type; }

    /* ---- MUSIC LAYERS: persistent gain -> filter -> pan per layer; notes only make oscillators + one envelope ---- */
    const L = {};
    for (const [k, pan, v, d] of [["pad", 0, .25, 0], ["bass", 0, .5, 0], ["arp", -.25, .18, .35], ["lead", .12, .22, .3], ["drum", 0, .6, 0], ["fx", 0, .5, .25]]) {
      const g = G(0), f = F("lowpass", 16000, .6), p = P(pan), pump = G(1);
      g.connect(f).connect(pump).connect(p).connect(musicIn);
      if (k !== "bass" && k !== "drum") p.connect(G(v)).connect(verb);
      if (d) p.connect(G(d)).connect(dly);
      L[k] = { g, f, pump, on: false };
    }
    const S = { song: null, kit: null, step: 0, bar: 0, next: 0, sd: .1, lvl: 0, want: 0, lift: 0, pend: null, breathe: 0, stop: 0, sec: null, secKey: 0, secMode: null, loops: 0, jumpAt: 0 };

    function setLayer(k, on, t) { const l = L[k]; if (l.on === on) return; l.on = on; l.g.gain.setTargetAtTime(on ? 1 : 0, t, on ? .02 : .08); }
    function env(dest, t, att, hold, rel, vol) {
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att);
      g.gain.setTargetAtTime(0, t + att + hold, rel / 4); g.connect(dest); return g;
    }
    function tone(dest, type, f, t, dur, vol, o) {
      o = o || {};
      const g = env(dest, t, o.att || .004, Math.max(0, dur - (o.att || .004)), o.rel || .08, vol), end = t + dur + (o.rel || .08) * 1.6;
      const dets = o.det ? [-o.det, o.det] : [0];
      for (const d of dets) {
        const v = ctx.createOscillator(); setType(v, type); v.frequency.setValueAtTime(f, t); v.detune.value = d;
        if (o.glide) v.frequency.exponentialRampToValueAtTime(Math.max(20, o.glide), t + (o.gt || dur));
        if (o.vib) { /* gentle delayed vibrato via detune automation (no LFO node per note) */
          for (let i = 1; i < 12 && .18 + i * .045 < dur; i++) v.detune.setValueAtTime(d + Math.sin(i * 1.6) * 14 * o.vib, t + .18 + i * .045);
        }
        if (dets.length > 1) { const gg = ctx.createGain(); gg.gain.value = .6; v.connect(gg).connect(g); } else v.connect(g);
        v.start(t); v.stop(end);
      }
      if (o.sub) { const s = ctx.createOscillator(); s.frequency.value = f / 2; s.connect(g); s.start(t); s.stop(end); }
      return g;
    }
    function bell(dest, f, t, dur, vol) { /* 2-op FM bell: modulator at 3.5x, index decays */
      const c = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), g = env(dest, t, .002, .02, dur, vol);
      c.frequency.value = f; m.frequency.value = f * 3.5; mg.gain.setValueAtTime(f * 2.2, t); mg.gain.setTargetAtTime(f * .1, t, dur / 5);
      m.connect(mg).connect(c.frequency); c.connect(g); c.start(t); m.start(t); c.stop(t + dur * 1.4); m.stop(t + dur * 1.4);
    }
    function noiseHit(dest, t, dur, vol, type, f0, f1, q, att) {
      const s = ctx.createBufferSource(); s.buffer = noiseBuf(); s.loop = true; const f = F(type, f0, q || 1);
      if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (att || .002)); g.gain.setTargetAtTime(0, t + (att || .002), Math.max(.004, dur - (att || .002)) / 3);
      s.connect(f).connect(g).connect(dest); s.start(t, R() * .5); s.stop(t + dur + .05); return g;
    }
    /* drums */
    function kick(t, v) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(48, t + .09);
      g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + .03, .07); o.connect(g).connect(L.drum.g); o.start(t); o.stop(t + .4);
      const c = ctx.createOscillator(), cg = ctx.createGain(); c.frequency.setValueAtTime(320, t); c.frequency.exponentialRampToValueAtTime(110, t + .03); /* the click a phone speaker can play */
      cg.gain.setValueAtTime(v * .35, t); cg.gain.setTargetAtTime(0, t, .012); c.connect(cg).connect(L.drum.g); c.start(t); c.stop(t + .08);
      if (S.lvl >= 3 && !calm()) for (const k of ["pad", "arp", "lead"]) { const p = L[k].pump.gain; p.cancelScheduledValues(t); p.setValueAtTime(.45, t); p.linearRampToValueAtTime(1, t + .22); }
    }
    function snare(t, v, kind) {
      if (kind === "rim") { tone(L.drum.g, "triangle", 1700, t, .02, v * .25); noiseHit(L.drum.g, t, .03, v * .2, "bandpass", 3000, 0, 2); return; }
      if (kind === "clap") { for (let i = 0; i < 3; i++) noiseHit(L.drum.g, t + i * .011, i === 2 ? .16 : .02, v * .4, "bandpass", 1400, 0, 1.2); return; }
      noiseHit(L.drum.g, t, .17, v * .45, "highpass", 1300); tone(L.drum.g, "triangle", 200, t, .05, v * .35, { glide: 140, rel: .05 });
    }
    function hat(t, v, open) { noiseHit(L.drum.g, t, open ? .22 : .035, v * .22, "highpass", S.kit.metal ? 8500 : 7200); if (S.kit.metal) tone(L.drum.g, "square", 587 * 3, t, .02, v * .03); }
    function tom(t, v, f) { tone(L.drum.g, "sine", f, t, .25, v * .5, { glide: f * .6, rel: .1 }); }
    function crash(t, v) { noiseHit(L.drum.g, t, 1.1, v * .16, "highpass", 5000); }

    function scaleNote(key, mode, deg, acc) {
      const sc = MODES[mode], o = Math.floor(deg / 7); return key + sc[((deg % 7) + 7) % 7] + 12 * o + (acc || 0);
    }
    function parseLine(s) {
      const ev = []; let pos = 0;
      for (const tok of (s || "").trim().split(/\s+/)) {
        if (!tok) continue; const [d, l] = tok.split(":"), len = +l;
        if (d !== "-") ev.push({ pos, deg: parseInt(d, 10), acc: d.endsWith("b") ? -1 : d.endsWith("#") ? 1 : 0, len });
        pos += len;
      }
      return ev;
    }
    const lineCache = new Map(); const line = s => { if (!lineCache.has(s)) lineCache.set(s, parseLine(s)); return lineCache.get(s); };

    function section() {
      const song = S.song, form = song.form, i = Math.floor(S.bar / 4) % form.length, sec = song[form[i]];
      return { sec, name: form[i], barIn: S.bar % 4, phraseEnd: S.bar % 4 === 3, loopEnd: S.bar % (4 * form.length) === 4 * form.length - 1, idx: i };
    }
    function onBar(t) {
      if (S.pend && (S.pend.at == null || t >= S.pend.at - 1e-4)) {
        const p = S.pend; S.pend = null; S.song = SONGS[p.song]; S.name = p.song; S.bar = 0;
        S.kit = KITS[p.kit != null ? p.kit : S.song.kit]; S.lift = p.lift || 0; S.loops = 0; if (p.level != null) S.want = p.level;
        S.introBars = S.song.intro || 0;
      }
      if (S.jumpLift != null && t >= S.jumpAt - 1e-4) { S.lift = S.jumpLift; S.jumpLift = null; crash(t, 1); }
      const x = section(), sec = x.sec;
      S.secKey = (sec.key || S.song.key) + S.lift; S.secMode = sec.mode || S.song.mode;
      const bpm = (sec.bpm || S.song.bpm) * (S.fever ? 1.06 : 1); S.sd = 60 / bpm / 4;
      const cap = S.song.cap != null ? S.song.cap : 4;
      S.lvl = Math.min(cap, calm() ? Math.min(3, S.want) : S.want);
      if (sec.lift) { const first = S.song.form.indexOf(x.name) * 4; S.lvl = Math.min(4, Math.max(S.lvl, sec.lift + Math.floor((S.bar % (4 * S.song.form.length) - first) / 4))); } /* dawn: the band joins in, section by section */
      const lv = S.lvl, intro = S.introBars > 0;
      setLayer("pad", lv >= GATE.pad, t); setLayer("bass", lv >= GATE.bass && !intro, t); setLayer("arp", lv >= GATE.arp && !intro, t);
      setLayer("lead", (lv >= GATE.lead || S.name === "menu" || S.name === "credits" || S.name === "dawn" || intro), t);
      setLayer("drum", lv >= 1 || intro, t); setLayer("fx", true, t);
      /* brightness follows intensity (and the wave) */
      const br = [900, 1500, 2600, 5000, 9000][Math.max(0, Math.min(4, Math.round(lv)))];
      for (const k of ["pad", "arp", "lead"]) L[k].f.frequency.setTargetAtTime(Math.min(16000, br * (k === "pad" ? 1 : 2)), t, .4);
      if (S.bar > 0 && x.barIn === 0 && x.idx === 0) S.loops++;
      /* pads: one chord per bar, voiced around middle C */
      const root = sec.ch[x.barIn], kit = S.kit;
      if (L.pad.on) {
        const [type, det, vol, att, cut] = kit.pad;
        for (const k of [0, 2, 4]) tone(L.pad.g, type, mtof(wrap(scaleNote(S.secKey, S.secMode, root + k), 55, 67)), t, S.sd * 16 - .02, vol, { att, det, rel: .5 });
        L.pad.f.frequency.setTargetAtTime(Math.min(cut * (1 + lv * .5), 12000), t, .5);
      }
      if (x.phraseEnd && lv >= 2 && !calm()) S.fill = true; else S.fill = false;
      if (S.introBars > 0) S.introBars--;
      if (S.breathe > 0) S.breathe--;
      if (x.barIn === 0 && x.idx % 2 === 0 && S.bar > 0 && lv >= 2) crash(t, .7);
    }
    const wrap = (m, lo, hi) => { while (m < lo) m += 12; while (m > hi) m -= 12; return m; };
    function playStep(t) {
      const s = S.step % 16, x = section(), sec = x.sec, kit = S.kit, lv = S.lvl, sd = S.sd, song = S.song;
      const root = sec.ch[x.barIn], chord = [0, 2, 4, 7].map(k => scaleNote(S.secKey, S.secMode, root + k));
      const drums = S.breathe === 0 && S.introBars === 0;
      /* drums */
      const kp = song.k || "x...x...x...x...", sp = song.s || "....x.......x...", hp = song.h || "..x...x...x...x.";
      if (drums && lv >= GATE.kick) {
        let kk = kp[s] === "x";
        if (kit.glitch && s === 10 && x.barIn % 2) kk = true;
        if (kk) kick(t, kit.kick * (s === 0 ? 1 : .85));
        if (S.fill && s >= 8) { if (s % 2 === 0 || s >= 12) snare(t, .35 + s * .03, kit.snare); }
        else if (sp[s] === "x") snare(t, .9, kit.snare);
        if (kit.toms && lv >= 3 && (s === 14 || s === 15) && x.barIn === 3) tom(t, .8, s === 14 ? 110 : 82);
      }
      if (drums && lv >= GATE.hat) {
        const busy = lv >= 3 ? s % 2 === 0 : hp[s] === "x";
        if (busy || (lv >= 4 && !calm())) hat(t, kit.hat * (s % 4 === 2 ? 1 : .55), lv >= 3 && s % 4 === 2 && kit.hat > .3);
      }
      if (S.introBars > 0 && song.kit === "boss" && s % 8 === 0) tom(t, .9, s ? 73 : 62);
      /* bass */
      const b = song.bass[s];
      if (L.bass.on && b && b !== ".") {
        const [type, det, vol, , cut, sub] = kit.bass, n = wrap(b === "o" ? chord[0] + 12 : chord[+b] || chord[0], 33, 45) + (b === "o" ? 12 : 0);
        let len = 1; while (len < 8 && song.bass[(s + len) % 16] === "." && s + len < 16) len++;
        const g = tone(L.bass.g, type, mtof(n), t, sd * Math.min(len, 6) * .9, vol, { det, sub, rel: .06 });
        L.bass.f.frequency.setValueAtTime(cut * (1.6 + lv * .25), t); L.bass.f.frequency.setTargetAtTime(cut * .6, t, .06);
      }
      /* arp */
      const a = song.arp[(s + (S.loops % 2) * 2) % 16]; /* every other time round the arp shifts by an 8th */
      if (L.arp.on && a && a !== ".") {
        const [type, , vol] = kit.arp; let n = wrap(chord[+a], 67, 81);
        if (kit.glitch && R() < .2) n += 12;
        const v = vol * (lv >= 4 ? 1.25 : 1) * (s % 4 === 0 ? 1 : .8);
        if (type === "bell") bell(L.arp.g, mtof(n), t, .5, v * 1.3); else tone(L.arp.g, type, mtof(n), t, sd * .8, v, { rel: .05 });
      }
      /* lead: plays the section's melody; lead2 = only from the second time round (menu) */
      const ln = (sec.lead && (lv >= GATE.lead || song.cap != null || S.name === "dawn" || S.introBars > 0)) ? sec.lead : (sec.lead2 && S.loops % 2 === 1 ? sec.lead2 : null);
      if (L.lead.on && ln) {
        const pos = x.barIn * 16 + s, ev = line(ln);
        for (const e of ev) if (e.pos === pos) {
          const [type, det, vol, att] = kit.lead, oct = (S.loops % 2 ? 12 : 0) + (S.name === "boss" ? 0 : 12); /* the second time round the tune climbs an octave */
          const n = scaleNote(S.secKey, S.secMode, e.deg, e.acc) + oct, dur = e.len * sd;
          const vel = vol * (S.name === "menu" ? .8 : 1);
          if (type === "bell") bell(L.lead.g, mtof(wrap(n, 64, 88)), t, dur + .3, vel);
          else tone(L.lead.g, type, mtof(wrap(n, 60, 86)), t, dur * .92, vel, { att, det, rel: .12, vib: dur > .3 ? kit.vib : 0 });
        }
      }
    }
    function pump(until) {
      if (!S.song && S.pend) { S.next = Math.max(S.next, S.pend.at || 0); }
      if (!S.song && !S.pend) return;
      while (S.next < until) {
        const t = S.next;
        if (S.step % 16 === 0) { onBar(t); if (S.stop && t >= S.stop) { for (const k in L) setLayer(k, false, t); S.song = null; return; } }
        if (!S.song) return;
        playStep(t);
        S.next += S.sd; S.step++; if (S.step % 16 === 0) S.bar++;
      }
    }
    function nextBar(t) { if (!S.song) return t; const left = (16 - S.step % 16) % 16; return S.next + left * S.sd; }
    function play(song, o) {
      o = o || {};
      if (!S.song) { S.next = o.at || 0; S.step = 0; S.bar = 0; }
      S.pend = { song, kit: o.kit, lift: o.lift, level: o.level, at: o.at };
    }
    function level(x) { S.want = Math.max(0, Math.min(4, x)); }
    function jump(t) { /* a riser that lands exactly on the next-but-one downbeat, then the key lifts a step */
      const land = nextBar(t) + (nextBar(t) - t < S.sd * 8 ? S.sd * 16 : 0), dur = land - t;
      if (calm()) { bell(L.fx.g, mtof(S.secKey + 24), land, .8, .08); }
      else {
        noiseHit(L.fx.g, t, dur, .22, "bandpass", 300, 5000, 3, dur * .95);
        tone(L.fx.g, "sawtooth", 70, t, dur, .06, { glide: 560, att: dur * .9, rel: .02 });
        tone(L.fx.g, "sine", 44, land, .7, .5, { glide: 30, rel: .3 });
      }
      S.jumpAt = land; S.jumpLift = (S.lift + (S.lift % 12 === 5 ? 2 : S.lift % 12 === 7 ? -7 : 2)); return land;
    }
    function sting(name, t) {
      const st = STINGS[name], q = S.song ? S.sd * 2 : 0, base = S.song ? S.next : t;
      const at = S.song ? base + Math.max(0, Math.ceil((t - base) / q - 1e-6)) * q : t, sd = S.song ? S.sd : .07;
      const key = (S.song ? S.secKey : 60) + (S.song && S.secMode !== "maj" && S.secMode !== "lyd" && S.secMode !== "mix" ? 3 : 0); /* minor songs sting in the relative major */
      duck("sting", true, at); duck("sting", false, at + 1.4);
      for (const e of line(st.notes)) {
        const f = mtof(scaleNote(key, st.mode, e.deg, e.acc) + 12), tt = at + e.pos * sd;
        if (st.inst === "bell") bell(sfxDuck, f, tt, e.len * sd + .4, st.soft ? .09 : .14);
        else tone(sfxDuck, "brass", f, tt, e.len * sd, .12, { att: .02, rel: .2, vib: .3 });
      }
      const ce = line(st.notes).slice(-1)[0], ct = at + ce.pos * sd;
      for (const k of st.chord) tone(sfxDuck, "triangle", mtof(scaleNote(key, st.mode, k)), ct, ce.len * sd + .2, st.soft ? .035 : .05, { att: .03, rel: .4 });
      return at;
    }
    function duck(kind, on, t) {
      const lvl = { voice: .32, alert: .5, hit: .6, sting: .55 }[kind] || 1;
      S.ducks = S.ducks || {}; S.ducks[kind] = on ? lvl : 1;
      const v = Math.min(...Object.values(S.ducks));
      musicDuck.gain.setTargetAtTime(v, t, on ? .03 : .25);
      sfxDuck.gain.setTargetAtTime(S.ducks.voice < 1 ? .65 : 1, t, .05);
    }
    function stop(t) { S.stop = nextBar(t); }

    /* ---------------- SFX (S2) with voice caps and priorities ---------------- */
    /* loudness trims (measured): warnings -13 LUFS short-term, big rewards -17, frequent sounds -20..-23, menu -25 */
    const TRIM = {"hit":1.26,"blackHole":1.1,"flare":1.35,"boss":1.89,"dead":1.18,"beam":1.91,"shieldDown":1.77,"power":1.52,"fever":0.96,"core":1.03,"shield":1.52,"warp":1.44,"missile":1.1,"burst":1.32,"star":1.94,"near":3.4,"coin":2.77,"crack":3.14,"blaster":2.41,"twin":2.08,"laser":1.75,"enemyShot":3.14,"feverOut":2.22,"tap":2.41,"back":2.36,"deny":1.67};
    const live = []; /* { name, pri, end } */
    const CAP = { star: 4, near: 2, crack: 3, burst: 3, blaster: 2, twin: 2, coin: 3, tap: 2 }, TOTAL = 12;
    const PRI = { hit: 0, dead: 0, alarm: 0, blackHole: 0, flare: 0, boss: 0, beam: 0, shieldDown: 0, star: 1, near: 1, power: 1, fever: 1, shield: 1, core: 1, coin: 2, crack: 2, burst: 2, blaster: 2, twin: 2, laser: 2, missile: 2, missileBoom: 2, tap: 3, back: 3, deny: 3, toggle: 3 };
    function admit(name, t, len) {
      for (let i = live.length - 1; i >= 0; i--) if (live[i].end < t) live.splice(i, 1);
      const same = live.filter(v => v.name === name);
      if (CAP[name] && same.length >= CAP[name]) return false;
      if (live.length >= TOTAL) { const worst = live.reduce((a, b) => (b.pri > a.pri ? b : a)); if (worst.pri <= (PRI[name] ?? 2)) return false; live.splice(live.indexOf(worst), 1); }
      live.push({ name, pri: PRI[name] ?? 2, end: t + len }); return true;
    }
    function sfx(name, o) {
      o = o || {};
      const t = o.t != null ? o.t : ctx.currentTime, pan = Math.max(-.35, Math.min(.35, (o.x || 0) * .35)), c = calm();
      const out = P(pan), tg = G(TRIM[name] || 1); out.connect(tg).connect(PRI[name] === 0 ? sfxVol : sfxDuck); /* warnings skip the speech duck */ const send = G(0); out.connect(send).connect(verb);
      const jit = 1 + (R() - .5) * .06; /* +-3% pitch on every repeatable sound */
      const key = S.song ? S.secKey : 57, rf = r => mtof(key + r);
      const T = (type, f, d, v, oo) => tone(out, type, f, t + ((oo && oo.at) || 0), d, v, oo);
      const N = (d, v, type, f0, f1, q, at, a) => noiseHit(out, t + (at || 0), d, v, type, f0, f1, q, a);
      const B = (f, d, v, at) => bell(out, f, t + (at || 0), d, v);
      const len = { blackHole: 1.6, boss: 2.4, warp: 1, flare: 1, dead: 1.2, fever: .8, power: .5, shield: .5 }[name] || .4;
      if (!admit(name, t, len)) return false;
      switch (name) {
        case "star": { /* glass pluck climbing the key's pentatonic with the combo; sparkle from x5, shimmer from x10 */
          const i = Math.min(14, o.combo || 0), n = key + 24 + PENT[i % 5] + 12 * Math.floor(i / 5);
          const f = mtof(wrap(n, 79, 100)) * (1 + (R() - .5) * .008);
          B(f, .28, .12); T("sine", f * 2, .05, .03);
          if (i >= 5) B(f * 1.5, .22, .05, .03);
          if (i >= 10) { send.gain.value = .35; B(f * 2, .4, .04, .06); }
          break; }
        case "near": { /* air whoosh up + a soft ping; X4 chains walk the ping up the scale */
          const ch = o.chain || 0; N(.14, c ? .08 : .16, "bandpass", 700 * jit, 3200, 1.4, 0, .06);
          B(rf(19 + PENT[ch % 5] + 12 * Math.floor(ch / 5)), .18, .05, .07); break; }
        case "hit": /* shield lost: thump + crunch + air; ducks music */
          T("sine", 120, .22, .7, { glide: 42, rel: .08 }); T("square", 220 * jit, .07, .12, { glide: 90, rel: .03 });
          N(.18, c ? .12 : .3, "lowpass", 2200, 400, .8); duck("hit", true, t); duck("hit", false, t + .35); break;
        case "dead":
          T("sine", 90, .6, .7, { glide: 30, rel: .2 }); N(.9, c ? .15 : .32, "lowpass", 3000, 150, .7);
          for (let i = 0; i < 3; i++) B(rf(12 - i * 3), .6, .05, .25 + i * .18); break;
        case "shield": /* shield up: FM sweep, airy */
          { const cO = ctx.createOscillator(), m = ctx.createOscillator(), mg = G(0), g = env(out, t, .02, .2, .25, .1);
            cO.frequency.setValueAtTime(rf(12), t); cO.frequency.exponentialRampToValueAtTime(rf(31), t + .3); m.frequency.setValueAtTime(rf(12) * 2, t); m.frequency.exponentialRampToValueAtTime(rf(31) * 2, t + .3);
            mg.gain.setValueAtTime(400, t); mg.gain.linearRampToValueAtTime(30, t + .35); m.connect(mg).connect(cO.frequency); cO.connect(g);
            cO.start(t); m.start(t); cO.stop(t + .8); m.stop(t + .8); } break;
        case "shieldDown": T("triangle", rf(19), .25, .12, { glide: rf(7), rel: .1 }); T("square", rf(7), .12, .05, { at: .12, rel: .05 }); break;
        case "power": /* power-up: rising major arpeggio in key, bright */
          [0, 4, 7, 12, 16].forEach((k, i) => T(i % 2 ? "square" : "triangle", rf(12 + k + 3), .09, i % 2 ? .035 : .1, { at: i * .045, rel: .06 }));
          N(.3, .05, "highpass", 6000, 0, 0, .1); break;
        case "fever": /* the beat speeds 6% and the stab lands with it */
          T("sawtooth", rf(-12), .5, .12, { glide: rf(12), att: .4, rel: .05 }); N(.45, c ? .05 : .14, "bandpass", 500, 6000, 2, 0, .4);
          [0, 4, 7, 12].forEach(k => T("brass", rf(12 + k + 3), .35, .07, { at: .45, att: .01, rel: .2 })); break;
        case "feverOut": [12, 7, 3].forEach((k, i) => B(rf(12 + k), .3, .06, i * .08)); break;
        case "warp": /* hyperspace (the musical riser is A.jump; this is the ship whoosh) */
          if (c) { B(rf(24), .6, .07); break; }
          T("sawtooth", 110, .6, .1, { glide: 900, rel: .05 }); N(.7, .2, "bandpass", 400, 4000, 2.5, 0, .5); N(.5, .14, "lowpass", 6000, 300, .7, .6); break;
        case "blackHole": /* low wobble for headphones + a two-tone radar ping that phone speakers carry */
          { const o1 = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = G(.5), g = env(out, t, .2, 1.1, .3, .45);
            o1.frequency.setValueAtTime(70, t); o1.frequency.exponentialRampToValueAtTime(45, t + 1.4); lfo.frequency.value = 5; lfo.connect(lg).connect(g.gain);
            o1.connect(g); o1.start(t); lfo.start(t); o1.stop(t + 1.8); lfo.stop(t + 1.8); }
          T("sawtooth", 330, 1.1, .06, { glide: 110, det: 12, rel: .2 });
          for (let i = 0; i < 2; i++) { T("triangle", 1250, .09, .2, { at: i * .32 }); T("triangle", 940, .12, .2, { at: i * .32 + .1 }); }
          duck("alert", true, t); duck("alert", false, t + 1.2); break;
        case "flare": /* three rising chirps + sizzle */
          for (let i = 0; i < 3; i++) T("sawtooth", 700 + i * 150, .12, .09, { at: i * .15, glide: 2100 + i * 200, rel: .04 });
          N(.7, c ? .05 : .1, "highpass", 5000, 0, 0, .1, .3); T("triangle", 1568, .35, .12, { at: .48, rel: .2 }); duck("alert", true, t); duck("alert", false, t + .9); break;
        case "beam": /* FM laser sweep (solar beam fires) */
          { const cO = ctx.createOscillator(), m = ctx.createOscillator(), mg = G(0), g = env(out, t, .005, .15, .12, .12);
            cO.type = "sawtooth"; cO.frequency.setValueAtTime(1500, t); cO.frequency.exponentialRampToValueAtTime(180, t + .3);
            m.frequency.setValueAtTime(2250, t); m.frequency.exponentialRampToValueAtTime(270, t + .3); mg.gain.value = 600; m.connect(mg).connect(cO.frequency); cO.connect(F("lowpass", 4000)).connect(g);
            cO.start(t); m.start(t); cO.stop(t + .6); m.stop(t + .6); } T("sine", 90, .25, .3, { glide: 50 }); break;
        case "boss": /* the Silence arrives: low horn plays its motif, alert pulses carry on small speakers */
          { const k0 = 35; for (const [d, at, dur] of [[0, 0, .7], [-1, .7, .25], [-6, .95, 1.2]]) { T("brass", mtof(k0 + d), dur, .22, { at, att: .08, rel: .3, det: 8 }); T("brass", mtof(k0 + 12 + d), dur, .08, { at, att: .08, rel: .3 }); } }
          for (let i = 0; i < 3; i++) T("square", 880, .08, .05, { at: i * .5, rel: .02 });
          N(2, .08, "lowpass", 200, 1200, 2, 0, 1.5); duck("alert", true, t); duck("alert", false, t + 2.2); break;
        case "core": /* boss core breaks: glass shatter + bright pluck in key */
          for (let i = 0; i < 6; i++) T("sine", 2000 + R() * 4000, .05 + R() * .1, .05, { at: R() * .04, rel: .05 });
          N(.35, .14, "highpass", 3000, 0, 0); B(rf(24), .5, .1, .02); break;
        case "coin": B(rf(31 + [0, 4, 7][Math.floor(R() * 3)]) * jit, .14, .07); T("square", rf(43), .02, .02, { at: .04 }); break;
        case "tap": T("sine", 1200 * jit, .03, .08, { rel: .02 }); N(.008, .05, "highpass", 4000); break;
        case "back": T("sine", 820 * jit, .04, .07, { rel: .02 }); break;
        case "toggle": T("triangle", o.on ? 990 : 660, .05, .07, { glide: o.on ? 1320 : 495, rel: .03 }); break;
        case "deny": T("square", 233, .08, .04, { rel: .03 }); T("square", 220, .12, .04, { at: .09, rel: .05 }); break;
        /* ---- weapons (S5) ---- */
        case "blaster": /* tier 1: a short pew; 4 round-robin pitches */
          { const rr = [1, 1.06, .97, 1.03][(S.rr = (S.rr || 0) + 1) % 4] * jit;
            T("square", 1700 * rr, .045, c ? .04 : .07, { glide: 520 * rr, gt: .045, rel: .02 }); N(.02, .04, "highpass", 5000); } break;
        case "twin": /* tier 2: two pews 14 ms apart, L/R */
          for (const [i, side] of [[0, -1], [1, 1]]) { const p2 = P(side * .25); p2.connect(tg); tone(p2, "square", (1500 + i * 120) * jit, t + i * .014, .05, c ? .035 : .055, { glide: 480, gt: .05, rel: .02 }); } break;
        case "laser": /* tier 3: a held beam; o.dur = how long the trigger is held */
          { const d = o.dur || .6, g = env(out, t, .03, d, .05, .09), f = F("bandpass", 1800, 6);
            for (const det of [0, 9]) { const v = ctx.createOscillator(); v.type = "sawtooth"; v.frequency.value = 220; v.detune.value = det; v.connect(f); v.start(t); v.stop(t + d + .2); }
            const lfo = ctx.createOscillator(), lg = G(500); lfo.frequency.value = 12; lfo.connect(lg).connect(f.frequency); lfo.start(t); lfo.stop(t + d + .2); f.connect(g);
            T("sine", 880, d, .04, { att: .03 }); } break;
        case "missile": T("sine", 150, .1, .4, { glide: 60, rel: .04 }); N(.08, .15, "lowpass", 900, 0, 0); N(.45, .12, "bandpass", 600, 2400, 2, .05, .2); break;
        case "crack": { /* bullet chips a rock: tick + a ping pitched by rock size */
          const sz = o.size || 1; N(.03, .2, "bandpass", 2600 * jit, 0, 2); T("triangle", (900 / sz) * jit, .05, .07, { rel: .03 }); break; }
        case "burst": { /* rock destroyed: sub thump + falling noise + debris ticks; bigger rock = lower, longer */
          const sz = o.size || 1; T("sine", 95 / Math.sqrt(sz), .18 * sz, .55, { glide: 38, rel: .06 });
          N(.3 * sz, c ? .14 : .26, "lowpass", 4200 * jit, 280, .8);
          for (let i = 0; i < 3; i++) N(.012, .12, "bandpass", 1800 + R() * 2400, 0, 4, .03 + R() * .1);
          if (o.big) B(rf(19), .3, .05, .05); break; }
        case "enemyShot": T("triangle", 330 * jit, .12, .07, { glide: 160, rel: .04 }); break;
        case "radio": /* typewriter blip, very soft */
          T("square", (o.f || 880) * jit, .025, .012); break;
      }
      return true;
    }
    return { pump, play, level, breather: () => { S.breathe = 2; }, jump, sting, sfx, duck, stop, fever: on => { S.fever = !!on; },
      state: () => ({ song: S.name, lvl: S.lvl, bar: S.bar, key: S.secKey, sd: S.sd, next: S.next }), nextBar, SONGS, KITS };
  }
  return { create, SONGS, STINGS, KITS, MODES };
})();
if (typeof window !== "undefined") window.MPA = MPA;
