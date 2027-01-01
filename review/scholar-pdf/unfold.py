#!/usr/bin/env python3
"""Done once, 2027-01-01 (owner): every doubtful hadith of the scholars' page stands open. python3 review/scholar-pdf/unfold.py
The hadith listed under E206 become questions of their own (E207-E574, not in the PDF); those folded under another question are shown in it. No number of the PDF changes, no text of a hadith is touched."""
import json, os, sys
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../scholar/public/data/"); rd = lambda f: json.load(open(D + f, encoding="utf-8"))
w = lambda f, L: open(D + f, "w", encoding="utf-8").write("[" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in L) + "]")
B = rd("books.json"); texts = lambda Q: sorted(json.dumps({k: v for k, v in h.items() if k != "more"}, ensure_ascii=False) for q in Q for h in q.get("h", []))
if any(q[0] == "E207" for b in B for q in b["qs"]): sys.exit("Done already.")
for b in B:
    if b["id"] == "sample": continue
    Q = rd(b["id"] + ".json"); before = texts(Q); more = []
    for q in Q:
        if q["i"] == "E206":
            L = q.pop("h"); ask = next(x for x in Q if x["i"] == "E4"); last = 206 + len(L)
            more = [dict(i=f"E{i}", en=ask["en"], ur=ask["ur"], h=[h]) for i, h in enumerate(L, 207)]
            q.update(te=f"E207 to E{last} together", tu=f"E207 سے E{last} تک", en=f"In E207 to E{last} the translator was not certain of a meaning; the note says what. Is there something to say about all of them?",
                     ur=f"E207 سے E{last} تک مترجم کو کسی معنی پر یقین نہ تھا؛ نوٹ یہ بتاتا ہے۔ کیا ان سب کے بارے میں کوئی عمومی بات ہے؟")
    Q += more
    for q in Q:
        for h in q.get("h", []): h.pop("more", None)
    assert texts(Q) == before, b["id"]
    b["qs"] = [[q["i"], *(h["n"] for h in q.get("h", []))] for q in Q]; w(b["id"] + ".json", Q)
w("books.json", B); print(sum(len(b["qs"]) for b in B if b["id"] != "sample"), "questions")
