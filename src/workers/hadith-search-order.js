/* The order of the ✨ smart hadith search, and only of that one: the Qurʾān search and aṣ-Ṣaḥīḥah keep the simple order of
   hadith-search-worker.js (this file is part of the same worker, js-hsearch). It ranks hadith NUMBERS; no text is written.
     score = 7 × closeness in meaning + share of the typed words found − short text − collection that only quotes − long text;
     then a hadith and its copies in other books add up.
   Round numbers, tried on 3,000 searches; the tests and what was tried and dropped: review/smart-hadith-search.md, “A better order”.
   Everything here is worked out on the phone from the index files it already has. */
const HO = { close: 7, hub: 0.6, root: 0.6, link: 1.6, short: 0.4, quote: 0.1, long: 0.1, low: 0.2, add: 20 };
/* the average search as a meaning vector (384 numbers, one byte each): a text that is near every search says little about this one.
   Made from the test searches with the model named in hadith-search-worker.js: a new model needs a new one */
const HO_HUB = "Pe3YwFbhCypHLVEaZtTDJVrL2rsXCeRWPUbRHzi8sc85tzkwzt5FwdUsIVFQJbYo2++ZRhg8OLHDtq5UPuLuFVFcNy7U7scwA8cXEzayOdXdvcgzsEc2tV3ORzu+vLzHqT1hyzLHK8q5PDHRPLzpHj9DqOLRwjOwRNOst8THKh89K0IQEh1Na7zrCsy6OektPytX8G3FStw6K0a7mL8xMsCo0e/Cxi1K4s3eLM0t70a9bjQx4eC4wrq7sCwZAOA236XEQ9ZBRSzy2y8bQw6sRKk2PaO3OLfmK1C5FUPdJaDKJUfSzSrOyruN1af1KlSs3eMfrjzP3jHtOS684bHLIDtTqyE5+GtIPkDB+KHZuSE5t73cI1bM2l0iQjQ47NhQzentwjW7PhkUUdA34MxDMJkkEhITPkUvwuM+MtYEwLC+zuPAIR7Rxy0PO8TGPKn2wUjTtyYxuk3N0SndxS03gRJG0wq+ziMtuMUfNlA05Q0j2DtGvw0DxLs+0thHSBY6", HO_HUBMAX = 0.100246;
/* once, when the hadith index is loaded: one fixed number per hadith, and which words stand in which hadith (for the links) */
function hoInit() {
  const { L, N, pen } = IX, { map, b } = KW, T = [...map.keys()], A = [...map.values()], nt = T.length, small = N < 65536 ? Uint16Array : Uint32Array;
  /* the packed word lists of kw.bin, read once */
  const off = new Uint32Array(nt + 1); for (let k = 0; k < nt; k++) off[k + 1] = off[k] + A[k][1];
  const all = new small(off[nt]); for (let k = 0, w = 0; k < nt; k++) { let o = A[k][0], i = -1; while (b[o++] & 128); // skips the count
    for (let c = A[k][1]; c > 0; c--) { let x = b[o++], g = x & 127, s = 7; while (x & 128) { x = b[o++]; g |= (x & 127) << s; s += 7; } i += g + 1; all[w++] = i; } }
  /* closeness to the average search, the length in words, short texts, collections */
  const hub = Int8Array.from(atob(HO_HUB), c => c.charCodeAt(0)), D = hub.length, near = new Float32Array(N), langs = new Uint8Array(N), words = new Uint32Array(N), fix = new Float32Array(N);
  for (const [, a, nr] of L) for (let i = 0; i < N; i++) if (nr[i]) { let s = 0; for (let d = 0, o = i * D; d < D; d++) s += hub[d] * a[o + d]; near[i] += s * nr[i] * HO_HUBMAX / 127; langs[i]++; }
  for (let j = 0; j < all.length; j++) words[all[j]]++;
  for (let i = 0; i < N; i++) fix[i] = -HO.close * HO.hub * near[i] / (langs[i] || 1) - HO.short * pen[i] * 25 - (TIER[i] === 10 ? HO.quote : 0) - HO.long * Math.log(Math.max(words[i], 1) / 60);
  /* each hadith once: a number for the first of its copies, none for the others and for entries that only give another chain */
  const no = new Int32Array(N); let U = 0; for (const [i, s] of SAME) for (const j of s) if (i !== j) no[Math.max(i, j)] = -1; for (const i of CHP.keys()) no[i] = -1;
  for (let i = 0; i < N; i++) if (!no[i]) no[i] = U++;
  /* words that can be a link: in 3 or more different hadith, not in more than a quarter; and per hadith the list of them */
  const cu = new Int32Array(nt), V = [], lat = [], len = new Uint32Array(U + 1);
  for (let k = 0; k < nt; k++) { let c = 0; for (let j = off[k]; j < off[k + 1]; j++) if (no[all[j]] >= 0) c++; cu[k] = c; if (c >= 3 && c * 4 <= U) { V.push(k); lat.push(hoLatin(T[k])); } }
  for (const k of V) for (let j = off[k]; j < off[k + 1]; j++) if (no[all[j]] >= 0) len[no[all[j]] + 1]++;
  for (let i = 0; i < U; i++) len[i + 1] += len[i];
  const at = len.slice(), of = new (V.length < 65536 ? Uint16Array : Uint32Array)(len[U]); V.forEach((k, v) => { for (let j = off[k]; j < off[k + 1]; j++) if (no[all[j]] >= 0) of[at[no[all[j]]]++] = v; });
  /* words of 20 hadith or more, by script and length: where the closest spelling is looked for */
  const by = new Map(); for (let k = 0; k < nt; k++) if (T[k][0] !== "~" && A[k][1] >= 20) { const g = (hoLatin(T[k]) ? "l" : "a") + T[k].length; if (!by.has(g)) by.set(g, []); by.get(g).push(k); }
  return { fix, langs, T, A, U, no, cu, V, lat, len, of, by, ix: new Map(T.map((t, k) => [t, k])), n: new Uint16Array(V.length) };
}
const hoLatin = t => /^[a-z]/i.test(t), hoIdf = c => Math.log(1 + (IX.N - c + 0.5) / (c + 0.5));   // how telling a word is that c hadith have
/* words linked to the terms of one typed word, across Arabic, English and Urdu: those that stand in the same hadith far more often
   than by chance → [[term, strength 0…1]…], the six strongest of each term */
