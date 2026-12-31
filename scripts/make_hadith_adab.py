#!/usr/bin/env python3
"""al-Adab al-Mufrad (Imam al-Bukhārī) for the hadith library: static/data/hadith-lib/adab.json, by program only (no Arabic is typed here
except the grading words that are looked for).
Source: OpenITI corpus, text 0256Bukhari.AdabMufrad.Shamela0012991-ara1 (CC BY-NC-SA 4.0): the whole Arabic text without vowel marks, numbered
as in Muḥammad Fuʾād ʿAbd al-Bāqī's edition (the numbers people cite), with al-Albānī's grade printed after every hadith.
Output {"src":…,"babs":[chapter headings],"h":[[number, bab index, text, [[grade key, his words, 1 if it covers only a part], …]], …]}
  number     341.2 = the second report the edition prints under 341
  grade key  the wording the app's hCat() knows (Sahih, Hasan Lighairihi, Daif Isnaad Mauquf …), worked out from his words by the rules in key()
Changed in the text: line and page marks of the corpus, "[البحر …]" (the editor's name of a poem's metre), a stray "قال:" left by a page break
after 12 and 13, and "000" (the corpus's sign for the dots of an ellipsis) back to "…". Nothing else.
Check: --check <aladab_almufrad.json of AhmedBaset/hadith-json> compares every hadith with that second copy (only compared, nothing is taken from it).
Usage: python3 scripts/make_hadith_adab.py [cache dir] [--check file]"""
import collections, json, os, re, sys, urllib.request

URL = "https://raw.githubusercontent.com/OpenITI/0275AH/master/data/0256Bukhari/0256Bukhari.AdabMufrad/0256Bukhari.AdabMufrad.Shamela0012991-ara1"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "static", "data", "hadith-lib", "adab.json")
GRADE = re.compile(r"^\(?(في الرواية|في قول أبي الزبير|صحيح|حسن|ضعيف|شاذ|منكر|أثر ضعيف|موقوف رجاله)")
PART = re.compile(r"إلا|دون|بهذا التمام|بهذا اللفظ|بهذا السياق|لكن|جملة|الجملة|بذكر|بلفظ|في الرواية|في قول|والمرفوع منه|والمحفوظ")


def key(w):
    """al-Albānī's words → (key for hCat, 1 when the grade is about a part of the hadith only)"""
    q = (" Isnaad" if "الإسناد" in w else "") + (" Mauquf" if re.search("موقوف", w) else "") + (" Maqtu" if re.search("مقطوع", w) else "")
    m = re.search(r"صحيح|حسن|ضعيف|شاذ|منكر", w)
    if w.startswith("موقوف") or not m:
        return "Mauquf", 0            # "mawqūf, its narrators are trustworthy": he gives no ṣaḥīḥ / ḥasan / ḍaʿīf
    k = {"صحيح": "Sahih", "حسن": "Hasan", "ضعيف": "Daif", "شاذ": "Shadh", "منكر": "Munkar"}[m[0]]
    if re.match(r"حسن صحيح", w): k = "Hasan Sahih"
    if re.match(r"ضعيف جدا", w): k = "Very Daif"
    if re.match(r"(صحيح|حسن) لغي?ره", w): k += " Lighairihi"
    return k + q, 1 if PART.search(w) else 0


def parse(raw):
    t = raw.split("#META#Header#End#")[1]
    t = re.sub(r"\n~~", " ", t)
    t = re.sub(r"\s?ms\d+", "", t)
    t = re.sub(r"PageV\d+P\d+", "", t)
    H, bab, mode = [], "", ""
    for l in t.split("\n"):
        l = l.strip()
        if not l or l == "#": continue
        if l.startswith("### "):
            h = re.sub(r"^### \|+\s*", "", l + " ").strip()
            m = re.match(r"(\d+)\s*-\s*(.*)$", h)
            if m: H.append({"n": int(m[1]), "t": [m[2]] if m[2] else [], "g": [], "bab": bab}); mode = "t"
            elif "الشيخ الألباني" in h: mode = "g"
            elif not h or h.startswith("[ص:"): mode = "t" if mode == "g" else mode
            else: bab = h; mode = "b"
            continue
        x = re.sub(r"^#\s*", "", l).strip()
        if not x: continue
        if mode == "b": bab += " " + x; continue
        assert H, x
        m = re.match(r'^"?\s*(\d+) - (.*)$', x)
        if m: H.append({"n": int(m[1]), "t": [m[2]], "g": [], "bab": bab}); mode = "t"          # 895 stands inside 894 in the corpus
        elif GRADE.match(x) and "«" not in x and len(x) < 120 and (mode == "g" or H[-1]["g"]): H[-1]["g"].append(x); mode = "t"
        elif x.startswith("باب ") and x == bab: pass                                         # a heading printed twice (167)
        elif re.fullmatch(r"\[البحر [^\]]*\]", x): pass
        else: assert mode != "g", (H[-1]["n"], x); H[-1]["t"].append(x)
    for h in H:
        if h["t"][-1] == "قال:" and h["n"] in (12, 13): h["t"].pop()
        h["t"] = re.sub(r" ?\b000\b", "…", "\n".join(h["t"]))
    return H


