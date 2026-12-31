#!/usr/bin/env python3
"""Smart hadith search: build the search index (meaning vectors) for every hadith the app shows.

    python3 scripts/make_hadith_emb.py <hadith-api dir> <model dir> [--limit N] [--add mundhiri,suyuti]

<hadith-api dir> holds the full editions  ara-<book>.json, eng-<book>.json, urd-<book>.json
(https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/<ed>.json).
<model dir> holds multilingual-e5-small: model_quantized.onnx + tokenizer.json from Xenova/multilingual-e5-small (MIT) at
revision MODEL_REV — the exact files the app downloads (HF in the js-hsearch worker):
https://huggingface.co/Xenova/multilingual-e5-small/resolve/<MODEL_REV>/onnx/model_quantized.onnx and …/tokenizer.json
A different model or revision needs a new index AND the same revision in the worker's HF constant.

The text is the text THE APP SHOWS, with the app's own corrections applied first:
  * Arabic: hadith-api, or for empty entries static/data/hadith-ar (HB_ARF) / hadith-ar-sn (sunnah.com) as hSection does;
  * English: hadith-api with HB_ENPATCH applied; NOT used where HB_ENBAD / HB_ENFIX say it is wrong or missing, nor for
    EN_STRAY (English that carries a sentence from another hadith, see CLAUDE.md);
  * Urdu: hadith-api only.
For the meaning vectors the Arabic and Urdu chains of narrators are left out (strip_isnad); keywords keep the full text.
The app's AI-written translations ARE indexed (owner's decision, 2026-12-19: they were reviewed by a second AI pass):
HB_ENFIX English where the hadith-api English is wrong or missing, and static/data/hadith-ai-ur Urdu where the dataset has
no Urdu. The card still shows them behind their 🤖 label. Entries the app cannot show (no book/hadith reference and not in hadith-extra) are skipped.

--add <book>[,<book>]: only these books (the last of BOOKS) are run through the model; every other book keeps its vectors from the present index, byte for byte. Allowed only
when their texts give the same keyword files as the present index (checked first), so nothing else can have changed.
Books of static/data/hadith-lib (OWN) stand last; their regular chains ("حدثنا أ قال: حدثنا ب، عن ج") are cut by own_ar / own_ur.
The collections (QUOTED) name only the Companion, before the words or after them ("From Abu Hurairah …"): cut by quoted().

Output, static/data/hadith-emb/<v>/ (v = today's date, or --v NAME; older folders are removed). Then set HSS_V in src/js/search/hadith-search.js
to <v>. ANY change to the files (a rebuild, new keyword rules) needs a NEW folder name: phones keep files by path, and the app
reads only that folder, so one build's files always go together and phones drop the old copy:
  index.json      {"v":…, "model":…, "dim":384, "books":[[book, count]…], "langs":["ar","en","ur"]}
  ids.json        {"<book>":[hadith numbers…]} in the order of the vectors
  <lang>.bin      one int8 vector (384 bytes) per hadith in ids order; an all-zero row = no text in that language
  scale.json      {"<lang>": s}: vector = int8 * s (cosine only needs the int8 values; s is kept for reference)
  len.bin         one byte per hadith: its longest text in characters / 2 (max 255); the app lowers the score of very short
                  texts a little (under 150 characters), because short sayings otherwise come up for almost any query
  kw.txt + kw.bin keyword index (so a word the user remembers counts too, e.g. “smiling” in a long list of charities):
                  kw.txt = one term per line; kw.bin = per term, in the same order, varint(count) then the varint gaps of
                  the hadith positions holding it. Terms come from terms() below; the search worker has the SAME rules
                  (kwTerms) — change both together. The app adds 0.1 × (share of the query's terms found, idf-weighted).
  links.json      {term: [[d, term]…]} words that go together across the app's own Arabic / English / Urdu texts of the same
                  hadith (Dice score d ≥ 0.25, seen together ≥ 4 times, best 4): “smil” ↔ ~بسم ↔ مسکرائی. A query term also
                  counts its linked terms at 0.5 × d of their weight, so a word in one language finds the others.
  same.bin        pairs of hadith that are the SAME hadith (another book or chain): Int32 [i, j] pairs. Both conditions:
                  meaning vectors ≥ 0.93 alike (Arabic or English) AND the matn words, weighted by rarity (tf-idf cosine,
                  isnād and common words such as قال رسول الله left out), ≥ 0.45 alike. Meaning alone is NOT enough:
                  checked by hand, about half of the pairs ≥ 0.93 in meaning were different hadith on one topic.
                  A quotation in a collection (QUOTED) is paired too when all its words stand in the other entry in the same order.
                  Entries without a matn of their own ("…with the same chain") are never paired. The app lists a
                  result's pairs under it as "📚 Same hadith also in" (a copy joins only if paired with the one shown).
  ur-words.txt    "word<TAB>count" for every Urdu word seen at least twice in the hadith Urdu (human and reviewed AI): the
                  vocabulary for turning Roman Urdu typed by the user into Urdu script (scripts/roman_urdu.py, and the
                  same rules in the app)
  sahih.json      numbers graded ṣaḥīḥ (abudawud, tirmidhi: write_sahih); for the collections (QUOTED) those graded ṣaḥīḥ or ḥasan
  index.json      what was built (model, sizes)
The app compares a query with every row (dot product) and keeps the best score of the languages it has.
"""
import json, re, sys, os, html, time
import numpy as np
from concurrent.futures import ProcessPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
import source
DATA = os.path.join(ROOT, "static", "data")
OUT = os.path.join(DATA, "hadith-emb")
BOOKS = ["bukhari", "muslim", "abudawud", "tirmidhi", "nasai", "ibnmajah", "malik", "nawawi", "qudsi", "dehlawi", "adab", "mundhiri", "suyuti"]
OWN = {"adab", "mundhiri", "suyuti"}  # static/data/hadith-lib/<book>.json + <book>-tr.json (🤖 English and Urdu, reviewed)
QUOTED = {"mundhiri", "suyuti"}  # collections that quote other books: no chain, only the Companion named before or after the words
EN_STRAY = {"nasai": {2398.0}}  # an-Nasāʾī 2398: a stray ʿAṭāʾ / Ibn ʿUmar sentence not in its Arabic
MODEL_REV = "761b726dd34fb83930e26aab4e9ac3899aa1fa78"
MAXLEN = 256  # tokens per text (passage prefix included); longer hadith are cut
# vowel marks (tashkeel), Qurʾānic marks and tatweel are dropped before the model sees a text (the app's search worker does the
# same to the query): with full tashkeel the tokenizer splits Arabic into single letters and the meaning is lost
MARKS = re.compile("[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]")


