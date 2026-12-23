/* Shared jamāʿat times for the Mosque Finder of Quran Tajweed Reader. Runs on Cloudflare Workers + D1 (free plan). Setup: ../README.md
   GET  /t?c=<square>:<version>,…   what changed in those squares since that version (nothing changed = an almost empty answer)
   POST /join                       a new random ID (signed)
   POST /hold                       a backup was restored: {ids:[k,…]} may not vote for 24 hours
   POST /forget                     delete all votes of a phone: {k}
   POST /unvote                     delete its votes for ONE masjid, or for one prayer there: {k, m, p?}
   POST /v                          vote: {k, m, mv, la, lo, near:1, app:1, t:{prayer: minutes}}
   GET  /admin, POST /admin         the owner's page */
import { PrayerTimes, Coordinates, CalculationMethod, Madhab } from "adhan";
import tzlookup from "@photostructure/tz-lookup";
import ADMIN from "./admin.js";

/* the vote “there is no second Jumuʿah here” (owner, 2026-12-23): a value like any other, so the same rules remove a false one */
const NONE = -1;
export const RULES = {
  need: 3,            // votes to confirm a first time
  second: 5,          // votes to confirm a SECOND Jumuʿah, also the first time (owner, 2026-12-23); 3 reports still remove an unconfirmed one
  replace: 5,         // votes to replace a confirmed time (owner, 2026-12-23)
  nets: 2,            // …from at least this many networks
  gap: 6 * 36e5,      // …and at least this far apart, on 2 different days
  lead: 2,            // a rival needs this many more than the confirmed time got since the rival appeared
  live: 60 * 864e5,   // a vote counts this long
  masjids: 5,         // masjids a phone may vote on in 24 hours
  ops: 60,            // votes a phone may send in a day
  netOps: 600, joins: 30, // the same for a network (many phones can share one)
  hold: 864e5,        // after restoring a backup: no votes for 24 hours, for the ID in the backup and the ID of the phone (owner, 2026-12-23)
  bans: [30, 60, 90], // days of the 1st, 2nd and 3rd ban; the 4th is for good (owner, 2026-12-23)
  lock: 7 * 864e5,    // an automatic lock ends by itself after a week (or attackers could lock masjids for good)
  rivals: 4, flips: 3 // 4 different times for one prayer in 24 h, or 3 confirmations in 7 days: lock the masjid for the owner to look at
};
/* votes needed: re = something is confirmed already */
const needs = (p, v, re) => re ? RULES.replace : p === "jumuah2" && v !== NONE ? RULES.second : RULES.need;
const P = ["fajr", "dhuhr", "asr", "maghrib", "isha", "jumuah", "jumuah2"], WEEK = 7 * 864e5;
class Err extends Error { constructor(s, code, more) { super(code); this.s = s; this.more = more } }

const enc = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
async function mac(env, s) {
  if (!env.SECRET || env.SECRET.length < 10) throw new Err(500, "setup");
  const k = await crypto.subtle.importKey("raw", enc.encode(env.SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, enc.encode(s)));
}
const same = (a, b) => { let r = a.length ^ b.length; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1)); return r === 0 };
/* IPv4 /24 or IPv6 /48, scrambled with the secret: tells two networks apart, cannot be read back without the secret */
function netOf(ip) {
  if (!ip.includes(":")) return ip.split(".").slice(0, 3).join(".");
  const [a, b = ""] = ip.split("::"), h = a ? a.split(":") : [], t = b ? b.split(":") : [];
  while (ip.includes("::") && h.length + t.length < 8) h.push("0");
  return h.concat(t).slice(0, 3).map(x => parseInt(x || "0", 16)).join(":");
}
const cellOf = (la, lo) => Math.floor(la * 4) + "_" + Math.floor(lo * 4);
const parts = (ms, tz) => { const o = {}; new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(ms).forEach(x => o[x.type] = x.value); return o };
const dayOf = (ms, tz) => { const o = parts(ms, tz); return `${o.year}-${o.month}-${o.day}` };

