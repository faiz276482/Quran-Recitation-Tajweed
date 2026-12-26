/* shared by every worker (checker, Arabic voice, smart search; put in front of each by workerOf): download a model once, keep it
   on the phone, report progress. The cache names and addresses must stay as they are, or phones download their models again. */
const post = m => postMessage(m);
const errText = e => String(e && e.message || e);
const _fetch = typeof self === "undefined" ? null : self.fetch.bind(self);
/* files under these addresses (Python, ONNX Runtime…) come from the phone when saved there, else are fetched once and saved */
function keepFiles(cacheName, KEEP) {   /* each new file is counted on the download bar under its address */
  self.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : (input && input.url) || String(input);
    if (!KEEP.some(p => url.startsWith(p))) return _fetch(input, init);
    try {
      const c = await caches.open(cacheName), hit = await c.match(url);
      if (hit) return hit;
      const r = await _fetch(input, init); if (!r.ok || !r.body) return r;
      fromNet = true;
      const b = await readAll(r, url, prog[url] ? prog[url][1] : 0), again = () => new Response(b, { headers: { "content-type": r.headers.get("content-type") || "" } });
      try { await c.put(url, again()); } catch (e) {}
      return again();
    } catch (e) { return _fetch(input, init); }
  };
}
const prog = {};
let fromNet = false;
/* one bar for all files of this worker; cached = everything so far came from the phone */
function report(label, got, total) {
  prog[label] = [got, total];
  let g = 0, t = 0; for (const k in prog) { g += prog[k][0]; t += Math.max(prog[k][0], prog[k][1] || 0); }
  post({ type: "progress", got: g, total: t, label, cached: !fromNet });
}
/* say at the start which files are still to come, [[address, label, size]…], so the bar shows the whole download from the first second */
async function willNeed(cacheName, L) {
  let c = null; try { c = await caches.open(cacheName); } catch (e) {}
  for (const [url, label, size] of L) if (!(c && await c.match(url))) prog[label] = [0, size];
}
/* what ort.min.js runs (ONNX Runtime, for the checker, the voice and the searches), fetched with the rest instead of silently at the end */
const RUNNER = ["https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/ort-wasm-simd-threaded.jsep.wasm", "model runner", 29520971];
async function getRunner(cacheName) { ort.env.wasm.wasmBinary = await getBytes(cacheName, ...RUNNER); }
async function readAll(r, label, guess) {
  const total = Math.max(+r.headers.get("content-length") || 0, guess || 0),   /* a packed file says its smaller, packed size */
    rd = r.body.getReader(), parts = []; let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; report(label, got, total); }
  const b = new Uint8Array(got); let o = 0; for (const p of parts) { b.set(p, o); o += p.length; }
  report(label, got, got); return b;
}
/* one big file as bytes; guess = its size when the server does not tell */
async function getBytes(cacheName, url, label, guess) {
  let cache = null; try { cache = await caches.open(cacheName); } catch (e) {}
  let hit = cache && await cache.match(url);
  if (!hit) try { hit = await caches.match(url); if (hit && cache) await cache.put(url, hit.clone()); } catch (e) {}   /* another part of the app saved it already: no second download */
  if (hit) { const b = new Uint8Array(await hit.arrayBuffer()); report(label, b.length, b.length); return b; }
  fromNet = true; report(label, 0, guess);
  const r = await _fetch(url); if (!r.ok) throw new Error(label + " download failed (" + r.status + ")");
  const b = await readAll(r, label, guess);
  if (cache) try { await cache.put(url, new Response(b)); } catch (e) {}
  return b;
}