def js_block(s, name):
    """the {...} literal after `const NAME=`"""
    i = s.index("const " + name + "=") + len("const " + name + "=")
    d = 0
    for j in range(i, len(s)):
        if s[j] == "{": d += 1
        elif s[j] == "}":
            d -= 1
            if d == 0: return s[i:j + 1]
    raise ValueError(name)


def load_fixes():
    s = source.read()
    enbad = {b: {float(x) for x in nums.split(",") if x.strip()}
             for b, nums in re.findall(r"(\w+):new Set\(\[([\d.,\s]*)\]\)", js_block(s, "HB_ENBAD"))}
    enfix = {b: {float(k): v[0] for k, v in d.items()} for b, d in json.loads(js_block(s, "HB_ENFIX")).items()}
    enpatch = json.loads(js_block(s, "HB_ENPATCH"))
    return enbad, enfix, enpatch


def rd(p):
    try: return json.load(open(p, encoding="utf-8"))
    except FileNotFoundError: return {}


def clean(t):
    t = html.unescape(t or "")
    t = re.sub(r">br>|<[^>]+>", " ", t)
    return re.sub(r"\s+", " ", t).strip()


def num(n):
    return int(n) if float(n) == int(n) else float(n)


def corpus(api):
    enbad, enfix, enpatch = load_fixes()
    out = {}
    for b in BOOKS:
        if b in OWN:
            tr = rd(os.path.join(DATA, "hadith-lib", b + "-tr.json"))
            out[b] = [(num(h[0]), clean(h[2]), clean(tr["%g" % h[0]][0]), clean(tr["%g" % h[0]][1])) for h in rd(os.path.join(DATA, "hadith-lib", b + ".json"))["h"]]
            print(b, len(out[b]), flush=True)
            continue
        ed = {l: rd(os.path.join(api, f"{l}-{b}.json")).get("hadiths", []) for l in ("ara", "eng", "urd")}
        if not ed["ara"]: raise SystemExit("missing ara-" + b)
        extra = rd(os.path.join(DATA, "hadith-extra", b + ".json"))
        xnums = {float(h["hadithnumber"]) for h in extra.get("ar", [])}
        arf, sna = rd(os.path.join(DATA, "hadith-ar", b + ".json")), rd(os.path.join(DATA, "hadith-ar-sn", b + ".json"))
        aiur = rd(os.path.join(DATA, "hadith-ai-ur", b + ".json"))
        en = {float(h["hadithnumber"]): h["text"] for h in ed["eng"]}
        ur = {float(h["hadithnumber"]): h["text"] for h in ed["urd"]}
        for h in extra.get("en", []): en.setdefault(float(h["hadithnumber"]), h["text"])
        for h in extra.get("ur", []): ur.setdefault(float(h["hadithnumber"]), h["text"])
        rows, seen = [], set()
        for h in ed["ara"] + [x for x in extra.get("ar", [])]:
            n = float(h["hadithnumber"])
            ref = h.get("reference") or {}
            if not ref.get("book") and n not in xnums: continue  # the app never shows it
            if n in seen: continue
            seen.add(n)
            k = str(num(n))
            a = clean(h["text"])
            if not a:
                if arf.get(k): a = clean(arf[k])
                elif sna.get(k) and sna[k][1]: a = clean(sna[k][1])
            e = "" if (n in enbad.get(b, ()) or n in enfix.get(b, {}) or n in EN_STRAY.get(b, ())) else clean(en.get(n))
            if n in enfix.get(b, {}): e = clean(enfix[b][n])  # 🤖 AI English (reviewed)
            for o, c in (enpatch.get(b, {}).get(k) or []): e = e.replace(o, c)
            u = clean(ur.get(n))
            if not u and aiur.get(k): u = clean(aiur[k][0])  # 🤖 AI Urdu (reviewed)
            if a or e or u: rows.append((num(n), a, e, u))
        out[b] = rows
        print(b, len(rows), "ar", sum(1 for r in rows if r[1]), "en", sum(1 for r in rows if r[2]), "ur", sum(1 for r in rows if r[3]), flush=True)
    return out


