#!/usr/bin/env python3
"""al-Albānī's number and short grade beside hadith the app already has (owner, 2026-12-30).

    python3 scripts/make_hadith_albani.py <hadith-api dir> <folder with the three books> [--report]

His three books (Ṣaḥīḥ at-Targhīb, Ṣaḥīḥ al-Jāmiʿ, aṣ-Ṣaḥīḥah) are rights-reserved. Their text is read HERE, on the machine
that runs this script, only to find which hadith is which. What is written holds none of it: a number, his grade in a word or
three, and for aṣ-Ṣaḥīḥah the page number of its online copy. Never write a text, a note or a translation of his from here,
and never commit the folder.

<folder>: targhib.pages.jsonl, jami.pages.jsonl, sahihah.pages.jsonl (one JSON object per page: shamela_page_id, body).

A number is given only when ALL of these hold; when in doubt it is left out:
  * the wording is the same: nearly every word of his text stands in the hadith in the same order, and the hadith says little more;
  * he names our book as a source of that very text (his signs in al-Jāmiʿ, "رواه ..." in at-Targhīb, the sources in aṣ-Ṣaḥīḥah);
  * the Companion is the same.

Output: static/data/hadith-alb/<book>.json = {"g": [grade, ...], "h": {"<number>": [[k, no, grade index | page], ...]}}
  k = 0 at-Targhīb, 1 al-Jāmiʿ (third = index in g), 2 aṣ-Ṣaḥīḥah (third = page at shamela.ws/book/9442/; he gives no short grade there)
"""
import json, os, re, sys
from collections import Counter, defaultdict
from difflib import SequenceMatcher

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
import make_hadith_emb as E

OUT = os.path.join(ROOT, "static", "data", "hadith-alb")
BOOKS = ["bukhari", "muslim", "abudawud", "tirmidhi", "nasai", "ibnmajah", "malik", "adab"]
DIG = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")
MIN_WORDS = 4


def norm(t):
    t = E.MK.sub("", t or "").replace("ٱ", "ا")
    t = re.sub(r"[\u0600-\u060F\uFB50-\uFDFF\uFE00-\uFEFF]", " ", t)          # ﷺ, ﵁ and other signs
    t = re.sub("[أإآ]", "ا", t).replace("ى", "ي").replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي").replace("ء", "")
    t = re.sub(r"[^\u0621-\u064A ]", " ", t)
    t = re.sub(r"\s+", " ", t)
    for p in ("صلي الله عليه وعلي اله وسلم", "صلي الله عليه واله وسلم", "صلي الله عليه وسلم", "رضي الله تعالي عنه", "رضي الله عنهما", "رضي الله عنهم", "رضي الله عنها", "رضي الله عنه",
              "عز وجل", "تبارك وتعالي", "سبحانه وتعالي"):
        t = t.replace(p, " ")
    return re.sub(r"\bابو\b|\bابا\b", "ابي", re.sub(r"\s+", " ", t)).strip()


def words(t): return norm(t).split()


# ── his books ──────────────────────────────────────────────────────────────────────────────────────────────────────
def pages(d, k):
    p = [json.loads(l) for l in open(os.path.join(d, k + ".pages.jsonl"), encoding="utf-8")]
    p.sort(key=lambda x: x["shamela_page_id"])
    t, at = "", []
    for x in p:
        at.append((len(t), x["shamela_page_id"]))
        t += re.sub(r"<[^>]+>", "", x["body"] or "").replace("\r", "\n") + "\n"
    return t, at


SIGN = {"خ": ["bukhari"], "م": ["muslim"], "ق": ["bukhari", "muslim"], "د": ["abudawud"], "ت": ["tirmidhi"], "ن": ["nasai"], "هـ": ["ibnmajah"], "ه": ["ibnmajah"],
        "٤": ["abudawud", "tirmidhi", "nasai", "ibnmajah"], "٣": ["abudawud", "tirmidhi", "nasai"], "مالك": ["malik"], "خد": ["adab"]}
NAMES = [("adab", r"الادب المفرد|الادب"), ("bukhari", r"البخاري|الشيخان|الشيخين"), ("muslim", r"مسلم|الشيخان|الشيخين"), ("abudawud", r"ابي داود"), ("tirmidhi", r"الترمذي"),
         ("nasai", r"النسايي|النسايى"), ("ibnmajah", r"ابن ماجه"), ("malik", r"مالك")]


def named(t):
    """books named as sources in a passage; al-Bukhārī 'in al-Adab al-Mufrad' is not his Ṣaḥīḥ"""
    t = norm(t)
    out = set()
    if re.search(r"الادب المفرد", t): out.add("adab"); t = re.sub(r"البخاري (?:\S+ ){0,2}?(?:في )?(?:الادب المفرد)", " ", t)
    for b, r in NAMES[1:]:
        if re.search(r"(?<!\S)و?(?:" + r + r")(?!\S)", t): out.add(b)
    return out