/* can this prayer's jamāʿat be at this time today? Wide on purpose (all calculation methods, both ʿAṣr views): it only stops impossible times */
export function possible(M, p, v, now) {
  if (!Number.isInteger(v)) return false; if (p === "jumuah2" && v === NONE) return true;
  if (p === "maghrib") return v >= 0 && v <= 30;
  if (v < 0 || v > 1439) return false;
  const o = parts(now, M.tz), date = new Date(+o.year, +o.month - 1, +o.day), at = (h, k) => {
    const c = CalculationMethod.MuslimWorldLeague(); c.madhab = h ? Madhab.Hanafi : Madhab.Shafi;
    const t = new PrayerTimes(new Coordinates(M.la, M.lo), date, c)[k]; if (!t || isNaN(t)) return NaN; const q = parts(t, M.tz); return +q.hour * 60 + +q.minute };
  const fajr = at(0, "fajr"), rise = at(0, "sunrise"), dhuhr = at(0, "dhuhr"), asr = at(0, "asr"), asr2 = at(1, "asr"), set = at(0, "maghrib");
  if ([fajr, rise, dhuhr, asr, asr2, set].some(isNaN) || !(fajr < rise && rise < dhuhr && dhuhr < asr && asr <= asr2 && asr2 < set)) return true; // far north / south: cannot be judged
  if (p === "fajr") return v >= fajr - 15 && v < rise;
  if (p === "dhuhr") return v >= dhuhr - 5 && v < asr2;
  if (p === "asr") return v >= asr - 5 && v < set;
  if (p === "jumuah" || p === "jumuah2") return v >= rise + 60 && v < asr2;
  return v >= set + 40 || v < fajr;
}

/* the masjid, from our table or (first time) from the app's own published list, so names and places cannot be made up */
async function masjid(env, b) {
  const id = String(b.m || ""); if (!/^[\w:.-]{1,64}$/.test(id)) throw new Err(400, "bad");
  const M = await env.DB.prepare("SELECT * FROM masjid WHERE id=?").bind(id).first(); if (M) return M;
  if (!/^\d{8}[a-z]?$/.test(b.mv || "") || !(Math.abs(b.la) <= 90) || !(Math.abs(b.lo) <= 180)) throw new Err(400, "bad");
  const get = async f => { let r; try { r = await fetch(`${env.LIST}/${b.mv}/${f}.json`, { cf: { cacheTtl: 86400, cacheEverything: true } }) } catch (e) { throw new Err(503, "list") } if (r.status === 404) throw new Err(409, "update"); if (!r.ok) throw new Err(503, "list"); return r.json() };
  const t = (await get("index")).t.filter(([s, w, z]) => s <= b.la && b.la < s + z && w <= b.lo && b.lo < w + z);
  for (const x of t) { const r = (await get(x.slice(0, 3).join("_"))).find(r => r[0] === id); if (r) return { id, c: cellOf(r[3], r[4]), n: r[1], la: r[3], lo: r[4], tz: tzlookup(r[3], r[4]), lock: 0, ver: 0, pub: "{}", isNew: 1 } }
  throw new Err(404, "unknown");
}

/* count the votes of one masjid, confirm what may be confirmed, and publish if a user would see a difference.
   Two votes at once: every write needs the masjid's rev to be what it was when the votes were read, otherwise count again */
