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
# ghunnah, ikhfa, iqlab, qalqalah: a mistake in the written script is marked, and with the model's full picture (set_lp) the sound decides
SND = json.load(open(os.path.join(W, "phonemes.json"), encoding="utf8"))
def hear(said, wrote=None, at=0, sure=.98):
    """a made-up recording: `said` = what it sounds like, one sound every 4 frames; from sound `at` the model's first guess is `wrote` instead, by a hair"""
    import numpy as np
    n = len(said) * 4 + 2; p = np.full((n, len(SND) + 1), 1e-4)
    for i in range(n): p[i, 0] = sure
    for i, c in enumerate(said): p[i * 4 + 2] = 1e-4; p[i * 4 + 2, SND.index(c) + 1] = sure
    if wrote:
        i = at * 4 + 2; p[i, SND.index(said[at]) + 1] = .45; p[i, SND.index(wrote) + 1] = .5
    G["set_lp"](np.log(p / p.sum(1, keepdims=True)), [i * .02 for i in range(n)], SND)
    h = said if not wrote else said[:at] + wrote + said[at + 1:]
    return h, [.95] * len(h), [(i * 4 + 2) * .02 for i in range(len(h))] + [n * .02]
def notes(s, a, r): return " ".join(n for w in json.loads(G["check"](s, a, *r, True))["words"] for n in w["notes"])
CASES = [("qalqalah", 113, 2, "\u0687", ""), ("ikhfa", 113, 2, "\u06ba" * 3, "\u0646"), ("iqlab", 105, 4, "\u06fe" * 3, "\u0646"), ("ghunnah", 114, 4, "\u0646" * 4, "\u0646")]
for name, s, a, right, wrong in CASES:
    x = exp(G["_words"](s, a)); m = x.replace(right, wrong, 1)
    assert right in x
    ok(name in notes(s, a, hear(m)), f"{name}: the mistake is marked"); ok(name not in notes(s, a, hear(x)), f"{name}: said right is not marked")
    G["LP"] = None; r = (m, [.95] * len(m), [.1 * i for i in range(len(m) + 1)]); ok(name in notes(s, a, r), f"{name}: marked without the full picture too")
x = exp(G["_words"](113, 2)); i = x.index("\u06ba"); r = hear(x, "\u0646", i); ok(r[0] != x and "ikhfa" not in notes(113, 2, r), "first guess a clear nun by a hair, the rest of the sound hidden: not marked")
n = sum(exp(G["_words"](s, a)).count("\u0687") for s, a in ((112, 1), (112, 3), (111, 1), (113, 5))); u = sum(k.kind == "qalqalah" for s, a in ((112, 1), (112, 3), (111, 1), (113, 5)) for k in G["imam"].expected(G["_words"](s, a)).units); ok(n == u > 4, f"every qalqalah of the text is listened for ({u} of {n})")
src = open(os.path.join(W, "checker-worker.js"), encoding="utf8").read(); ok(src.count("HEARLONG(") == 1 and "setLpPy(" in src, "the worker hands the full picture over after every listen")
m = exp(["\u0645\u0650\u0646"]) + exp(G["_words"](113, 2)[1:]); r = hear(m); k = 3; ok("ikhfa" in notes(113, 2, r), "a clear nun between two words, no pause: a mistake, not a stop")
r = (r[0], r[1], [x + (.6 if i >= k else 0) for i, x in enumerate(r[2])]); G["LP"] = None; ok("ikhfa" not in notes(113, 2, r), "the same with a pause of 0.6 s: a stop, not a mistake")
