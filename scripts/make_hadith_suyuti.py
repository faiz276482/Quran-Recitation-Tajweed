#!/usr/bin/env python3
"""al-Jāmiʿ aṣ-Ṣaghīr with its additions (as-Suyūṭī, d. 911 AH) for the hadith library: static/data/hadith-lib/suyuti.json, by program only.

    python3 scripts/make_hadith_suyuti.py <cache dir> [--grades <pages.jsonl>]

Text: OpenITI corpus, 0911Suyuti.FathKabir.JK009274-ara1 (CC BY-NC-SA 4.0): al-Fatḥ al-Kabīr, in which Yūsuf an-Nabhānī joined as-Suyūṭī's al-Jāmiʿ
aṣ-Ṣaghīr and his own additions to it, marked (ز), in the order of the alphabet. No vowel marks. Nothing of al-Albānī's stands in it.
The corpus broke 1,641 letters: the sign &#1648; (the small alif of هٰذا) became "صلى الله عليه وسلم" + a line break + "1648 ;" (the & was read as an honorific, the # as
a new line). The code is still there every time, so restore() puts the printed letter back; nothing is guessed, and what is left over stops the script.
Grades: --grades reads shamela.ws/book/21659 (one page per hadith; dataset AuthenticIlm/Shamela4_Full_DB, 5799__…/pages.jsonl), as-Suyūṭī's book with al-Albānī's verdict. His verdicts are read only on
the machine that runs this; what is kept is his NUMBER and his grade in a word or three. Never write his notes from here, never commit the pages.
Without --grades the grades of the present file are kept.

Output {"src", "babs": [chapter headings], "h": [[number, bab, text, [[grade key, his words, 0, volume, his number]], source line]]}
  number  4.2 = the second hadith the edition prints under 4      volume  0 Ṣaḥīḥ al-Jāmiʿ, 1 Ḍaʿīf al-Jāmiʿ (then also the page at shamela.ws/book/21659/)
  source line: as-Suyūṭī's letters for the books and the Companion; it begins with (ز) when the hadith is from his additions
"""
import collections, json, os, re, sys, urllib.request
from difflib import SequenceMatcher

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
URL = "https://raw.githubusercontent.com/OpenITI/0925AH/master/data/0911Suyuti/0911Suyuti.FathKabir/0911Suyuti.FathKabir.JK009274-ara1"
OUT = os.path.join(ROOT, "static", "data", "hadith-lib", "suyuti.json")
SAW = "صلى الله عليه وسلم"
DIG = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")


def restore(t):
    def one(m):
        c = chr(int(m[1])); before = t[m.start() - 1]
        return c + (" " if before == "ى" else "")          # ىٰ stands only at the end of a word: the space after it was lost with the code
    t = re.sub(r"\s*" + SAW + r"\s*#?\s*\|?\s*(1648|1649|1764) ; ?", one, t)
    assert ";" not in t and SAW not in t, "a broken sign is left"
    return t


def tidy(x):
    x = re.sub(r"\s+", " ", x).strip()
    x = re.sub(r"([(\[{]) +", r"\1", x); x = re.sub(r" +([)\]}.،؛؟:!])", r"\1", x)
    return x.strip()


def parse(t):
    t = t.split("#META#Header#End#")[1]
    t = re.sub(r"\n~~", " ", t); t = re.sub(r"\s?ms\d+", "", t); t = re.sub(r"\s?PageV\d+P\d+", "", t)
    t = restore(re.sub(r"[ \t]+", " ", t))
    babs, H = [], []
    for l in t.split("\n"):
        x = re.sub(r"^#\s*\|?\s*", "", l).strip(" |")
        x = re.sub(r"^\( 1 \) - .*?\| ", "", x)               # the hadith of the intention, printed as a motto before number 1
        if not x or re.search(r"تم الجزء|^\[ / با \]$", x): continue
        m = re.match(r"1? ?\( ?(حرف .*?) ?\) ?1?$", x)
        if m or re.match(r"(?:فصل|باب) ", x) and len(x) < 60: babs.append(m[1] if m else x); continue
        m = re.match(r"\( ?(\d+) ?\) ?(.*)", x); n, x = (int(m[1]), m[2]) if m else (None, x)
        H.append([n, len(babs) - 1, x])
    return H, babs


