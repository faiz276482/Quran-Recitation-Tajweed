// Port of tajweed-v2 inference.hear(): audio (Float32Array, 16 kHz mono) -> [heard, probs, times, lp, ft]
// lp = the log-probability of every sound in every frame (T x V, row by row), ft = the time of each frame: the rules weigh doubtful sounds with them
async function HEAR(ort, session, phonemes, audio, riwayaIndex) {
  const LEAD = 6400;
  const a = new Float32Array(audio.length + 2 * LEAD); a.set(audio, LEAD);
  const m = MEL(a);
  const F = Math.min(3000, Math.floor(m.frames / 2) * 2);
  const mel = new Float32Array(80 * F);
  for (let i = 0; i < 80; i++) mel.set(m.data.subarray(i * m.frames, i * m.frames + F), i * F);
  const feeds = { mel: new ort.Tensor("float32", mel, [1, 80, F]), riwaya: new ort.Tensor("int64", BigInt64Array.from([BigInt(riwayaIndex)]), [1]) };
  const res = await session.run(feeds);
  const lp = res[session.outputNames[0]], T = lp.dims[1], V = lp.dims[2], d = lp.data; if (lp.dims.length !== 3) throw new Error("unexpected model output");
  const step = a.length / 16000 / T, lead = LEAD / 16000;
  const out = [], probs = [], times = []; let prev = 0, last = -1;
  for (let t = 0; t < T; t++) {
    let bi = 0, bv = -Infinity;
    for (let v = 0; v < V; v++) { const x = d[t * V + v]; if (x > bv) { bv = x; bi = v; } }
    if (bi !== prev && bi !== 0) { out.push(phonemes[bi - 1]); probs.push(Math.exp(bv)); times.push((t + 0.5) * step - lead); }
    if (bi !== 0) last = t;
    prev = bi;
  }
  times.push(last >= 0 ? (last + 1) * step - lead : 0);
  return [out.join(""), probs, times, d, Array.from({ length: T }, (_, t) => (t + 0.5) * step - lead)];
}
// Long recordings: the model hears at most 30 s, so cut at the quietest moment of each window and join the results.
async function HEARLONG(ort, session, phonemes, audio, riwayaIndex, onPart) {
  const SR = 16000, MAX = 28 * SR, MIN = 18 * SR, W = 320;
  if (audio.length <= MAX) return HEAR(ort, session, phonemes, audio, riwayaIndex);
  const cuts = [0];
  while (audio.length - cuts[cuts.length - 1] > MAX) {
    const st = cuts[cuts.length - 1]; let best = st + MAX, bv = Infinity;
    for (let i = st + MIN; i + W <= st + MAX; i += W) {
      let e = 0; for (let j = i; j < i + W; j++) e += audio[j] * audio[j];
      if (e < bv) { bv = e; best = i + W / 2; }
    }
    cuts.push(best);
  }
  cuts.push(audio.length);
  let out = "", probs = [], times = [], end = 0, ft = []; const lps = [];
  for (let k = 0; k + 1 < cuts.length; k++) {
    if (onPart) onPart(k + 1, cuts.length - 1);
    const off = cuts[k] / SR, [h, p, t, d, f] = await HEAR(ort, session, phonemes, audio.subarray(cuts[k], cuts[k + 1]), riwayaIndex);
    /* the silence added around each part overlaps its neighbours: only the frames of the part itself, so the times keep rising */
    const V = d.length / f.length, z = (cuts[k + 1] - cuts[k]) / SR; let a = k ? f.findIndex(x => x >= 0) : 0, b = f.length;
    if (k + 2 < cuts.length) while (b > a && f[b - 1] >= z) b--;
    lps.push(d.subarray(a * V, b * V)); for (let i = a; i < b; i++) ft.push(f[i] + off);
    if (!h) continue;
    out += h; probs = probs.concat(p); times = times.concat(t.slice(0, -1).map(x => x + off)); end = t[t.length - 1] + off;
  }
  times.push(end);
  const lp = new Float32Array(lps.reduce((n, x) => n + x.length, 0)); let n = 0; for (const x of lps) { lp.set(x, n); n += x.length; }
  return [out, probs, times, lp, ft];
}
if (typeof module !== "undefined") module.exports = HEAR;

