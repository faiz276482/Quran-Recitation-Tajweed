#!/usr/bin/env python3
"""The random sample of the scholars' page (scholar/): 300 AI-translated hadith that have no question yet, drawn by chance, and the numbers of the plan.
    python3 review/scholar-pdf/make_sample.py <folder with <book>.json = hadith-api's editions/ara-<book>.min.json>
Writes scholar/public/data/sample.json (questions F1-F300) and plan.json, and adds the sample to books.json. Once only: the answers belong to the numbers.
All Arabic comes from the data by program, none is typed here."""
import json, os, random, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", ".."); OUT = os.path.join(ROOT, "scholar/public/data/"); LIB = os.path.join(ROOT, "static/data/hadith-lib/")
if os.path.exists(OUT + "sample.json"): sys.exit("The sample exists already: scholars may have answered it.")
rd = lambda p: json.load(open(p, encoding="utf-8")); plain = lambda s: re.sub(r"[ \t]+", " ", re.sub(r"<[^>]*>", " ", s or "")).strip()
ROWS = [("suyuti", "al-Jāmiʿ aṣ-Ṣaghīr", "الجامع الصغیر", 122), ("mundhiri", "at-Targhīb wa-t-Tarhīb", "الترغیب والترہیب", 48), ("nasai", "Sunan an-Nasāʾī", "سنن نسائی", 30), ("adab", "al-Adab al-Mufrad", "الادب المفرد", 30),
        ("bukhari", "Ṣaḥīḥ al-Bukhārī", "صحیح بخاری", 30), ("malik", "Muwaṭṭaʾ Mālik", "موطا امام مالک", 30), ("tirmidhi", "Jāmiʿ at-Tirmidhī", "جامع ترمذی", 3), ("muslim", "Ṣaḥīḥ Muslim", "صحیح مسلم", 3),
        ("ibnmajah", "Sunan Ibn Mājah", "سنن ابن ماجہ", 3), ("abudawud", "Sunan Abī Dāwūd", "سنن ابی داود", 1)]  # how many of each: by size, but at least 30 from the six larger ones
assert sum(r[3] for r in ROWS) == 300
s = open(os.path.join(ROOT, "src/data/hadith-english-fixes.js"), encoding="utf-8").read(); EN = json.JSONDecoder().raw_decode(s[s.index("{", s.index("HB_ENFIX")):])[0]
books = rd(OUT + "books.json"); R = random.Random("scholars-sample-2027-01-01"); ALL, PLAN = [], []
for b, name, ur, want in ROWS:
    T = {}  # number -> Arabic, English, Urdu, note, grade, source line: only what the AI wrote
    if os.path.exists(LIB + b + "-tr.json"):
        for n, t in rd(LIB + b + "-tr.json").items(): T[n] = t
        rows = {str(r[0]): r for r in rd(LIB + b + ".json")["h"]}
        def one(n):
            r, t = rows[n], T[n]; g = r[3][0] if r[3] else None
            return dict(ar=r[2], en=t[0], ur=t[1], note=t[2] if len(t) > 2 else "", gr=f"al-Albānī: {g[0]} · {g[1]}" if g else "", src=r[4] if len(r) > 4 else "")
    else:
        U, E = rd(os.path.join(ROOT, "static/data/hadith-ai-ur", b + ".json")), EN.get(b, {}); T = dict.fromkeys([*U, *E]); rows = {str(h["hadithnumber"]): h for h in rd(os.path.join(sys.argv[1], b + ".json"))["hadiths"]}
        def one(n):
            u, e = U.get(n, []) + ["", ""], E.get(n, []) + ["", ""]
            return dict(ar=rows[n]["text"], en=e[0], ur=u[0], note=" / ".join(dict.fromkeys(re.sub(r"\s*\[A second AI.*?\]", "", x[1] or "") for x in (u, e) if x[1])), gr=" · ".join(f'{g["name"]}: {g["grade"]}' for g in rows[n].get("grades", [])[:3]))
    seen = {h["n"] for q in rd(OUT + b + ".json") for h in q["h"]} if os.path.exists(OUT + b + ".json") else set()
    free = [n for n in sorted(T, key=float) if n not in seen and plain(one(n)["ar"]) and plain(one(n)["ur"])]
    for n in R.sample(free, want): ALL.append((name, {k: plain(v) for k, v in {"n": n, **one(n)}.items() if plain(v)}))
    PLAN.append([name, ur, len(T), len(seen), want])
R.shuffle(ALL)  # mixed, so that the first 50 are a fair sample too
Q = [dict(i=f"F{i}", bk=name, en="Is the translation right? See the translator’s note, if there is one.", ur="کیا ترجمہ درست ہے؟ اگر مترجم کا نوٹ ہو تو اسے بھی دیکھیں۔", h=[h]) for i, (name, h) in enumerate(ALL, 1)]
w = lambda f, L: open(OUT + f, "w", encoding="utf-8").write("[" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in L) + "]")
w("sample.json", Q); w("plan.json", PLAN); w("books.json", books + [dict(id="sample", name="Random sample", ur="بے ترتیب نمونہ", h=300, qs=[[q["i"], q["h"][0]["n"]] for q in Q])])
print(*PLAN, sep="\n"); print("all", sum(p[2] for p in PLAN), "with a question", sum(p[3] for p in PLAN))