def split(x):
    """(text, source line): the text stands in double brackets, what follows is as-Suyūṭī's source line"""
    z = bool(re.match(r"[( ]*\( ز \)", x)) or "( ز ) ]" in x[:12]; x = re.sub(r"\( ز \) ?", "", x, count=1) if z else x
    pre = re.match(r"\[ (.*?) ?\] ", x); x = x[pre.end():] if pre else x
    m = re.match(r"\s*\( ?\(", x)
    if not m: return None
    d, end = 2, None
    for k in range(m.end(), len(x)):
        d += (x[k] == "(") - (x[k] == ")")
        if d == 0: end = k + 1; break
    # brackets that do not close: up to the first ") )", else up to the first bracket with his letters
    q = re.search(r"\) ?\)", x)
    if end is None or (q and re.match(r" ?\( ?[^()]{1,25}\) ?\)? ?(?:عن|\()", x[q.end():]) and q.end() < end):
        if q: end = q.end()
        else: s = re.search(r"\( (?:خ|م|ق|حم|د|ت|ن|ه|ك|طب|هب)[ )]", x); end = s.start() if s else len(x)
    t, r = x[m.end():end], x[end:]
    t = re.sub(r"\) ?\)$", "", t); r = re.sub(r"\( ?\(", "(", r); r = re.sub(r"\) ?\)", ")", r)
    r = re.sub(r"^[\s|.]+", "", (f"({pre[1]}) " if pre and pre[1].strip() else "") + r)
    return tidy(t), (("(ز) " if z else "") + tidy(r)).strip()


def book(raw):
    H, babs = parse(raw); X = []; seen = set(); st = collections.Counter()
    for n, b, x in H:
        if (n, x) in seen: st["printed twice in the corpus, kept once"] += 1; continue
        seen.add((n, x))
        # a second hadith inside the entry: after "|", or with the next number in brackets
        P = [y for y in re.split(r"\s*\|\s*(?=(?:\( ز \) ?)?\( ?\(.{6})", x) if y.strip()]
        for y in P:
            c = re.search(r"\( ?(%d) ?\) ?(?=(?:\( ز \) ?)?\( ?\()" % ((n or 0) + 1), y)
            if c: X += [[n, b, y[:c.start()]], [int(c[1]), b, y[c.end():]]]; st["next number inside the entry"] += 1; n = int(c[1])
            else: X.append([n, b, y])
    out, used = [], set()
    for n, b, x in X:
        q = split(x)
        if not q: out[-1][4] += "\n" + tidy(x); st["a remark, put to the entry before"] += 1; continue
        if any((o[2], o[4]) == q for o in out[-4:]): st["the same hadith again just after, kept once"] += 1; continue
        base = n if n is not None else int(out[-1][0]); k = base; i = 2
        while k in used: k = round(base + i / 10, 1); i += 1
        if k != base or n is None: st["second hadith under a number"] += 1
        if n is None and k == base: k = base
        used.add(k); out.append([k, b, q[0], [], q[1]])
    for k, v in st.items(): print("  ", k, v)
    return out, babs


# ── al-Albānī's number and grade ───────────────────────────────────────────────────────────────────────────────────
G1 = {"صحيح": "Sahih", "حسن": "Hasan", "ضعيف": "Daif", "ضعيف جدا": "Very Daif", "موضوع": "Mawdu"}


def verdicts(f):
    import make_hadith_albani as A
    st = collections.Counter(); R = []
    for l in open(f, encoding="utf-8"):
        j = json.loads(l); b = re.sub(r"<[^>]*>", "", j["body"] or "").replace("\r", "\n")
        a, _, v = b.partition("[حكم الألباني]"); L = [x for x in re.sub(r"^\s*[٠-٩]+\s*-", "", a).split("\n") if x.strip()]
        m = re.match(r"\s*\(([^)]*)\)\s*(?:و?انظر )?حديث رقم ?: ?([٠-٩]+)[ /٠-٩]*(?:في|فى) (صحيح|ضعيف) الجامع(.*)", v, re.S)
        g = re.sub(r"\s+", " ", A.E.MK.sub("", m[1])).strip() if m else ""
        if g not in G1: st["no plain verdict"] += 1; continue
        vol = 0 if m[3] == "صحيح" else 1; n = int(m[2].translate(DIG))
        if vol != (0 if g in ("صحيح", "حسن") else 1): st["grade and volume disagree: left out"] += 1; continue
        part = 1 if re.search(r"ما بين قو", m[4]) else 0
        other = re.search(r"قوسين[^.]{0,25}?(ضعيف جدا|ضعيف|صحيح|حسن|موضوع|منكر|شاذ)", A.E.MK.sub("", m[4])) if part else None
        w = g + ("، " + other[1] if other and other[1] != g else "")
        k = max((j for j, x in enumerate(L) if x.strip().startswith("(")), default=len(L))
        R.append((A.words(" ".join(L[:k]) if k else L[0]), A.words(re.sub(r"\([^)]*\)", " ", " ".join(L[k:]))), [G1[g], w, part, vol, n] + ([j["shamela_page_id"]] if vol else []))); st["read"] += 1
    for k in sorted(st): print("  ", k, st[k])
    return R