export async function settle(env, id, now) {
  for (let i = 0; i < 6; i++) { const r = await count(env, id, now); if (r) return r }
  await env.DB.prepare("UPDATE masjid SET dirty=1 WHERE id=?").bind(id).run(); return env.DB.prepare("SELECT * FROM masjid WHERE id=?").bind(id).first();
}
/* lock: 0 = open, 1 = locked by the owner, else the time of an automatic lock */
const open = (M, now) => !M.lock || (M.lock > 1 && M.lock <= now - RULES.lock);
async function count(env, id, now) {
  const [Mr, V, C] = (await env.DB.batch([
    env.DB.prepare("SELECT * FROM masjid WHERE id=?").bind(id),
    env.DB.prepare("SELECT p,v,d,f,at,net FROM vote WHERE m=? AND at>?").bind(id, now - RULES.live),
    env.DB.prepare("SELECT id,p,v,at FROM conf WHERE m=? ORDER BY id").bind(id)])).map(r => r.results);
  const M = Mr[0]; if (!M) return { id, pub: "{}" };
  const old = JSON.parse(M.pub), pub = {}, sql = []; let lock = open(M, now) ? 0 : M.lock;
  for (const p of P) {
    const G = {}; let cur = null, flips = 0;
    for (const x of V) if (x.p === p) (G[x.v] ||= { v: x.v, L: [] }).L.push(x);
    for (const x of C) if (x.p === p) { cur = x; if (x.at > now - WEEK) flips++ }
    /* a time that was confirmed before and has been replaced: votes from before the replacement are used up. They neither contest the new time nor bring the old one back. The same for every earlier vote once a second Jumuʿah is confirmed as false */
    const groups = () => Object.values(G).map(g => cur && g.v !== cur.v && ((p === "jumuah2" && cur.v === NONE) || C.some(x => x.p === p && x.v === g.v)) ? { v: g.v, L: g.L.filter(x => x.at > cur.at).map(x => ({ ...x, f: Math.max(x.f, cur.at) === x.f ? x.f : x.at })) } : g).filter(g => g.L.length)
      .map(g => ({ v: g.v, L: g.L, n: g.L.length, first: Math.min(...g.L.map(x => x.f)), last: Math.max(...g.L.map(x => x.at)) }));
    let all = groups();
    const rivals = all.filter(g => !cur || g.v !== cur.v).sort((a, b) => b.n - a.n || b.last - a.last);
    if (new Set(V.filter(x => x.p === p && x.at > now - 864e5).map(x => x.v)).size >= (p === "maghrib" ? 6 : RULES.rivals)) lock ||= now; // maghrib: people round “a few minutes after sunset” differently
    const w = lock ? null : rivals.find(g => g.n >= needs(p, g.v, cur) && new Set(g.L.map(x => x.net)).size >= RULES.nets && g.last - g.first >= RULES.gap && dayOf(g.first, M.tz) !== dayOf(g.last, M.tz)
      && (cur ? g.n >= RULES.lead + ((G[cur.v] || { L: [] }).L.filter(x => x.at >= g.first).length) : rivals.every(o => o === g || o.n < g.n)));
    if (w) {
      if (cur && flips + 1 >= RULES.flips) lock ||= now;
      else {
        if (cur) C.push({ p, v: w.v, at: now }); cur = { v: w.v, at: now }; all = groups();
        sql.push(env.DB.prepare("INSERT INTO conf (m,p,v,at,by) SELECT ?1,?2,?3,?4,?5 WHERE (SELECT rev FROM masjid WHERE id=?1)=?6").bind(M.id, p, w.v, now, JSON.stringify(w.L.map(x => x.d)), M.rev));
      }
    }
    const was = old[p] || {}, o = {};
    /* dates move in steps of a week, so a “✓ Correct” tap alone does not make every phone download again */
    const step = (a, b) => b && a >= b && a - b < WEEK ? b : a;
    if (cur) { const last = Math.max(cur.at, (all.find(g => g.v === cur.v) || {}).last || 0); o.c = [cur.v, was.c && was.c[0] === cur.v ? step(last, was.c[1]) : last] }
    const R = all.filter(g => !cur || g.v !== cur.v).sort((a, b) => b.n - a.n || b.last - a.last).slice(0, 4);
    if (R.length) o.o = R.map(g => { const b = (was.o || []).find(x => x[0] === g.v && x[1] === g.n); return [g.v, g.n, step(g.last, b && b[2])] });
    if (o.c || o.o) pub[p] = o;
  }
  if (lock) pub.lock = 1;
  const s = JSON.stringify(pub);
  if (s === M.pub && lock === M.lock && !sql.length) return M;
  if (s !== M.pub) sql.push(env.DB.prepare("INSERT INTO cell (c,ver) VALUES (?,1) ON CONFLICT(c) DO UPDATE SET ver=ver+1").bind(M.c));
  sql.push(env.DB.prepare("UPDATE masjid SET pub=?1, lock=?2, rev=rev+1, ver=CASE WHEN pub=?1 THEN ver ELSE (SELECT ver FROM cell WHERE c=?3) END WHERE id=?4 AND rev=?5").bind(s, lock, M.c, M.id, M.rev));
  const R = await env.DB.batch(sql); if (!R[R.length - 1].meta.changes) return null;
  M.pub = s; M.lock = lock; return M;
}
const rec = M => [M.id, M.la, M.lo, M.tz, JSON.parse(M.pub), M.n];

