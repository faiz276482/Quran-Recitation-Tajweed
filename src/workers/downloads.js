/* shared by every worker (checker, Arabic voice, smart search; put in front of each by workerOf): download a model once, keep it
   on the phone, report progress. The cache names and addresses must stay as they are, or phones download their models again. */
const post = m => postMessage(m);
const errText = e => String(e && e.message || e);
const _fetch = typeof self === "undefined" ? null : self.fetch.bind(self);
/* files under these addresses (Python, ONNX Runtime…) come from the phone when saved there, else are fetched once and saved */
function keepFiles(cacheName, KEEP) {
  self.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : (input && input.url) || String(input);
    if (!KEEP.some(p => url.startsWith(p))) return _fetch(input, init);
    try {
      const c = await caches.open(cacheName), hit = await c.match(url);
      if (hit) return hit;
      const r = await _fetch(input, init);
      if (r.ok) { try { await c.put(url, r.clone()); } catch (e) {} }
      return r;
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
/* one big file as bytes; guess = its size when the server does not tell */
async function getBytes(cacheName, url, label, guess) {
  let cache = null; try { cache = await caches.open(cacheName); } catch (e) {}
  const hit = cache && await cache.match(url);
  if (hit) { const b = new Uint8Array(await hit.arrayBuffer()); report(label, b.length, b.length); return b; }
  fromNet = true; report(label, 0, guess);
  const r = await _fetch(url); if (!r.ok) throw new Error(label + " download failed (" + r.status + ")");
  const total = +r.headers.get("content-length") || guess || 0, rd = r.body.getReader(), parts = []; let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; report(label, got, total); }
  const b = new Uint8Array(got); let o = 0; for (const p of parts) { b.set(p, o); o += p.length; }
  report(label, got, got);
  if (cache) try { await cache.put(url, new Response(b)); } catch (e) {}
  return b;
}