# ── the chain of narrators (isnād) is left out of the MEANING vectors only (it dilutes what the hadith says); the keyword
# index and everything the app shows keep the full text, isnād included. Only leading segments that are plainly chain
# ("حدثنا فلان،", "عن فلان،", "ہم سے فلاں نے بیان کیا،") are cut; at the first segment with any content the cut stops.
MK = re.compile("[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u200f\u200e]")  # marks + direction marks, for matching only
AR_CH=re.compile(r"^\s*(و?(قال|قالا|قالوا)\s+)?(ح\s+)?و?(حدثنا|حدثني|حدثناه|حدثنيه|أخبرنا|أخبرني|اخبرنا|اخبرني|أنبأنا|انبأنا|نبأنا|عن|سمعت|حدثه|أخبره|اخبره|حدثهم)\b")
AR_CONTENT=re.compile(r"(^|\s)(قال|قالت|يقول|تقول|أن|أنه|أنها|ان|انه|إن|كنا|كان|كانت|سئل|سأل|رأيت|جاء|أتى|دخل|خرج|فقال|يا)(\s|$)")
# Urdu (2026-12-21): al-Bukhārī's Urdu keeps the whole chain, with narrators split by "،", "‘" or a first sentence ending in
# "۔", and starts like "ہم کو", "اور لیث بن سعد نے کہا کہ مجھ سے", "امام بخاری نے کہا", "(دوسری سند)"; a leading segment is cut
# when it starts like a chain (UR_CH or UR_NAMED), ends like one (UR_END: "… نے بیان کیا", "… سے سنا", or UR_FROM "انہوں نے X سے"),
# is short, and does not name the Prophet ﷺ (UR_PROPH). Cut: 6,843 of 7,019 al-Bukhārī entries (was 6,039; Bukhari 1 was missed).
UR_CH=re.compile(r"^\s*\(?\s*(\(دوسری\s+سند\)\s*)?(اور\s+)?(نیز\s+)?((انہوں|انھوں)\s+نے\s+)?(کہا\s+(کہ\s+)?|کہتے\s+ہیں\s+(کہ\s+)?|وہ\s+کہتے\s+ہیں\s+(کہ\s+)?)?(ہم\s+سے|مجھ\s+سے|ان\s+سے|اُن\s+سے|انہوں\s+نے|ہمیں|مجھے|انہیں|نیز|ہم\s+کو|مجھ\s+کو|ان\s+کو|کو\s|امام\s+بخاری|ابوعبداللہ|اس\s+حدیث\s+کو|وہ\s+کہتے\s+ہیں)")
UR_END=re.compile(r"(بیان\s+کیا|بیان\s+کی|خبر\s+دی|روایت\s+کی|نقل\s+کی|حدیث\s+بیان|نے|سے\s+سنا|حاصل\s+ہوئی|کے\s+واسطہ\s+سے|کے\s+واسطے\s+سے)\s*\)?$")
UR_NAMED=re.compile(r"^\s*(اور\s+)?[^\s،‘۔:]+(\s+[^\s،‘۔:]+){0,6}\s+نے\s+((ہم\s+سے\s+)?(حدیث\s+)?(بیان\s+کیا|بیان\s+کی|خبر\s+دی)|کہا\s+(کہ\s+)?(ہم|مجھ|ان)\s+(سے|کو)|(بیان\s+کیا|کہا)\s+کہ\s+(ہم|مجھ|مجھے|ہمیں))")
UR_PROPH=re.compile(r"(^|[\s(])(رسول|نبی|آپ)(?=[\s،,‘۔)]|$)")
UR_FROM=re.compile(r"^\s*(اور\s+)?((انہوں|انھوں)\s+نے|وہ)\s+[^،‘۔:]{2,80}\s+سے\s*$")
def strip_isnad(t, lang):
    """the matn without the leading chain of narrators; the text itself is never changed, only a prefix cut"""
    if lang == "ar":
        plain = MK.sub("", t)
        segs = re.split(r"(?<=[،,])", plain); cut = 0
        for s in segs:
            body = AR_CH.sub("", s, count=1)
            if AR_CH.match(s) and len(s) < 90 and len(body.split()) <= 7 and not AR_CONTENT.search(body): cut += len(s)
            else: break
        if cut == 0: return t
        # map the cut back to the original (marked) text: count unmarked characters
        n = 0
        for i, ch in enumerate(t):
            if not MK.match(ch): n += 1
            if n > cut: rest = t[i:]; break
        else: return t
    else:
        segs = re.split(r"(?<=[،,‘۔])", t); cut = 0
        for s in segs:
            e = s.rstrip("،,‘۔ ")
            if (UR_CH.match(s) or UR_NAMED.match(s)) and (UR_END.search(e) or UR_FROM.match(e)) and len(s) < 130 and not UR_PROPH.search(s): cut += len(s)
            else: break
        if cut == 0: return t
        rest = t[cut:].strip(" ،,‘۔")
    rest = rest.strip(" ،,")
    return rest if len(rest) >= 20 else t


def own_ar(t):
    """the chain of a hadith-lib book: "حدثنا أ قال: حدثنا ب، عن ج، عن د قال: …" → what د says. A segment that names the Prophet ﷺ ends the cut"""
    segs = re.split(r"(?<=،)|(?<=قال:)|(?<=قالا:)|(?<=قالوا:)", t); cut = 0
    for s in segs:
        if s.strip() == "قال:" and cut: cut += len(s)
        elif re.match(r"^\s*و?(حدثنا|حدثني|أخبرنا|أخبرني|أنبأنا|عن|سمعت)\s", s) and len(s) < 90 and not re.search(r"رسول الله|النبي|يقول", s): cut += len(s)
        else: break
    rest = t[cut:].strip(" ،")
    return rest if len(rest) >= 20 else t


def own_ur(t):
    segs = re.split(r"(?<=،)", t); cut = 0
    for s in segs:
        e = re.sub(r"^\s*(انہوں|دونوں) نے کہا:\s*", "", s).strip(" ،")
        if len(s) < 130 and not UR_PROPH.search(s) and (re.match(r"(ہم سے|ہمیں|مجھ سے|مجھے)\s.*(نے بیان کیا|نے خبر دی)$", e) or re.match(r"(اور )?وہ .* سے( روایت کرتے ہیں)?$", e)): cut += len(s)
        else: break
    rest = re.sub(r"^\s*انہوں نے کہا:\s*", "", t[cut:]).strip(" ،")
    return rest if cut and len(rest) >= 20 else t


