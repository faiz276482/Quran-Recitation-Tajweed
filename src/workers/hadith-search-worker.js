/* Smart hadith search, runs in a Web Worker: the multilingual-e5-small model (MIT, intfloat; ONNX export by Xenova)
   in onnxruntime-web turns the user's words into a meaning vector, which is compared with the app's prebuilt index
   (scripts/make_hadith_emb.py). It only RANKS hadith numbers: no text is written, nothing is generated. */
const ORTD = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/";
/* pinned to one Hugging Face revision: the index (HSS_V) is built with exactly these files (MODEL_REV in scripts/make_hadith_emb.py).
   A new model = a new revision here + a new index; phones then download it once and the old copy is deleted (init). */
const HF = "https://huggingface.co/Xenova/multilingual-e5-small/resolve/761b726dd34fb83930e26aab4e9ac3899aa1fa78/";
const FILES = { model: [HF + "onnx/model_quantized.onnx", "search model", 118308185], tok: [HF + "tokenizer.json", "search word list", 17082730] };
const KEPT = "hsearch-v1", KEEP = [ORTD, HF];
if (typeof importScripts === "function") { importScripts(ORTD + "ort.min.js"); keepFiles(KEPT, KEEP); }   /* kept on the phone; not in Node (tests) */

/* XLM-RoBERTa sentencepiece (Unigram) tokenizer, as in tokenizer.json: NFKC-like normalisation, Metaspace “▁” split
   on spaces, Viterbi best split of each word, <s> … </s>; checked against the Python `tokenizers` library */
let VOC = null, MAXP = 0, UNK = 3, UNKS = -100;
function tokInit(j) {
  const v = j.model.vocab; VOC = new Map(); let mn = 0;
  for (let i = 0; i < v.length; i++) { const [p, s] = v[i]; if (i > 3) VOC.set(p, i); if (s < mn) mn = s; if (p.length > MAXP) MAXP = p.length; }
  SC = new Float32Array(v.length); for (let i = 0; i < v.length; i++) SC[i] = v[i][1];
  UNK = j.model.unk_id != null ? j.model.unk_id : 3; UNKS = mn - 10;
}
let SC = null;
/* where the tokenizer's normaliser (sentencepiece nmt_nfkc charsmap) differs from per-character NFKC: removed, turned into a space, or kept */
const NX_DROP=new Set([1, 2, 3, 4, 5, 6, 7, 8, 11, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 127, 143, 159]),NX_SP=new Set([9, 10, 12, 13, 5760, 8203, 8204, 8205, 8206, 8207, 8232, 8233, 9601, 65279, 65533]),NX_KEEP=[[13055, 13055], [42994, 42996], [43881, 43881], [65374, 65374], [67457, 67461], [67463, 67504], [67506, 67514], [122928, 122989], [127340, 127340], [127547, 127547], [130032, 130041]];
function norm(t) { // each character on its own (NFKC on the whole text would reorder Arabic marks, the tokenizer doesn't)
  let o = "";
  for (const c of t) { const p = c.codePointAt(0); o += NX_DROP.has(p) ? "" : NX_SP.has(p) ? " " : NX_KEEP.some(([a, z]) => p >= a && p <= z) ? c : c.normalize("NFKC"); }
  o = o.replace(/(\P{M})(\p{M})/gu, (x, c, m) => { const y = x.normalize("NFC"); return y.length < x.length ? y : x; }); // ا + ٓ = آ, as the tokenizer composes
  return o.replace(/\s+/g, " ").trim();
}
function wordIds(w) {
  const c = Array.from(w), n = c.length, best = new Float64Array(n + 1).fill(-Infinity), from = new Int32Array(n + 1), id = new Int32Array(n + 1);
  best[0] = 0;
  for (let e = 1; e <= n; e++) {
    let piece = "";
    for (let s = e - 1; s >= 0 && e - s <= MAXP; s--) {
      piece = c[s] + piece;
      if (best[s] === -Infinity) continue;
      const i = VOC.get(piece);
      if (i !== undefined && best[s] + SC[i] > best[e]) { best[e] = best[s] + SC[i]; from[e] = s; id[e] = i; }
    }
    if (best[e] === -Infinity && !VOC.has(c[e - 1])) { best[e] = best[e - 1] + UNKS; from[e] = e - 1; id[e] = UNK; } // a character the vocabulary lacks
  }
  const out = []; for (let e = n; e > 0; e = from[e]) out.push(id[e]);
  out.reverse();
  return out.filter((x, k) => !(x === UNK && out[k - 1] === UNK)); // consecutive unknowns fuse into one
}
function encode(text, max) {
  const ids = [0];
  for (const w of norm(text).split(" ")) { if (!w) continue; for (const i of wordIds("\u2581" + w)) ids.push(i); }
  if (ids.length > max - 1) ids.length = max - 1;
  ids.push(2);
  return ids;
}

