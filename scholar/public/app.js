/* Questions for a scholar. Data: data/books.json and data/<book>.json (review/scholar-pdf/make_pdf.py --page), answers: /api (src/worker.js).
   A key = a question ("E5") or one hadith of a question that shows several ("A1/3591"). Everything a scholar writes is kept on the phone first (OUT) and
   leaves OUT only when the service has it, so nothing is lost without internet. */
"use strict";
{
const $ = id => document.getElementById(id), page = $("page");
const mem = {}, get = (k, d) => { try { const x = localStorage.getItem(k); return x === null ? (k in mem ? mem[k] : d) : JSON.parse(x) } catch (e) { return k in mem ? mem[k] : d } };
const put = (k, v) => { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} };
const M = { ok: ["✓", "Correct", "درست"], fix: ["!", "Needs improvement", "بہتری چاہیے"], wrong: ["✕", "Wrong", "غلط"] };

/* the personal link: its key is remembered and taken out of the address, so that it is not on a screenshot */
const inLink = location.hash.match(/^#k=([\w.]+)$/);
if (inLink) { put("scholar-key", inLink[1]); history.replaceState(null, "", location.pathname + "#home") }
const KEY = get("scholar-key", ""), MINE = "scholar-out-" + KEY.split(".")[0];
let OUT = get(MINE, {}), ANS = {}, NAMES = {}, me = null, ver = 0, BOOKS = [], DATA = {}, trouble = KEY ? "" : "none", view = { b: null, f: "all", s: "" };

/* ---- small builder: text is always text, never markup ---- */
function el(tag, o = {}, ...kids) {
  const [t, ...c] = tag.split("."), e = document.createElement(t); if (c.length) e.className = c.join(" ");
  for (const k in o) if (k.startsWith("on")) e.addEventListener(k.slice(2), o[k]); else if (k in e && k !== "list") e[k] = o[k]; else e.setAttribute(k, o[k]);
  e.append(...kids.filter(x => x !== null && x !== undefined && x !== "")); return e;
}
const ur = (t, tag = "p") => el(tag + ".ur", { lang: "ur", dir: "rtl" }, t);

/* ---- answers ---- */
const mine = k => OUT[k] || (me && ANS[k] && ANS[k][me.id]) || { m: "", c: "" };
const others = k => Object.entries(ANS[k] || {}).filter(([p, a]) => (!me || p !== me.id) && (a.m || a.c)).map(([p, a]) => ({ who: NAMES[p] || "A scholar", ...a })).sort((a, b) => a.at - b.at);
const all = k => { const x = mine(k); return (x.m || x.c ? [{ who: "You", me: 1, ...x }] : []).concat(others(k)) };
/* a question counts as answered when somebody answered it, or marked every hadith it shows */
const parts = q => q.length > 2 ? q.slice(1).map(n => q[0] + "/" + n) : [];
const done = q => all(q[0]).length > 0 || (q.length > 2 && parts(q).every(k => all(k).length));
const byMe = q => [q[0], ...parts(q)].some(k => { const x = mine(k); return x.m || x.c });
const voices = q => [...all(q[0]), ...parts(q).flatMap(all)];

/* ---- talking to the service ---- */
async function api(path, o) {
  const r = await fetch("/api/" + path, { method: o ? "POST" : "GET", headers: { authorization: "Bearer " + KEY }, body: o ? JSON.stringify(o) : undefined, signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined });
  const j = await r.json(); if (j.e) throw Object.assign(new Error(j.e), { e: j.e }); return j;
}
const WHY = { none: "Open your personal link to answer", link: "This link is not valid. Ask for a new one", off: "This link was switched off", long: "One comment is too long (5,000 letters)", many: "Too many changes today" };
function status() {
  const n = Object.keys(OUT).length, s = $("state"), w = $("who"); w.hidden = !me; if (me) w.replaceChildren("Answering as ", el("b", {}, me.name));   /* whose link this is, on every screen */
  s.className = trouble ? "bad" : "";
  s.textContent = WHY[trouble] || (trouble ? `No connection. ${n ? n + (n > 1 ? " answers wait" : " answer waits") + " on this phone" : "Trying again"}` : n ? "Saving…" : me ? "All answers saved ✓" : "Connecting…");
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
const word = m => m ? el("span.chip." + m, {}, M[m][0] + " " + M[m][1]) : el("span.chip", {}, "Comment");
function saidBox(k) {   /* what the others wrote */
  const box = el("div", { "data-said": k }), L = others(k);
  for (const a of L) box.append(el("div.said", {}, el("p", {}, el("b", {}, a.who), " ", word(a.m), " ", el("span.dim", {}, new Date(a.at).toLocaleDateString())), a.c ? el("p", { dir: "auto" }, a.c) : ""));
  return box;
}
function answerBox(k, marks = true) {
  const box = el("div"), now = mine(k), area = el("textarea", { id: "c-" + k, value: now.c, maxLength: 5000, dir: "auto", disabled: !KEY, placeholder: "Comment, in any language · تبصرہ" });
  area.setAttribute("aria-label", "Comment on " + k);
  let btns = [];
  const save = m => { write(k, m, area.value); btns.forEach(b => b.setAttribute("aria-pressed", b.dataset.m === m)); chips(k.split("/")[0]) };
  if (marks) {
    btns = Object.entries(M).map(([m, [s, en, u]]) => { const b = el("button", { type: "button", disabled: !KEY, onclick: () => save(mine(k).m === m ? "" : m) }, `${s} ${en}`, ur(u, "span")); b.dataset.m = m; b.setAttribute("aria-pressed", now.m === m); return b });
    box.append(el("div.marks", { role: "group", "aria-label": "Your judgement on " + k }, ...btns));
  }
  area.addEventListener("input", () => save(mine(k).m));
  box.append(saidBox(k), area); return box;
}
function hadith(q, h, own) {
  const name = (q.bk || DATA.name) + " " + h.n;   /* bk: in the random sample every question names its book */
  return el("div.h", {}, el("h3", {}, name), h.gr ? el("p.dim", {}, h.gr) : "", el("p.ar", { lang: "ar", dir: "rtl" }, h.ar), h.src ? el("p.src", { lang: "ar", dir: "rtl" }, h.src) : "",
    el("div.two", {}, h.en ? el("p", {}, h.en) : "", h.ur ? ur(h.ur) : ""), h.note ? el("p.note", {}, el("b", {}, "Translator’s note: "), h.note) : "", own ? answerBox(q.i + "/" + h.n) : "");
}
const short = q => { const i = BOOKS.find(b => b.id === view.b).qs.find(x => x[0] === q.i); return i };
function chips(i) {
  const c = document.querySelector(`[data-chips="${i}"]`); if (!c) return; const q = c.q, V = voices(q), ms = Object.keys(M).map(m => [m, V.filter(a => a.m === m).length]).filter(x => x[1]);
  const names = [...new Set(V.map(a => a.who))];
  c.replaceChildren(...(V.length ? [...ms.map(([m, n]) => el("span.chip." + m, {}, `${M[m][0]} ${M[m][1]}${n > 1 ? " × " + n : ""} `)), el("span.dim", {}, (done(q) ? "Answered by " : "Begun by ") + names.join(", "))] : [el("span.dim", {}, "Not answered yet")]));
}
function card(q) {
  const s = short(q), shown = q.h || [], many = shown.length !== 1;
  const chip = el("span", { "data-chips": q.i }); chip.q = s;
  const sum = q.te || (shown.length ? shown.map(h => h.n).slice(0, 6).join(", ") : "");
  const d = el("details.q", { id: "q-" + q.i }, el("summary", {}, el("span.id", {}, q.i), el("span.sum", {}, (q.te ? "" : q.bk ? q.bk + " " : "Hadith ") + sum), chip));
  const fill = () => { if (d.children.length > 1) return;
    d.append(el("div.body", {}, el("div.two", {}, el("p", {}, el("b", {}, q.en)), ur(q.ur)), many && shown.length ? el("p.dim", {}, "Mark each hadith, and answer the question at the end.") : "",
      ...shown.map(h => hadith(q, h, many)), many && shown.length ? el("h3", {}, "Your answer to " + q.i) : "", answerBox(q.i, !many))) };
  d.addEventListener("toggle", () => { if (d.open) fill() });
  if (!done(s)) { fill(); d.open = true }   /* answered ones, by anybody, start closed */
  return d;
}

/* ---- the two screens ---- */
let PLAN = null;   /* data/plan.json: [book, Urdu name, hadith translated by AI, of these with a question, in the sample] */
function plan() {
  if (!PLAN) return ""; const sum = i => PLAN.reduce((a, r) => a + r[i], 0), f = n => n.toLocaleString("en-US"), all = sum(2), ask = sum(3), hrs = Math.round(all / 600) * 10;
  const qs = BOOKS.filter(b => b.id !== "sample").reduce((a, b) => a + b.qs.length, 0), big = PLAN[0], td = (r, t) => el("tr", {}, t ? el("th", { scope: "row" }, r[0]) : el("th", { scope: "row" }, r[0], ur(r[1], "span")), ...r.slice(2).map(n => el("td", {}, f(n))));
  return el("section.plan", {}, el("h2", {}, "How much there is, and our plan", ur("کل کتنا کام ہے اور ہمارا منصوبہ", "span")),
    el("div.two", {}, el("p", {}, el("b", {}, `The AI translated ${f(all)} hadith from the Arabic.`), " Almost all were read a second time by AI beside the Arabic, and mistakes were corrected. But they were not compared with published translations, except for a few, and no scholar has read them."),
      ur(`AI نے عربی سے ${f(all)} حدیثوں کا ترجمہ کیا ہے۔ تقریباً سب کو AI نے عربی کے ساتھ دوبارہ پڑھ کر غلطیاں درست کیں، لیکن چند کے سوا ان کا موازنہ شائع شدہ ترجموں سے نہیں کیا گیا، اور کسی عالم نے انہیں نہیں پڑھا۔`)),
    el("table", {}, el("thead", {}, el("tr", {}, ...[["Book", "کتاب"], ["By AI", "کل AI"], ["Doubtful", "مشتبہ"], ["Sample", "نمونہ"]].map(([a, b]) => el("th", { scope: "col" }, a, ur(b, "span"))))),
      el("tbody", {}, ...PLAN.map(r => td(r))), el("tfoot", {}, td(["All", "", all, ask, sum(4)], true))),
    el("p.dim", {}, "By AI: hadith whose Urdu or English (or both) the AI wrote. Doubtful: hadith in the questions on this page. Sample: drawn by chance from the others."),
    el("div.two", {}, el("p", {}, `To read all of them would take about ${f(hrs)} hours, at one minute for each hadith. So we ask you in three steps:`), ur(`ایک حدیث پر ایک منٹ لگے تو سب پڑھنے میں تقریباً ${f(hrs)} گھنٹے لگیں گے۔ اس لیے ہم تین مرحلوں میں پوچھتے ہیں:`)),
    el("ol", {},
      el("li", {}, el("b", {}, "First the doubtful places: "), `${f(qs)} questions on ${f(ask)} hadith, where the translator was not sure or a reader could misunderstand. These matter most.`, ur(`پہلے مشتبہ مقامات: ${f(ask)} حدیثوں پر ${f(qs)} سوال، جہاں مترجم کو یقین نہ تھا یا پڑھنے والا غلط سمجھ سکتا ہے۔ یہ سب سے اہم ہیں۔`)),
      el("li", {}, el("b", {}, "Then the random sample: "), `${f(sum(4))} hadith that have no question, drawn by chance: more from the larger books (${big[4]} from ${big[0]}), and at least 30 from each book with more than 300. They show how good the rest is. If none of them is wrong, very likely fewer than about 2 in 100 of the rest are.`, ur(`پھر بے ترتیب نمونہ: ${f(sum(4))} حدیثیں جن پر کوئی سوال نہیں، قرعے سے چنی گئیں۔ ان سے معلوم ہوگا کہ باقی ترجمہ کیسا ہے۔ اگر ان میں کوئی غلط نہ نکلے تو غالب گمان ہے کہ باقی میں سو میں سے تقریباً دو سے کم غلط ہوں گی۔`)),
      el("li", {}, el("b", {}, "Then whole books, if needed: "), "if a book shows many mistakes, we put all of its AI translations on this page to be checked.", ur("پھر ضرورت ہو تو پوری کتاب: اگر کسی کتاب میں زیادہ غلطیاں نکلیں تو اس کے سارے AI ترجمے جانچ کے لیے یہاں رکھے جائیں گے۔"))),
    el("div.two", {}, el("p", {}, "You need not do everything: every answer helps. Until a scholar has checked them, these translations stay marked in the app as written by AI."), ur("سب کچھ کرنا ضروری نہیں، ہر جواب مفید ہے۔ جب تک کوئی عالم جانچ نہ لے، ایپ میں ان ترجموں پر لکھا رہے گا کہ یہ AI کے ہیں۔")));
}
function home() {
  $("back").hidden = true; view.b = null; document.title = "Questions for a scholar";
  const tot = BOOKS.reduce((a, b) => a + b.qs.length, 0), dn = BOOKS.reduce((a, b) => a + b.qs.filter(done).length, 0);
  const list = L => el("ul.books", {}, ...L.map(b => { const n = b.qs.filter(done).length, my = b.qs.filter(byMe).length, i = el("i"); i.style.width = 100 * n / b.qs.length + "%";
      return el("li", {}, el("a", { href: "#" + b.id }, el("b", {}, b.name), ur(b.ur, "span"), el("span.bar", {}, i), el("span.dim", {}, me ? `${n} of ${b.qs.length} questions answered${my ? `, ${my} by you` : ""}` : `${b.qs.length} question${b.qs.length > 1 ? "s" : ""}`))) }));
  page.replaceChildren(
    el("h1", {}, "Questions for a scholar", ur("عالم کی خدمت میں سوالات", "span")),
    el("div.two", {},
      el("div", {}, el("p", {}, me ? `as-salāmu ʿalaykum, ${me.name}. ` : "as-salāmu ʿalaykum. ", "Quran Tajweed Reader is a free app for reading the Quran and hadith. Where no translation was free to use, ", el("b", {}, "an AI translated the hadith from the Arabic, and no scholar has checked it yet."), " Please help us check it."),
        el("p", {}, "Choose a book. For each hadith tap Correct, Needs improvement or Wrong, and write a comment if you like. Every answer is saved at once. You can stop and come back with the same link.")),
      ur("السلام علیکم ورحمۃ اللہ۔ یہ قرآن اور حدیث پڑھنے کی ایک مفت ایپ ہے۔ جن حدیثوں کا آزاد ترجمہ نہیں ملا، ان کا ترجمہ عربی سے AI نے کیا ہے اور ابھی تک کسی عالم نے اسے نہیں دیکھا۔ کتاب چنیں، ہر حدیث پر درست، بہتری چاہیے یا غلط دبائیں، اور چاہیں تو تبصرہ لکھیں۔ ہر جواب فوراً محفوظ ہو جاتا ہے؛ اسی لنک سے بعد میں دوبارہ آ سکتے ہیں۔")),
    el("p", {}, el("b", {}, me ? `${dn} of ${tot} questions answered so far.` : `${tot} questions.`), " Other scholars with a link see your name and your answers, as you see theirs. A question that someone has answered is closed; open it to read the answer and add your own view."),
    plan(), el("h2", {}, "Step 1: the doubtful places", ur("پہلا مرحلہ: مشتبہ مقامات", "span")), list(BOOKS.filter(b => b.id !== "sample")),
    el("h2", {}, "Step 2: the random sample", ur("دوسرا مرحلہ: بے ترتیب نمونہ", "span")), list(BOOKS.filter(b => b.id === "sample")),
    me ? el("div.general", {}, el("h2", {}, "General comments", ur("عمومی تبصرہ", "span")), answerBox("G", false)) : "",   /* G = about the whole, as in the PDF */
    me ? el("label.tick", {}, el("input", { type: "checkbox", checked: !!me.show, id: "show", onchange: async e => { const v = e.target.checked; try { await api("show", { show: v }); me.show = v } catch (x) { e.target.checked = !v; trouble = x.e || "net"; status() } } }), el("span", {}, "The app may name me as one of the scholars who looked at these translations.", ur("ایپ میں میرا نام لکھا جا سکتا ہے۔", "span"))) : "");
}
const FILT = { all: ["All questions", () => true], open: ["Not answered yet", q => !done(q)], mine: ["Answered by me", byMe], split: ["Scholars differ", q => [q[0], ...parts(q)].some(k => new Set(all(k).map(a => a.m).filter(Boolean)).size > 1)], bad: ["Marked wrong or to improve", q => voices(q).some(a => a.m === "wrong" || a.m === "fix")] };
const PER = 25;   /* questions on one page */
async function book(id) {
  const b = BOOKS.find(x => x.id === id); view = { b: id, f: "all", s: "" }; $("back").hidden = false; document.title = b.name + ": questions";
  page.replaceChildren(el("h1", {}, b.name, ur(b.ur, "span")), el("p", {}, "Loading the questions…"));
  try { if (!DATA[id]) DATA[id] = await (await fetch(`data/${id}.json`)).json() } catch (e) { if (view.b === id) page.lastChild.replaceWith(el("p", {}, "The questions could not be loaded. "), el("button", { onclick: () => book(id) }, "Try again")); return }
  if (view.b !== id) return; DATA.name = b.name;
  const list = el("div"), info = el("p.dim", { role: "status" }), nav = [el("nav.pages", { "aria-label": "Pages" }), el("nav.pages", { "aria-label": "Pages, below" })], KEEP = "scholar-page-" + id;
  let L = [], at = 0;   /* the questions that fit, and the page on the screen */
  const go = (p, top) => {
    const last = Math.max(0, Math.ceil(L.length / PER) - 1); at = Math.min(Math.max(0, p), last); if (view.f === "all" && !view.s.trim()) put(KEEP, at);
    const now = L.slice(at * PER, at * PER + PER); list.replaceChildren(...now.map(card)); now.forEach(q => chips(q.i));
    info.textContent = L.length ? `${L.length} question${L.length > 1 ? "s" : ""}${last ? `, here ${now[0].i} to ${now[now.length - 1].i}` : ""}` : "No question fits.";
    for (const n of nav) { n.hidden = !last; n.replaceChildren(
      el("button", { type: "button", disabled: !at, onclick: () => go(at - 1, true) }, "‹ Before"),
      el("select", { "aria-label": "Go to page", onchange: e => go(+e.target.value, true) }, ...Array.from({ length: last + 1 }, (_, i) => el("option", { value: i, selected: i === at }, `Page ${i + 1} of ${last + 1}`))),
      el("button", { type: "button", disabled: at === last, onclick: () => go(at + 1, true) }, "Next ›")) }
    if (top) info.scrollIntoView();
  };
  const draw = p => {
    const s = view.s.trim().toLowerCase(), ok = Object.fromEntries(b.qs.map(q => [q[0], FILT[view.f][1](q)]));
    L = DATA[id].filter(q => ok[q.i] && (!s || q.i.toLowerCase() === s || (q.h || []).some(h => h.n === s) || (s.length > 2 && !/^\d/.test(s) && `${q.bk || ""} ${q.te || ""} ${q.tu || ""} ${q.en} ${(q.h || []).map(h => h.en + " " + h.ur + " " + h.ar).join(" ")}`.toLowerCase().includes(s))));
    go(p);
  };
  const again = () => draw(view.f === "all" && !view.s.trim() ? get(KEEP, 0) : 0);
  const sel = el("select", { id: "filter", "aria-label": "Which questions", onchange: e => { view.f = e.target.value; again() } }, ...Object.entries(FILT).map(([k, [t]]) => el("option", { value: k }, t)));
  let t = 0; const find = el("input", { id: "find", type: "search", placeholder: "Hadith number, question or word", "aria-label": "Search in this book", oninput: e => { view.s = e.target.value; clearTimeout(t); t = setTimeout(again, 250) } });
  const next = el("button.main", { type: "button", onclick: () => {
    /* from the place on the screen on, over all pages, then again from the start */
    const below = [...list.querySelectorAll("details.q")].findIndex(d => d.getBoundingClientRect().top > $("top").offsetHeight + 8), from = at * PER + (below < 0 ? PER : below), open = q => !done(short(q));
    let i = L.findIndex((q, n) => n >= from && open(q)); if (i < 0) i = L.findIndex(open);
    if (i < 0) { info.textContent = "Every question here is answered. May Allah reward you."; info.scrollIntoView({ block: "center" }); return }
    if (Math.floor(i / PER) !== at) go(Math.floor(i / PER)); const hit = $("q-" + L[i].i);
    hit.open = true; hit.scrollIntoView(); hit.querySelector("summary").focus({ preventScroll: true }) } }, "Next question not answered yet");
  page.replaceChildren(el("h1", {}, b.name, ur(b.ur, "span")), el("div.tools", {}, find, sel), info, nav[0], list, nav[1], el("div.next", {}, next)); again();
}
function route() { const h = location.hash.slice(1); if (BOOKS.some(b => b.id === h)) book(h); else home(); scrollTo(0, 0) }

/* others' answers arrive while the page is open: only their boxes and the chips are drawn again, never a field being written in */
async function refresh() {
  const seen = await news(); if (!seen || !seen.size) return;
  if (!view.b) { if (!document.activeElement || document.activeElement === document.body) home(); return }
  for (const k of seen) { document.querySelectorAll(`[data-said="${k}"]`).forEach(x => x.replaceWith(saidBox(k))); chips(k.split("/")[0]) }
}
(async () => {
  status();
  const [b] = await Promise.all([fetch("data/books.json").then(r => r.json()).catch(() => null), news(), fetch("data/plan.json").then(r => r.json()).then(p => PLAN = p).catch(() => null)]);
  if (!b) { page.lastElementChild.textContent = "The questions could not be loaded. Check your connection and open the link again."; return }
  BOOKS = b; route(); addEventListener("hashchange", () => { if (/^#k=/.test(location.hash)) location.reload(); else route() });
  setInterval(() => { if (!document.hidden) refresh() }, 45000); addEventListener("online", () => refresh()); document.addEventListener("visibilitychange", () => { if (document.hidden) send(); else refresh() });
})();
}
