#!/usr/bin/env python3
"""at-Targhīb wa-t-Tarhīb (al-Mundhirī, d. 656 AH) for the hadith library: static/data/hadith-lib/mundhiri.json, by program only.

    python3 scripts/make_hadith_mundhiri.py <cache dir> [--grades <folder with al-Albānī's volumes>]

Text: OpenITI corpus, 0656IbnCabdQawiMundhiri.TarghibWaTarhib.Shamela0006847-ara1 (CC BY-NC-SA 4.0): al-Mundhirī's whole book without vowel marks,
numbered as in the Dār al-Kutub al-ʿIlmiyyah edition. Nothing of al-Albānī's stands in it.
Grades: al-Albānī went through this very book and divided it into a Ṣaḥīḥ and a Ḍaʿīf volume. Those are rights-reserved: their text is read only on the
machine that runs this, to find which hadith is which (wording in order AND the same Companion), and what is kept is his NUMBER and his grade in a word
or three. Never write his text or notes from here, never commit the folder. Without --grades the grades of the present file are kept.

Output {"src", "books": [[title, first number]…], "babs": [chapter headings], "h": [[number, bab, text, [[grade key, his words, 1 if parts have other grades, volume, his number]], sources]]}
  number   553.2 = a second report the edition prints under 553
  text     the hadith; sources = al-Mundhirī's words after it (who relates it, what a rare word means), one line each
  volume   0 Ṣaḥīḥ at-Targhīb, 1 Ḍaʿīf at-Targhīb (then also the page at shamela.ws/book/179/)
"""
import collections, json, os, re, sys, urllib.request
from difflib import SequenceMatcher

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
URL = "https://raw.githubusercontent.com/OpenITI/0675AH/master/data/0656IbnCabdQawiMundhiri/0656IbnCabdQawiMundhiri.TarghibWaTarhib/0656IbnCabdQawiMundhiri.TarghibWaTarhib.Shamela0006847-ara1"
OUT = os.path.join(ROOT, "static", "data", "hadith-lib", "mundhiri.json")
TITLE = re.compile(r"^(?:و?(?:ال)?تر(?:غيب|هيب) |كتاب |فصل|باب )")
START = re.compile(r"^(?:و?عن|و?روي|و?روى|و?رواه|و?في|وفيه|وعنه|وعنها|وخرج|و?أخرج|و?تقدم|و?قد |ولأبي|وله|و?قال|وسئل|وقرأ|و?ذكر|و?حكي|وزاد|و?حديث|و?زاد|و?أن|و?كان)")
SAYS = re.compile(r"(?:^|\s)(?:وعن|عن|وروي عن|روي عن|قال|وروى|وفي رواية)\s")
SRC = re.compile(r"^(?:و?رواه|و?رواهما|و?رووه|و?أخرجه|و?خرجه|و?ذكره رزين|الحديث رواه|و?إسناد|حديث حسن|قال الحافظ|قال المملي|قال الترمذي|قال الحاكم|قال البيهقي|قال الطبراني|قال البزار|وقال الترمذي|وقال الحاكم|و?قوله |لفظ |ولفظه|واللفظ|وتقدم|وفي إسناده|انتهى$)")
MAX = 5766


def raw_blocks(t):
    t = t.split("#META#Header#End#")[1]
    t = re.sub(r"\n~~", " ", t); t = re.sub(r"\s?ms\d+", "", t); t = re.sub(r"PageV\d+P\d+", "", t)
    B = []
    for l in t.split("\n"):
        if l.startswith("###"):
            h = re.sub(r"\s+", " ", re.sub(r"^#+ \|+\s*", "", l)).strip()
            m = re.match(r"(\d+)\s*-\s*(.*)$", h)
            if m: n = int(m[1]); B.append([n if n <= MAX else int(m[1][:4]), [m[2]] if m[2] else []])
            else: B.append(["T", [h]])
        elif l.startswith("#"):
            p = re.sub(r"\s+", " ", l[1:]).strip()
            if p: B[-1][1].append(p) if B else None
    return B


def lost(B):
    """a number the corpus left in the middle of a line ("… ثقات 69 وعن عبد الله …" inside 68) begins its hadith again"""
    have = {b[0] for b in B}; out = []
    for n, P in B:
        cur = [n, []]; out.append(cur); last = n
        for p in P:
            while isinstance(last, int):
                m = next((m for m in re.finditer(r"(?:(?<=\s)|^)(\d{2,4})(?=\s|$)", p) if int(m[1]) == last + 1 and last + 1 not in have), None)
                if not m: break
                if p[:m.start()].strip(): cur[1].append(p[:m.start()].strip())
                last += 1; cur = [last, []]; out.append(cur); p = p[m.end():].strip()
            if p: cur[1].append(p)
    return [b for b in out if b[1] or b[0] == "T"]