const banned = (r, now) => r.until === -1 || r.until > now;
async function use(env, k, day, n, max, code = "many") {
  const r = await env.DB.prepare("INSERT INTO used (k,day,n) VALUES (?1,?2,?3) ON CONFLICT(k,day) DO UPDATE SET n=n+?3 RETURNING n").bind(k, day, n).first();
  if (r.n > max) throw new Err(429, code);
}
/* the ID without its signature, or null if we never gave it out */
async function real(env, k) { const [d, s] = String(k || "").split("."); return /^[0-9a-f]{24}$/.test(d) && s && same(s, (await mac(env, "d" + d)).slice(0, 32)) ? d : null }
async function who(env, k, now) {
  const d = await real(env, k); if (!d) throw new Err(401, "join");
  const r = await env.DB.prepare("SELECT bans,until FROM dev WHERE d=?").bind(d).first(); /* a real ID (our signature) that is missing here, for example after restoring a backup, simply works again */
  if (!r) await env.DB.prepare("INSERT OR IGNORE INTO dev (d,at) VALUES (?,?)").bind(d, now).run(); else if (banned(r, now)) throw new Err(403, "blocked", { until: r.until, bans: r.bans, days: RULES.bans[r.bans - 1] || 0, next: RULES.bans[r.bans] || 0 }); return d;
}

async function sync(env, u) {
  const out = {}, Q = (u.searchParams.get("c") || "").split(",").map(x => /^(-?\d{1,3}_-?\d{1,3}):(\d{1,9})$/.exec(x)).filter(Boolean).slice(0, 9);
  if (!Q.length) throw new Err(400, "bad");
  const V = await env.DB.batch(Q.map(q => env.DB.prepare("SELECT ver FROM cell WHERE c=?").bind(q[1])));
  for (let i = 0; i < Q.length; i++) {
    const ver = V[i].results[0]?.ver || 0, had = +Q[i][2]; if (ver === had) continue;
    /* a phone that knows a HIGHER version than ours (database restored from a backup) gets everything again */
    const full = had > ver || !had, r = await env.DB.prepare("SELECT id,la,lo,tz,pub,n FROM masjid WHERE c=? AND ver>? AND ver<=?").bind(Q[i][1], full ? 0 : had, ver).all();
    out[Q[i][1]] = [ver, r.results.map(rec), full ? 1 : 0];
  }
  return { c: out };
}

async function join(env, b, ip, net, now) {
  if (env.TURNSTILE) {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: new URLSearchParams({ secret: env.TURNSTILE, response: String(b.ts || ""), remoteip: ip }) }).then(r => r.json()).catch(() => ({}));
    if (!r.success) throw new Err(403, "robot");
  }
  await use(env, "j" + net, dayOf(now, "UTC"), 1, RULES.joins);
  const d = hex(crypto.getRandomValues(new Uint8Array(12)));
  await env.DB.prepare("INSERT INTO dev (d,at) VALUES (?,?)").bind(d, now).run();
  return { k: d + "." + (await mac(env, "d" + d)).slice(0, 32) };
}

