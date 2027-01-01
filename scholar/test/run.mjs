/* The real service with a fresh local database: node test/run.mjs   (KEEP=1 leaves it running at :8793 for test/page.py). Nothing here touches the live one.
   Without wrangler (npm install not run) the same checks go against test/local.mjs. */
import { spawn, execFileSync } from "node:child_process"; import fs from "node:fs"; import os from "node:os"; import vm from "node:vm"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { langs } from "../langs.mjs";
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), PORT = 8793, U = `http://127.0.0.1:${PORT}`, st = process.env.STATE || fs.mkdtempSync(path.join(os.tmpdir(), "scholar-"));
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) bad++; console.log((c ? "PASS " : "FAIL ") + m) };
const env = { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" }; for (const k of Object.keys(env)) if (/_proxy$/i.test(k)) delete env[k];
const WR = fs.existsSync(path.join(dir, "node_modules/wrangler")); console.log(WR ? "with wrangler" : "without wrangler: test/local.mjs");
if (WR) execFileSync("npx", ["wrangler", "d1", "execute", "scholar-review", "--local", "--persist-to", st, "--file", "schema.sql", "-y"], { cwd: dir, env, stdio: "pipe" });
const W = !WR ? spawn(process.execPath, ["test/local.mjs", PORT], { cwd: dir, env, stdio: ["ignore", "pipe", "pipe"], detached: true }) : spawn("npx", ["wrangler", "dev", "--local", "--persist-to", st, "--port", PORT, "--ip", "127.0.0.1", "--var", "SECRET:test-secret-long-enough", "--var", "ADMIN_KEY:owner-password-1"], { cwd: dir, env, stdio: ["ignore", "pipe", "pipe"], detached: true });
let log = ""; W.stdout.on("data", d => log += d); W.stderr.on("data", d => log += d); const stop = c => { if (!process.env.KEEP) try { process.kill(-W.pid) } catch (e) {} process.exit(c) };
let up = 0; for (let i = 0; i < 80 && !up; i++) try { await fetch(U + "/owner"); up = 1 } catch (e) { await new Promise(r => setTimeout(r, 500)) }
if (!up) { console.log(log); stop(1) }
const call = async (p, o, k, raw) => { const r = await fetch(U + "/api/" + p, { method: o || raw ? "POST" : "GET", headers: k ? { authorization: "Bearer " + k } : {}, body: raw || (o ? JSON.stringify(o) : undefined) }); return { s: r.status, ...(await r.json()) } };
const own = o => call("owner", { key: "owner-password-1", ...o });
try {
  ok((await call("owner", { key: "wrong", do: "home" })).e === "key", "owner page: a wrong password is refused");
  await own({ do: "add", name: "Scholar A" }); let r = await own({ do: "add", name: "Scholar <b>B</b>" }); const [A, B] = r.L; ok(r.L.length === 2 && A.k !== B.k, "two scholars, each a link of their own"); ok((await own({ do: "add", name: " " })).e === "name", "a link needs a name");
  for (const k of ["", "x", A.id + "." + "0".repeat(40), A.id + "." + B.k.split(".")[1]]) ok((await call("news?v=0", null, k)).s === 401 && (await call("save", { q: "A1", m: "ok" }, k)).s === 401, `without a valid link nothing is shown or saved (${k.slice(0, 14)})`);
  r = await call("save", { q: "E5", m: "ok", c: " fine <script>alert(1)</script> " }, A.k); ok(r.ok, "A marks E5 correct");
  r = await call("news?v=0", null, B.k); ok(r.a.length === 1 && r.a[0][0] === "E5" && r.a[0][1] === A.id && r.names[A.id] === "Scholar A" && r.me.id === B.id, "B sees it, with A's name"); const v = r.v;
  ok((await call("news?v=" + v, null, B.k)).a.length === 0, "nothing new: an empty answer");
  await call("save", { q: "E5", m: "wrong", c: "بہتر لفظ" }, B.k); r = await call("news?v=" + v, null, A.k); ok(r.a.length === 1 && r.a[0][3] === "بہتر لفظ", "B adds another view: A gets only the new one"); r = await call("news?v=0", null, A.k); ok(r.a.length === 2 && r.a.find(x => x[1] === A.id)[2] === "ok", "A's own answer is untouched");
  await call("save", { q: "E5", m: "", c: "" }, A.k); r = await call("news?v=0", null, B.k); ok(r.a.find(x => x[1] === A.id)[2] === "", "an answer taken back is empty for the others too");
  await call("save", { q: "A1/3591", m: "fix", c: "" }, A.k); ok((await call("news?v=0", null, A.k)).a.some(x => x[0] === "A1/3591"), "one hadith of a question");
  /* English and Urdu: two votes */
  const at = async (q, k) => (await call("news?v=0", null, k)).a.filter(x => x[0] === q);
  await call("save", { q: "C1:en", m: "ok", c: "good" }, A.k); await call("save", { q: "C1:ur", m: "wrong", c: "لفظ" }, A.k); await call("save", { q: "C1:en", m: "fix" }, B.k);
  ok((await at("C1:en", B.k)).length === 2 && (await at("C1:ur", B.k)).length === 1 && (await at("C1:ur", B.k))[0][2] === "wrong", "the English and the Urdu of a question are two votes");
  await call("save", { q: "C1:en", m: "", c: "" }, A.k); ok((await at("C1:ur", A.k))[0][3] === "لفظ" && (await at("C1:en", A.k)).find(x => x[1] === A.id)[2] === "", "taking back the English leaves the Urdu as it is");
  ok((await call("save", { q: "A1/3591.2:ur", m: "ok" }, A.k)).ok, "…also for one hadith of a question");
  const two = (await own({ do: "all" })).L.filter(x => x.q === "C1"); ok(two.length === 2 && two.find(x => x.l === "ur").m === "wrong" && two.find(x => x.l === "en").name === "Scholar <b>B</b>", "download: the question and the language stand apart");
  ok((await own({ do: "all" })).L.find(x => x.q === "A1/3591").l === "", "…an answer from before says no language"); r = await own({ do: "home" }); ok(r.L[0].ur === 2 && r.L[0].en === 0 && r.L[1].en === 1, "the owner sees how many on the English and on the Urdu");
  ok(fs.readFileSync(path.join(dir, "public/langs.json"), "utf8") === langs(), "langs.json fits the questions (else: node langs.mjs)");
  /* every note has its Urdu, every grading its words in both languages */
  const rd = f => JSON.parse(fs.readFileSync(path.join(dir, "public", f), "utf8")), gradesOf = vm.runInNewContext(fs.readFileSync(path.join(dir, "public/grades.js"), "utf8") + ";gradesOf"), bare = [], odd = []; let notes = 0;
  for (const b of rd("data/books.json")) { const u = rd(`notes/${b.id}.json`); for (const q of rd(`data/${b.id}.json`)) for (const h of q.h || []) { if (h.note) { notes++; if (!u[h.note] || /[A-Za-z]/.test(u[h.note])) bare.push(q.i + "/" + h.n) } if (h.gr && gradesOf(h.gr).some(g => g.unknown || !g.ur)) odd.push(h.gr) } }
  ok(notes > 1000 && !bare.length, `all ${notes} translator's notes have their Urdu ${bare.slice(0, 5)}`); ok(!odd.length, "every grading is known in both languages " + odd.slice(0, 3));
  const c = g => gradesOf(g).map(x => x.c).join(""); ok(c("al-Albānī: Sahih · صحيح") === "s" && c("al-Albānī: Sahih · صحيح، ضعيف") === "n" && c("al-Albānī: Hasan Mauquf · حسن موقوفا وصح مرفوعا") === "n" && c("Abu Ghuddah: Sahih · Al-Albani: Daif · Zubair Ali Zai: Isnaad Sahih") === "swn" && gradesOf("al-Albānī: Sahih · صحيح، ضعيف")[0].full === "Sahih, Daif", "the colour of a grading never says more than its words");
  for (const o of [{ q: "Z1", m: "ok" }, { q: "G1", m: "" }, { q: "G/5", m: "" }, { q: "A1/../x", m: "ok" }, { q: "A1", m: "great" }, { q: "" }, { q: "A1:fr", m: "ok" }, { q: "A1:", m: "ok" }, { q: "G:en", m: "" }, { q: "A1:en/2", m: "ok" }]) ok((await call("save", o, A.k)).s === 400, "refused: " + JSON.stringify(o));
  ok((await call("save", { q: "A1", m: "ok", c: "x".repeat(5001) }, A.k)).e === "long", "a comment that is too long is refused"); ok((await call("save", null, A.k, "{bad")).s === 400 && (await call("save", null, A.k, "[]")).s === 400 && (await call("save", null, A.k, "x".repeat(30000))).s === 413, "broken or huge requests are refused");
  const many = await Promise.all([...Array(40)].map((_, i) => call("save", { q: "D" + (i + 1), m: "ok" }, i % 2 ? A.k : B.k))); r = await call("news?v=0", null, A.k); ok(many.every(x => x.ok) && r.a.filter(x => x[0][0] === "D").length === 40, "40 answers at the same moment: all kept");
  await call("show", { show: true }, A.k); r = await own({ do: "home" }); ok(r.L[0].show === 1 && r.L[1].show === 0 && r.L[0].n === 23, "the owner sees who may be named and how many answers"); ok((await own({ do: "all" })).L.every(x => x.m || x.c), "download: all answers, without the empty ones");
  await own({ do: "off", id: B.id, off: true }); ok((await call("save", { q: "A1", m: "ok" }, B.k)).e === "off", "a link switched off cannot answer"); await own({ do: "off", id: B.id, off: false }); ok((await call("news?v=0", null, B.k)).s === 200, "…and on again");
  r = await own({ do: "renew", id: B.id }); ok((await call("news?v=0", null, B.k)).s === 401 && (await call("news?v=0", null, r.L[1].k)).a.some(x => x[1] === B.id), "a new link: the old one is dead, the answers stay");
  const h = (await fetch(U + "/")).headers; ok(/script-src 'self'/.test(h.get("content-security-policy") || "") && /noindex/.test(h.get("x-robots-tag") || ""), "the page: only its own scripts, not for search engines"); ok((await fetch(U + "/schema.sql")).status === 404 && (await fetch(U + "/api/nothing")).status === 401, "nothing else is served");
  for (let i = 0; i < 12; i++) r = await call("owner", { key: "guess" + i, do: "home" }); ok(r.e === "many" && (await own({ do: "home" })).e === "many", "after 10 wrong passwords the owner page is closed for that network until tomorrow");
} catch (e) { ok(false, "stopped: " + e.stack) }
console.log(bad ? `FAILED ${bad} of ${n}` : `TOTAL ${n} ok`); if (bad) console.log(log.slice(-1500)); stop(bad ? 1 : 0);