def jami(d):
    t, _ = pages(d, "jami")
    m = list(re.finditer(r"(?:^|\n)([٠-٩]+)( ?/ ?[٠-٩]+)? ?- ?(?:[٠-٩]+ ?- ?)?(?=[«\[])", t)); last = 0
    for a, b in zip(m, m[1:] + [None]):
        n = int(a[1].translate(DIG)); s = t[a.end():b.start() if b else len(t)]
        if a[2] or not last - 3 <= n <= last + 40: continue
        last = n
        q = re.match(r"[«\[](.+?)[»\]]", s, re.S); g = re.search(r"\((صحيح|حسن|حسن صحيح|صحيح لغيره|حسن لغيره)\)", s)
        if not q or not g: continue
        r = s[q.end():]; src = defaultdict(set)
        for c, who in re.findall(r"\[([^\]]+)\] ?((?:عن|مرسلا)[^.\[\n]*)", r):
            for sg in re.split(r"[\s,،]+", c.strip()):
                for bk in SIGN.get(sg, []): src[bk].add(norm(who)[3:].strip())
        yield 1, n, q[1], g[1], src, None


def targhib(d):
    t, _ = pages(d, "targhib")
    m = list(re.finditer(r"(?:^|\n)([٠-٩]+) - \(([٠-٩]+)\) \[([^\]]+)\]", t)); last = 0
    for a, b in zip(m, m[1:] + [None]):
        n = int(a[1].translate(DIG))
        if not last - 3 <= n <= last + 15: continue
        last = n
        s = t[a.end():b.start() if b else len(t)]
        if re.search(r"\[(?:صحيح|حسن|ضعيف|منكر|موضوع|شاذ)", E.MK.sub("", s)): continue    # parts of it have other grades: too much for one short line
        k = re.search(r"\n\s*(?:و?رواه|رَوَاه|رَواه|أخرجه)", s)
        if not k: continue
        head, tail = s[:k.start()], s[k.start():]
        tail = re.split(r"\n\s*(?:وفي رواية|ولفظه|وفي لفظ)", tail)[0][:700]
        w = re.match(r"\s*و?(?:عن|عَن)\s+(.+?)(?:\n|قال|قالت|:|أن|أنَّ)", head, re.S)
        g = re.sub(r"\s+", " ", a[3]).strip()
        if not w or not re.fullmatch(r"(صحيح|حسن)( (صحيح|لغيره|موقوف))*", g): continue
        yield 0, n, head[w.end():], g, {bk: {norm(w[1])} for bk in named(tail)}, None


def sahihah(d):
    t, at = pages(d, "sahihah")
    m = list(re.finditer(r"(?:^|\n)\s*([٠-٩]+)\s*-\s*(?=[\"“«(\[])", t)); last = 0; K = []
    for a in m:
        n = int(a[1].translate(DIG))
        if last < n <= last + 12: K.append((n, a)); last = n
    for (n, a), nx in zip(K, K[1:] + [None]):
        s = t[a.end():nx[1].start() if nx else len(t)]
        q = re.match(r"[\"“«(\[](.+?)(?:[\"”»]\s*\.?|\)\s*\.?|\.)\s*\n\s*\n", s, re.S)
        if not q or len(q[1]) > 4000: continue
        r = s[q.end():]; pg = [p for o, p in at if o <= a.start(1)][-1]
        yield 2, n, q[1], None, {bk: {"*"} for bk in named(r[:1500])}, (pg, set(words(r[:2500])))


# ── the match ──────────────────────────────────────────────────────────────────────────────────────────────────────
STOP = set(words("قال قالت عن ان انه انها حدثنا حدثني اخبرنا سمعت النبي رسول الله نبي يقول كان بن ابن ابي ام عبد بنت بهذا الحديث ثنا به مرفوعا فقال ذكر من في علي الي ما لا"))


CHAIN = {"عن", "حدثنا", "حدثني", "اخبرنا", "اخبرني", "سمعت", "انبانا", "سمع", "ان", "حدثه", "اخبره"}


def who_ok(names, isnad, matn_head):
    """the Companion he names is named in the chain (or in its last words)"""
    have = " " + " ".join(isnad) + " "
    for w in names:
        for one in re.split(r" وعن | وعن| و(?=ابي |ابن )", w):
            t = [x for x in one.split() if x not in ("ايضا", "معا")]
            if not t: continue
            full = " ".join(t[:3])
            if " " + full + " " in have or " " + " ".join(t[:2]) + " " in have and len(t) >= 2: return True
            if t[0] == "ابن" and len(t) > 1 and re.search(r" بن " + re.escape(t[1]) + " ", have): return True
            if one.startswith("ابن مسعود") and re.search(r" عبد الله (?!بن (?!مسعود))", have): return True
            if len(t) == 1 and " " + t[0] + " " in have: return True
    return False