def parse(raw):
    H, books, bab, book = [], [], "", ""
    babs = []

    def title(s):
        nonlocal bab, book
        s = s.strip()
        m = re.match(r"(كتاب .+?) (?=(?:الترغيب|الترهيب) )(.+)$", s)
        if m or s.startswith("كتاب "): book = m[1] if m else s; books.append([book, None]); s = m[2] if m else s
        bab = s; babs.append(s)

    def more():
        """a heading that runs on: its next lines, and the words that stand before the first "عن" of the hadith"""
        nonlocal bab
        m = re.match(r"(.+?) 1 (عن .+)$", bab)
        if m: bab = babs[-1] = m[1]; P.insert(0, m[2])
        m = re.match(r"(.+?) ((?:قال الحافظ|قال المملي|وقد تقدم|فسألته) .+)$", bab)          # his remark, or the text, printed on the heading's line
        if m: bab = babs[-1] = m[1]; P.insert(0, m[2]); return
        while P and not SAYS.search(P[0]) and len(P[0].split()) < 14: bab = babs[-1] = bab + " " + P.pop(0)
        if P and not START.match(P[0]):
            m = re.match(r"((?:\S+ ){1,14}?)(?:1 )?((?:عن|روي عن) .+)$", P[0])
            if m and "الله" not in m[2]: bab = babs[-1] = bab + " " + P.pop(0)
            elif m: bab = babs[-1] = bab + " " + m[1].strip(); P[0] = m[2]

    title("الترغيب في الإخلاص والصدق والنية الصالحة")
    first = True
    for n, P in lost(raw_blocks(raw)):
        P = list(P)
        if n == "T":
            if first: first = False; P = P[1:]
            else:
                s = P.pop(0); m = re.match(r"(فصل)\s+(وعن .+)$", s)
                title("فصل" if m else s)
                if m: P.insert(0, m[2])
            more()
            if P: H.append({"n": None, "p": P, "bab": len(babs) - 1, "book": book})
            continue
        if P and TITLE.match(P[0]):
            title(P.pop(0))
            more()
            if P: H.append({"n": None, "p": P, "bab": len(babs) - 1, "book": book})
            continue
        if n is None or (P and not START.match(P[0]) and H and H[-1]["n"] == n): H[-1]["p"] += P; continue
        # a hadith; a heading of the next chapter can stand at its end
        nxt = None
        for i in range(len(P) - 1, 0, -1):
            if re.match(r"^(?:ال)?تر(?:غيب|هيب) \S+", P[i]) and len(P[i].split()) < 40: nxt = " ".join(P[i:]); P = P[:i]
        if P: H.append({"n": n, "p": P, "bab": len(babs) - 1, "book": book})
        if nxt: title(nxt)
    # the first number holds eight hadith in the corpus (the marks were lost): cut where "وعن" follows the sources
    X = []
    for h in H:
        cut = [0]
        for i in range(1, len(h["p"])):
            if re.match(r"(?:وعن|وروي عن) ", h["p"][i]) and any(SRC.match(q) for q in h["p"][cut[-1]:i]): cut.append(i)
        for a, b in zip(cut, cut[1:] + [None]): X.append({**h, "p": h["p"][a:b], "n": h["n"] if a == 0 else None})
    Y = []
    for h in X:                      # a line without number that does not begin like a report goes on with the one before
        if h["n"] is None and Y and re.match(r"رواه |فسألته ", h["p"][0]): Y[-1]["p"] += h["p"]
        elif h["n"] is None and Y and not re.match(START.pattern.replace("|و?رواه", ""), h["p"][0]) and Y[-1]["bab"] == h["bab"]: Y[-1]["p"] += h["p"]
        else: Y.append(h)
    X = Y
    # numbers: a lost one is given back when the count around it leaves exactly that place
    i = 0
    while i < len(X):
        if X[i]["n"] is None:
            j = i
            while j < len(X) and X[j]["n"] is None: j += 1
            lo = int(X[i - 1]["n"]) if i else 0; hi = int(X[j]["n"]) if j < len(X) else MAX + 1
            for k in range(i, j): X[k]["n"] = lo + 1 + (k - i) if hi - lo - 1 >= j - i else round(int(lo) + (k - i + 2) / 10, 1)
            i = j
        i += 1
    seen = set()
    for a, h in enumerate(X):
        n = h["n"]; last = X[a - 1]["n"] if a else 0
        if n in seen or n < last: n = round(int(last) + (round(last % 1, 1) or 0.1) + 0.1, 1)
        h["n"] = int(n) if n == int(n) else n; seen.add(h["n"])
    for h in X:
        k = next((i for i, p in enumerate(h["p"]) if i and SRC.match(p)), len(h["p"]))
        t, s = h["p"][:k], h["p"][k:]
        m = re.match(r"(.{25,}?)\s((?:الحديث )?رواه (?:البخاري|مسلم|أحمد|أبو |الترمذي|النسائي|ابن |الطبراني|البزار|البيهقي|الحاكم|مالك|الأصبهاني).*)$", t[-1])
        if m and not s: t[-1] = m[1]; s = [m[2]]
        h["t"], h["s"] = "\n".join(t), "\n".join(s)
    return X, babs, books


