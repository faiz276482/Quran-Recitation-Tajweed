/* public/langs.json = the questions that have a translation in one language only, so that the first screen can count English and Urdu without loading every book.
   node langs.mjs writes it from public/data; npm test fails when it no longer fits the data. */
import fs from "node:fs"; import { fileURLToPath } from "node:url";
const P = new URL("public/", import.meta.url), rd = f => JSON.parse(fs.readFileSync(new URL("data/" + f + ".json", P), "utf8"));
export function langs() {
  const o = { en: [], ur: [] };
  for (const b of rd("books")) for (const q of rd(b.id)) { const L = ["en", "ur"].filter(l => (q.h || []).some(h => h[l])); if (L.length === 1) o[L[0]].push(q.i) }
  return JSON.stringify(o) + "\n";
}
if (process.argv[1] === fileURLToPath(import.meta.url)) fs.writeFileSync(new URL("langs.json", P), langs());