def ratio(q, h):
    """(share of his words found in the hadith in order, share of the hadith's matching stretch that is his)"""
    bl = [b for b in SequenceMatcher(None, q, h, autojunk=False).get_matching_blocks() if b.size >= 2 or (b.size and len(q) < 8)]
    if not bl: return 0, 0, 0, 0
    got = sum(b.size for b in bl); lo = bl[0].b; hi = bl[-1].b + bl[-1].size
    return got / len(q), got / max(1, hi - lo), lo, hi


def main():
    api, d = sys.argv[1], sys.argv[2]
    C = E.corpus(api); H = []; inv = defaultdict(list)
    for b in BOOKS:
        for r in C[b]:
            w = words(r[1])
            x = " ".join(w)                       # at-Tirmidhī's own remarks after the hadith are not the hadith
            m = re.search(r" (?:قال ابي عيسي|وفي الباب عن|قال ابي داود|قال ابي عبد الرحمن|قال ابي عبد الله) ", x[60:]) if b in ("tirmidhi", "abudawud", "nasai", "ibnmajah", "bukhari") else None
            if not m and b == "tirmidhi": m = re.search(r" (?:قال )?(?:و)?هذا حديث (?:حسن|غريب|صحيح|لا )", x[60:])
            if m: w = x[:60 + m.start()].split()
            if len(w) < MIN_WORDS: continue
            i = len(H); H.append((b, r[0], w))
            for s in {tuple(w[j:j + 3]) for j in range(len(w) - 2)}: inv[s].append(i)
    stat = Counter(); R = defaultdict(lambda: defaultdict(list)); samples = []
    for it in [x for f in (targhib, jami, sahihah) for x in f(d)]:
        k, n, text, g, src, ex = it
        stat[k, "entries"] += 1
        q = words(text)
        if len(q) < MIN_WORDS: stat[k, "short"] += 1; continue
        if not src: stat[k, "no book of ours named"] += 1; continue
        stat[k, "names a book of ours"] += 1
        c = Counter()
        for s in {tuple(q[j:j + 3]) for j in range(len(q) - 2)}:
            L = inv.get(s, ())
            if len(L) < 1500: c.update(L)
        hit = False; best = defaultdict(list)
        for i, _ in c.most_common(60):
            b, no, w = H[i]
            if b not in src: continue
            a, dense, lo, hi = ratio(q, w)
            rest = len(w) - hi          # words of the hadith after his text ends
            before = [x for x in w[max(0, lo - 60):lo]]
            if a < (0.93 if len(q) < 10 else 0.86) or dense < 0.86: continue
            if rest > max(4, 0.2 * len(q)): stat[k, "left out: the hadith says more"] += 1; continue
            if ex:
                tail = [x for x in w[max(0, lo - 14):lo] if x not in STOP]
                if not tail or not any(x in ex[1] for x in tail[-3:]): continue
            elif not who_ok(src[b], w[:lo] or w[:20], None): stat[k, "left out: another Companion"] += 1; continue
            # a story before his text: only a chain may stand there
            ch = [j for j in range(lo) if w[j] in CHAIN]
            if lo - (ch[-1] if ch else 0) > 16: stat[k, "left out: a story comes first"] += 1; continue
            best[b].append((a * dense, no, lo))
        for b, L in best.items():
            top = max(L)[0]
            for s, no, lo in L:
                if s < top - 0.12: continue
                R[b][no].append((k, n, g if k < 2 else ex[0], round(s, 3))); hit = True
                samples.append((k, n, b, no, round(s, 3)))
        stat[k, "matched"] += hit
    for kk in sorted(stat, key=str): print(kk, stat[kk])
    os.makedirs(OUT, exist_ok=True); tot = 0
    for b in BOOKS:
        G, o = [], {}
        for no in sorted(R[b]):
            one = {}
            for k, n, g, s in R[b][no]: one.setdefault(k, []).append((s, n, g))
            L = []
            for k in sorted(one):
                for s, n, g in sorted(one[k], key=lambda x: (-x[0], x[1]))[:2]:
                    if k < 2:
                        if g not in G: G.append(g)
                        L.append([k, n, G.index(g)])
                    else: L.append([k, n, g])
            o["%g" % no] = L
        tot += len(o); print(b, len(o), "of", len(C[b]), G)
        json.dump({"g": G, "h": o}, open(os.path.join(OUT, b + ".json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("hadith with a number:", tot)
    if "--report" in sys.argv: json.dump(samples, open(os.path.join(d, "samples.json"), "w"))


if __name__ == "__main__": main()
