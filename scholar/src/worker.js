/* Answers of scholars to the questions on the app's AI translations. The page is public/ (served by Cloudflare itself), this file is /api and /owner.
   Everybody with a personal link sees all answers and changes only their own. The link's key = <id>.<signature>, worked out from SECRET: it is stored nowhere,
   the owner page can show it again, and "New link" (gen + 1) makes the old one useless. */
import OWNER from "./owner.js";

/* q = a question (A3), or one hadith of it (A3/4519), and the translation it judges: A3:en, A3/4519:ur. Without a language it counts for both (from a page that was
   opened before English and Urdu had their own vote). G = about the whole. */
const MAX = { body: 20000, comment: 5000, name: 80, day: 5000, wrong: 10 };
const Q = /^(G|[A-F]\d{1,3}(\/\d{1,5}(\.\d{1,2})?)?(:(en|ur))?)$/, MARK = ["", "ok", "fix", "wrong"], DAY = 864e5;

const enc = new TextEncoder();
const say = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" } });
class No extends Error { constructor(e, s = 400) { super(e); this.s = s } }

async function sign(env, text) {
  const k = await crypto.subtle.importKey("raw", enc.encode(env.SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(text)))].map(x => x.toString(16).padStart(2, "0")).join("").slice(0, 40);
}
/* compares in the same time whatever is wrong */
async function same(env, a, b) { return await sign(env, "cmp:" + a) === await sign(env, "cmp:" + b) }
const keyOf = async (env, p) => p.id + "." + await sign(env, `link:${p.id}:${p.gen}`);

async function count(env, k, add) {
  const d = Math.floor(Date.now() / DAY);
  if (!add) return (await env.DB.prepare("SELECT n FROM hit WHERE k=? AND d=?").bind(k, d).first("n")) || 0;
  const n = await env.DB.prepare("INSERT INTO hit (k,d,n) VALUES (?,?,1) ON CONFLICT (k,d) DO UPDATE SET n=n+1 RETURNING n").bind(k, d).first("n");
  if (n === 1) await env.DB.prepare("DELETE FROM hit WHERE d<?").bind(d - 1).run();
  return n;
}
async function body(req) {
  const t = await req.text(); if (t.length > MAX.body) throw new No("big", 413);
  try { const o = JSON.parse(t); if (o && typeof o === "object" && !Array.isArray(o)) return o } catch (e) {}
  throw new No("bad");
}
async function who(req, env) {
  const k = (req.headers.get("authorization") || "").replace(/^Bearer /, ""), id = k.split(".")[0];
  const p = /^[a-z0-9]{8}\.[0-9a-f]{40}$/.test(k) && await env.DB.prepare("SELECT * FROM person WHERE id=?").bind(id).first();
  if (!p || !await same(env, k, await keyOf(env, p))) throw new No("link", 401);
  if (p.off) throw new No("off", 403);
  return p;
}

/* what is new since v: the answers of all, and the names they belong to */
async function news(env, me, since) {
  const [a, p] = await env.DB.batch([env.DB.prepare("SELECT q,p,m,c,at,v FROM answer WHERE v>? ORDER BY v LIMIT 5000").bind(since), env.DB.prepare("SELECT id,name FROM person")]);
  const L = a.results;
  return { me: { id: me.id, name: me.name, show: me.show }, names: Object.fromEntries(p.results.map(x => [x.id, x.name])), a: L.map(x => [x.q, x.p, x.m, x.c, x.at]), v: L.length ? L[L.length - 1].v : since, more: L.length === 5000 };
}
async function save(env, me, o) {
  const q = String(o.q || ""), m = String(o.m || ""), c = String(o.c || "").trim();
  if (!Q.test(q) || !MARK.includes(m)) throw new No("bad");
  if (c.length > MAX.comment) throw new No("long", 413);
  if (await count(env, "w:" + me.id, 1) > MAX.day) throw new No("many", 429);
  const at = Date.now();
  await env.DB.prepare("INSERT INTO answer (q,p,m,c,at,v) VALUES (?1,?2,?3,?4,?5,(SELECT COALESCE(MAX(v),0)+1 FROM answer)) ON CONFLICT (q,p) DO UPDATE SET m=?3,c=?4,at=?5,v=(SELECT MAX(v)+1 FROM answer)").bind(q, me.id, m, c, at).run();
  return { ok: 1, at };
}