/* vowel marks, Qurʾānic marks and tatweel are dropped, as in scripts/make_hadith_emb.py (with them the tokenizer splits Arabic into single letters) */
const MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
/* keyword terms: the SAME rules as terms() in scripts/make_hadith_emb.py (change both together) */
const KW_STOP = new Set("a an the and or of to in on at by for with from is are was were be been am i you he she it we they his her its their our your my me him them this that these those as not no so if then than there here who whom which what when where why how all any some one said say says narrated reported messenger allah apostle prophet peace upon saw pbuh hadith about regarding consider considered something someone".split(" "));
const KW_AR_STOP = new Set(["\u064A\u0639\u062A\u0628\u0631", "\u062A\u0639\u062A\u0628\u0631", "\u064A\u0639\u062F", "\u062A\u0639\u062F", "\u062D\u062F\u064A\u062B", "\u0627\u062D\u0627\u062F\u064A\u062B", "\u0628\u0627\u0631\u064A", "\u0645\u062A\u0639\u0644\u0642"]); // (normalised spelling) filler around a remembered hadith: AR_STOP in make_hadith_emb.py
const KW_AR = { "\u0625": "\u0627", "\u0623": "\u0627", "\u0622": "\u0627", "\u0671": "\u0627", "\u0649": "\u064A", "\u0629": "\u0647", "\u06CC": "\u064A", "\u06A9": "\u0643", "\u06C1": "\u0647", "\u06C3": "\u0647", "\u06D2": "\u064A" };
function kwTerms(t) {
  const out = [], ar = [];
  for (let w of t.toLowerCase().match(/[a-z]+/g) || []) {
    if (KW_STOP.has(w) || w.length < 3) continue;
    for (const suf of ["ing", "ed", "es", "s", "ly"]) if (w.endsWith(suf) && w.length - suf.length >= 3) { w = w.slice(0, -suf.length); break; }
    if (w.endsWith("e") && w.length > 3) w = w.slice(0, -1);
    out.push(w);
  }
  const a = t.replace(MARKS, "").replace(/[\u0625\u0623\u0622\u0671\u0649\u0629\u06CC\u06A9\u06C1\u06C3\u06D2]/g, c => KW_AR[c]).replace(/\u0621/g, ""); // lone hamza out
  for (let w of a.match(/[\u0622-\u064A\u0671-\u06D3]+/g) || []) {
    if (w.startsWith("\u0648\u0627\u0644") && w.length > 5) w = w.slice(3);
    else if (w.startsWith("\u0627\u0644") && w.length > 4) w = w.slice(2);
    if (w.length >= 2 && !KW_AR_STOP.has(w)) { out.push(w); ar.push(w); }
  }
  for (const w of ar) { const k = kwSkel(w); if (k) out.push(k); } // rough roots: ابتسام / تبسمك → ~بسم
  return out;
}
function kwSkel(w) {
  const w0 = w;
  if ("\u0648\u0641\u0628\u0644\u0643".includes(w[0]) && w.length > 4) w = w.slice(1);
  if (w.startsWith("\u0627\u0644") && w.length > 4) w = w.slice(2);
  for (const s of ["\u0647\u0627", "\u0647\u0645", "\u0643\u0645", "\u0643\u0646", "\u0646\u0627", "\u0647\u0646", "\u0648\u0646", "\u064A\u0646", "\u0627\u0646", "\u0627\u062A", "\u0643", "\u0647", "\u064A"])
    if (w.endsWith(s) && w.length - s.length >= 3) { w = w.slice(0, -s.length); break; }
  if (w[0] === "\u062A" && w.length > 3) w = w.slice(1); // tafaʿʿala: تبسم
  else if (w[0] === "\u0627" && w.length > 4 && w[2] === "\u062A") w = w.slice(0, 2) + w.slice(3); // iftaʿala: ابتسم
  const k = w.replace(/[\u0627\u0648\u064A]/g, "");
  return k.length >= 3 && k !== w0 ? "~" + k : null; // a word already bare letters (بسم of Bismillāh) gets no root term
}
/* kw.txt = terms (one per line), kw.bin = per term varint(count) + varint gaps of hadith positions */
/* reads the packed numbers of kw.bin one after another, from byte o */
function reader(b, o) { const rd = () => { let n = 0, s = 0, x; do { x = b[o++]; n += (x & 127) * 2 ** s; s += 7; } while (x & 128); return n; }; rd.at = () => o; return rd; }
/* every hadith / āyah position of the term stored at byte at */
function eachPos(b, at, f) { const rd = reader(b, at), cnt = rd(); let i = -1; for (let k = 0; k < cnt; k++) { i += rd() + 1; f(i); } }
function kwInit(txt, bin) {
  const T = new TextDecoder().decode(txt).split("\n"), b = new Uint8Array(bin), map = new Map();
  const rd = reader(b, 0);
  for (const t of T) { const at = rd.at(), cnt = rd(); map.set(t, [at, cnt]); for (let k = 0; k < cnt; k++) rd(); }
  return { map, b };
}
function kwScore(q, N) {
  const { map, b } = KW, sc = new Float32Array(N), qt = [...new Set(kwTerms(q))].filter(t => map.has(t));
  let tot = 0;
  const add = (t, w) => {
    const [at, cnt] = map.get(t), idf = Math.log(1 + (N - cnt + 0.5) / (cnt + 0.5));
    eachPos(b, at, i => { sc[i] += w * idf; });
    return idf;
  };
  for (const t of qt) tot += add(t, 1);
  /* words linked across the app's Arabic / English / Urdu (links.json): each counts 0.5 × its link score; they add to the
     score but not to the total, so a hadith matching the user's own words still ranks first */
  const seen = new Set(qt);
  if (KWL) for (const t of qt) for (const [d, u] of KWL[t] || []) if (!seen.has(u) && map.has(u)) { seen.add(u); add(u, 0.5 * d); }
  if (tot) for (let i = 0; i < N; i++) sc[i] /= tot;
  return sc;
}
/* which of the typed words a hadith has (itself, its root or a linked word in another language): the 🎯 score is lowered
   when a hadith shares only a few of them, and words no hadith in the app has at all are reported ("cauliflower") */