# ── al-Albānī's number and grade ───────────────────────────────────────────────────────────────────────────────────
def gkey(g):
    w = g.split()
    if g.startswith("ضعيف جدا"): return "Very Daif"
    if "موضوع" in g: return "Mawdu"
    k = {"صحيح": "Sahih", "حسن": "Hasan", "ضعيف": "Daif", "منكر": "Munkar", "شاذ": "Shadh"}.get(w[0])
    if not k: k = "Daif" if "ضعيف" in g else "Munkar" if "منكر" in g else "Maqtu" if g == "مقطوع" else None
    if not k: return None
    if g.startswith("حسن صحيح"): k = "Hasan Sahih"
    if "لغيره" in g: k += " Lighairihi"
    if "موقوف" in g: k += " Mauquf"
    if "مقطوع" in g: k += " Maqtu"
    return k


PT = {}   # (volume, number) -> his grades, when he gives more than one
PG = {}   # (volume, number) -> page at shamela.ws


def grades(X, d):
    import make_hadith_albani as A
    dig = A.DIG; W = []; inv = collections.defaultdict(list)
    for i, h in enumerate(X):
        w = A.words(h["t"] + " " + h["s"]); W.append(w)
        for s in {tuple(w[j:j + 3]) for j in range(len(w) - 2)}: inv[s].append(i)
    st = collections.Counter(); C = []; Q = {}; PG.clear()
    for v, f in ((0, "targhib"), (1, "daif")):
        t, at = A.pages(d, f)
        m = list(re.finditer(r"(?:^|\n)\s*([٠-٩]+)\s*-\s*\(([٠-٩]+)\)\s*\[([^\]]+)\]", t)); last = 0
        for a, b in zip(m, m[1:] + [None]):
            n = int(a[1].translate(dig))
            if not last - 3 <= n <= last + 15: continue
            last = n; g = re.sub(r"\s+", " ", A.E.MK.sub("", a[3])).strip().replace("صعيف", "ضعيف"); st[v, "entries"] += 1
            if not gkey(g): st[v, "no plain grade: " + g[:30]] += 1; continue
            # he can grade one sentence apart, in brackets inside the hadith: then the grade is not for every word
            s = t[a.end():b.start() if b else len(t)]
            q = [re.sub(r"\s+", " ", A.E.MK.sub("", x)).strip() for x in re.findall(r"\[((?:صحيح|حسن|ضعيف|منكر|موضوع|شاذ)(?: (?:جدا|لغيره|صحيح|موقوف|مرسل|مقطوع|جداً))*)\]", A.E.MK.sub("", s))]
            for x in q:
                if x not in PT.get((v, n), [g]): PT.setdefault((v, n), [g]).append(x)
            q = A.words(s[:6000])
            Q[v, n] = (q, g); PG[v, n] = [x for o, x in at if o <= a.start(1)][-1]
            c = collections.Counter()
            for s in {tuple(q[j:j + 3]) for j in range(len(q) - 2)}:
                L = inv.get(s, ())
                if len(L) < 400: c.update(L)
            for i, k in c.most_common(12):
                w = W[i]; n1, n2 = min(len(q), 400), min(len(w), 400)
                r = SequenceMatcher(None, q[:400], w[:400], autojunk=False).ratio()
                # the opening (Companion, first words) must agree as well
                o = SequenceMatcher(None, [x for x in q[:16] if x != "وعن"], [x for x in w[:16] if x != "وعن"], autojunk=False).ratio()
                C.append((r, o, v, n, g, i))
    C.sort(key=lambda x: -(x[0] + 0.3 * x[1])); usedH, usedA = {}, set()
    for r, o, v, n, g, i in C:
        if i in usedH or (v, n) in usedA: continue
        if r < 0.72 or o < 0.55: continue
        usedH[i] = (v, n, g, r); usedA.add((v, n))
    # both books follow the same order: a number far away from its neighbours is a wrong match
    for v in (0, 1):
        L = [(i, usedH[i][1]) for i in sorted(usedH) if usedH[i][0] == v]
        for a in range(len(L)):
            nb = [x[1] for x in L[max(0, a - 6):a + 7]]; med = sorted(nb)[len(nb) // 2]
            if abs(L[a][1] - med) > 60: del usedH[L[a][0]]; st[v, "left out: far from its place"] += 1
    # second look: what is still open, only against his numbers that stand between those of the neighbours
    usedA = {x[:2] for x in usedH.values()}
    for i in range(len(X)):
        if i in usedH: continue
        T = []
        for v in (0, 1):
            lo = next((usedH[j][1] for j in range(i - 1, -1, -1) if j in usedH and usedH[j][0] == v), 0)
            hi = next((usedH[j][1] for j in range(i + 1, len(X)) if j in usedH and usedH[j][0] == v), 9999)
            for n in range(lo + 1, min(hi, lo + 12)):
                if (v, n) not in Q or (v, n) in usedA: continue
                q, g = Q[v, n]; w = A.words(X[i]["t"])
                k = max(6, min(len(q), len(w), 60)); a, b = [x for x in q[:k + 6]], w[:k]
                got = sum(z.size for z in SequenceMatcher(None, b, a, autojunk=False).get_matching_blocks() if z.size > 1) / len(b)
                T.append((got, v, n, g))
        T.sort(key=lambda x: -x[0])
        if T and T[0][0] >= 0.7 and (len(T) == 1 or T[1][0] < T[0][0] - 0.2):
            usedH[i] = (T[0][1], T[0][2], T[0][3], -T[0][0]); usedA.add(T[0][1:3]); st[T[0][1], "given at the second look"] += 1
    for v in (0, 1): st[v, "given"] = sum(1 for x in usedH.values() if x[0] == v)
    for k in sorted(st, key=str): print("  ", k, st[k])
    print("   more than one grade:", sum(1 for x in usedH.values() if x[:2] in PT))
    return usedH


def main():
    c = sys.argv[1]; f = os.path.join(c, "openiti-mundhiri.txt")
    if not os.path.exists(f): open(f, "wb").write(urllib.request.urlopen(URL, timeout=200).read())
    X, babs, books = parse(open(f, encoding="utf-8").read())
    if "--grades" in sys.argv: G = {str(X[i]["n"]): [[gkey(g), "، ".join(PT.get((v, n), [g])), 1 if (v, n) in PT else 0, v, n] + ([PG[v, n]] if v else [])] for i, (v, n, g, r) in grades(X, sys.argv[sys.argv.index("--grades") + 1]).items()}
    else: G = {str(h[0]): h[3] for h in json.load(open(OUT, encoding="utf-8"))["h"]}
    out = [[h["n"], h["bab"], h["t"], G.get(str(h["n"]), []), h["s"]] for h in X]
    assert [x[0] for x in out] == sorted(x[0] for x in out) and len({x[0] for x in out}) == len(out)
    B = [["", 1]] + [[b, next((h["n"] for h in X if h["book"] == b), None)] for b in dict.fromkeys(x[0] for x in books)]
    for x in out: assert x[2].strip() and not re.search(r"[A-Za-z#~|]", x[2] + x[4]), x
    json.dump({"src": "OpenITI 0656IbnCabdQawiMundhiri.TarghibWaTarhib.Shamela0006847-ara1, CC BY-NC-SA 4.0", "books": B, "babs": babs, "h": out}, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(len(out), "reports,", len(babs), "chapters,", len(B), "books,", os.path.getsize(OUT), "bytes; missing", sorted(set(range(1, MAX + 1)) - {int(x[0]) for x in out}))
    print("graded", sum(1 for x in out if x[3]), collections.Counter(x[3][0][0] if x[3] else "-" for x in out).most_common())
    print("words: text", sum(len(x[2].split()) for x in out), "sources", sum(len(x[4].split()) for x in out))


if __name__ == "__main__": main()
