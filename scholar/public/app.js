/* Questions for a scholar. Data: data/books.json and data/<book>.json (review/scholar-pdf/make_pdf.py --page), answers: /api (src/worker.js).
   A key = a question ("E5") or one hadith of a question that shows several ("A1/3591"), and the language it judges: "E5:en", "A1/3591:ur". English and Urdu are
   two votes (owner, 2027-01-01). A key without a language, from a page opened before that, counts for both. Everything a scholar writes is kept on the phone
   first (OUT) and leaves OUT only when the service has it, so nothing is lost without internet. */
"use strict";
{
const $ = id => document.getElementById(id), page = $("page");
const mem = {}, get = (k, d) => { try { const x = localStorage.getItem(k); return x === null ? (k in mem ? mem[k] : d) : JSON.parse(x) } catch (e) { return k in mem ? mem[k] : d } };
const put = (k, v) => { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} };
const T = { en: ["English", "انگریزی"], ur: ["Urdu", "اردو"], both: ["Both", "دونوں"] };   /* what a scholar can choose to check */
const M = { ok: ["✓", "Correct", "درست"], fix: ["!", "Needs improvement", "بہتری چاہیے"], wrong: ["✕", "Wrong", "غلط"] };

/* the personal link: its key is remembered and taken out of the address, so that it is not on a screenshot */
const inLink = location.hash.match(/^#k=([\w.]+)$/);
if (inLink) { put("scholar-key", inLink[1]); history.replaceState(null, "", location.pathname + "#home") }
const KEY = get("scholar-key", ""), MINE = "scholar-out-" + KEY.split(".")[0], LKEY = "scholar-lang-" + KEY.split(".")[0];
let OUT = get(MINE, {}), ANS = {}, NAMES = {}, me = null, ver = 0, BOOKS = [], DATA = {}, NOTE = {}, LATE = new Set(), trouble = KEY ? "" : "none", view = { b: null, f: "all", s: "" };
let pick = get(LKEY, null), ONE = {}; if (!T[pick]) pick = null;   /* pick: en | ur | both, remembered for every book. ONE: questions with a translation in one language only, from langs.json */

/* ---- small builder: text is always text, never markup ---- */
function el(tag, o = {}, ...kids) {
  const [t, ...c] = tag.split("."), e = document.createElement(t); if (c.length) e.className = c.join(" ");
  for (const k in o) if (k.startsWith("on")) e.addEventListener(k.slice(2), o[k]); else if (k in e && k !== "list") e[k] = o[k]; else e.setAttribute(k, o[k]);
  e.append(...kids.filter(x => x !== null && x !== undefined && x !== "")); return e;
}
const ur = (t, tag = "p") => el(tag + ".ur", { lang: "ur", dir: "rtl" }, ...[].concat(t));
const both = (en, u, c = "") => el("div.two" + c, {}, el("p", {}, ...[].concat(en)), ur(u));   /* an English paragraph and its Urdu. Every English text of the page has one (owner, 2027-01-01); the Urdu of the translator's notes is in notes/<book>.json */
const bdi = t => el("bdi", {}, t);   /* a name or Latin words inside Urdu */
const loading = () => both("Loading the questions…", "سوالات آ رہے ہیں…");

/* ---- languages of a question ---- */
const has = i => ONE[i] ? [ONE[i]] : ["en", "ur"];   /* the translations there are */
const want = i => has(i).filter(l => !pick || pick === "both" || pick === l);   /* of these, the ones the scholar chose; none = nothing for them here */
const shows = i => want(i).length ? want(i) : has(i);   /* never an empty card */

/* ---- answers ---- */
const idOf = k => k.split(/[/:]/)[0], bare = k => k.split(":")[0];
const said = k => ({ ...ANS[bare(k)], ...ANS[k] });   /* an answer for this language goes before one without a language */
const mine = k => OUT[k] || (me && ANS[k] && ANS[k][me.id]) || OUT[bare(k)] || (me && said(k)[me.id]) || { m: "", c: "" };
const others = k => Object.entries(said(k)).filter(([p, a]) => (!me || p !== me.id) && (a.m || a.c)).map(([p, a]) => ({ who: NAMES[p] || "A scholar · ایک عالم", ...a })).sort((a, b) => a.at - b.at);
const all = k => { const x = mine(k); return (x.m || x.c ? [{ who: "You", me: 1, ...x }] : []).concat(others(k)) };
/* in one language a question counts as answered when somebody answered it, or marked every hadith it shows */
const parts = (q, l) => q.length > 2 ? q.slice(1).map(n => q[0] + "/" + n + ":" + l) : [];
const keys = (q, l) => [q[0] + ":" + l, ...parts(q, l)];
const done = (q, l) => all(q[0] + ":" + l).length > 0 || (q.length > 2 && parts(q, l).every(k => all(k).length));
const byMe = (q, l) => keys(q, l).some(k => { const x = mine(k); return x.m || x.c });
const voices = (q, l) => keys(q, l).flatMap(all);
const open = q => want(q[0]).some(l => !done(q, l));   /* something the scholar chose still waits for a first answer */

/* ---- talking to the service ---- */
async function api(path, o) {
  const r = await fetch("/api/" + path, { method: o ? "POST" : "GET", headers: { authorization: "Bearer " + KEY }, body: o ? JSON.stringify(o) : undefined, signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined });
  const j = await r.json(); if (j.e) throw Object.assign(new Error(j.e), { e: j.e }); return j;
}
const WHY = { none: ["Open your personal link to answer", "جواب دینے کے لیے اپنا ذاتی لنک کھولیں"], link: ["This link is not valid. Ask for a new one", "یہ لنک درست نہیں۔ نیا لنک منگوائیں"], off: ["This link was switched off", "یہ لنک بند کر دیا گیا ہے"], long: ["One comment is too long (5,000 letters)", "ایک تبصرہ بہت لمبا ہے (حد 5,000 حروف)"], many: ["Too many changes today", "آج کی تبدیلیوں کی حد پوری ہو گئی"] };
function status() {
  const n = Object.keys(OUT).length, s = $("state"), w = $("who"); w.hidden = !me; if (me) w.replaceChildren("Answering as ", el("b", {}, bdi(me.name)), " ", ur("جواب دینے والے:", "span"));   /* whose link this is, on every screen */
  s.className = trouble ? "bad" : "";
  const [en, u] = WHY[trouble] || (trouble ? n ? [`No connection. ${n} ${n > 1 ? "answers wait" : "answer waits"} on this phone`, `انٹرنیٹ نہیں۔ اس فون سے ${n} جواب بھیجنا باقی ہے`] : ["No connection. Trying again", "انٹرنیٹ نہیں ہے۔ دوبارہ کوشش ہو رہی ہے"]
    : n ? ["Saving…", "محفوظ ہو رہا ہے…"] : me ? ["All answers saved ✓", "سب جواب محفوظ ہیں ✓"] : ["Connecting…", "رابطہ ہو رہا ہے…"]);
  if (s.dataset.now !== en) { s.dataset.now = en; s.replaceChildren(en, ur(u, "span")) }
  document.documentElement.style.scrollPaddingTop = $("top").offsetHeight + 12 + "px";   /* a question one jumps to never lies under the header, however tall it is */
}
let sending = false, again = 0;
async function send() {
  if (sending || !KEY || !me) return; sending = true; clearTimeout(again);
  try {
    for (let k; (k = Object.keys(OUT)[0]);) {
      const x = OUT[k], r = await api("save", { q: k, m: x.m, c: x.c }); trouble = "";
      (ANS[k] = ANS[k] || {})[me.id] = { m: x.m, c: x.c.trim(), at: r.at };
      if (OUT[k] === x) { delete OUT[k]; put(MINE, OUT) }   /* changed again meanwhile: it is sent again */
      status();
    }
  } catch (e) { trouble = e.e || "net"; again = setTimeout(send, 15000) }
  sending = false; status();
}
let wait = 0;
function write(k, m, c) { OUT[k] = { m, c, at: Date.now() }; put(MINE, OUT); status(); clearTimeout(wait); wait = setTimeout(send, 700) }
async function news() {
  if (!KEY) return;
  try {
    const seen = new Set(); let r;
    do { r = await api("news?v=" + ver); ver = r.v; me = r.me; NAMES = r.names; for (const [q, p, m, c, at] of r.a) { (ANS[q] = ANS[q] || {})[p] = { m, c, at }; seen.add(q) } } while (r.more);
    if (trouble === "net" || trouble === "server") trouble = ""; status(); send(); return seen;
  } catch (e) { trouble = e.e || "net"; status() }
}

/* ---- pieces of a question ---- */
const word = m => m ? el("span.chip." + m, {}, M[m][0] + " " + M[m][1] + " ", ur(M[m][2], "span")) : el("span.chip", {}, "Comment ", ur("تبصرہ", "span"));
function saidBox(k) {   /* what the others wrote */
  const box = el("div", { "data-said": k }), L = others(k);
  for (const a of L) box.append(el("div.said", {}, el("p", {}, el("b", {}, a.who), " ", word(a.m), " ", el("span.dim", {}, new Date(a.at).toLocaleDateString())), a.c ? el("p", { dir: "auto" }, a.c) : ""));
  return box;
}
function answerBox(k, marks = true) {
  const box = el("div"), now = mine(k), area = el("textarea", { id: "c-" + k, value: now.c, maxLength: 5000, dir: "auto", disabled: !KEY, placeholder: "Comment, in any language · تبصرہ، کسی بھی زبان میں" });
  const on = k.includes(":") ? `the ${T[k.split(":")[1]][0]} of ${bare(k)}` : k; area.setAttribute("aria-label", "Comment on " + on);
  let btns = [];
  const save = m => { write(k, m, area.value); btns.forEach(b => b.setAttribute("aria-pressed", b.dataset.m === m)); chips(idOf(k)) };
  if (marks) {
    btns = Object.entries(M).map(([m, [s, en, u]]) => { const b = el("button", { type: "button", disabled: !KEY, onclick: () => save(mine(k).m === m ? "" : m) }, `${s} ${en}`, ur(u, "span")); b.dataset.m = m; b.setAttribute("aria-pressed", now.m === m); return b });
    box.append(el("div.marks", { role: "group", "aria-label": "Your judgement on " + on }, ...btns));
  }
  area.addEventListener("input", () => save(mine(k).m));
  box.append(saidBox(k), area); return box;
}
const head = l => el("h4", {}, T[l][0], " ", ur(T[l][1], "span"));
const votes = (i, f) => { const L = shows(i); return el("div.votes" + (L.length > 1 ? ".pair" : ""), {}, ...L.map(l => el("section", { "data-l": l }, head(l), ...f(l)))) };   /* one column for each language */
function missing(i) {   /* said on the card when a language the scholar chose is not there */
  const [l] = has(i), no = l === "en" ? "ur" : "en"; if (has(i).length > 1 || pick === l || !pick) return "";
  return el("div.miss", {}, el("p", {}, `There is no ${T[no][0]} to check here. The AI wrote only the ${T[l][0]}.`), ur(`یہاں جانچنے کے لیے ${T[no][1]} ترجمہ نہیں ہے۔ AI نے صرف ${T[l][1]} ترجمہ کیا ہے۔`));
}
const nameUr = q => ([...BOOKS.map(b => [b.name, b.ur]), ...(PLAN || [])].find(r => r[0] === (q.bk || DATA.name)) || ["", ""])[1];   /* the plan also knows the books that are only in the sample */
function gradeBox(gr) {   /* a pill for each scholar (grades.js). An Arabic wording that says more than its short English is shown in full */
  return el("div.grades", {}, el("span.dim", {}, "Grading ", ur("درجہ", "span")), ...gradesOf(gr).map(g => el("span.pill.g-" + g.c, {},
    el("span", {}, g.who ? g.who + ": " : "", el("b", {}, g.en), g.full ? ` (in full: ${g.full})` : g.unknown && g.ar ? " · " + g.ar : ""), g.full ? el("span.arq", { lang: "ar", dir: "rtl" }, g.ar) : "", g.ur ? ur([g.whoUr + ": ", el("b", {}, g.ur)], "span") : "")));
}
function noteBox(t) {   /* the note and its Urdu, both written by the AI */
  const u = NOTE[t];
  return el("div.note", {}, el("p", {}, el("b", {}, "Translator’s note (AI)", u ? "" : " · مترجم کا نوٹ، انگریزی میں", ": "), t), u ? ur([el("b", {}, "مترجم کا نوٹ (AI): "), ...u.split(/‹([^›]*)›/).map((x, i) => i % 2 ? el("span.arq", { lang: "ar" }, x) : x)]) : "");
}
function hadith(q, h, k) {
  const name = (q.bk || DATA.name) + " " + h.n;   /* bk: in the random sample every question names its book */
  return el("div.h", {}, el("h3", {}, name + " ", ur(nameUr(q) + " " + h.n, "span")), h.gr ? gradeBox(h.gr) : "", el("p.ar", { lang: "ar", dir: "rtl" }, h.ar), h.src ? el("p.src", { lang: "ar", dir: "rtl" }, h.src) : "",
    h.note ? noteBox(h.note) : "", votes(q.i, l => [!h[l] ? "" : l === "ur" ? ur(h.ur) : el("p", {}, h.en), answerBox(k + ":" + l)]));
}
const short = q => BOOKS.find(b => b.id === view.b).qs.find(x => x[0] === q.i);
function chips(i) {   /* on the closed card: a line for each language shown */
  const c = document.querySelector(`[data-chips="${i}"]`); if (!c) return; const q = c.q;
  c.replaceChildren(...shows(i).map(l => { const V = voices(q, l), ms = Object.keys(M).map(m => [m, V.filter(a => a.m === m).length]).filter(x => x[1]), names = [...new Set(V.map(a => a.who))], d = done(q, l), only = !want(i).length;
    const marks = w => ms.map(([m, n]) => el("span.chip." + m, {}, `${M[m][0]} ${M[m][w]}${n > 1 ? " × " + n : ""} `));
    return el("span.line", { "data-l": l }, el("span", {}, el("b", {}, (only ? "Only " : "") + T[l][0] + ": "), ...(V.length ? [...marks(1), el("span.dim", {}, (d ? "Answered by " : "Begun by ") + names.join(", "))] : [el("span.dim", {}, "Not answered yet")])),
      ur([el("b", {}, (only ? "صرف " : "") + T[l][1] + ": "), ...(V.length ? [...marks(2), el("span.dim", {}, d ? "جواب دینے والے: " : "شروع کرنے والے: ", ...names.flatMap((n, x) => [x ? "، " : "", n === "You" ? "آپ" : bdi(n)]))] : [el("span.dim", {}, "ابھی جواب نہیں دیا گیا")])], "span")) }));
}
function card(q) {
  const s = short(q), shown = q.h || [], many = shown.length !== 1;
  const chip = el("span.lines", { "data-chips": q.i }); chip.q = s;
  const sum = q.te ? [q.te + " ", ur(q.tu, "span")] : [`${q.bk || "Hadith"} ${shown.map(h => h.n).slice(0, 6).join(", ")} `, ur(q.bk ? nameUr(q) : "حدیث", "span")];
  const d = el("details.q", { id: "q-" + q.i }, el("summary", {}, el("span.id", {}, q.i), el("span.sum", {}, ...sum), chip));
  const fill = () => { if (d.children.length > 1) return;
    d.append(el("div.body", {}, missing(q.i), el("div.two", {}, pick === "ur" ? "" : el("p", {}, el("b", {}, q.en)), pick === "en" ? "" : ur(q.ur)), many && shown.length ? both("Mark each hadith, and answer the question at the end.", "ہر حدیث پر نشان لگائیں، اور آخر میں سوال کا جواب دیں۔", ".dim") : "",
      ...shown.map(h => hadith(q, h, many ? q.i + "/" + h.n : q.i)), many ? el("h3", {}, "Your answer to " + q.i + " ", ur([bdi(q.i), " پر آپ کا جواب"], "span")) : "", many ? votes(q.i, l => [answerBox(q.i + ":" + l, false)]) : "")) };
  d.addEventListener("toggle", () => { if (d.open) fill() });
  if (open(s)) { fill(); d.open = true }   /* answered ones, by anybody, start closed; so do those without the chosen language */
  return d;
}

/* ---- English, Urdu or both ---- */
function choose(l) { pick = l; put(LKEY, l) }
const langButtons = (then, more) => Object.entries(T).map(([l, [en, u]]) => el("button", { type: "button", "data-pick": l, "aria-pressed": pick === l, onclick: () => { if (pick !== l) { choose(l); then(l) } } }, el("b", {}, en), ur(u, "span"), ...(more ? more(l) : [])));
function askLang(b, then) {   /* the first time a book is opened */
  const n = l => b.qs.filter(q => l === "both" || has(q[0]).includes(l)).length, say = l => (n(l) ? [`${n(l)} question${n(l) > 1 ? "s" : ""} here`, `یہاں ${n(l)} سوال`] : ["none in this book", "اس کتاب میں نہیں"]).map((t, i) => i ? ur(t, "span.dim") : el("span.dim", {}, t));
  return el("section.ask", {}, el("h2", {}, "What would you like to check?", ur("آپ کیا جانچنا چاہیں گے؟", "span")),
    el("div.picks", {}, ...langButtons(then, say)),
    both("English and Urdu are judged separately. The Arabic is always shown. We remember your choice for every book, and you can change it at the top of the book.",
      "انگریزی اور اردو کی رائے الگ الگ ہے۔ عربی متن ہمیشہ نظر آئے گا۔ آپ کا انتخاب ہر کتاب کے لیے یاد رہے گا، اور کتاب کے صفحے پر سب سے اوپر اسے بدلا جا سکتا ہے۔"));
}

/* ---- the two screens ---- */
let PLAN = null;   /* data/plan.json: [book, Urdu name, hadith translated by AI, of these with a question, in the sample] */
function plan() {
  if (!PLAN) return ""; const sum = i => PLAN.reduce((a, r) => a + r[i], 0), f = n => n.toLocaleString("en-US"), all = sum(2), ask = sum(3), hrs = Math.round(all / 600) * 10;
  const qs = BOOKS.filter(b => b.id !== "sample").reduce((a, b) => a + b.qs.length, 0), big = PLAN[0], td = r => el("tr", {}, el("th", { scope: "row" }, r[0], ur(r[1], "span")), ...r.slice(2).map(n => el("td", {}, f(n))));
  return el("section.plan", {}, el("h2", {}, "How much there is, and our plan", ur("کل کتنا کام ہے اور ہمارا منصوبہ", "span")),
    el("div.two", {}, el("p", {}, el("b", {}, `The AI translated ${f(all)} hadith from the Arabic.`), " Almost all were read a second time by AI beside the Arabic, and mistakes were corrected. But they were not compared with published translations, except for a few, and no scholar has read them."),
      ur(`AI نے عربی سے ${f(all)} حدیثوں کا ترجمہ کیا ہے۔ تقریباً سب کو AI نے عربی کے ساتھ دوبارہ پڑھ کر غلطیاں درست کیں، لیکن چند کے سوا ان کا موازنہ شائع شدہ ترجموں سے نہیں کیا گیا، اور کسی عالم نے انہیں نہیں پڑھا۔`)),
    el("table", {}, el("thead", {}, el("tr", {}, ...[["Book", "کتاب"], ["By AI", "کل AI"], ["Doubtful", "مشتبہ"], ["Sample", "نمونہ"]].map(([a, b]) => el("th", { scope: "col" }, a, ur(b, "span"))))),
      el("tbody", {}, ...PLAN.map(r => td(r))), el("tfoot", {}, td(["All", "کل", all, ask, sum(4)]))),
    both("By AI: hadith whose Urdu or English (or both) the AI wrote. Doubtful: hadith in the questions on this page. Sample: drawn by chance from the others.", "کل AI: وہ حدیثیں جن کا اردو یا انگریزی ترجمہ (یا دونوں) AI نے لکھا۔ مشتبہ: وہ حدیثیں جن پر اس صفحے میں سوال ہیں۔ نمونہ: باقی حدیثوں میں سے قرعے سے چنی ہوئی۔", ".dim"),
    el("div.two", {}, el("p", {}, `To read all of them would take about ${f(hrs)} hours, at one minute for each hadith. So we ask you in three steps:`), ur(`ایک حدیث پر ایک منٹ لگے تو سب پڑھنے میں تقریباً ${f(hrs)} گھنٹے لگیں گے۔ اس لیے ہم تین مرحلوں میں پوچھتے ہیں:`)),
    el("ol", {},
      el("li", {}, el("b", {}, "First the doubtful places: "), `${f(qs)} questions on ${f(ask)} hadith, where the translator was not sure or a reader could misunderstand. These matter most.`, ur(`پہلے مشتبہ مقامات: ${f(ask)} حدیثوں پر ${f(qs)} سوال، جہاں مترجم کو یقین نہ تھا یا پڑھنے والا غلط سمجھ سکتا ہے۔ یہ سب سے اہم ہیں۔`)),
      el("li", {}, el("b", {}, "Then the random sample: "), `${f(sum(4))} hadith that have no question, drawn by chance: more from the larger books (${big[4]} from ${big[0]}), and at least 30 from each book with more than 300. They show how good the rest is. If none of them is wrong, very likely fewer than about 2 in 100 of the rest are.`, ur(`پھر بے ترتیب نمونہ: ${f(sum(4))} حدیثیں جن پر کوئی سوال نہیں، قرعے سے چنی گئیں: بڑی کتابوں سے زیادہ (${big[1]} سے ${big[4]})، اور جن کتابوں میں ایسی 300 سے زیادہ حدیثیں ہیں، ان میں سے ہر ایک سے کم از کم 30۔ ان سے معلوم ہوگا کہ باقی ترجمہ کیسا ہے۔ اگر ان میں کوئی غلط نہ نکلے تو غالب گمان ہے کہ باقی میں سو میں سے تقریباً دو سے کم غلط ہوں گی۔`)),
      el("li", {}, el("b", {}, "Then whole books, if needed: "), "if a book shows many mistakes, we put all of its AI translations on this page to be checked.", ur("پھر ضرورت ہو تو پوری کتاب: اگر کسی کتاب میں زیادہ غلطیاں نکلیں تو اس کے سارے AI ترجمے جانچ کے لیے یہاں رکھے جائیں گے۔"))),
    el("div.two", {}, el("p", {}, "You need not do everything: every answer helps. Until a scholar has checked them, these translations stay marked in the app as written by AI."), ur("سب کچھ کرنا ضروری نہیں، ہر جواب مفید ہے۔ جب تک کوئی عالم جانچ نہ لے، ایپ میں ان ترجموں پر لکھا رہے گا کہ یہ AI کے ہیں۔")));
}
function home() {
  $("back").hidden = true; view.b = null; document.title = "Questions for a scholar · عالم کی خدمت میں سوالات";
  const tot = BOOKS.reduce((a, b) => a + b.qs.length, 0), of = (qs, l) => qs.filter(q => has(q[0]).includes(l)), dn = (qs, l) => of(qs, l).filter(q => done(q, l)).length, every = BOOKS.flatMap(b => b.qs);
  const row = (b, l) => { const Q = of(b.qs, l), n = dn(b.qs, l), my = Q.filter(q => byMe(q, l)).length, i = el("i"); if (!Q.length) return []; i.style.width = 100 * n / Q.length + "%";
      return [el("span.dim.cnt", { "data-l": l }, el("span", {}, T[l][0] + ": " + (me ? `${n} of ${Q.length} answered${my ? `, ${my} by you` : ""}` : `${Q.length} question${Q.length > 1 ? "s" : ""}`)),
        ur(T[l][1] + ": " + (me ? n ? `${Q.length} میں سے ${n} کا جواب ہو چکا${my ? `، ${my} آپ نے ${my > 1 ? "دیے" : "دیا"}` : ""}` : `${Q.length} میں سے ابھی کسی کا جواب نہیں ہوا` : `${Q.length} سوال`), "span")), me ? el("span.bar", {}, i) : ""] };
  const list = L => el("ul.books", {}, ...L.map(b => el("li", {}, el("a", { href: "#" + b.id }, el("b", {}, b.name), ur(b.ur, "span"), ...row(b, "en"), ...row(b, "ur")))));
  page.replaceChildren(
    el("h1", {}, "Questions for a scholar", ur("عالم کی خدمت میں سوالات", "span")),
    both([me ? `as-salāmu ʿalaykum, ${me.name}. ` : "as-salāmu ʿalaykum. ", "Quran Tajweed Reader is a free app for reading the Quran and hadith. Where no translation was free to use, ", el("b", {}, "an AI translated the hadith from the Arabic, and no scholar has checked it yet."), " Please help us check it."],
      ["السلام علیکم ورحمۃ اللہ", ...(me ? ["، ", bdi(me.name)] : []), "۔ ", bdi("Quran Tajweed Reader"), " قرآن اور حدیث پڑھنے کی ایک مفت ایپ ہے۔ جن حدیثوں کا آزاد ترجمہ نہیں ملا، ", el("b", {}, "ان کا ترجمہ عربی سے AI نے کیا ہے، اور ابھی تک کسی عالم نے اسے نہیں جانچا۔"), " براہِ کرم اسے جانچنے میں ہماری مدد کریں۔"]),
    both("Choose a book, and whether you check its English, its Urdu or both. Tap Correct, Needs improvement or Wrong for each translation, and write a comment if you like. Every answer is saved at once. You can stop and come back with the same link.",
      "کتاب چنیں، پھر انگریزی، اردو یا دونوں۔ ہر ترجمے پر درست، بہتری چاہیے یا غلط دبائیں، اور چاہیں تو تبصرہ لکھیں۔ ہر جواب فوراً محفوظ ہو جاتا ہے۔ آپ جب چاہیں رک سکتے ہیں اور اسی لنک سے دوبارہ آ سکتے ہیں۔"),
    both([el("b", {}, me ? `${tot} questions. Answered so far: English ${dn(every, "en")} of ${of(every, "en").length}, Urdu ${dn(every, "ur")} of ${of(every, "ur").length}.` : `${tot} questions.`), " Other scholars with a link see your name and your answers, as you see theirs. A question that someone has answered is closed in that language only; open it to read the answer and add your own view."],
      [el("b", {}, me ? `کل ${tot} سوال۔ اب تک جواب ہو چکے: انگریزی میں ${of(every, "en").length} میں سے ${dn(every, "en")}، اردو میں ${of(every, "ur").length} میں سے ${dn(every, "ur")}۔` : `کل ${tot} سوال۔`), " جن دوسرے علماء کے پاس لنک ہے وہ آپ کا نام اور جواب دیکھتے ہیں، جیسے آپ ان کے دیکھتے ہیں۔ جس سوال کا جواب کوئی دے چکا ہو وہ صرف اسی زبان میں بند ہوتا ہے؛ اسے کھول کر جواب پڑھیں، اور چاہیں تو اپنی رائے بھی دیں۔"]),
    plan(), el("h2", {}, "Step 1: the doubtful places", ur("پہلا مرحلہ: مشتبہ مقامات", "span")), list(BOOKS.filter(b => b.id !== "sample")),
    el("h2", {}, "Step 2: the random sample", ur("دوسرا مرحلہ: بے ترتیب نمونہ", "span")), list(BOOKS.filter(b => b.id === "sample")),
    me ? el("div.general", {}, el("h2", {}, "General comments", ur("عمومی تبصرہ", "span")), answerBox("G", false)) : "",   /* G = about the whole, as in the PDF */
    me ? el("label.tick", {}, el("input", { type: "checkbox", checked: !!me.show, id: "show", onchange: async e => { const v = e.target.checked; try { await api("show", { show: v }); me.show = v } catch (x) { e.target.checked = !v; trouble = x.e || "net"; status() } } }), el("span", {}, "The app may name me as one of the scholars who looked at these translations.", ur("ایپ ان ترجموں کو دیکھنے والے علماء میں میرا نام لکھ سکتی ہے۔", "span"))) : "");
}
/* only the chosen languages count; the two are never compared with each other */
const FILT = { all: ["All questions · سب سوال", () => true], open: ["Not answered yet · جواب باقی ہے", open], mine: ["Answered by me · میرے جواب", q => want(q[0]).some(l => byMe(q, l))], split: ["Scholars differ · علماء کا اختلاف", q => want(q[0]).some(l => keys(q, l).some(k => new Set(all(k).map(a => a.m).filter(Boolean)).size > 1))], bad: ["Marked wrong or to improve · غلط یا بہتری", q => want(q[0]).some(l => voices(q, l).some(a => a.m === "wrong" || a.m === "fix"))] };
const PER = 25;   /* questions on one page */
async function book(id) {
  const b = BOOKS.find(x => x.id === id); view = { b: id, f: "all", s: "" }; $("back").hidden = false; document.title = b.name + ": questions · سوالات";
  page.replaceChildren(el("h1", {}, b.name, ur(b.ur, "span")), loading());
  try {
    if (!DATA[id]) { const [d, n] = await Promise.all([fetch(`data/${id}.json`).then(r => r.json()), fetch(`notes/${id}.json`).then(r => r.json()).catch(() => null)]); Object.assign(NOTE, n); DATA[id] = d; if (!n) LATE.add(id) }
    else if (LATE.has(id)) fetch(`notes/${id}.json`).then(r => r.json()).then(n => { Object.assign(NOTE, n); LATE.delete(id) }).catch(() => 0);   /* a book opens without its Urdu notes too; they are asked for again */
  } catch (e) { if (view.b === id) page.lastChild.replaceWith(both("The questions could not be loaded.", "سوالات نہیں آ سکے۔"), el("button.duo", { type: "button", onclick: () => book(id) }, "Try again", ur("دوبارہ کوشش کریں", "span"))); return }
  if (view.b !== id) return; DATA.name = b.name;
  for (const q of DATA[id]) { const L = ["en", "ur"].filter(l => (q.h || []).some(h => h[l])); if (L.length === 1) ONE[q.i] = L[0]; else delete ONE[q.i] }   /* the data itself knows best */
  const title = () => el("h1", {}, b.name, ur(b.ur, "span"));
  if (!pick) { page.replaceChildren(title(), askLang(b, () => { book(id); scrollTo(0, 0) })); return }
  const list = el("div"), none = el("div"), info = el("div.two.dim.info", { role: "status" }), tell = (en, u) => info.replaceChildren(el("p", {}, en), ur(u)), nav = [el("nav.pages", { "aria-label": "Pages" }), el("nav.pages", { "aria-label": "Pages, below" })], KEEP = "scholar-page-" + id;
  let L = [], at = 0;   /* the questions that fit, and the page on the screen */
  const go = (p, top) => {
    const last = Math.max(0, Math.ceil(L.length / PER) - 1); at = Math.min(Math.max(0, p), last); if (view.f === "all" && !view.s.trim()) put(KEEP, at);
    const now = L.slice(at * PER, at * PER + PER); list.replaceChildren(...now.map(card)); now.forEach(q => chips(q.i));
    if (L.length) tell(`${L.length} question${L.length > 1 ? "s" : ""}${last ? `, here ${now[0].i} to ${now[now.length - 1].i}` : ""}`, [`${L.length} سوال`, ...(last ? ["، یہاں ", bdi(now[0].i), " سے ", bdi(now[now.length - 1].i), " تک"] : [])]);
    else tell("No question fits.", "ایسا کوئی سوال نہیں ملا۔");
    const gone = L.filter(q => !want(q.i).length).length, no = T[pick][0], l = pick === "en" ? "ur" : "en";   /* the chosen language is missing in some or all */
    none.replaceChildren(gone ? el("div.miss", {}, el("p", {}, gone === b.qs.length ? `This book has no ${no} to check, only ${T[l][0]}. Choose ${T[l][0]} above to check it.` : `${gone} of these ${gone > 1 ? "have" : "has"} no ${no} to check, only ${T[l][0]}. ${gone > 1 ? "They stay" : "It stays"} closed and ${gone > 1 ? "are" : "is"} not counted.`),
      ur(gone === b.qs.length ? `اس کتاب میں جانچنے کے لیے ${T[pick][1]} ترجمہ نہیں، صرف ${T[l][1]} ہے۔ اسے جانچنے کے لیے اوپر ${T[l][1]} چنیں۔` : `ان میں سے ${gone} میں جانچنے کے لیے ${T[pick][1]} ترجمہ نہیں، صرف ${T[l][1]} ہے۔ ${gone > 1 ? "یہ بند رہیں گے اور گنتی میں شامل نہیں۔" : "یہ بند رہے گا اور گنتی میں شامل نہیں۔"}`)) : "");
    for (const n of nav) { n.hidden = !last; n.replaceChildren(
      el("button.duo", { type: "button", disabled: !at, onclick: () => go(at - 1, true) }, "‹ Before", ur("پچھلا صفحہ", "span")),
      el("select", { "aria-label": "Go to page", onchange: e => go(+e.target.value, true) }, ...Array.from({ length: last + 1 }, (_, i) => el("option", { value: i, selected: i === at }, `Page ${i + 1} of ${last + 1} · صفحہ ${i + 1} از ${last + 1}`))),
      el("button.duo", { type: "button", disabled: at === last, onclick: () => go(at + 1, true) }, "Next ›", ur("اگلا صفحہ", "span"))) }
    if (top) info.scrollIntoView();
  };
  const draw = p => {
    const s = view.s.trim().toLowerCase(), ok = Object.fromEntries(b.qs.map(q => [q[0], FILT[view.f][1](q)]));
    L = DATA[id].filter(q => ok[q.i] && (!s || q.i.toLowerCase() === s || (q.h || []).some(h => h.n === s) || (s.length > 2 && !/^\d/.test(s) && `${q.bk || ""} ${q.te || ""} ${q.tu || ""} ${q.en} ${(q.h || []).map(h => h.en + " " + h.ur + " " + h.ar).join(" ")}`.toLowerCase().includes(s))));
    go(p);
  };
  const again = () => draw(view.f === "all" && !view.s.trim() ? get(KEEP, 0) : 0);
  const sel = el("select", { id: "filter", "aria-label": "Which questions", onchange: e => { view.f = e.target.value; again() } }, ...Object.entries(FILT).map(([k, [t]]) => el("option", { value: k }, t)));
  let t = 0; const find = el("input", { id: "find", type: "search", oninput: e => { view.s = e.target.value; clearTimeout(t); t = setTimeout(again, 250) } });
  const next = el("button.main.duo", { type: "button", onclick: () => {
    /* from the place on the screen on, over all pages, then again from the start */
    const below = [...list.querySelectorAll("details.q")].findIndex(d => d.getBoundingClientRect().top > $("top").offsetHeight + 8), from = at * PER + (below < 0 ? PER : below), waits = q => open(short(q));
    let i = L.findIndex((q, n) => n >= from && waits(q)); if (i < 0) i = L.findIndex(waits);
    if (i < 0) { if (L.some(q => want(q.i).length)) tell("Every question here is answered. May Allah reward you.", "یہاں ہر سوال کا جواب ہو چکا ہے۔ اللہ آپ کو جزائے خیر دے۔"); else tell(`There is no ${T[pick][0]} to check here.`, `یہاں جانچنے کے لیے ${T[pick][1]} ترجمہ نہیں ہے۔`); info.scrollIntoView({ block: "center" }); return }
    if (Math.floor(i / PER) !== at) go(Math.floor(i / PER)); const hit = $("q-" + L[i].i);
    hit.open = true; hit.scrollIntoView(); hit.querySelector("summary").focus({ preventScroll: true }) } }, "Next question not answered yet", ur("اگلا سوال جس کا جواب باقی ہے", "span"));
  const bar = el("div.switch", { role: "group", "aria-label": "Check English, Urdu or both" });
  const swap = () => { bar.replaceChildren(...langButtons(l => { swap(); bar.querySelector(`[data-pick=${l}]`).focus(); if (view.f === "all") go(at); else again() })) }; swap();   /* what was written is in OUT already: drawing again loses nothing */
  page.replaceChildren(title(), el("p.dim.sw", {}, "Check ", ur("جانچیں", "span")), bar, el("div.tools", {}, el("label", { htmlFor: "find" }, "Search: hadith number, question or word ", ur("تلاش: حدیث نمبر، سوال یا لفظ", "span")), find, sel), none, info, nav[0], list, nav[1], el("div.next", {}, next)); again();
}
function route() { const h = location.hash.slice(1); if (BOOKS.some(b => b.id === h)) book(h); else home(); scrollTo(0, 0) }

/* others' answers arrive while the page is open: only their boxes and the chips are drawn again, never a field being written in */
async function refresh() {
  const seen = await news(); if (!seen || !seen.size) return;
  if (!view.b) { if (!document.activeElement || document.activeElement === document.body) home(); return }
  for (const k of seen) { for (const x of [k, k + ":en", k + ":ur"]) document.querySelectorAll(`[data-said="${x}"]`).forEach(e => e.replaceWith(saidBox(x))); chips(idOf(k)) }
}
(async () => {
  status();
  const [b] = await Promise.all([fetch("data/books.json").then(r => r.json()).catch(() => null), news(), fetch("data/plan.json").then(r => r.json()).then(p => PLAN = p).catch(() => null), fetch("langs.json").then(r => r.json()).then(o => { for (const l in o) for (const i of o[l]) ONE[i] = l }).catch(() => null)]);
  if (!b) { page.replaceChildren(page.querySelector("h1"), both("The questions could not be loaded. Check your connection and open the link again.", "سوالات نہیں آ سکے۔ اپنا انٹرنیٹ دیکھیں اور لنک دوبارہ کھولیں۔")); return }
  BOOKS = b; route(); addEventListener("hashchange", () => { if (/^#k=/.test(location.hash)) location.reload(); else route() });
  setInterval(() => { if (!document.hidden) refresh() }, 45000); addEventListener("online", () => refresh()); document.addEventListener("visibilitychange", () => { if (document.hidden) send(); else refresh() });
})();
}
