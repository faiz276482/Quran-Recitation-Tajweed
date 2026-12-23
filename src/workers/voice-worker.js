/* natural Arabic voice: Piper "Kareem" (MIT) run on the phone — espeak-ng phonemizer (WASM) + ONNX Runtime */
const ORTD = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/";
const PW = "https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/";
const VOICE = "https://huggingface.co/rhasspy/piper-voices/resolve/main/ar/ar_JO/kareem/medium/ar_JO-kareem-medium.onnx";
importScripts(ORTD + "ort.min.js", PW + "piper_phonemize.js");
let ph = null, sess = null, readyP = null, out = [], cur = 0, runQ = Promise.resolve();
const prog = {};
let fromNet = false;
function report(label, got, total, cached) {
  if (!cached) fromNet = true;
  prog[label] = [got, total];
  let g = 0, t = 0; for (const k in prog) { g += prog[k][0]; t += prog[k][1] || prog[k][0]; }
  postMessage({ type: "progress", got: g, total: t, cached: !fromNet });
}
async function getBytes(url, label, guess) {
  let cache = null; try { cache = await caches.open("tajweed-v1"); } catch (e) {}
  if (cache) { const hit = await cache.match(url); if (hit) { const b = new Uint8Array(await hit.arrayBuffer()); report(label, b.length, b.length, true); return b; } }
  report(label, 0, guess);
  const r = await fetch(url); if (!r.ok) throw new Error(label + " download failed (" + r.status + ")");
  const total = +r.headers.get("content-length") || guess || 0, rd = r.body.getReader(), parts = []; let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; report(label, got, total); }
  const b = new Uint8Array(got); let o = 0; for (const p of parts) { b.set(p, o); o += p.length; }
  if (cache) { try { await cache.put(url, new Response(b, { headers: { "content-type": "application/octet-stream" } })); } catch (e) {} }
  return b;
}
async function init() {
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = ORTD;
  const [wasm, data, model] = await Promise.all([
    getBytes(PW + "piper_phonemize.wasm", "pw", 635212),
    getBytes(PW + "piper_phonemize.data", "pd", 18077249),
    getBytes(VOICE, "voice", 63.2e6)]);
  postMessage({ type: "stage", text: "Preparing the Arabic voice…" });
  ph = await createPiperPhonemize({ print: d => out.push(d), printErr: () => {}, wasmBinary: wasm,
    getPreloadedPackage: () => data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength), locateFile: u => PW + u });
  sess = await ort.InferenceSession.create(model, { executionProviders: ["wasm"] });
}
onmessage = async ({ data: m }) => {
  if (m.type === "init") {
    readyP = readyP || init();
    try { await readyP; postMessage({ type: "ready" }); }
    catch (e) { readyP = null; postMessage({ type: "error", message: String(e && e.message || e) }); }
  } else if (m.type === "stop") { cur = -1; }
  else if (m.type === "say") {
    cur = m.id;
    try {
      await readyP;
      out = [];
      ph.callMain(["-l", "ar", "--input", JSON.stringify(m.chunks.map(t => ({ text: t }))), "--espeak_data", "/espeak-ng-data"]);
      const ids = out.map(o => JSON.parse(o).phoneme_ids);
      for (let i = 0; i < ids.length; i++) {
        if (cur !== m.id) return;
        const x = ids[i];
        if (!x || !x.length) { const z = new Float32Array(1); postMessage({ type: "pcm", id: m.id, i, n: ids.length, sr: 22050, pcm: z }, [z.buffer]); continue; }
        const r = await (runQ = runQ.catch(() => {}).then(() => sess.run({
          input: new ort.Tensor("int64", BigInt64Array.from(x, BigInt), [1, x.length]),
          input_lengths: new ort.Tensor("int64", BigInt64Array.from([BigInt(x.length)]), [1]),
          scales: new ort.Tensor("float32", Float32Array.from([0.667, 1, 0.8]), [3]) })));
        if (cur !== m.id) return;
        const pcm = new Float32Array(r.output.data);
        postMessage({ type: "pcm", id: m.id, i, n: ids.length, sr: 22050, pcm }, [pcm.buffer]);
      }
    } catch (e) { postMessage({ type: "error", id: m.id, message: String(e && e.message || e) }); }
  }
};