Q_OPEN = {  # "وعن أبي هريرة رضي الله عنه", "ابو ہریرہ رضی اللہ عنہ سے روایت ہے کہ", "It is narrated from Aishah (…) that"
    "ar": re.compile(r"^\s*و?(روي\s+)?عن\s+((?!رسول|النبي)\S+\s+){1,12}?رضي\s+الله\s+(تعالى\s+)?عن(هما|هم|هن|ها|ه)\s+"),
    "ur": re.compile(r"^\s*[^۔:“”]{2,90}?رضی اللہ عن(ہما|ہم|ہن|ہا|ہ) سے (بھی )?(روایت|مروی) ہے\s*(کہ|،|۔)?\s*((انہوں|انھوں) نے (کہا|فرمایا):?\s*)?"),
    "en": re.compile(r"^\s*(It (is|was) (also )?narrated from )?[^.:“”()]{2,80}\(may Allah be pleased with (him|her|them|them both)\),?\s*(narrated |reported |said )?(that\b|:)?\s*")}
Q_END = {"ur": re.compile(r"(?<=[”۔])\s*[^“”۔]{2,260}سے (بھی )?(مرسل |معضل )?(روایت|مروی) ہے۔?\s*$"), "en": re.compile(r"(?<=[”.])\s*(It is narrated )?From (?=.*(may Allah be pleased|mursal|mudal|narrator))[^“”]{2,400}$")}


def quoted(t, lang):
    """a collection's hadith without the Companion named before or after it; never cut to under 20 letters"""
    for rx in (Q_OPEN, Q_END):
        x = rx[lang].sub("", t, count=1).strip(" ،") if lang in rx else t
        if len(x) >= 20: t = x
    return t


def cut_chain(t, lang, b):
    if b in QUOTED: return quoted(t, lang)
    if b in OWN: return own_ar(t) if lang == "ar" else own_ur(t)
    return strip_isnad(t, lang)


def embed(texts, sess, tok, bs=32):
    """multilingual-e5: 'passage: ' prefix, mean pooling over the attention mask, L2 normalised"""
    names = [i.name for i in sess.get_inputs()]
    res = np.zeros((len(texts), 384), np.float32)
    order = sorted(range(len(texts)), key=lambda i: len(texts[i]))  # similar lengths together = less padding
    t0 = time.time()
    for s in range(0, len(order), bs):
        idx = order[s:s + bs]
        enc = [x.ids if len(x.ids) <= MAXLEN else x.ids[:MAXLEN - 1] + [2] for x in tok.encode_batch(["passage: " + MARKS.sub("", texts[i]) for i in idx])]
        L = max(map(len, enc))  # pad id 1, </s> = 2 (XLM-R)
        ids = np.array([x + [1] * (L - len(x)) for x in enc], np.int64); m = np.array([[1] * len(x) + [0] * (L - len(x)) for x in enc], np.int64)
        feed = {"input_ids": ids, "attention_mask": m}
        if "token_type_ids" in names: feed["token_type_ids"] = np.zeros_like(ids)
        h = sess.run(None, feed)[0]
        v = (h * m[..., None]).sum(1) / m.sum(1, keepdims=True)
        res[idx] = v / np.linalg.norm(v, axis=1, keepdims=True)
        if s // bs % 50 == 0: print(f"  {s}/{len(texts)} {time.time()-t0:.0f}s", flush=True)
    return res


