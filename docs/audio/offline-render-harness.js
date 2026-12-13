/* Offline render harness used for the demos and proposed for tools/test/audio_test.py. Needs reference-engine.js loaded first. */
function f32b64(a) { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
/* Offline renderer for the PROPOSED engine (engine.js). spec: { dur, ch, speaker, calm, seed, tl: [[t, op, ...args]] } */
window.renderNew = async (spec) => {
  const sr = 44100, ch = spec.ch || 2, real = new OfflineAudioContext(ch, Math.round(sr * spec.dur), sr), counts = {};
  for (const k of ["createOscillator", "createGain", "createBiquadFilter", "createBufferSource", "createStereoPanner", "createConvolver", "createDelay", "createDynamicsCompressor"]) {
    const f = real[k].bind(real); counts[k] = 0; real[k] = (...a) => { counts[k]++; return f(...a); };
  }
  const A = MPA.create(real, { speaker: spec.speaker !== false, calm: !!spec.calm, seed: spec.seed || 7, music: spec.music, sfx: spec.sfx, noVerb: !!spec.noVerb });
  const base = Object.assign({}, counts);
  let pumpMs = 0, pumps = 0; const tl = (spec.tl || []).slice().sort((a, b) => a[0] - b[0]), log = [];
  for (let now = 0; now < spec.dur; now += 0.025) {
    while (tl.length && tl[0][0] <= now) {
      const [t, op, ...args] = tl.shift();
      if (op === "sfx") { const o = Object.assign({ t }, args[1] || {}); A.sfx(args[0], o); log.push([t, args[0]]); }
      else if (op === "sting") log.push([A.sting(args[0], t), "sting:" + args[0]]);
      else if (op === "jump") log.push([A.jump(t), "land"]);
      else if (op === "duck") A.duck(args[0], args[1], t);
      else if (op === "stop") A.stop(t);
      else if (op === "play") A.play(args[0], Object.assign({ at: A.state().song ? undefined : t }, args[1] || {}));
      else A[op](...args);
    }
    const p0 = performance.now(); A.pump(now + 0.12); pumpMs += performance.now() - p0; pumps++;
  }
  const r0 = performance.now(), buf = await real.startRendering(), renderMs = performance.now() - r0, out = [];
  for (let c = 0; c < ch; c++) out.push(f32b64(buf.getChannelData(c)));
  const per = {}; for (const k in counts) per[k] = counts[k] - base[k];
  per.pumpMsMax = 0; return { ch: out, sr, counts: per, log, perf: { pumpMsAvg: pumpMs / pumps, renderMs } };
};
