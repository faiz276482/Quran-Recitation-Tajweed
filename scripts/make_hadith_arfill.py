#!/usr/bin/env python3
"""Fill hadith whose Arabic text is EMPTY in hadith-api from the same collection in AhmedBaset/hadith-json (text from Sunnah.com).
Writes static/data/hadith-ar/<book>.json = {"<hadith number>": "<Arabic>"}; the app (hArF / hSection) puts it into entries whose Arabic is empty.
Only Arabic is copied, by program, and only when the match is certain:
  1. our entry's (reference.book, reference.hadith) = (chapterId, position inside the chapter) in hadith-json. That rule was checked on every
     entry that has text in both (99.9 % identical Arabic; the few exceptions are in other chapters, so are never filled), and
  2. the candidate is not already the text of another hadith-api entry, and lies between the neighbours' positions.
  3. rule 2 (no reference): exactly as many free hadith-json entries as empty ones lie between two matched neighbours (checked by hand against the dataset Urdu for the 6 Muslim entries it fills). Muslim 1–92 is excluded: there position matching was off by one.
Usage: python3 scripts/make_hadith_arfill.py [cache_dir]   (downloads ara-<book>.json from hadith-api and the hadith-json files into cache_dir)"""
import json, os, re, sys, collections, unicodedata, urllib.request

BOOKS = {"abudawud": "the_9_books", "ibnmajah": "the_9_books", "bukhari": "the_9_books", "muslim": "the_9_books",
         "nasai": "the_9_books", "tirmidhi": "the_9_books", "malik": "the_9_books"}
HA = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-%s.json"
AM = "https://raw.githubusercontent.com/AhmedBaset/hadith-json/main/db/by_book/%s/%s.json"
K = 40

def norm(s):
    s = unicodedata.normalize("NFKD", s or "")
    s = re.sub(r"[ً-ٰٟۖ-ۭـ‏‎]", "", s)
    s = s.replace("أ", "ا").replace("إ", "ا").replace("آ", "ا").replace("ى", "ي").replace("ة", "ه")
    return re.sub(r"[^\w]", "", s)

def get(url, f):
    if not os.path.exists(f):
        open(f, "wb").write(urllib.request.urlopen(url, timeout=180).read())
    return json.load(open(f, encoding="utf-8"))

def find(ours, am, first=0):
    idx = collections.defaultdict(list)
    for x in am:
        n = norm(x["arabic"])
        if len(n) >= K: idx[n[:K]].append(x)
    mp = {}
    for x in ours:
        n = norm(x.get("text") or "")
        c = idx.get(n[:K]) if len(n) >= K else None
        if not c: continue
        if len(c) > 1:
            c = [y for y in c if norm(y["arabic"])[:200] == n[:200]] or c
            if len(c) > 1: continue
        mp[x["hadithnumber"]] = c[0]
    pos = {id(x): i for i, x in enumerate(am)}
    used = {id(y) for y in mp.values()}
    apos = {i: pos[id(mp[x["hadithnumber"]])] for i, x in enumerate(ours) if x["hadithnumber"] in mp}
    ch = collections.defaultdict(list)
    for x in am: ch[int(x["chapterId"])].append(x)
    prev = lambda i: next((apos[k] for k in range(i - 1, -1, -1) if k in apos), None)
    nxt = lambda j: next((apos[k] for k in range(j, len(ours)) if k in apos), None)
    res = {}
    empty = lambda x: not (x.get("text") or "").strip()
    for i, x in enumerate(ours):                       # rule 1: by reference
        if not empty(x): continue
        r = x.get("reference") or {}
        if not r.get("book"): continue                  # book 0 = Muslim's introduction etc.: the rule does not hold there
        lst = ch.get(r["book"], []); h = r.get("hadith") or 0
        if not (1 <= h <= len(lst)): continue
        c = lst[h - 1]
        pa, na = prev(i), nxt(i + 1)
        if id(c) in used or not norm(c["arabic"]) or pa is None or na is None or not (pa < pos[id(c)] < na): continue
        res[x["hadithnumber"]] = c["arabic"]
    i = 0
    while i < len(ours):                               # rule 2: no reference, but exactly as many free hadith-json entries as empty ones between two matched neighbours
        if not empty(ours[i]) or ours[i]["hadithnumber"] < first: i += 1; continue
        j = i
        while j < len(ours) and empty(ours[j]): j += 1
        pa, na = prev(i), nxt(j)
        if pa is not None and na is not None:
            c = list(range(pa + 1, na))
            if len(c) == j - i and all(norm(am[q]["arabic"]) for q in c):
                for k, q in zip(range(i, j), c): res.setdefault(ours[k]["hadithnumber"], am[q]["arabic"])
        i = j
    return res

def main(cache):
    os.makedirs(cache, exist_ok=True)
    sys.path.insert(0, os.path.dirname(__file__))
    from jsonfmt import pretty
    out = os.path.join(os.path.dirname(__file__), "..", "static", "data", "hadith-ar")
    os.makedirs(out, exist_ok=True)
    for b, grp in sorted(BOOKS.items(), key=lambda kv: kv[0]):
        ours = get(HA % b, os.path.join(cache, "ara-%s.json" % b))["hadiths"]
        am = get(AM % (grp, b), os.path.join(cache, "am-%s.json" % b))["hadiths"]
        empty = sum(1 for x in ours if not (x.get("text") or "").strip())
        res = find(ours, am, 93 if b == "muslim" else 0)   # Muslim 1-92 (introduction) is not in hadith-json: position matching was off by one there
        if b == "muslim":                               # Muslim entries with reference 0/0 are left out of hadith-api's chapter files, so the app never shows them
            keep = {x["hadithnumber"] for x in ours if (x.get("reference") or {}).get("book")}
            res = {k: v for k, v in res.items() if k in keep}
        res = dict(sorted(res.items(), key=lambda kv: float(kv[0])))
        if res: open(os.path.join(out, b + ".json"), "w", encoding="utf-8").write(pretty({str(k): v for k, v in res.items()}) + "\n")
        print(b, "empty", empty, "filled", len(res))

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "/tmp/hadith-arfill-cache")