function kwPost(t, P, X) {
  if (P.has(t)) return P.get(t);
  const { map, b } = X, [at, cnt] = map.get(t), out = new Set();
  eachPos(b, at, i => out.add(i));
  P.set(t, out); return out;
}
function kwCover(q, X) {
  X = X || KW; if (!X) return { units: [], miss: [], nar: [] };
  /* each word counts by how telling it is (idf: a word few hadith have weighs more than "is" / "کا"), as a scholar weighs
     the specific words of a matn over common ones; a word no hadith has weighs the most */
  const P = new Map(), units = [], miss = [], nar = [], seenW = new Set(), N = IX.N, idf = t => Math.log(1 + (N - X.map.get(t)[1] + 0.5) / (X.map.get(t)[1] + 0.5));
  for (const w of q.match(/[A-Za-z]+|[\u0600-\u06FF]+/g) || []) {
    const ts = kwTerms(w); if (!ts.length || seenW.has(ts[0])) continue; seenW.add(ts[0]);
    const have = ts.filter(t => X.map.has(t));
    if (!have.length) { if (X !== KW && ts.some(t => KW.map.has(t))) { nar.push(w); continue; } miss.push(w); units.push({ w, k: Math.log(1 + (N + 0.5) / 0.5), p: [] }); continue; }
    const all = new Set(have); if (KWL) for (const t of have) for (const [, u] of KWL[t] || []) if (X.map.has(u)) all.add(u);
    const plain = have.filter(t => t[0] !== "~");
    units.push({ w, k: Math.max(...(plain.length ? plain : have).map(idf)), p: [...all].map(t => kwPost(t, P, X)) });
  }
  return { units, miss, nar };
}
function kwShare(C, i) {
  if (!C.units.length) return [1, []];
  let a = 0, t = 0; const w = [];
  for (const u of C.units) { const m = u.p.some(p => p.has(i)); t += u.k; if (m) a += u.k; w.push([u.w, m ? 1 : 0]); }
  return [a / t, w];
}
let KW = null, KWL = null, KWM = null; // KWM: the same index built from the matn only (kwm.*), for “Ignore narrator names”
let sess = null, readyP = null, IX = null;
async function init() {
  post({ type: "stage", text: "Loading the search model…" });
  try { const c = await caches.open(KEPT); for (const k of await c.keys()) if (!KEEP.some(p => k.url.startsWith(p))) await c.delete(k); } catch (e) {} // an older model

  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = ORTD;
  await willNeed(KEPT, [FILES.model, FILES.tok, RUNNER]);
  const [m, t] = await Promise.all([getBytes(KEPT, ...FILES.model), getBytes(KEPT, ...FILES.tok), getRunner(KEPT)]);
  tokInit(JSON.parse(new TextDecoder().decode(t)));
  sess = await ort.InferenceSession.create(m, { executionProviders: ["wasm"] });
}
async function embed(q) {
  const ids = encode("query: " + q.replace(MARKS, ""), 512), T = ids.length;
  const feed = { input_ids: new ort.Tensor("int64", BigInt64Array.from(ids.map(BigInt)), [1, T]),
    attention_mask: new ort.Tensor("int64", new BigInt64Array(T).fill(1n), [1, T]) };
  if (sess.inputNames.includes("token_type_ids")) feed.token_type_ids = new ort.Tensor("int64", new BigInt64Array(T), [1, T]);
  const h = (await sess.run(feed)).last_hidden_state.data, D = 384, v = new Float32Array(D);
  for (let t = 0; t < T; t++) for (let d = 0; d < D; d++) v[d] += h[t * D + d];
  let s = 0; for (let d = 0; d < D; d++) s += v[d] * v[d]; s = Math.sqrt(s) || 1;
  for (let d = 0; d < D; d++) v[d] /= s;
  return v;
}
/* the index: per language one int8 row of 384 per hadith (all-zero = no text in that language); a hadith's score is the
   best cosine over its languages */