def embed_job(texts, mdir):
    import onnxruntime as ort
    from tokenizers import Tokenizer
    so = ort.SessionOptions(); so.intra_op_num_threads = max(1, (os.cpu_count() or 3) // 3)
    return embed(texts, ort.InferenceSession(os.path.join(mdir, "model_quantized.onnx"), so), Tokenizer.from_file(os.path.join(mdir, "tokenizer.json")))


STOP = set("a an the and or of to in on at by for with from is are was were be been am i you he she it we they his her its "
           "their our your my me him them this that these those as not no so if then than there here who whom which what when "
           "where why how all any some one said say says narrated reported messenger allah apostle prophet peace upon saw "
           "pbuh hadith about regarding consider considered something someone".split())
# words people put around what they remember (“is considered”, “the hadith about”), not part of it
AR_STOP_RAW = "يعتبر تعتبر يعد تعد حديث احاديث بارے متعلق"  # normalised (ے → ي) below, after AR_MAP
AR_MAP = str.maketrans({"إ": "ا", "أ": "ا", "آ": "ا", "ٱ": "ا", "ى": "ي", "ة": "ه", "ی": "ي", "ک": "ك", "ہ": "ه", "ۃ": "ه", "ے": "ي"})
AR_STOP = set(AR_STOP_RAW.translate(AR_MAP).split())


def terms(t):
    """keyword terms: English words (lower case, stop words out, a light suffix cut: smiling / smiles / smile → smil) and
    Arabic-script words (marks and lone hamza out, alif / yā / tā marbūṭa / Urdu letter forms unified, al- / wal- cut)
    and their rough roots (skel)"""
    out, ar = [], []
    for w in re.findall(r"[a-z]+", t.lower()):
        if w in STOP or len(w) < 3: continue
        for suf in ("ing", "ed", "es", "s", "ly"):
            if w.endswith(suf) and len(w) - len(suf) >= 3: w = w[:-len(suf)]; break
        if w.endswith("e") and len(w) > 3: w = w[:-1]
        out.append(w)
    for w in re.findall(r"[\u0622-\u064A\u0671-\u06D3]+", MARKS.sub("", t).translate(AR_MAP).replace("\u0621", "")):  # lone hamza out: حیاء = حیا
        if w.startswith("وال") and len(w) > 5: w = w[3:]
        elif w.startswith("ال") and len(w) > 4: w = w[2:]
        if len(w) >= 2 and w not in AR_STOP: out.append(w); ar.append(w)
    # plus a rough root ("~" + letters left after cutting one prefix, al-, one suffix, an added ت and the letters ا و ي), so another
    # form of the same root matches: ابتسام / تبسمك → ~بسم, صدقة / صدقات → ~صدق
    return out + [k for k in map(skel, ar) if k]


def skel(w):
    w0 = w
    if w[0] in "وفبلك" and len(w) > 4: w = w[1:]
    if w.startswith("ال") and len(w) > 4: w = w[2:]
    for s in ("ها", "هم", "كم", "كن", "نا", "هن", "ون", "ين", "ان", "ات", "ك", "ه", "ي"):
        if w.endswith(s) and len(w) - len(s) >= 3: w = w[:-len(s)]; break
    if w[0] == "ت" and len(w) > 3: w = w[1:]  # tafaʿʿala: تبسم
    elif w[0] == "ا" and len(w) > 4 and w[2] == "ت": w = w[:2] + w[3:]  # iftaʿala: ابتسم
    k = re.sub("[اوي]", "", w)
    return "~" + k if len(k) >= 3 and k != w0 else None  # a word that is already bare letters (بسم of Bismillāh) gets no root term


EN_CH = re.compile(r"^\s*(narrated\b[^:]{0,120}:|it (was|is|has been) (narrated|reported|related)\b[^:]{0,140}?(\bthat\b|:)|[^.:\"]{0,120}\b(reported|narrated|said|related)( to me| to us)?\s*:|[^:\"]{0,120}?\b(reported|narrated)\b[^:\"]{0,80}?\b(as saying|that)\b)", re.I)


def strip_isnad_en(t):
    """English: the opening "Narrated Abu Hurayrah:" / "It was narrated from … that" / "… reported:" is cut (a prefix only)"""
    rest = t or ""
    for _ in range(2):  # "It was narrated that | Umm ʿAṭiyyah said:"
        m = EN_CH.match(rest)
        if not m or len(rest[m.end():].strip(" :")) < 20: break
        rest = rest[m.end():].strip(" :")
    return rest if len(rest) >= 20 else t


def matn_row(r, b=""):
    return [r[0], cut_chain(r[1], "ar", b) if r[1] else "", (quoted(r[2], "en") if b in QUOTED else strip_isnad_en(r[2])) if r[2] else "", cut_chain(r[3], "ur", b) if r[3] else ""]


def write_kw_matn(rows, out):
    """kwm.txt / kwm.bin: the same keyword index built from the matn only (chain of narrators cut as above), for the
    "Ignore narrator names" option: which typed words a hadith has, and its 🎯 score, then leave out names in the chain"""
    tmp = os.path.join(out, "_m"); os.makedirs(tmp, exist_ok=True)
    write_kw([(b, matn_row(r, b)) for b, r in rows], tmp)
    for a, b_ in (("kw.bin", "kwm.bin"), ("kw.txt", "kwm.txt")): os.replace(os.path.join(tmp, a), os.path.join(out, b_))
    os.rmdir(tmp)
    cut = {l: sum(1 for b, r in rows if r[i] and matn_row(r, b)[i] != r[i]) for l, i in (("ar", 1), ("en", 2), ("ur", 3))}
    have = {l: sum(1 for _, r in rows if r[i]) for l, i in (("ar", 1), ("en", 2), ("ur", 3))}
    print("matn index: chain cut in", {l: "%d of %d" % (cut[l], have[l]) for l in cut})


def varint(n, b):
    while n >= 128: b.append(n & 127 | 128); n >>= 7
    b.append(n)


def write_kw(rows, out):
    post = {}
    for i, (_, r) in enumerate(rows):
        for t in set(terms(" ".join(r[1:]))): post.setdefault(t, []).append(i)
    keys = sorted(post)
    b = bytearray()
    for k in keys:
        varint(len(post[k]), b); last = -1
        for i in post[k]: varint(i - last - 1, b); last = i
    open(os.path.join(out, "kw.bin"), "wb").write(bytes(b))
    open(os.path.join(out, "kw.txt"), "w", encoding="utf-8").write("\n".join(keys))


def write_links(rows, out):
    E = [set(terms(r[2])) for _, r in rows]; A = [set(terms(r[1])) for _, r in rows]; U = [set(terms(r[3])) for _, r in rows]

    def mine(X, Y, minc=4, th=0.25, top=3000):
        cx, cy, cxy = {}, {}, {}
        for x, y in zip(X, Y):
            if not x or not y: continue
            for a in x: cx[a] = cx.get(a, 0) + 1
            for b in y: cy[b] = cy.get(b, 0) + 1
        for x, y in zip(X, Y):
            if not x or not y or len(x) * len(y) >= 60000: continue
            yy = [b for b in y if cy[b] <= top]
            for a in x:
                if cx[a] > top: continue
                for b in yy: cxy[(a, b)] = cxy.get((a, b), 0) + 1
        res = {}
        for (a, b), n in cxy.items():
            d = 2 * n / (cx[a] + cy[b])
            if n >= minc and d >= th: res.setdefault(a, []).append((round(d, 3), b))
        return res
    lk = {}
    for X, Y in ((E, A), (A, E), (E, U), (U, E), (U, A), (A, U)):
        for a, v in mine(X, Y).items(): lk.setdefault(a, []).extend(v)
    lk = {a: [[d, b] for d, b in sorted(v, key=lambda x: (-x[0], x[1]))[:4]] for a, v in sorted(lk.items())}
    json.dump(lk, open(os.path.join(out, "links.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))


SAME_STOP = set(("رسول الله صلي عليه وسلم قال قالت النبي عن ان انه في من علي الي ما لا لم كان ذلك هذا هو هي ثم او اذا يا "
                 "فقال وقال فقالت رضي عنه عنها بن ابن ابي ابو حدثنا اخبرنا سمعت يقول بهذا الاسناد اسناد مثله نحوه بمثله "
                 "بنحوه معناه بمعناه حديث وحدثنا وحدثني حدثني").split())


def write_same(rows, out, vec_min=0.93, word_min=0.45):
    import math, collections
    N = len(rows)

    def toks(b, r):
        if r[1]:
            t = MARKS.sub("", cut_chain(r[1], "ar", b)).translate(AR_MAP).replace("\u0621", "")
            w = [x for x in re.findall(r"[\u0622-\u064A]+", t) if len(x) > 1]
            w = [x[2:] if x.startswith("ال") and len(x) > 4 else x for x in w]
            return [x for x in w if x not in SAME_STOP], "ar"
        return [x for x in terms(r[2]) if not x.startswith("~")], "en"
    T = [toks(b, r) for b, r in rows]
    df = {"ar": collections.Counter(), "en": collections.Counter()}
    for ts, l in T: df[l].update(set(ts))
    VV = []
    for ts, l in T:
        tf = collections.Counter(ts)
        v = {k: (1 + math.log(f)) * math.log(N / (1 + df[l][k])) for k, f in tf.items()}
        n = math.sqrt(sum(x * x for x in v.values())) or 1
        VV.append(({k: x / n for k, x in v.items()}, l, len(tf)))

    def wsim(i, j):
        (a, la, na), (b, lb, nb) = VV[i], VV[j]
        if la != lb or na < 6 or nb < 6: return 0.0  # no matn of its own
        if len(a) > len(b): a, b = b, a
        return sum(x * b.get(k, 0) for k, x in a.items())
    pairs = set()
    for lang in ("ar", "en"):
        X = np.fromfile(os.path.join(out, lang + ".bin"), np.int8).reshape(-1, 384).astype(np.float32)
        X /= np.maximum(np.linalg.norm(X, axis=1, keepdims=True), 1e-9)
        for s in range(0, N, 1000):
            S = X[s:s + 1000] @ X.T
            I, J = np.nonzero(S >= vec_min)
            for i, j in zip(I.tolist(), J.tolist()):
                i += s
                if i < j and (i, j) not in pairs and wsim(i, j) >= word_min: pairs.add((i, j))
    # a collection's quotation that stands word for word in another entry and is at least 40 % of what is said there (the words
    # between quotation marks when it has them: at-Tirmidhi adds long remarks of his own): the same hadith, however short
    # it is ("whoever is silent is saved" has two words that count, too few for the rule above)
    n0, at = len(pairs), collections.defaultdict(list)
    for i, (ts, l) in enumerate(T):
        if l == "ar":
            for k in set(ts): at[k].append(i)
    line = [" " + " ".join(ts) + " " for ts, _ in T]
    said = [len(toks("", [0, " ".join(q), "", ""])[0]) if (q := re.findall(r'"([^"]{8,})"', r[1])) else len(T[i][0]) for i, (_, r) in enumerate(rows)]
    for i, (b, _) in enumerate(rows):
        ts, l = T[i]
        if b not in QUOTED or l != "ar" or len(ts) < 2: continue
        for j in at[min(ts, key=lambda k: len(at[k]))]:
            if j != i and len(ts) >= .4 * said[j] and line[i] in line[j]: pairs.add((min(i, j), max(i, j)))
    print("of them quotations found word for word", len(pairs) - n0, flush=True)
    np.array(sorted(pairs), np.int32).tofile(os.path.join(out, "same.bin"))
    print("same-hadith pairs", len(pairs), flush=True)


CH_AR = re.compile(r"(بهذا|بهذه|بمثله|بمثل|بنحو|نحوه|مثله|بمعناه|بإسناده|باسناده|بمعنى|نحو حديث|مثل حديث|في هذا الإسناد|بهذه القصة|فذكر|وساق)")
CH_EN = re.compile(r"(same chain|another chain|chain of transmitters|chain of narrators|(this|a similar|a) (hadith|tradition) (like this )?(has|have|is|was) (also )?been (narrated|transmitted|reported)|hadith like this|similar hadith|similar tradition|to the same effect|with this chain|with the same isnad|same isnad|this isnad|a similar report|similar narration)", re.I)


def chain_only(r):
    """an entry that only gives another chain for the hadith before it ("… bi-hādhā l-isnād mithlahu" / "This hadith has been
    narrated … with the same chain"): its Arabic ends with such a phrase AND its English is a short note of that kind with no
    quoted words of its own. Checked by reading 50 of the 885 found (all were chain notes)."""
    a = MARKS.sub("", r[1] or "").strip()
    e = (r[2] or "").strip().replace("“", '"').replace("”", '"')
    return bool(a and CH_AR.search(a[-50:]) and e and len(e) < 300 and CH_EN.search(e)
                and not re.search(r'"[^"]{25,}', e) and "said:" not in e.replace(" ", ""))


# sahih.json (2026-12-21, owner's rule): inside a group of the same hadith the main card is al-Bukhārī, then Muslim, then
# Abū Dāwūd, then at-Tirmidhī — the two Sunan only for a copy graded ṣaḥīḥ, the rest in closeness order. A copy counts as
# ṣaḥīḥ when al-Albānī's grade in hadith-api is ṣaḥīḥ (plain “Sahih”, not “Hasan Sahih”, “… Isnaad”, “Maqtu”, “Lighairihi”),
# Zubair ʿAlī Zaʾī (if he graded it) gives a ṣaḥīḥ grade (any grade starting “Sahih”, e.g. “Sahih Bukhari (1) Sahih Muslim (1907)”, or “Isnaad Sahih”), and
# sunnah.com's grade (static/data/hadith-sn, if there is one) is ṣaḥīḥ too: if any of them says otherwise it is not raised.
SAH_RE = re.compile(r"^sahih( - .*| muslim| bukhari)?$", re.I)
def _sah(g, zub=False):
    g = re.sub(r"\s*\([^)]*\)\s*$", "", (g or "").strip())
    return bool(SAH_RE.match(g)) or (zub and (g.lower().startswith("sahih") or g.lower() == "isnaad sahih"))  # Zubair: “Sahih Bukhari (1) Sahih Muslim (1907)”
def write_sahih(api, ids, out):
    res = {}
    for b in ("abudawud", "tirmidhi"):
        sn = rd(os.path.join(DATA, "hadith-sn", b + ".json"))
        G = {float(h["hadithnumber"]): {x["name"]: x["grade"] for x in h.get("grades") or []} for h in rd(os.path.join(api, f"eng-{b}.json")).get("hadiths", [])}
        keep = []
        for n in ids[b]:
            g = G.get(float(n), {}); k = ("%g" % n)
            if "Al-Albani" in g and _sah(g["Al-Albani"]) and ("Zubair Ali Zai" not in g or _sah(g["Zubair Ali Zai"], True)) and (k not in sn or _sah(sn[k][0])):
                keep.append(n)
        res[b] = keep
    # the collections: what al-Albānī graded ṣaḥīḥ or ḥasan as a whole; the search ranks their other hadith a little lower (HO.low in src/workers/hadith-search-order.js)
    for b in sorted(QUOTED): res[b] = [num(h[0]) for h in rd(os.path.join(DATA, "hadith-lib", b + ".json"))["h"] if h[3] and h[3][0][0].startswith(("Sahih", "Hasan")) and not h[3][0][2]]
    json.dump(res, open(os.path.join(out, "sahih.json"), "w"), separators=(",", ":"))
    print("sahih.json:", {b: len(v) for b, v in res.items()})


def write_chain(rows, out):
    """chain.bin = Int32 pairs (entry, the hadith it refers to = the nearest earlier entry of the same book that has a text of
    its own). Smart search never ranks such an entry by itself (it has no matn to match: it only came up through narrator
    names) and lists it under that hadith as “another chain”, as the books themselves place it."""
    pairs, last = [], {}
    for i, (b, r) in enumerate(rows):
        if chain_only(r):
            if b in last: pairs += [i, last[b]]
        else: last[b] = i
    np.array(pairs, np.int32).tofile(os.path.join(out, "chain.bin"))
    print("chain-only entries", len(pairs) // 2)


def write_urwords(rows, out):
    cnt = {}
    for _, r in rows:
        for w in re.findall(r"[\u0621-\u06FF]+", re.sub("[\u064B-\u065F\u0670]", "", r[3])): cnt[w] = cnt.get(w, 0) + 1
    with open(os.path.join(out, "ur-words.txt"), "w", encoding="utf-8") as f:
        for w, n in sorted(cnt.items(), key=lambda x: (-x[1], x[0])):
            if n >= 2: f.write(w + "\t" + str(n) + "\n")


def write_len(rows, out):
    np.array([min(255, max(len(MARKS.sub("", t)) for t in (matn_row(r, b) if b in QUOTED else r)[1:]) // 2) for b, r in rows], np.uint8).tofile(os.path.join(out, "len.bin"))


def check_same(C, add, old):
    """--add reuses the old vectors: every other book must give exactly the old index's numbers and keyword files (add = the last books)"""
    import filecmp, tempfile
    assert BOOKS[-len(add):] == add
    ids = json.load(open(os.path.join(old, "ids.json")))
    rest = [b for b in BOOKS if b not in add]
    assert all([r[0] for r in C[b]] == ids[b] for b in rest), "other numbers than the present index"
    with tempfile.TemporaryDirectory() as t:
        rows = [(b, r) for b in rest for r in C[b]]
        write_len(rows, t); write_kw(rows, t)
        if len(ids) == len(rest):
            assert all(filecmp.cmp(os.path.join(t, f), os.path.join(old, f), False) for f in ("len.bin", "kw.txt", "kw.bin")), "the other books' texts changed: rebuild everything"


def main():
    api, mdir = sys.argv[1], sys.argv[2]
    lim = int(sys.argv[sys.argv.index("--limit") + 1]) if "--limit" in sys.argv else 0
    only = sys.argv[sys.argv.index("--langs") + 1].split(",") if "--langs" in sys.argv else None  # rebuild some languages, keep the others' files
    C = corpus(api)
    if lim: C = {b: r[:lim] for b, r in C.items()}
    rows = [(b, r) for b in BOOKS for r in C[b]]
    v = sys.argv[sys.argv.index("--v") + 1] if "--v" in sys.argv else time.strftime("%Y%m%d")
    out = os.path.join(OUT, v)
    prev = [d for d in sorted(os.listdir(OUT)) if d != v and os.path.isdir(os.path.join(OUT, d))]
    os.makedirs(out, exist_ok=True)
    scale = {}
    add = sys.argv[sys.argv.index("--add") + 1].split(",") if "--add" in sys.argv else None
    if add: check_same(C, add, os.path.join(OUT, prev[-1]))
    if only:
        old = [d for d in sorted(os.listdir(OUT)) if d != v and os.path.isdir(os.path.join(OUT, d))]
        for lang in ("ar", "en", "ur"):
            if lang not in only:
                src = os.path.join(OUT, old[-1], lang + ".bin") if old else os.path.join(out, lang + ".bin")
                if os.path.abspath(src) != os.path.abspath(os.path.join(out, lang + ".bin")):
                    import shutil; shutil.copy(src, os.path.join(out, lang + ".bin"))
        scale = json.load(open(os.path.join(OUT, old[-1] if old else v, "scale.json")))
    todo = [(li, l) for li, l in ((1, "ar"), (2, "en"), (3, "ur")) if not only or l in only]
    haves = {l: [i for i, (b, r) in enumerate(rows) if r[li] and (not add or b in add)] for li, l in todo}
    say = lambda i, li, l: cut_chain(rows[i][1][li], l, rows[i][0]) if l != "en" or rows[i][0] in QUOTED else rows[i][1][li]
    with ProcessPoolExecutor(3) as pool:  # one language a process
        got = {l: pool.submit(embed_job, [say(i, li, l) for i in haves[l]], mdir) for li, l in todo}
        got = {l: f.result() for l, f in got.items()}
    for li, lang in todo:
        have = haves[lang]
        print(lang, len(have), "texts", flush=True)
        V = np.zeros((len(rows), 384), np.float32)
        if have: V[have] = got[lang]
        s = float(np.abs(V).max()) / 127 or 1.0
        Q = np.clip(np.round(V / s), -127, 127).astype(np.int8)
        if add:  # the other books' rows as they are; the new rows in the same scale
            s = json.load(open(os.path.join(OUT, prev[-1], "scale.json")))[lang]
            O = np.fromfile(os.path.join(OUT, prev[-1], lang + ".bin"), np.int8).reshape(-1, 384); n = len(rows) - sum(len(C[b]) for b in add)
            Q = np.concatenate([O[:n], np.clip(np.round(V[n:] / s), -127, 127).astype(np.int8)])
        Q.tofile(os.path.join(out, lang + ".bin"))
        scale[lang] = s
    write_len(rows, out); write_kw(rows, out); write_links(rows, out); write_same(rows, out); write_urwords(rows, out); write_chain(rows, out); write_kw_matn(rows, out)
    write_sahih(api, {b: [r[0] for r in C[b]] for b in BOOKS}, out)
    json.dump({b: [r[0] for r in C[b]] for b in BOOKS}, open(os.path.join(out, "ids.json"), "w"), separators=(",", ":"))
    json.dump(scale, open(os.path.join(out, "scale.json"), "w"))
    json.dump({"v": v, "model": "Xenova/multilingual-e5-small@" + MODEL_REV + " (onnx/model_quantized.onnx)", "dim": 384, "maxlen": MAXLEN,
               "books": [[b, len(C[b])] for b in BOOKS], "langs": ["ar", "en", "ur"]},
              open(os.path.join(out, "index.json"), "w"), indent=1)
    import shutil
    if prev:  # aṣ-Ṣaḥīḥah (scripts/make_hadith_sah.py) does not depend on the books: carried over
        for f in os.listdir(os.path.join(OUT, prev[-1])):
            if f.startswith("sah.") or f.startswith("sah_"): shutil.copy(os.path.join(OUT, prev[-1], f), out)
    for d in os.listdir(OUT):
        if d != v and os.path.isdir(os.path.join(OUT, d)): shutil.rmtree(os.path.join(OUT, d))
    print("done", len(rows), "hadith. Now set HSS_V=\"%s\" in src/js/search/hadith-search.js" % v)


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--matn":  # --matn <hadith-api dir> <new version>: copy the index, add kwm.* only
        import shutil
        old = sorted(d for d in os.listdir(OUT) if os.path.isdir(os.path.join(OUT, d)))[-1]
        out = os.path.join(OUT, sys.argv[3]); shutil.copytree(os.path.join(OUT, old), out)
        C = corpus(sys.argv[2]); rows = [(b, r) for b in BOOKS for r in C[b]]
        assert [[b, r[0]] for b, r in rows] == [[b, n] for b, ns in json.load(open(os.path.join(out, "ids.json"))).items() for n in ns]
        write_kw_matn(rows, out); ix = json.load(open(os.path.join(out, "index.json"))); ix["v"] = sys.argv[3]
        json.dump(ix, open(os.path.join(out, "index.json"), "w"), indent=1); shutil.rmtree(os.path.join(OUT, old))
    elif len(sys.argv) > 1 and sys.argv[1] == "--chain":  # --chain <hadith-api dir> <new version>: copy the index, add chain.bin only
        import shutil
        old = sorted(d for d in os.listdir(OUT) if os.path.isdir(os.path.join(OUT, d)))[-1]
        out = os.path.join(OUT, sys.argv[3]); shutil.copytree(os.path.join(OUT, old), out)
        C = corpus(sys.argv[2]); rows = [(b, r) for b in BOOKS for r in C[b]]
        assert [[b, r[0]] for b, r in rows] == [[b, n] for b, ns in json.load(open(os.path.join(out, "ids.json"))).items() for n in ns]
        write_chain(rows, out); ix = json.load(open(os.path.join(out, "index.json"))); ix["v"] = sys.argv[3]
        json.dump(ix, open(os.path.join(out, "index.json"), "w"), indent=1); shutil.rmtree(os.path.join(OUT, old))
    elif len(sys.argv) > 1 and sys.argv[1] == "--sahih":  # --sahih <hadith-api dir> <new version>: copy the index, add sahih.json only
        import shutil
        old = sorted(d for d in os.listdir(OUT) if os.path.isdir(os.path.join(OUT, d)))[-1]
        out = os.path.join(OUT, sys.argv[3]); shutil.copytree(os.path.join(OUT, old), out)
        write_sahih(sys.argv[2], json.load(open(os.path.join(out, "ids.json"))), out); ix = json.load(open(os.path.join(out, "index.json"))); ix["v"] = sys.argv[3]
        ix["sahih"] = "sahih.json: Abū Dāwūd / at-Tirmidhī copies graded ṣaḥīḥ (al-Albānī, Zubair and sunnah.com agree), for the main card of a group"
        json.dump(ix, open(os.path.join(out, "index.json"), "w"), indent=1); shutil.rmtree(os.path.join(OUT, old))
    elif len(sys.argv) > 1 and sys.argv[1] == "--corpus":
        c = corpus(sys.argv[2]); json.dump(c, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False)
    else:
        main()
