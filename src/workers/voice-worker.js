/* natural Arabic voice: Piper "Kareem" (MIT) run on the phone — espeak-ng phonemizer (WASM) + ONNX Runtime */
const ORTD = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/";
const PW = "https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/";
const VOICE = "https://huggingface.co/rhasspy/piper-voices/resolve/main/ar/ar_JO/kareem/medium/ar_JO-kareem-medium.onnx";
importScripts(ORTD + "ort.min.js", PW + "piper_phonemize.js");
let ph = null, sess = null, readyP = null, out = [], cur = 0, runQ = Promise.resolve();
const KEPT = "tajweed-v1";
async function init() {
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = ORTD;
  const F = [[PW + "piper_phonemize.wasm", "pw", 635212], [PW + "piper_phonemize.data", "pd", 18077249], [VOICE, "voice", 63.2e6]];
  await willNeed(KEPT, F.concat([RUNNER]));
  const [wasm, data, model] = await Promise.all([...F.map(f => getBytes(KEPT, ...f)), getRunner(KEPT)]);
  post({ type: "stage", text: "Preparing the Arabic voice…" });
  ph = await createPiperPhonemize({ print: d => out.push(d), printErr: () => {}, wasmBinary: wasm,
    getPreloadedPackage: () => data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength), locateFile: u => PW + u });
  sess = await ort.InferenceSession.create(model, { executionProviders: ["wasm"] });
}
onmessage = async ({ data: m }) => {
  if (m.type === "init") {
    readyP = readyP || init();
    try { await readyP; post({ type: "ready" }); }
    catch (e) { readyP = null; post({ type: "error", message: errText(e) }); }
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
    } catch (e) { post({ type: "error", id: m.id, message: errText(e) }); }
  }
};
