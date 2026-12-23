// Port of tajweed-v2 inference.hear(): audio (Float32Array, 16 kHz mono) -> [heard, probs, times]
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
  return [out.join(""), probs, times];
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
  let out = "", probs = [], times = [], end = 0;
  for (let k = 0; k + 1 < cuts.length; k++) {
    if (onPart) onPart(k + 1, cuts.length - 1);
    const off = cuts[k] / SR, [h, p, t] = await HEAR(ort, session, phonemes, audio.subarray(cuts[k], cuts[k + 1]), riwayaIndex);
    if (!h) continue;
    out += h; probs = probs.concat(p); times = times.concat(t.slice(0, -1).map(x => x + off)); end = t[t.length - 1] + off;
  }
  times.push(end);
  return [out, probs, times];
}
if (typeof module !== "undefined") module.exports = HEAR;

