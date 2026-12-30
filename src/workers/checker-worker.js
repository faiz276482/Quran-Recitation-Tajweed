/* Recitation checker, runs in a Web Worker: ONNX model (onnxruntime-web) + rule engine (Python in Pyodide). */
const PYO = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
const ORTD = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/";
const MODELS = { std: ["https://huggingface.co/HisnLabs/tajweed-v2/resolve/main/onnx/model-int8.onnx", 23173931], high: ["https://huggingface.co/HisnLabs/tajweed-v2/resolve/main/onnx/model-fp32.onnx", 82523204] }; /* same model; "high" is the full-precision export (not compressed to 8-bit) */
const WHEELS = [["quran-transcript", "0.7.1"], ["xmltodict", "1.0.6"]];
importScripts(ORTD + "ort.min.js", PYO + "pyodide.js");
/* keep every part of the checker (Python runtime, its packages, the model runner) on the phone, so a reload doesn't download them again */
const KEPT = "tajweed-v1";
/* the Python files loadPyodide and loadPackage fetch, with their sizes (for the bar only: a wrong name or size would show a wrong total, nothing else) */
const PYFILES = [["pyodide.asm.wasm", 10105545], ["python_stdlib.zip", 2360737], ["pyodide-lock.json", 112205], ["numpy-2.0.2-cp312-cp312-pyodide_2024_0_wasm32.whl", 3061133], ["pydantic-2.10.5-py3-none-any.whl", 431426],
  ["pydantic_core-2.27.2-cp312-cp312-pyodide_2024_0_wasm32.whl", 1390305], ["typing_extensions-4.11.0-py3-none-any.whl", 34698], ["annotated_types-0.6.0-py3-none-any.whl", 10719]];
keepFiles(KEPT, [PYO, ORTD]);
let session = null, py = null, phonemes = null, check = null, readyP = null;
/* listen, and give the rules the whole picture of this recording (set_lp in checker-glue.py): judge it before the next LISTEN */
async function LISTEN(...a) {
  const r = await HEARLONG(ort, session, phonemes, ...a), lp = py.toPy(r[3]), ft = py.toPy(r[4]), ph = py.toPy(phonemes);
  self.setLpPy(lp, ft, ph); for (const x of [lp, ft, ph]) x.destroy();
  return r;
}
/* ONE "listen again" routine for every checker: each word marked wrong is heard again together with the word before and the word after it — never alone,
   because how a word sounds depends on its neighbours (a joined lām, a dropped hamzat al-waṣl, a merged nūn) — on its own short stretch.
   If that listen says the word was right it is shown as "unsure". list: [{words, win(i0, i1, heard, probs, times) → {heard, expected, words}}] */