function setIndex(m) {
  const D = 384, books = m.ids, N = m.n, L = [];
  for (const k of Object.keys(m.bins)) {
    const a = new Int8Array(m.bins[k]), nr = new Float32Array(N);
    for (let i = 0; i < N; i++) { let s = 0; for (let d = 0, o = i * D; d < D; d++) s += a[o + d] * a[o + d]; nr[i] = s ? 1 / Math.sqrt(s) : 0; }
    L.push([k, a, nr]);
  }
  const who = []; for (const b of Object.keys(books)) for (const n of books[b]) who.push([b, n]);
  /* very short texts (a few words) come up for almost any query, so their score is lowered a little (len.bin = characters / 2) */
  const ln = new Uint8Array(m.len), pen = new Float32Array(N); for (let i = 0; i < N; i++) pen[i] = 0.04 * Math.max(0, 1 - ln[i] * 2 / 150);
  IX = { L, who, N, pen }; KW = m.kwt ? kwInit(m.kwt, m.kwb) : null; KWL = m.links || null;
  /* chain.bin: entries that only give another chain for the hadith before them (“bi-hādhā l-isnād mithlahu”) → that hadith */
  CHP = new Map(); CHK = new Map(); if (m.chain) { const p = new Int32Array(m.chain); for (let x = 0; x < p.length; x += 2) { CHP.set(p[x], p[x + 1]); if (!CHK.has(p[x + 1])) CHK.set(p[x + 1], []); CHK.get(p[x + 1]).push(p[x]); } }
  /* owner's rule for the main card of a group: al-Bukhārī 0, Muslim 1, Abū Dāwūd 2 and at-Tirmidhī 3 only when graded ṣaḥīḥ
     (sahih.json: al-Albānī, Zubair and sunnah.com all ṣaḥīḥ, built by make_hadith_emb.py), every other copy 9; the two
     collections that only quote other books (at-Targhīb wa-t-Tarhīb, al-Jāmiʿ aṣ-Ṣaghīr) 10 */
  const sh = m.sahih || {}, ss = { abudawud: new Set(sh.abudawud || []), tirmidhi: new Set(sh.tirmidhi || []) };
  TIER = new Uint8Array(N).fill(9); for (let i = 0; i < N; i++) { const [b, n] = who[i];
    TIER[i] = b === "bukhari" ? 0 : b === "muslim" ? 1 : b === "abudawud" && ss.abudawud.has(n) ? 2 : b === "tirmidhi" && ss.tirmidhi.has(n) ? 3 : b === "mundhiri" || b === "suyuti" ? 10 : 9; }
  LOW = new Set(); for (const b of ["mundhiri", "suyuti"]) if (sh[b]) { const ok = new Set(sh[b]); for (let i = 0; i < N; i++) if (who[i][0] === b && !ok.has(who[i][1])) LOW.add(i); }
  SAME = new Map(); if (m.same) { const p = new Int32Array(m.same); for (let x = 0; x < p.length; x += 2) for (const [a, b] of [[p[x], p[x + 1]], [p[x + 1], p[x]]]) { if (!SAME.has(a)) SAME.set(a, new Set()); SAME.get(a).add(b); } }
  AT = m.artxt ? m.artxt.split("\n") : null;   // Qurʾān index only: each āyah's Arabic skeleton (ar.txt), for exact / word-for-word matches
  if (!m.name && KW) IX.ho = hoInit();   // the hadith index has an order of its own (hadith-search-order.js)
  KWM = null; IXS[m.name || "h"] = { IX, KW, KWL, KWM, CHP, CHK, TIER, LOW, SAME, AT };
}
/* the worker keeps several indexes side by side (“h” = hadith, “q” = Qurʾān, same model and file format); each message names
   the one it is for and useIx switches the working globals to it */