async function owner(req, env) {
  if (!env.ADMIN_KEY || env.ADMIN_KEY.length < 12) throw new No("nokey", 503);
  const ip = "o:" + (await sign(env, "ip:" + (req.headers.get("cf-connecting-ip") || ""))).slice(0, 16), o = await body(req);
  if (await count(env, ip) >= MAX.wrong) throw new No("many", 429);
  if (!await same(env, String(o.key || ""), env.ADMIN_KEY)) { await count(env, ip, 1); throw new No("key", 401) }
  const id = String(o.id || ""), run = (s, ...b) => env.DB.prepare(s).bind(...b).run();
  if (o.do === "add") {
    const name = String(o.name || "").trim(); if (!name || name.length > MAX.name) throw new No("name");
    const a = "abcdefghijkmnpqrstuvwxyz23456789", id = [...crypto.getRandomValues(new Uint8Array(8))].map(x => a[x % 32]).join("");
    await run("INSERT INTO person (id,name,at) VALUES (?,?,?)", id, name, Date.now());
  } else if (o.do === "off") await run("UPDATE person SET off=? WHERE id=?", o.off ? 1 : 0, id);
  else if (o.do === "renew") await run("UPDATE person SET gen=gen+1 WHERE id=?", id);
  else if (o.do === "name") { const name = String(o.name || "").trim(); if (!name || name.length > MAX.name) throw new No("name"); await run("UPDATE person SET name=? WHERE id=?", name, id) }
  else if (o.do === "all") return { L: (await env.DB.prepare("SELECT a.q,'' l,a.m,a.c,a.at,a.p,p.name,p.show FROM answer a JOIN person p ON p.id=a.p WHERE a.m<>'' OR a.c<>'' ORDER BY a.v").all()).results.map(x => { [x.q, x.l = ""] = x.q.split(":"); return x }) };
  else if (o.do !== "home") throw new No("bad");
  const L = (await env.DB.prepare("SELECT p.*,COUNT(a.q) n,COUNT(CASE WHEN a.q LIKE '%:en' THEN 1 END) en,COUNT(CASE WHEN a.q LIKE '%:ur' THEN 1 END) ur,MAX(a.at) last FROM person p LEFT JOIN answer a ON a.p=p.id AND (a.m<>'' OR a.c<>'') GROUP BY p.id ORDER BY p.at").all()).results;
  return { L: await Promise.all(L.map(async p => ({ id: p.id, name: p.name, off: p.off, show: p.show, n: p.n, en: p.en, ur: p.ur, last: p.last, k: await keyOf(env, p) }))) };
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url), P = u.pathname, post = req.method === "POST";
    try {
      if (P === "/owner" && req.method === "GET") return new Response(OWNER, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex", "referrer-policy": "no-referrer", "x-frame-options": "DENY", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'" } });
      if (!P.startsWith("/api/")) return new Response("Not found", { status: 404 });
      if (!env.SECRET || env.SECRET.length < 16) throw new No("setup", 503);
      if (P === "/api/owner" && post) return say(await owner(req, env));
      const me = await who(req, env);
      if (P === "/api/news" && req.method === "GET") return say(await news(env, me, Math.max(0, parseInt(u.searchParams.get("v")) || 0)));
      if (P === "/api/save" && post) return say(await save(env, me, await body(req)));
      if (P === "/api/show" && post) { const o = await body(req); await env.DB.prepare("UPDATE person SET show=? WHERE id=?").bind(o.show ? 1 : 0, me.id).run(); return say({ ok: 1 }) }
      throw new No("bad", 404);
    } catch (e) { if (e instanceof No) return say({ e: e.message }, e.s); console.error(e && e.message); return say({ e: "server" }, 500) }
  }
};
