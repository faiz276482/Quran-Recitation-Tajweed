/* The service without wrangler, for a computer where it is not installed: src/worker.js as it is, public/ with its _headers, and a D1 look-alike on Node's own SQLite (Node 22.5+).
   node test/local.mjs <port>   SECRET and ADMIN_KEY as in run.mjs; the database lives in memory. */
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { DatabaseSync } from "node:sqlite"; import { fileURLToPath } from "node:url"; import worker from "../src/worker.js";
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), pub = path.join(dir, "public"), db = new DatabaseSync(":memory:"); db.exec(fs.readFileSync(path.join(dir, "schema.sql"), "utf8"));
const stmt = (s, b = []) => ({ bind: (...x) => stmt(s, x), all: async () => ({ results: db.prepare(s).all(...b).map(r => ({ ...r })) }), first: async c => { const r = db.prepare(s).get(...b); return r ? c ? r[c] : { ...r } : null }, run: async () => { db.prepare(s).run(...b); return { success: true } } });
const env = { SECRET: "test-secret-long-enough", ADMIN_KEY: "owner-password-1", DB: { prepare: s => stmt(s), batch: L => Promise.all(L.map(x => x.all())) } };
const heads = fs.readFileSync(path.join(pub, "_headers"), "utf8").split("\n").filter(l => /^\s+\S/.test(l)).map(l => l.trim().split(/:\s+(.*)/).slice(0, 2));
const type = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };
http.createServer(async (q, a) => {
  const u = new URL(q.url, "http://127.0.0.1"), f = path.join(pub, u.pathname === "/" ? "index.html" : decodeURIComponent(u.pathname));
  if (f.startsWith(pub + path.sep) && !f.endsWith("_headers") && fs.existsSync(f) && fs.statSync(f).isFile()) { a.writeHead(200, { ...Object.fromEntries(heads), "content-type": type[path.extname(f)] || "application/octet-stream" }); return a.end(fs.readFileSync(f)) }
  const B = []; for await (const c of q) B.push(c);
  const r = await worker.fetch(new Request(u, { method: q.method, headers: q.headers, body: q.method === "POST" ? Buffer.concat(B) : undefined }), env); a.writeHead(r.status, Object.fromEntries(r.headers)); a.end(Buffer.from(await r.arrayBuffer()));
}).listen(+process.argv[2] || 8793, "127.0.0.1");