const IXS = {};
function useIx(n) { const x = IXS[n || "h"]; if (!x) throw new Error("index not loaded"); ({ IX, KW, KWL, KWM, CHP, CHK, TIER, LOW, SAME, AT } = x); }
let AT = null;
/* typed Arabic vs the Uthmani text: marks and every alif form dropped, ى ئ → ي, ؤ → و, ة → ه, lone hamza dropped; an Urdu
   keyboard's ی ک ہ ۃ count as ي ك ه
   (the SAME rules as skel() in scripts/make_quran_emb.py: change both together) */
function arSkel(t) {
  return (t || "").replace(/\u06CC/g, "\u064A").replace(/\u06A9/g, "\u0643").replace(/[\u06C1\u06C3]/g, "\u0647").replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u0621\u0622\u0623\u0625\u0627\u0671]/g, "")
    .replace(/[\u0649\u0626]/g, "\u064A").replace(/\u0624/g, "\u0648").replace(/\u0629/g, "\u0647")
    .replace(/[^\u0621-\u064A\s]+/g, " ").split(/\s+/).filter(Boolean).join(" ");
}
let CHP = new Map(), CHK = new Map(); // chain-only entry → its hadith; hadith → its chain-only entries
/* LOW = hadith of the two collections that al-Albānī did not grade ṣaḥīḥ or ḥasan as a whole (sahih.json lists those he did): they rank a
   little lower (HO.low), or their short texts come before the hadith that is meant (owner, 2026-12-31; measured: review/smart-hadith-search.md) */