def grades(out, f):
    """the same wording and the same Companion; where one of the two is only nearly the same, the place in the book must fit too"""
    import make_hadith_albani as A
    R = verdicts(f); W = [A.words(x[2]) for x in out]; S = [A.words(re.sub(r"\([^)]*\)", " ", x[4])) for x in out]
    inv = collections.defaultdict(list); eq = collections.defaultdict(list)
    for i, w in enumerate(W):
        eq[" ".join(w)].append(i)
        for s in set(zip(w, w[1:])): inv[s].append(i)
    who = lambda a, b: 1 if a and a == b else len(set(a) & set(b) - {"عن", "بن", "ابن", "ابي"}) / max(1, min(len(set(a) - {"عن", "بن", "ابن", "ابي"}), len(set(b) - {"عن", "بن", "ابن", "ابي"})))
    C = []
    for r, (q, sr, g) in enumerate(R):
        c = collections.Counter({i: 999 for i in eq.get(" ".join(q), ())})
        for s in set(zip(q, q[1:])):
            L = inv.get(s, ())
            if len(L) < 300: c.update(L)
        for i, _ in c.most_common(8):
            a = 1.0 if q == W[i] else SequenceMatcher(None, q, W[i], autojunk=False).ratio() if len(q) > 8 else SequenceMatcher(None, "".join(q), "".join(W[i]), autojunk=False).ratio()
            if a >= 0.8: C.append((a + 0.25 * who(sr, S[i]), a, who(sr, S[i]), r, i))
    C.sort(key=lambda x: -x[0]); ur, ui, st = set(), {}, collections.Counter(); low = []
    for t, a, w, r, i in C:
        if r in ur or i in ui: continue
        if w < 0.5 and (a < 0.97 or len(R[r][0]) < 6): st["left out: another Companion"] += 1; continue
        ur.add(r); ui[i] = (r, a, w)
    L = sorted(ui); far = []
    for a, i in enumerate(L):
        nb = sorted(ui[j][0] for j in L[max(0, a - 8):a + 9]); med = nb[len(nb) // 2]
        if abs(ui[i][0] - med) > 250: far.append(i)
    for i in far:
        if ui[i][1] < 0.9 or ui[i][2] < 0.5 and ui[i][1] < 1: del ui[i]; st["left out: far from its place"] += 1
        else: st["far from its place, but the same words and Companion"] += 1
    st["graded"] = len(ui); st["same words exactly"] = sum(1 for x in ui.values() if x[1] == 1)
    for k in sorted(st): print("  ", k, st[k])
    return {str(out[i][0]): [R[r][2]] for i, (r, a, w) in ui.items()}, {str(out[i][0]): (r, a, w) for i, (r, a, w) in ui.items()}, R


if __name__ == "__main__":
    c = sys.argv[1]; f = os.path.join(c, "openiti-suyuti.txt")
    if not os.path.exists(f): open(f, "wb").write(urllib.request.urlopen(URL, timeout=200).read())
    out, babs = book(open(f, encoding="utf-8").read()); n = [x[0] for x in out]
    if "--grades" in sys.argv: G, how, R = grades(out, sys.argv[sys.argv.index("--grades") + 1])
    else: G = {str(h[0]): h[3] for h in json.load(open(OUT, encoding="utf-8"))["h"]}
    for x in out: x[3] = G.get(str(x[0]), []); x[2] = x[2].replace(" | ", " ").strip(" |"); x[4] = re.sub(r" ?\| ?", " ", x[4])
    assert n == sorted(n) and len(set(n)) == len(n)
    for x in out: assert x[2] and not re.search(r"[A-Za-z#~|;]", x[2] + x[4]) and SAW not in x[2], x
    json.dump({"src": "OpenITI 0911Suyuti.FathKabir.JK009274-ara1, CC BY-NC-SA 4.0", "babs": babs, "h": out}, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(len(out), "hadith,", len(babs), "chapters,", os.path.getsize(OUT), "bytes; missing", sorted(set(range(1, 14569)) - {int(a) for a in n}))
    print("graded", collections.Counter(x[3][0][0] if x[3] else "-" for x in out).most_common(), "words", sum(len(x[2].split()) for x in out))
    if "--report" in sys.argv: json.dump({"how": how, "R": [[" ".join(a), " ".join(b), g] for a, b, g in R]}, open(os.path.join(c, "how.json"), "w"), ensure_ascii=False)