async function hold(env, b, net, now) {
  await use(env, "h" + net, dayOf(now, "UTC"), 1, 100);
  const D = []; for (const k of (Array.isArray(b.ids) ? b.ids : []).slice(0, 4)) { const d = await real(env, k); if (d && !D.includes(d)) D.push(d) }
  if (!D.length) throw new Err(400, "bad");
  const until = now + RULES.hold; await env.DB.batch(D.map(d => env.DB.prepare("INSERT INTO dev (d,at,hold) VALUES (?1,?2,?3) ON CONFLICT(d) DO UPDATE SET hold=MAX(hold,?3)").bind(d, now, until)));
  return { ok: 1, until };
}

async function vote(env, b, net, now) {
  const d = await who(env, b.k, now), T = Object.entries(b.t && typeof b.t === "object" ? b.t : {}).filter(([p]) => P.includes(p));
  if (!T.length) throw new Err(400, "bad");
  const h = (await env.DB.prepare("SELECT hold FROM dev WHERE d=?").bind(d).first())?.hold || 0; if (h > now) throw new Err(403, "hold", { until: h });
  if (b.app !== 1) throw new Err(403, "app"); // only the installed app may vote (owner, 2026-12-23); like near, the phone says so itself
  if (b.near !== 1) throw new Err(403, "far");
  const day = dayOf(now, "UTC");
  await use(env, d, day, T.length, RULES.ops); await use(env, net, day, T.length, RULES.netOps);
  const M = await masjid(env, b);
  if (!open(M, now)) throw new Err(423, "locked", { r: rec(M) });
  /* jumuah2 = the second Jumuʿah jamāʿat: always later than the first one (the one sent with it, or the confirmed one) */
  const pub = JSON.parse(M.pub), j1 = T.find(x => x[0] === "jumuah")?.[1] ?? pub.jumuah?.c?.[0];
  const bad = T.filter(([p, v]) => !possible(M, p, v, now) || (p === "jumuah2" && (v === NONE ? !pub.jumuah2 : j1 != null && v <= j1))).map(x => x[0]), good = T.filter(x => !bad.includes(x[0]));
  if (!good.length) throw new Err(422, "time", { bad });
  /* counted in one step (many requests at once cannot slip through) and not in the votes (deleting them does not reset it) */
  if (!await env.DB.prepare("SELECT 1 FROM vote WHERE d=? AND m=? AND at>?").bind(d, M.id, now - 864e5).first()) await use(env, "m" + d, day, 1, RULES.masjids, "masjids");
  const sql = M.isNew ? [env.DB.prepare("INSERT OR IGNORE INTO masjid (id,c,n,la,lo,tz) VALUES (?,?,?,?,?,?)").bind(M.id, M.c, M.n, M.la, M.lo, M.tz)] : [];
  for (const [p, v] of good) sql.push(env.DB.prepare("INSERT INTO vote (m,p,d,v,f,at,net) VALUES (?1,?2,?3,?4,?5,?5,?6) ON CONFLICT(m,p,d) DO UPDATE SET f=CASE WHEN v=?4 THEN f ELSE ?5 END,v=?4,at=?5,net=?6").bind(M.id, p, d, v, now, net));
  sql.push(env.DB.prepare("UPDATE masjid SET rev=rev+1 WHERE id=?").bind(M.id), env.DB.prepare("UPDATE dev SET at=? WHERE d=?").bind(now, d));
  await env.DB.batch(sql);
  return { ok: good.map(x => x[0]), bad, r: rec(await settle(env, M.id, now)) };
}