async function relisten(list, audio, flags) {
  const SR = 16000, dur = audio.length / SR; let todo = [];
  for (const it of list) if (it.words) it.words.forEach((w, i) => { if (w.ok === false && w.t) todo.push([it, i]); });
  todo = todo.slice(0, 30);
  for (let q = 0; q < todo.length; q++) {
    const [it, i] = todo[q], W = it.words;
    const i0 = i > 0 && W[i - 1].t ? i - 1 : i, i1 = i + 1 < W.length && W[i + 1].t ? i + 1 : i;
    const s0 = Math.max(0, W[i0].t[0] - 0.15), e0 = Math.min(dur, W[i1].t[1] + (i1 === i ? 0.35 : 0.15));
    if (e0 - s0 < 0.5) continue;
    post({ type: "stage", text: "Listening again to word " + (q + 1) + " of " + todo.length + "…", ...flags });
    try {
      const [h, p, t] = await LISTEN(audio.subarray(Math.floor(s0 * SR), Math.floor(e0 * SR)), 0);
      if (h.length < 3) continue;
      const y = it.win(i0, i1, h, p, t), mid = y && y.words && y.words[i - i0];
      if (mid) { W[i].win = { h: y.heard, e: y.expected, ok: !!mid.ok, n: mid.notes }; if (mid.ok) W[i].maybe = 1; }
    } catch (e) {}
  }
}
async function wheelUrl(name, ver) {
  const key = "wheel:" + name + "@" + ver;
  let cache = null; try { cache = await caches.open(KEPT); const h = await cache.match("https://local/" + key); if (h) return await h.text(); } catch (e) {}
  const j = await (await fetch(`https://pypi.org/pypi/${name}/${ver}/json`)).json();
  const u = j.urls.find(x => x.packagetype === "bdist_wheel").url;
  if (cache) try { await cache.put("https://local/" + key, new Response(u)); } catch (e) {}
  return u;
}
async function init(src) {
  phonemes = src.phonemes;
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = ORTD;
  const [MODEL, MSIZE] = MODELS[src.quality] || MODELS.std; 
  await willNeed(KEPT, [[MODEL, "model", MSIZE], RUNNER, ["https://local/wheel:quran-transcript@0.7.1", "quran-transcript", 6543898], ["https://local/wheel:xmltodict@1.0.6", "xmltodict", 15e3], ...PYFILES.map(([f, n]) => [PYO + f, PYO + f, n])]);
  const modelP = getBytes(KEPT, MODEL, "model", MSIZE), runP = getRunner(KEPT); modelP.catch(() => {}); runP.catch(() => {});   /* awaited below */
  post({ type: "stage", text: "Starting the checker on this phone…" });
  py = await loadPyodide({ indexURL: PYO });
  post({ type: "stage", text: "Loading the tajweed rules…" });
  await py.loadPackage(["numpy", "pydantic"]);
  py.FS.mkdirTree("/app");
  for (const [n, v] of WHEELS) {
    const b = await getBytes(KEPT, await wheelUrl(n, v), n, n === "xmltodict" ? 15e3 : 6543898);
    py.FS.writeFile("/tmp/" + n + ".whl", b);
  }
  py.FS.writeFile("/app/Levenshtein.py", src.lev);
  py.FS.writeFile("/app/fuzzysearch.py", src.fuzzy);
  py.FS.writeFile("/app/imam.py", src.imam);
  py.runPython(`
import sys, zipfile
for n in ${JSON.stringify(WHEELS.map(w => w[0]))}: zipfile.ZipFile("/tmp/" + n + ".whl").extractall("/app")
sys.path.insert(0, "/app")
` + src.glue);
  check = py.globals.get("check"); self.setLpPy = py.globals.get("set_lp");
  if (src.lexUrl) { try { const r = await _fetch(src.lexUrl); if (r.ok) py.globals.get("pt_lex")(await r.text()); } catch (e) {} }
  self.ptPrepPy = py.globals.get("pt_prep"); self.ptFollowPy = py.globals.get("pt_follow"); self.ptCheckPy = py.globals.get("pt_check");
  self.alignPy = py.globals.get("align"); self.followPy = py.globals.get("follow"); self.judgeManyPy = py.globals.get("judge_many"); self.expPy = py.globals.get("expected_ph"); self.winPy = py.globals.get("check_window"); self.fracPy = py.globals.get("fractions");
  post({ type: "stage", text: "Preparing the model…" });
  await runP; session = await ort.InferenceSession.create(await modelP, { executionProviders: ["wasm"] });
}
/* “part i of n” of a long recording; flags = which screen shows it (none = āyah by āyah) */
const parts = flags => (i, n) => post({ type: "stage", text: "", part: [i, n], ...flags });
async function hearIt(m, flags) {
  const r = await LISTEN(m.audio, 0, flags && parts(flags));
  if (r[0].length < 3) throw new Error("No recitation heard. Hold the phone closer and try again.");
  return r;
}
/* the live follower: judge(heard, probs, times) in Python, with the time each step took (dev metrics) */
async function followIt(m, judge) {
  const T0 = performance.now();
  const [heard, probs, times] = await LISTEN(m.audio, 0);
  const T1 = performance.now();
  const r = heard.length < 2 ? { words: [], covered: 0 } : JSON.parse(judge(heard, py.toPy(probs), py.toPy(times)));
  r.tm = { model: Math.round(T1 - T0), py: Math.round(performance.now() - T1) };
  return r;
}
/* one entry per question the page can ask: it returns the answer or throws; onmessage below sends either back */
const ASK = {
  fractions: m => JSON.parse(self.fracPy(m.surah, m.ayah)),
  ptprep: m => JSON.parse(self.ptPrepPy(m.text)),
  follow: m => followIt(m, (h, p, t) => self.followPy(m.surah, m.ayah, m.start, h, p, t, !!m.strict)),
  ptfollow: m => followIt(m, (h, p, t) => self.ptFollowPy(m.text, m.start, h, p, t)),
  async align(m) {
    const [heard, , times] = await LISTEN(m.audio, 0);
    return JSON.parse(self.alignPy(m.surah, m.ayah, heard, py.toPy(times)));
  },
  /* DEV: what the model heard on a whole recording, next to the expected sounds */
  async devheard(m) {
    const [heard, , times] = await LISTEN(m.audio, 0);
    let exp = []; try { exp = JSON.parse(self.expPy(m.surah, m.first, m.last)); } catch (e) {}
    return { heard: String(heard), times: Array.from(times).map(x => Math.round(x * 100) / 100), exp };
  },
  /* practise one word: the learner says it together with the word before and after; judge just that stretch of the āyah */
  async winCheck(m) {
    const [heard, probs, times] = await hearIt(m);
    /* the learner may say the word with both neighbours, with one, or alone: judge each stretch and keep the one whose expected length best matches what was heard */
    const alts = [[m.i0, m.i1], [m.k, m.i1], [m.i0, m.k], [m.k, m.k]].filter((x, j, a) => a.findIndex(y => y[0] === x[0] && y[1] === x[1]) === j);
    let best = null;
    for (const [a, b] of alts) {
      const y = JSON.parse(self.winPy(m.surah, m.ayah, a, b, heard, py.toPy(probs), py.toPy(times), !!m.strict));
      const ex = y.expected ? y.expected.length : 0, hd = y.heard ? y.heard.length : 0, d = ex ? Math.abs(Math.log((hd || 1) / ex)) : 9;
      if (!best || d < best.d - 0.08) best = { y, d, sub: [a, b] };
    }
    best.y.sub = best.sub; best.y.all = String(heard);   /* all = everything the model heard, shown to the learner */
    return best.y;
  },
  async ptcheck(m) {
    const [heard, probs, times] = await hearIt(m, { pt: 1 });
    if (m.alts) return { alts: m.alts.map((t, j) => JSON.parse(self.ptCheckPy(t, heard, py.toPy(probs), py.toPy(times), !!m.strict, !!(m.mid && m.mid[j])))), all: String(heard) };
    const r = JSON.parse(self.ptCheckPy(m.text, heard, py.toPy(probs), py.toPy(times), !!m.strict)); r.all = String(heard);
    if (m.passes !== 1) { const toks = m.text.split(/\s+/).filter(t => /[\u0621-\u064a\u0671]/.test(t)); await relisten([{ words: r.words, win: (i0, i1, h, p, t) => JSON.parse(self.ptCheckPy(toks.slice(i0, i1 + 1).join(" "), h, p, t, !!m.strict, i0 > 0)) }], m.audio, { pt: 1 }); }
    return r;
  },
  async judgeMany(m) {
    const [heard, probs, times] = await LISTEN(m.audio, 0, parts({ hz: 1 }));
    const r = heard.length < 3 ? [] : JSON.parse(self.judgeManyPy(m.surah, m.first, m.last, m.partial, heard, py.toPy(probs), py.toPy(times), !!m.strict));
    /* second look: hear each complete āyah again on its own stretch of the recording — the way single-āyah practice does —
       so sounds at the start and end of an āyah aren't misjudged by a cut made inside one long pass; keep the kinder of the two verdicts */
    const SR = 16000, dur = m.audio.length / SR, ONE = m.passes === 1;   /* one go = skip the second look and the re-listen */
    for (let k = 0; !ONE && k < r.length; k++) {
      const x = r[k]; if (!x.span || x.ayah > m.last || !(x.words && x.words.length)) continue;
      const pv = k > 0 && r[k - 1].span ? r[k - 1].span[1] : null, nx = k + 1 < r.length && r[k + 1].span ? r[k + 1].span[0] : null;
      const a0 = Math.max(0, pv != null ? Math.max((pv + x.span[0]) / 2, x.span[0] - 0.6) : x.span[0] - 0.6);
      const a1 = Math.min(dur, nx != null ? Math.min((x.span[1] + nx) / 2, x.span[1] + 0.6) : x.span[1] + 0.6);
      if (a1 - a0 < 0.6) continue;
      post({ type: "stage", text: "Double-checking āyah " + x.ayah + "…", hz: 1 });
      try {
        const [h, p, t] = await LISTEN(m.audio.subarray(Math.floor(a0 * SR), Math.floor(a1 * SR)), 0);
        if (h.length < 3) continue;
        const y = JSON.parse(check(m.surah, x.ayah, h, py.toPy(p), py.toPy(t), !!m.strict));
        if (y && y.words && y.words.length === x.words.length && (y.score || 0) > (x.score || 0)) {
          for (const w of y.words) if (w.t) w.t = [w.t[0] + a0, w.t[1] + a0];
          y.ayah = x.ayah; y.span = x.span; y.relook = 1; r[k] = y;
        }
      } catch (e) {}
    }
    if (!ONE) await relisten(r.filter(x => x.words && x.ayah <= m.last).map(x => ({ words: x.words, win: (i0, i1, h, p, t) => JSON.parse(self.winPy(m.surah, x.ayah, i0, i1, h, py.toPy(p), py.toPy(t), !!m.strict)) })), m.audio, { hz: 1 });
    return r;
  },
  async check(m) {
    const t0 = performance.now();
    const [heard, probs, times] = await hearIt(m, {});
    const out = JSON.parse(check(m.surah, m.ayah, heard, py.toPy(probs), py.toPy(times), !!m.strict));
    if (m.passes !== 1) await relisten([{ words: out.words, win: (i0, i1, h, p, t) => JSON.parse(self.winPy(m.surah, m.ayah, i0, i1, h, py.toPy(p), py.toPy(t), !!m.strict)) }], m.audio, { ay: 1 });
    out.all = String(heard); out.ms = Math.round(performance.now() - t0);
    return out;
  },
};
onmessage = async ({ data: m }) => {
  if (m.type === "init") {
    readyP = readyP || init(m.src);
    try { await readyP; post({ type: "ready" }); }
    catch (e) { readyP = null; post({ type: "error", id: null, message: errText(e) }); }
  } else if (ASK[m.type]) {
    try { if (!readyP) throw new Error("not initialised"); await readyP; post({ type: "result", id: m.id, result: await ASK[m.type](m) }); }
    catch (e) { post({ type: "error", id: m.id, message: errText(e) }); }
  }
};
