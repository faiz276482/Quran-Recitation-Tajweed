/* Runs the real worker + a fresh local D1 (wrangler dev --local) and attacks it. node test/run.mjs   (KEEP=1 leaves the server running for the app's test) */
import { spawn, execFileSync } from "node:child_process"; import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), PORT = 8787, U = `http://127.0.0.1:${PORT}`, state = "/tmp/jamat-d1"; let bad = 0, n = 0;
const ok = (c, m) => { n++; if (!c) bad++; console.log((c ? "PASS " : "FAIL ") + m) };
/* the app's list, faked: 9 masjids in Kolkata, one in the far north */
const LA = 22.55, LO = 88.37, list = http.createServer((q, r) => { const f = q.url.split("/").pop(); if (!q.url.startsWith("/20261222b/")) { r.statusCode = 404; return r.end() }
  r.end(JSON.stringify(f === "index.json" ? { n: 10, t: [[20, 80, 10, 9], [60, 20, 10, 1]] } : f === "20_80_10.json" ? [..."abcdefghi"].map((x, i) => [x, "Masjid " + x, "", LA + i * .001, LO, ""]) : [["north", "Far North", "", 69.6, 25, ""]])) }).listen(8788);
fs.rmSync(state, { recursive: true, force: true });
const env = { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" }; for (const k of Object.keys(env)) if (/_proxy$/i.test(k)) delete env[k];
execFileSync("npx", ["wrangler", "d1", "execute", "jamat-times", "--local", "--persist-to", state, "--file", "schema.sql", "-y"], { cwd: dir, env, stdio: "pipe" });
const W = spawn("npx", ["wrangler", "dev", "--local", "--persist-to", state, "--port", PORT, "--ip", "127.0.0.1", "--var", "TEST:1", "--var", "SECRET:test-secret", "--var", "ADMIN_KEY:owner-password-1", "--var", `LIST:${process.env.LIST || "http://127.0.0.1:8788"}`], { cwd: dir, env, stdio: "pipe", detached: true });
let log = ""; W.stdout.on("data", d => log += d); W.stderr.on("data", d => log += d);
for (let i = 0; i < 120; i++) { try { await fetch(U + "/x"); break } catch (e) { await new Promise(r => setTimeout(r, 500)) } }
const stop = c => { if (!process.env.KEEP) try { process.kill(-W.pid) } catch (e) {} list.close(); process.exit(c) };
let now = Date.UTC(2026, 11, 23, 4, 0); const H = 36e5, D = 864e5;      // 09:30 in Kolkata
const post = async (p, b, ip = "10.0.0.1", h = {}) => { const r = await fetch(U + p, { method: "POST", body: JSON.stringify(b), headers: { "x-now": now, "x-ip": ip, ...h } }); return { s: r.status, ...(await r.json()) } };
const join = async ip => (await post("/join", {}, ip)).k, get = async c => (await (await fetch(U + "/t?c=" + c)).json()).c, adm = b => post("/admin", { key: "owner-password-1", ...b }, "99.0.0.1");
const cast = (k, m, t, ip) => post("/v", { k, m, mv: "20261222b", la: LA, lo: LO, near: 1, t }, ip);
const C = Math.floor(LA * 4) + "_" + Math.floor(LO * 4), mins = (h, m) => h * 60 + m, pub = async m => (await get(C + ":0"))[C][1].find(x => x[0] === m)?.[4];
try {
  // — honest people —
  const A = await join("10.1.0.1"), B = await join("10.2.0.1"), E = await join("10.3.0.1"), F = await join("10.4.0.1");
  ok(/^[0-9a-f]{24}\.[0-9a-f]{32}$/.test(A), "a phone gets a signed random code"); ok(!Object.keys(await get(C + ":0")).length, "an empty square answers with nothing");
  let r = await cast(A, "a", { dhuhr: mins(13, 0), asr: mins(15, 45) }, "10.1.0.1"); ok(r.s === 200 && r.r[4].dhuhr.o[0][1] === 1 && !r.r[4].dhuhr.c && r.r[3] === "Asia/Kolkata", "adding a time = 1 vote, unconfirmed; time zone worked out by the service");
  r = await cast(A, "a", { dhuhr: mins(13, 0) }, "10.1.0.1"); ok(r.r[4].dhuhr.o[0][1] === 1, "the same phone again still counts once");
  now += 7 * H; await cast(B, "a", { dhuhr: mins(13, 0) }, "10.2.0.1"); r = await cast(E, "a", { dhuhr: mins(13, 0) }, "10.3.0.1"); ok(!r.r[4].dhuhr.c && r.r[4].dhuhr.o[0][1] === 3, "3 votes on one day do not confirm yet");
  now += 15 * H; r = await cast(E, "a", { dhuhr: mins(13, 0) }, "10.3.0.1"); ok(r.r[4].dhuhr.c?.[0] === 780 && !r.r[4].asr.c, "3 phones, 2 days: Ẓuhr confirmed, ʿAṣr still unconfirmed");
  // — caching —
  const v1 = (await get(C + ":0"))[C][0]; ok(!Object.keys(await get(`${C}:${v1}`)).length, "nothing changed: empty answer");
  now += 2 * D; await cast(A, "a", { dhuhr: mins(13, 0) }, "10.1.0.1"); ok(!Object.keys(await get(`${C}:${v1}`)).length, "a “✓ Correct” on a confirmed time: no new download");
  await cast(F, "b", { fajr: mins(5, 30) }, "10.4.0.1"); let q = (await get(`${C}:${v1}`))[C]; ok(q[1].length === 1 && q[1][0][0] === "b", "a change: only the changed masjid is sent"); ok((await get(C + ":999"))[C][2] === 1, "a phone ahead of the service (restored backup) gets a full copy");
  // — a real winter change: 40 old votes must not block it —
  now += D; const old = []; for (let i = 0; i < 12; i++) { const k = await join(`11.${i}.0.1`); await cast(k, "a", { dhuhr: mins(13, 0) }, `11.${i}.0.1`) } now += 3 * D;
  for (const [k, ip] of [[A, "10.1.0.1"], [B, "10.2.0.1"]]) r = await cast(k, "a", { dhuhr: mins(13, 30) }, ip); ok(r.r[4].dhuhr.c[0] === 780 && r.r[4].dhuhr.o[0][0] === 810, "a rival time is shown beside the confirmed one"); now += D;
  r = await cast(E, "a", { dhuhr: mins(13, 30) }, "10.3.0.1"); ok(r.r[4].dhuhr.c[0] === 810, "3 new votes replace a time with many OLD votes");
  // — one spammer, many tricks —
  const S = []; for (let i = 0; i < 6; i++) S.push(await join("66.6.6." + i));
  for (let i = 0; i < 6; i++) await cast(S[i], "c", { isha: mins(20, 0) }, "66.6.6." + i); now += 2 * D; for (let i = 0; i < 6; i++) r = await cast(S[i], "c", { isha: mins(20, 0) }, "66.6.6." + i);
  ok(!r.r[4].isha.c, "6 fake phones on ONE network, days apart: never confirmed");
  const N = []; for (let i = 0; i < 5; i++) { N.push(await join(`67.${i}.0.1`)); r = await cast(N[i], "d", { isha: mins(20, 0) }, `67.${i}.0.1`) } ok(!r.r[4].isha.c, "5 phones on 5 networks in one burst: not confirmed");
  r = await cast(N[0], "e", { fajr: mins(13, 0), dhuhr: mins(3, 0), asr: mins(21, 0), maghrib: 90, isha: mins(12, 0) }, "67.0.0.1"); ok(r.s === 422 && r.bad.length === 5, "impossible times are rejected");
  r = await cast(N[0], "e", { fajr: mins(5, 30), dhuhr: mins(3, 0) }, "67.0.0.1"); ok(r.s === 200 && r.ok.join() === "fajr" && r.bad.join() === "dhuhr", "…only the impossible ones"); ok((await cast(N[0], "e", { fajr: "5; DROP TABLE vote" }, "67.0.0.1")).s === 422, "text instead of a time is rejected");
  ok((await post("/v", { k: N[0], m: "a", mv: "20261222b", la: LA, lo: LO, t: { fajr: 330 } })).e === "far", "not near the masjid: rejected"); ok((await cast("0".repeat(24) + "." + "0".repeat(32), "a", { fajr: 330 })).e === "join", "a made-up phone code is rejected");
  ok((await cast(N[0], "zzz", { fajr: 330 })).e === "unknown", "a masjid that is not in the list is rejected"); ok((await post("/v", { k: N[0], m: "g", mv: "20200101", la: LA, lo: LO, near: 1, t: { fajr: 330 } })).e === "update", "an old app version is told to update");
  const X = await join("70.0.0.1"); let c = 0; for (const m of "abcdefg") { r = await cast(X, m, { fajr: mins(5, 30) }, "70.0.0.1"); if (r.s === 200) c++ } ok(c === 5 && r.e === "masjids", "one phone: at most 5 masjids in 24 hours");
  c = 0; for (let i = 0; i < 35; i++) if ((await post("/join", {}, "71.0.0." + i)).k) c++; ok(c === 30, "one network: at most 30 new phones a day"); c = 0; for (let i = 0; i < 70 && c < 65; i++) { if ((await cast(X, "a", { fajr: mins(5, 30) }, "70.0.0.1")).s !== 200) break; c++ } ok(c <= 60, `one phone: votes a day are limited (${c} more)`);
  // — flooding one masjid with different times —
  for (let i = 0; i < 4; i++) { const ip = `72.${i}.0.1`; r = await cast(await join(ip), "a", { dhuhr: mins(12, 30) + i * 7 }, ip) } ok(r.r[4].lock === 1 && r.r[4].dhuhr.c[0] === 810, "4 different times in a day: locked, the confirmed time stays"); r = await cast(F, "a", { dhuhr: mins(13, 0) }, "10.4.0.1"); ok(r.e === "locked" && r.r[4].dhuhr.c[0] === 810, "…and no votes are taken while locked");
  // — a patient gang wins, then the owner undoes it —
  now += D; const Gk = []; for (let i = 0; i < 3; i++) { Gk.push(await join(`73.${i}.0.1`)); } const good = [A, B, E]; for (let i = 0; i < 3; i++) { await cast(good[i], "f", { asr: mins(15, 45) }, `10.${i + 1}.0.1`); if (i === 1) now += D } ok((await pub("f")).asr.c[0] === 945, "(ʿAṣr 15:45 confirmed by honest people)");
  now += 2 * D; for (let i = 0; i < 3; i++) { r = await cast(Gk[i], "f", { asr: mins(16, 20) }, `73.${i}.0.1`); if (i === 1) now += D } ok(r.r[4].asr.c[0] === 980, "what we cannot stop: 3 real phones, 3 networks, 2 days do win…");
  ok((await adm({ key: "wrong-password-x" })).s === 401, "owner page: wrong password"); r = await adm({ do: "home" }); ok(r.locked.length === 1 && r.recent.length > 5, "owner page: locked masjids and latest votes"); await adm({ do: "block", d: Gk[0].split(".")[0] });
  let f = await pub("f"); ok(f.asr.c[0] === 945, "…but blocking ONE of them brings the old time back"); ok(f.asr.o[0][1] === 2 && (await cast(Gk[0], "f", { asr: mins(16, 20) }, "73.0.0.1")).e === "blocked", "a blocked phone cannot vote again");
  await adm({ do: "unlock", m: "a" }); f = await pub("a"); ok(!f.lock && f.dhuhr.c[0] === 810, "owner unlocks: the confirmed time is still there"); await adm({ do: "confirm", m: "a", p: "isha", v: mins(19, 15) }); ok((await pub("a")).isha.c[0] === 1155, "owner confirms a time at once"); await adm({ do: "clear", m: "f" }); ok(JSON.stringify(await pub("f")) === "{}", "owner removes a masjid's times: phones are told too"); r = await adm({ do: "backup" }); ok(r.vote.length && r.conf.length && r.masjid.length, "backup file");
  c = 0; for (let i = 0; i < 12; i++) if ((await post("/admin", { key: "guess-" + i }, "80.0.0.1")).s === 401) c++; ok(c === 10 && (await post("/admin", { key: "owner-password-1", do: "home" }, "80.0.0.1")).s === 429, "guessing the owner password: 10 tries a day");
  // — old votes, odd places, plumbing —
  await adm({ do: "find", q: "x" }); const b0 = (await adm({ do: "backup" })).vote.length; now += 61 * D; await post("/clean", {}); r = await adm({ do: "backup" }); ok(b0 && r.vote.length === 0 && r.conf.length > 0, "after 60 days votes and network codes are wiped, confirmed times stay"); ok(!(await pub("d")).isha && (await pub("a")).dhuhr.c[0] === 810, "…old suggestions disappear from the app");
  r = await post("/v", { k: A, m: "north", mv: "20261222b", la: 69.6, lo: 25, near: 1, t: { isha: 1200 } }, "10.1.0.1"); ok(r.s === 200, "far north (no normal prayer times): accepted, not judged"); ok(r.r?.[3] === "Europe/Oslo" || /Europe/.test(r.r?.[3]), "…with its own time zone: " + r.r?.[3]);
  ok((await post("/v", "x".repeat(5000))).s === 413 && (await fetch(U + "/v", { method: "POST", body: "{" })).status === 400 && (await fetch(U + "/t?c=nonsense")).status === 400, "broken requests are refused"); ok(!/error/i.test(log.replace(/.*ENOTFOUND.*/g, "")) || (console.log(log.split("\n").filter(l => /error/i.test(l)).slice(0, 5).join("\n")), false), "no crash in the service log");
} catch (e) { console.log("FAIL crashed", e, log.slice(-2000)); bad++ }
console.log(`TOTAL ${n - bad} pass, ${bad} fail`); stop(bad ? 1 : 0);