def main():
    a = [x for x in sys.argv[1:]]
    chk = a.pop(a.index("--check") + 1) if "--check" in a else None
    if chk: a.remove("--check")
    f = os.path.join(a[0] if a else "/tmp", "openiti-adab.txt")
    if not os.path.exists(f): open(f, "wb").write(urllib.request.urlopen(URL, timeout=120).read())
    H = parse(open(f, encoding="utf-8").read())
    seen, babs, out = collections.Counter(), [], []
    for h in H:
        seen[h["n"]] += 1
        n = h["n"] if seen[h["n"]] == 1 else round(h["n"] + seen[h["n"]] / 10, 1)
        if not babs or babs[-1] != h["bab"]: babs.append(h["bab"])
        g = []
        for w in h["g"]:
            if w not in [x[1] for x in g]: g.append([key(w)[0], w, key(w)[1]])
        assert g and h["t"].strip() and not re.search(r"[A-Za-z#~|]|الشيخ الألباني", h["t"]), n
        out.append([n, len(babs) - 1, h["t"], g])
    assert sorted({int(x[0]) for x in out}) == list(range(1, 1323)) and [x[0] for x in out] == sorted(x[0] for x in out)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump({"src": "OpenITI 0256Bukhari.AdabMufrad.Shamela0012991-ara1, CC BY-NC-SA 4.0", "babs": babs, "h": out}, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(len(out), "reports,", len(babs), "chapters,", os.path.getsize(OUT), "bytes")
    c = collections.Counter((x[3][0][0], x[3][0][2]) for x in out)
    print(c.most_common())
    for x in sorted({(w[0], w[2], w[1]) for r in out for w in r[3]}): print("  ", x)
    if chk: check(out, chk)


def check(out, chk):
    nm = lambda s: re.sub(r"[^\u0621-\u064a ]", " ", re.sub(r"[\u064b-\u065f\u0670\u0640\u200c-\u200f]", "", s).translate(str.maketrans("ىأإآةؤئ", "يااا" + "هوي")).replace("ء", "")).split()
    J = json.load(open(chk, encoding="utf-8"))["hadiths"]
    A, B = [collections.Counter(nm(x[2])) for x in out], [collections.Counter(nm(x["arabic"])) for x in J]
    n, m = len(A), len(B)
    S, best = {}, [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if abs(i - j) < 40:
                a, b = A[i - 1], B[j - 1]; S[i, j] = 2 * sum((a & b).values()) / (sum(a.values()) + sum(b.values()))
            best[i][j] = max(best[i - 1][j], best[i][j - 1], best[i - 1][j - 1] + S.get((i, j), 0) ** 2)
    i, j, al = n, m, []
    while i and j:
        s = S.get((i, j), 0)
        if s and abs(best[i][j] - best[i - 1][j - 1] - s * s) < 1e-9: al.append((i - 1, j - 1, s)); i -= 1; j -= 1
        elif best[i][j] == best[i - 1][j]: i -= 1
        else: j -= 1
    print(f"second copy: {m} entries, {len(al)} found here in the same order, {sum(s >= .95 for *_, s in al)} share at least 95 % of their words, {sum(s < .8 for *_, s in al)} less than 80 % (it leaves out second chains)")
    r = collections.defaultdict(list)
    for i, j, s in al: r[J[j]["chapterId"]].append(int(out[i][0]))
    print([[c, min(v), max(v)] for c, v in sorted(r.items())])


if __name__ == "__main__": main()