let LOW = new Set();
let TIER = null; let SAME = new Map(); // hadith position → Set of positions that are the same hadith (same.bin pairs)
function search(v, k, only, q, strict, books, kww = 0.1, rd) {
  const D = 384, { L, who, N, pen } = IX, ho = q ? IX.ho : null, best = new Float32Array(N).fill(-2), all = ho && new Float32Array(N); // best = −2: no text
  for (const [, a, nr] of L) for (let i = 0; i < N; i++) {
    if (!nr[i]) continue;
    let s = 0; for (let d = 0, o = i * D; d < D; d++) s += v[d] * a[o + d];
    s *= nr[i]; if (s > best[i]) best[i] = s; if (all) all[i] += s;
  }
  const units = ho && hoUnits(q, rd), share = ho && hoShare(units);
  const kw = !ho && KW && q ? kwScore(q, N) : null; // + 0.1 × share of the query's words found in the hadith (idf-weighted)
  const quo = i => TIER && TIER[i] === 10; // a collection that only quotes other books
  const mean = new Float32Array(N), ord = new Float32Array(N); // mean = the meaning part alone (for the 🎯 score's meaning side), ord = what the results are ordered by
  for (let i = 0; i < N; i++) if (best[i] > -2) { mean[i] = best[i] - pen[i];
    ord[i] = ho ? HO.close * all[i] / ho.langs[i] + share[i] + ho.fix[i] : best[i] + (kw ? kww * kw[i] : 0) - pen[i]; }
  /* a chain-only entry has no matn of its own: it is never ranked by itself (it could only match through narrator names) and is
     listed under its hadith as “another chain” */
  let idx = []; for (let i = 0; i < N; i++) if (best[i] > -2 && !CHP.has(i) && (!only || only.has(who[i][0]))) idx.push(i);
  const most = Math.max(400, k * 6); if (ho && idx.length > most) { const x = Float32Array.from(idx, i => ord[i]).sort(), least = x[x.length - most]; idx = idx.filter(i => ord[i] >= least); } // only the first ones are used: no need to sort all
  idx.sort((x, y) => ord[y] - ord[x]);
  /* Qurʾān: Arabic typed exactly as a whole āyah (ex 2) comes first, then āyāt that hold it word for word (ex 1, two words or
     more), each in closeness order; the rest after them (owner's rule 2026-12-21: a typed āyah must be found as it is) */
  const EX = new Map();
  /* only for Arabic: a search with letters Arabic never uses (Urdu ٹ ڈ ڑ ں ھ ے گ پ چ ژ) is Urdu, so it is not matched letter by letter */
  if (AT && q && /[\u0621-\u064A]/.test(q) && !/[\u0679\u0688\u0691\u06BA\u06BE\u06D2\u06AF\u067E\u0686\u0698]/.test(q)) { const qs = arSkel(q), nw = qs ? qs.split(" ").length : 0, pad = " " + qs + " ";
    if (nw) for (const i of idx) { const t = AT[i] || ""; if (t === qs) EX.set(i, 2); else if (nw >= 2 && (" " + t + " ").includes(pad)) EX.set(i, 1); }
    if (EX.size) { const a = [], b = [], c = []; for (const i of idx) (EX.get(i) === 2 ? a : EX.get(i) === 1 ? b : c).push(i); idx.splice(0, idx.length, ...a, ...b, ...c); } }
  /* the 🎯 score's meaning side is measured against this search's own typical hadith (median of every 7th one): a short or
     loosely worded search is less close to every hadith, so a fixed scale would call its right answer weak */
  const smp = []; for (let i = 0; i < N; i += 7) if (best[i] > -2) smp.push(mean[i]); smp.sort((x, y) => x - y);
  const base = smp.length ? smp[smp.length >> 1] : 0;
  /* group repeats: the same hadith in other books / chains (same.bin: alike in meaning AND in the matn's wording, built by
     scripts/make_hadith_emb.py) goes under the best-ranked copy as "also in", so one hadith does not fill the first places;
     a copy joins only if it is paired with the copy shown; nothing is dropped */
  /* collections come after the books with chains: they join a group (also through one of its other copies), never lead one that has an original */
  const groups = [], cand = idx.slice(0, most), sum = ho && cand.length ? hoAdd(cand, ord) : null, own = i => ord[i] - (LOW.has(i) ? HO.low : 0);
  for (const i of [...cand.filter(i => !quo(i)), ...cand.filter(quo)]) {
    const s = SAME.get(i);
    let g = s ? groups.find(G => s.has(G.h)) || (quo(i) && groups.find(G => G.also.some(j => !quo(j) && s.has(j)))) : null;
    if (g) g.also.push(i); else groups.push({ h: i, also: [] });
  }
  /* a group stands where its closest copy stands */
  if (TIER) { const at = new Map(cand.map((i, x) => [i, x])); for (const G of groups) G.at = Math.min(at.get(G.h), ...G.also.map(i => at.get(i))); groups.sort((a, b) => a.at - b.at); }
  /* “Bukhārī and Muslim first” (option, off by default): a group keeps its place (its closest copy), but its main card and the
     order of “also in” follow the books: al-Bukhārī, Muslim, then a ṣaḥīḥ Abū Dāwūd, then a ṣaḥīḥ at-Tirmidhī, then the rest;
     inside each, the closest wording first. Off: closest copy first, the collections last. Closest by its OWN score: the copies of a
     hadith add up (hoAdd), so with that sum the one with the most copies would lead, not the one that holds the typed words */
  if (TIER && (books || sum)) for (const G of groups) { const all = [G.h, ...G.also];
    if (all.length > 1) { all.sort((x, y) => (books ? TIER[x] - TIER[y] : quo(x) - quo(y)) || own(y) - own(x)); G.h = all[0]; G.also = all.slice(1); } }
  const C = kwCover(q || "", strict && KWM ? KWM : KW), cw = i => { const [c, w] = kwShare(C, i); return { c: +c.toFixed(2), w }; };
  const sub = (i, s) => (CHK.get(i) || []).filter(j => !only || only.has(who[j][0])).map(j => ({ b: who[j][0], n: who[j][1], s, ch: 1, ...cw(i) }));
  /* ordered by closeness (the hadith: hadith-search-order.js; the others: meaning + 0.1 × keywords − short-text penalty). Sorting by the 🎯 score instead was tried: on the
     548 test searches it found the meant hadith first less often (337 vs 354) and let a hadith sharing one rare word jump up. */
  const top = groups.slice(0, k);
  /* o = the score of the group's closest copy: the page adds the order of the words to it (hssSort) */
  return { miss: C.miss, nar: C.nar, read: units ? units.filter(u => u.as).map(u => u.w) : [], res: top.map(G => { const sh = +(mean[G.h] - base).toFixed(4);
    return { b: who[G.h][0], n: who[G.h][1], s: sh, ...(sum ? { o: +sum.get(cand[G.at]).toFixed(4) } : {}), ex: EX.get(G.h) || 0, ...cw(G.h), also: [...sub(G.h, sh), ...G.also.flatMap(i => { const si = +(mean[i] - base).toFixed(4); return [{ b: who[i][0], n: who[i][1], s: si, ...cw(i) }, ...sub(i, si)]; })] }; }) };
}
self.onmessage = async ({ data: m }) => {
  try {
    if (m.type === "index") { setIndex(m); if (m.sah) setIndex({ name: "s", ...m.sah }); post({ type: "indexed", id: m.id }); return; }
    if (m.type === "unknown") { useIx("h"); post({ type: "unknown", id: m.id, words: hoUnknown(m.q) }); return; }
    if (m.type === "kwm") { useIx("h"); KWM = IXS.h.KWM = kwInit(m.kwt, m.kwb); post({ type: "indexed", id: m.id }); return; }
    if (m.type === "init") { if (!readyP) readyP = init(); await readyP; post({ type: "ready", id: m.id, net: fromNet }); return; }   // id: the page waits for this reply
    if (m.type === "search") {
      if (!readyP) readyP = init(); await readyP;
      const v = await embed(m.q); useIx(m.ix);
      const r = search(v, m.k || 30, m.only ? new Set(m.only) : null, m.q, m.strict, m.books, m.kww ?? 0.1, m.rd);
      /* “s” = aṣ-Ṣaḥīḥah: vectors only, no words. n = the place in sah.json, which holds the number and the links (scripts/make_hadith_sah.py) */
      let sah; if (m.sah && IXS.s) { useIx("s"); sah = search(v, 5, null, "").res.map(x => [x.n, x.s]); }
      post({ type: "results", id: m.id, res: r.res, miss: r.miss, nar: r.nar, read: r.read, sah });
    }
  } catch (e) { readyP = null; post({ type: "error", id: m.id, text: errText(e) }); }
};
if (typeof module !== "undefined") module.exports = { tokInit, encode, setIndex, search, kwTerms }; /* for tests in Node */