function hoLinks(ts) {
  const { T, A, U, no, cu, V, lat, len, of, ix, n } = IX.ho, own = new Set(ts.map(t => ix.get(t))), M = new Map();
  for (const k of own) {
    if (k === undefined || cu[k] < 3 || cu[k] > 12000) continue;
    const u = cu[k], f = hoIdf(A[k][1]), la = hoLatin(T[k]), top = []; n.fill(0);
    eachPos(KW.b, A[k][0], d => { const i = no[d]; if (i >= 0) for (let j = len[i], z = len[i + 1]; j < z; j++) n[of[j]]++; });
    for (let v = 0; v < V.length; v++) { const x = n[v];
      if (x < 3 || x * U < 4 * u * cu[V[v]] || (la && lat[v]) || own.has(V[v])) continue;
      const p = (x - 0.5) / (u + 0.5); if (p >= 0.12) top.push([V[v], p * Math.min(1, hoIdf(A[V[v]][1]) / f)]); }
    top.sort((a, b) => b[1] - a[1] || a[0] - b[0]); for (const [v, q] of top.slice(0, 6)) if (!(M.get(v) >= q)) M.set(v, q);
  }
  return [...M].map(([v, q]) => [T[v], q]);
}
/* one letter more, less or changed, or two neighbours swapped */
function hoNear(a, b) { const n = a.length, m = b.length; let i = 0; while (i < n && i < m && a[i] === b[i]) i++;
  if (n === m) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return n > m ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1); }
/* the closest word: common words first, a changed letter costs more than a missing one, the first letter most → [score, word] */
function hoClose(t) { const { T, A, by } = IX.ho, s = hoLatin(t) ? "l" : "a"; let bs = 0, bw = null;
  for (const l of [-1, 0, 1]) for (const k of by.get(s + (t.length + l)) || []) { const v = T[k]; if (v === t || !hoNear(t, v)) continue;
    let i = 0; while (i < t.length && i < v.length && t[i] === v[i]) i++;
    const x = Math.log(A[k][1]) - (t.length === v.length && t.slice(i + 1) === v.slice(i + 1) ? 2.5 : 0) - (i ? 0 : 2); if (x > bs || (x === bs && bw && v > bw)) { bs = x; bw = v; } }
  return [bs, bw]; }
/* an Arabic or Urdu word without what is joined to it in front and behind */
const HO_PRE = ["\u0644\u0644", "\u0628\u0627\u0644", "\u0643\u0627\u0644", "\u0627\u0644"], HO_SUF = ["\u0647\u0627", "\u0647\u0645", "\u0647\u0645\u0627", "\u0643\u0645", "\u0646\u0627", "\u0647\u0646", "\u0647", "\u0643", "\u064A", "\u0627", "\u0646\u064A"];
function hoForms(w) { const o = new Set([w]);
  if ("\u0648\u0641".includes(w[0]) && w.length > 4) o.add(w.slice(1));
  for (const x of [...o]) { for (const p of HO_PRE) if (x.startsWith(p) && x.length - p.length >= 3) o.add(x.slice(p.length)); if ("\u0628\u0644\u0643\u0633".includes(x[0]) && x.length > 4) o.add(x.slice(1)); }
  for (const x of [...o]) for (const s of HO_SUF) if (x.endsWith(s) && x.length - s.length >= 3) o.add(x.slice(0, -s.length));
  o.delete(w); return [...o]; }