/* the free plan allows 50 database calls per request, so big jobs mark masjids as dirty and count them again a few at a time */
async function tidy(env, now) {
  const L = (await env.DB.prepare("SELECT id FROM masjid WHERE dirty=1 LIMIT 8").all()).results; let left = 0;
  for (const x of L) { await env.DB.prepare("UPDATE masjid SET dirty=0 WHERE id=?").bind(x.id).run(); await settle(env, x.id, now) }
  if (L.length === 8) left = (await env.DB.prepare("SELECT COUNT(*) n FROM masjid WHERE dirty=1").first()).n;
  return left;
}
/* block a phone (30, 60, 90 days, then for good; blocking it again during a ban does not count as a new one): its votes go, and a time that was confirmed only thanks to it goes back to the one before */
async function block(env, d, now) {
  if (!/^[0-9a-f]{24}$/.test(d)) throw new Err(400, "bad");
  const C = (await env.DB.prepare("SELECT id,p,v,by,EXISTS(SELECT 1 FROM conf o WHERE o.m=conf.m AND o.p=conf.p AND o.id<conf.id) re FROM conf WHERE instr(by,?)>0").bind(d).all()).results, less = b => JSON.parse(b).filter(x => x !== d), del = C.filter(c => less(c.by).length < needs(c.p, c.v, c.re)).map(c => c.id), up = C.filter(c => !del.includes(c.id));
  const D = await env.DB.prepare("SELECT bans,until FROM dev WHERE d=?").bind(d).first(); if (!D) throw new Err(404, "unknown");
  const n = banned(D, now) ? D.bans : D.bans + 1, until = banned(D, now) ? D.until : n > RULES.bans.length ? -1 : now + RULES.bans[n - 1] * 864e5;
  await env.DB.batch([env.DB.prepare("UPDATE dev SET bans=?,until=? WHERE d=?").bind(n, until, d),
    env.DB.prepare("UPDATE masjid SET dirty=1, rev=rev+1 WHERE id IN (SELECT m FROM vote WHERE d=?1 UNION SELECT m FROM conf WHERE instr(by,?1)>0)").bind(d),
    env.DB.prepare("DELETE FROM vote WHERE d=?").bind(d), ...del.map(id => env.DB.prepare("DELETE FROM conf WHERE id=?").bind(id)), ...up.map(c => env.DB.prepare("UPDATE conf SET by=? WHERE id=?").bind(JSON.stringify(less(c.by)), c.id))]);
  return { left: await tidy(env, now), bans: n, until };
}
/* “Delete my votes”: all its votes go. Confirmed times stay, without the ID. The ID itself is never deleted (owner), and the daily counters stay so that deleting does not reset the limits */
async function forget(env, b, now) {
  const d = await who(env, b.k, now);
  await env.DB.batch([env.DB.prepare("UPDATE masjid SET dirty=1, rev=rev+1 WHERE id IN (SELECT m FROM vote WHERE d=?)").bind(d), env.DB.prepare("DELETE FROM vote WHERE d=?").bind(d),
    env.DB.prepare("UPDATE conf SET by=replace(by,?1,'x') WHERE instr(by,?1)>0").bind(d)]);
  await tidy(env, now); return { ok: 1 };
}

/* delete this phone's votes for one masjid (owner, 2026-12-23), or only for one prayer there. A path of its own, never a variant of /forget: a service that does not know it must refuse, not delete everything. Same rules as forget() */
async function unvote(env, b, now) {
  const d = await who(env, b.k, now), id = String(b.m || ""), all = b.p === undefined; if (!/^[\w:.-]{1,64}$/.test(id) || !(all || P.includes(b.p))) throw new Err(400, "bad");
  const p = all ? "" : b.p, R = await env.DB.batch([env.DB.prepare("DELETE FROM vote WHERE d=?1 AND m=?2 AND (?3='' OR p=?3)").bind(d, id, p),
    env.DB.prepare("UPDATE conf SET by=replace(by,?1,'x') WHERE m=?2 AND (?3='' OR p=?3) AND instr(by,?1)>0").bind(d, id, p),
    env.DB.prepare("UPDATE masjid SET rev=rev+1 WHERE id=?").bind(id)]);
  if (!R[2].meta.changes) return { ok: 1, n: 0 };
  return { ok: 1, n: R[0].meta.changes, r: rec(await settle(env, id, now)) };
}

