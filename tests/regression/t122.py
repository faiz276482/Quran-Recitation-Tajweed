# The checker's word judging, run directly (no browser). Needs: pip install quran-transcript==0.7.1 xmltodict numpy pydantic
import json, os, shutil, sys, tempfile
ok = lambda c, m: print(("PASS " if c else "FAIL ") + m)
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "src", "workers")
d = tempfile.mkdtemp()
for a, b in (("imam.py",) * 2, ("levenshtein.py", "Levenshtein.py"), ("fuzzysearch.py",) * 2):
    shutil.copy(os.path.join(W, a), os.path.join(d, b))
sys.path.insert(0, d)
G = {"__name__": "glue"}
exec(open(os.path.join(W, "checker-glue.py"), encoding="utf8").read(), G)
P = lambda h: ([.95] * len(h), [.1 * i for i in range(len(h) + 1)])
exp = lambda ws: G["imam"].expected(ws).phonemes
win = lambda s, a, i, j, h: json.loads(G["check_window"](s, a, i, j, h, *P(h), True))["words"]
# a word that joins to the one before it (hamzat wasl): fresh start, joined, or joined with its vowel are all right
n = 0; bad = []
for s in [1] + list(range(78, 115)):
    for a in range(1, 300):
        try: ws = G["_words"](s, a)
        except Exception: break
        for k, w in enumerate(ws):
            if k and w.startswith("\u0671"):
                x = exp([w])
                for h in (x, x[2:], x[1:]):
                    n += 1
                    if not win(s, a, k, k, h)[0]["ok"]: bad.append((s, a, k))
ok(n == 966 and not bad, f"joining words, said joined or alone: {n} tries, wrong {bad[:5]}")
ws = G["_words"](1, 3); x = exp(ws)
w = json.loads(G["check"](1, 3, x[2:], *P(x[2:]), True))["words"][0]; ok(not w["ok"] and w["notes"], "at the start of an āyah the hamza is still required")
x = exp(ws[1:2]); w = win(1, 3, 1, 1, x[3:])[0]; ok(not w["ok"] and "shadda" in w["notes"][0], "a dropped shadda is still a mistake"); w = win(1, 3, 1, 1, x[2:])[0]; ok(w["expected"] == w["heard"] == x[2:], "said joined: shown as it was said, without the hamza")
t = " ".join(ws); q = lambda h, mid: json.loads(G["pt_check"](ws[1], h, *P(h), True, mid))["words"][0]["ok"]
ok(q(x[2:], True) and q(x, True), "duʿāʾ / hadith practice: the same")
shutil.rmtree(d)