/* the typed words, each once → [word, its terms] */
function hoWords(q) { const seen = new Set(), u = [];
  for (const w of q.match(/[A-Za-z]+|[\u0600-\u06FF]+/g) || []) { const ts = kwTerms(w); if (!ts.length || seen.has(ts[0])) continue; seen.add(ts[0]); u.push([w, ts]); }
  return u; }
const hoKnown = ts => ts.some(t => KW.map.has(t));
/* typed words in Latin letters that no hadith has: the page looks up how they read in Urdu (roman-urdu.js) and sends that as rd */
const hoUnknown = q => hoWords(q).filter(([w, ts]) => hoLatin(w) && !hoKnown(ts)).map(([w]) => w.toLowerCase());
/* the first word of a line is what people type, the others what the translations say: typing the first searches them all, not the other way round.
   Try every new line first: one for ریاکاری made its searches worse (review/smart-hadith-search.md) */
const HO_SAME = ["مشکوک مشتبہ مشتبہہ مشتبہات شبہات مشبہات"].map(l => l.split(" ").map(w => kwTerms(w)[0]));
/* وہن (wahn) typed in Urdu or Latin letters is searched as "wahn": without marks it looks like the Arabic for "and they", in 43 hadith */
const HO_WAHN = kwTerms("وہن")[0];
const hoSame = ({ w, ts }) => ts[0] === HO_WAHN && (w === "وہن" || hoLatin(w)) ? kwTerms("wahn") : [...new Set([...ts, ...HO_SAME.filter(l => ts.includes(l[0])).flat()])];
/* words no hadith has are read as the closest word it has, or, typed in Latin letters, as Urdu (rd = {word: [Urdu word, score]}, low = good) */
function hoUnits(q, rd) {
  const { map } = KW, u = hoWords(q), lat = u.filter(([w]) => hoLatin(w)), ur = new Map();
  for (const [w, ts] of lat) { const r = rd && rd[w.toLowerCase()]; if (hoKnown(ts) || !r || !r[0] || r[1] > 0.2) continue; const t = kwTerms(r[0]).filter(t => map.has(t)); if (t.length) ur.set(w, t); }
  const roman = ur.size >= 2 || (ur.size === 1 && lat.length <= 3);   // several such words = the search is Roman Urdu
  return u.map(([w, ts]) => {
    if (hoKnown(ts)) return { w, ts };
    const [x, v] = ts[0].length >= 4 ? hoClose(ts[0]) : [0, null];
    if (hoLatin(w)) return ur.has(w) && (roman || x < 4) ? { w, ts: ur.get(w), as: 1 } : x >= 1 ? { w, ts: [v], as: 1 } : { w, ts };
    const f = hoForms(ts[0]).filter(t => map.has(t) && map.get(t)[1] >= 20).sort((a, b) => b.length - a.length || map.get(b)[1] - map.get(a)[1]);
    return f.length ? { w, ts: [f[0]], as: 1 } : x >= 1 ? { w, ts: [v], as: 1 } : { w, ts };
  });
}
/* per hadith the share of the typed words it has, by how telling they are: the word itself 1, only its root 0.6, only a linked word 1.6 × its strength */
function hoShare(units) {
  const { map, b } = KW, N = IX.N, sc = new Float32Array(N), t = new Float32Array(N); let tot = 0;
  for (const u of units) {
    const ts = hoSame(u);
    const have = ts.filter(x => map.has(x)), plain = have.filter(x => x[0] !== "~"), hit = [], k = have.length ? Math.max(...(plain.length ? plain : have).map(x => hoIdf(map.get(x)[1]))) : hoIdf(0); tot += k;
    const set = (x, v, best) => eachPos(b, map.get(x)[0], i => { if (!t[i]) hit.push(i); if (!best || v > t[i]) t[i] = v; });
    for (const [x, s] of hoLinks(ts)) set(x, HO.link * s, true);
    for (const x of have) if (x[0] === "~") set(x, HO.root); for (const x of plain) set(x, 1);
    for (const i of hit) { sc[i] += k * t[i]; t[i] = 0; }
  }
  if (tot) for (let i = 0; i < N; i++) sc[i] /= tot;
  return sc;
}
/* the best ones (cand, closest first): the chances of a hadith and its copies in other books add up; those al-Albānī did not grade ṣaḥīḥ or
   ḥasan rank a little lower (LOW). Puts cand in the new order and returns the score of each */
function hoAdd(cand, ord) {
  const top = ord[cand[0]], e = new Map(cand.map(i => [i, Math.exp(HO.add * (ord[i] - top))])), sum = new Map();
  for (const i of cand) { let t = e.get(i); for (const j of SAME.get(i) || []) t += e.get(j) || 0; sum.set(i, Math.log(t) / HO.add + 0.003 * (ord[i] - top) - (LOW.has(i) ? HO.low : 0)); }
  cand.sort((x, y) => sum.get(y) - sum.get(x)); return sum;
}