async function admin(env, b, net, now) {
  const day = dayOf(now, "UTC"); await use(env, "a" + net, day, 1, 10); // counted BEFORE the password is looked at
  if (!env.ADMIN_KEY || env.ADMIN_KEY.length < 12) throw new Err(503, "nokey");
  if (!same(String(b.key || ""), env.ADMIN_KEY)) throw new Err(401, "key");
  await env.DB.prepare("UPDATE used SET n=0 WHERE k=? AND day=?").bind("a" + net, day).run();
  const q = (s, ...a) => env.DB.prepare(s).bind(...a), all = async (s, ...a) => (await q(s, ...a).all()).results;
  const M = b.m ? await q("SELECT * FROM masjid WHERE id=?", String(b.m)).first() : null; if (b.m && !M) throw new Err(404, "unknown");
  const p = P.includes(b.p) ? b.p : null, v = Number.isInteger(b.v) ? b.v : null;
  switch (b.do) {
    case "home": return {
      locked: await all("SELECT id,n,la,lo FROM masjid WHERE lock>0"),
      recent: await all("SELECT v.m,v.p,v.v,v.at,v.d,m.n FROM vote v JOIN masjid m ON m.id=v.m ORDER BY v.at DESC LIMIT 60"),
      count: await q("SELECT (SELECT COUNT(*) FROM masjid) masjids,(SELECT COUNT(*) FROM vote) votes,(SELECT COUNT(*) FROM dev) phones,(SELECT COUNT(*) FROM dev WHERE until=-1 OR until>?) blocked", now).first(),
      banned: await all("SELECT d,bans,until FROM dev WHERE until=-1 OR until>? ORDER BY until LIMIT 100", now) };
    case "find": return { L: await all("SELECT id,n,la,lo,lock FROM masjid WHERE n LIKE ? OR id=? LIMIT 30", "%" + String(b.q || "").replace(/[%_]/g, "") + "%", String(b.q || "")) };
    case "masjid": return { M, votes: await all("SELECT p,v,at,d FROM vote WHERE m=? ORDER BY p,at DESC", M.id), conf: await all("SELECT id,p,v,at,by FROM conf WHERE m=? ORDER BY id DESC", M.id) };
    case "confirm": if (!p || v == null || !possible(M, p, v, now)) throw new Err(422, "time"); await q("INSERT INTO conf (m,p,v,at,by) VALUES (?,?,?,?,?)", M.id, p, v, now, '["owner","owner","owner"]').run(); break;
    case "drop": if (!p || v == null) throw new Err(400, "bad"); await env.DB.batch([q("DELETE FROM vote WHERE m=? AND p=? AND v=?", M.id, p, v), q("DELETE FROM conf WHERE m=? AND p=? AND v=?", M.id, p, v)]); break;
    case "clear": await env.DB.batch([q("DELETE FROM vote WHERE m=?", M.id), q("DELETE FROM conf WHERE m=?", M.id)]); break;
    case "lock": case "unlock": M.lock = b.do === "lock" ? 1 : 0; await q("UPDATE masjid SET lock=?, rev=rev+1 WHERE id=?", M.lock, M.id).run();
      /* unlocking after an attack: forget the last day's unconfirmed votes, or it would lock again at once */
      if (!M.lock) await q("DELETE FROM vote WHERE m=? AND at>? AND v NOT IN (SELECT v FROM conf WHERE conf.m=vote.m AND conf.p=vote.p)", M.id, now - 864e5).run(); break;
    case "block": return await block(env, String(b.d || ""), now);
    /* a ban given by mistake: it ends and does not count. The removed votes do not come back */
    case "lift": await q("UPDATE dev SET bans=MAX(bans-1,0),until=0 WHERE d=? AND (until=-1 OR until>?)", String(b.d || ""), now).run(); return { ok: 1 };
    case "tidy": return { left: await tidy(env, now) };
    /* only masjids and confirmed times: no phone or network codes leave the database */
    case "backup": { const a = Number.isInteger(b.after) ? b.after : 0, L = await all("SELECT c.id,c.m,c.p,c.v,c.at,m.n,m.la,m.lo,m.tz,m.c cell FROM conf c JOIN masjid m ON m.id=c.m WHERE c.id>? ORDER BY c.id LIMIT 1000", a); return { L, more: L.length === 1000 ? L[999].id : 0 } }
    default: throw new Err(400, "bad");
  }
  await q("UPDATE masjid SET rev=rev+1 WHERE id=?", M.id).run(); await settle(env, M.id, now); return { ok: 1 };
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url), test = env.TEST === "1", org = req.headers.get("Origin") || "", okO = (test && !req.headers.get("x-strict")) || new RegExp(env.ORIGINS).test(org),
      now = test && +req.headers.get("x-now") || Date.now(), ip = test && req.headers.get("x-ip") || req.headers.get("CF-Connecting-IP") || "0.0.0.0",
      H = { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", Vary: "Origin" };
    if (okO && org) H["Access-Control-Allow-Origin"] = org;
    const say = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });
    try {
      if (req.method === "GET" && u.pathname === "/t") return say(await sync(env, u));
      if (req.method === "GET" && u.pathname === "/admin") return new Response(ADMIN, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'" } });
      if (req.method !== "POST") return say({ e: "bad" }, 404);
      if (u.pathname === "/admin" ? org && org !== u.origin : !okO) return say({ e: "origin" }, 403);
      const raw = await body(req, 4000);
      let b; try { b = JSON.parse(raw) } catch (e) { b = null } if (!b || typeof b !== "object") throw new Err(400, "bad");
      const net = (await mac(env, "n" + netOf(ip))).slice(0, 16);
      if (u.pathname === "/join") return say(await join(env, b, ip, net, now));
      if (u.pathname === "/v") return say(await vote(env, b, net, now));
      if (u.pathname === "/admin") return say(await admin(env, b, net, now));
      if (u.pathname === "/hold") return say(await hold(env, b, net, now));
      if (u.pathname === "/forget") return say(await forget(env, b, now));
      if (u.pathname === "/unvote") return say(await unvote(env, b, now));
      if (u.pathname === "/clean" && test) return say(await clean(env, now));
      return say({ e: "bad" }, 404);
    } catch (e) {
      if (e instanceof Err) return say(Object.assign({ e: e.message }, e.more), e.s);
      console.error(e && e.stack || e); return say({ e: "down" }, 503);
    }
  },
  async scheduled(ev, env) { await clean(env, Date.now()) }
};
/* read a body, but stop as soon as it is too long */
async function body(req, max) {
  if (+req.headers.get("content-length") > max) throw new Err(413, "bad");
  let n = 0; const L = []; if (req.body) for await (const c of req.body) { n += c.length; if (n > max) throw new Err(413, "bad"); L.push(c) }
  const b = new Uint8Array(n); let i = 0; for (const c of L) { b.set(c, i); i += c.length } return new TextDecoder().decode(b);
}
/* every hour: what is older than 60 days goes (votes with their network codes, the IDs inside old confirmations; the list of IDs itself is never deleted: owner, 2026-12-23), and dirty masjids are counted again */
async function clean(env, now) {
  const old = now - RULES.live;
  await env.DB.batch([
    env.DB.prepare("DELETE FROM used WHERE day<?").bind(dayOf(now - 2 * 864e5, "UTC")),
    env.DB.prepare("UPDATE masjid SET dirty=1, rev=rev+1 WHERE id IN (SELECT m FROM vote WHERE at<=?1) OR (lock>1 AND lock<=?2)").bind(old, now - RULES.lock),
    env.DB.prepare("DELETE FROM vote WHERE at<=?").bind(old),
    env.DB.prepare("UPDATE conf SET by='[\"x\",\"x\",\"x\"]' WHERE at<=? AND by NOT IN ('[\"x\",\"x\",\"x\"]','[\"owner\",\"owner\",\"owner\"]')").bind(old)]);
  return { left: await tidy(env, now) };
}
