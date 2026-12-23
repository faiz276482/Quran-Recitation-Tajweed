// Port of faster_whisper.feature_extractor.FeatureExtractor(feature_size=80)(audio, padding=0)
const MEL = (() => {
  const SR = 16000, NFFT = 400, HOP = 160, NM = 80, NB = NFFT / 2 + 1;
  const filt = new Float32Array(NM * NB);
  {
    const fft = Array.from({ length: NB }, (_, k) => k * SR / NFFT);
    const maxMel = 45.245640471924965, fsp = 200 / 3, minLogHz = 1000, minLogMel = minLogHz / fsp, logstep = Math.log(6.4) / 27;
    const freqs = Array.from({ length: NM + 2 }, (_, i) => {
      const m = maxMel * i / (NM + 1);
      return m >= minLogMel ? minLogHz * Math.exp(logstep * (m - minLogMel)) : fsp * m;
    });
    for (let i = 0; i < NM; i++) {
      const enorm = 2 / (freqs[i + 2] - freqs[i]);
      for (let k = 0; k < NB; k++) {
        const lower = (fft[k] - freqs[i]) / (freqs[i + 1] - freqs[i]);
        const upper = (freqs[i + 2] - fft[k]) / (freqs[i + 2] - freqs[i + 1]);
        filt[i * NB + k] = Math.max(0, Math.min(lower, upper)) * enorm;
      }
    }
  }
  const win = Float64Array.from({ length: NFFT }, (_, n) => 0.5 - 0.5 * Math.cos(2 * Math.PI * n / NFFT));
  const cosT = new Float64Array(NB * NFFT), sinT = new Float64Array(NB * NFFT);
  for (let k = 0; k < NB; k++) for (let n = 0; n < NFFT; n++) {
    const a = 2 * Math.PI * ((k * n) % NFFT) / NFFT; cosT[k * NFFT + n] = Math.cos(a); sinT[k * NFFT + n] = Math.sin(a);
  }
  // returns {data: Float32Array [80 x frames] row-major, frames}
  return function mel(x) {
    const L = x.length, pad = NFFT / 2, P = new Float64Array(L + 2 * pad);
    for (let i = 0; i < P.length; i++) {
      let j = i - pad;
      if (j < 0) j = -j; else if (j >= L) j = 2 * (L - 1) - j; // reflect
      P[i] = Math.fround(x[j]);
    }
    const nFrames = 1 + Math.floor((P.length - NFFT) / HOP) - 1; // last frame dropped
    const out = new Float32Array(NM * nFrames), fr = new Float64Array(NFFT), pw = new Float64Array(NB);
    let mx = -Infinity;
    for (let t = 0; t < nFrames; t++) {
      const o = t * HOP;
      for (let n = 0; n < NFFT; n++) fr[n] = P[o + n] * Math.fround(win[n]);
      for (let k = 0; k < NB; k++) {
        let re = 0, im = 0; const b = k * NFFT;
        for (let n = 0; n < NFFT; n++) { re += fr[n] * cosT[b + n]; im -= fr[n] * sinT[b + n]; }
        re = Math.fround(re); im = Math.fround(im);
        pw[k] = re * re + im * im;
      }
      for (let i = 0; i < NM; i++) {
        let s = 0; const b = i * NB;
        for (let k = 0; k < NB; k++) s += filt[b + k] * Math.fround(pw[k]);
        const v = Math.log10(Math.max(s, 1e-10));
        out[i * nFrames + t] = v; if (v > mx) mx = v;
      }
    }
    for (let i = 0; i < out.length; i++) out[i] = (Math.max(out[i], mx - 8) + 4) / 4;
    return { data: out, frames: nFrames };
  };
})();
if (typeof module !== "undefined") module.exports = MEL;

