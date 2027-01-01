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
CASES = [("qalqalah", 113, 2, "\u0687", ""), ("ikhfa", 113, 2, "\u06ba" * 3, "\u0646"), ("iqlab", 2, 18, "\u06fe" * 3, "\u0646"), ("ikhfaʾ shafawi", 105, 4, "\u06fe" * 3, "\u0645"), ("ghunnah", 114, 4, "\u0646" * 4, "\u0646"),
         ("separated madd", 109, 2, "\u0627" * 4, "\u0627" * 2), ("joined madd", 110, 1, "\u0627" * 4, "\u0627" * 2), ("necessary madd", 80, 33, "\u0627" * 6, "\u0627" * 2)]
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
# stops: with a pause, every right stop at a stop sign is right (one changed sound is enough: the bounce of a qalqalah, h for t); the words around it too
def stop(s, a, k, z):
    ws = G["_words"](s, a)[:z]; A, B = exp(ws[:k]), exp(ws[k:]); h, p, t = hear(A + B); t = [x + (.7 if i >= len(A) else 0) for i, x in enumerate(t)]
    g = G["LP"]; G["LP"] = (g[0], g[1] + .7 * (g[1] >= (len(A) - .5) * .08 + .02), g[2]); return [w["word"] for w in json.loads(G["_check_words"](ws, h, p, t, True))["words"] if not w["ok"]]
S = [(2, 26, 12, 18), (2, 61, 8, 14), (6, 66, 4, 7), (2, 252, 6, 9), (24, 35, 11, 14), (4, 24, 7, 12)]; r = [stop(*x) for x in S]; ok(not any(r), f"right stops inside an āyah: nothing marked {r}")
bad = [w for s in range(2, 60) for a in range(1, 12) for w in (G["_words"](s, a) if (s, a) != () and a <= G["Aya"](s, 1).get().num_ayat_in_sura else []) if "\u06e2" in exp([w])]; ok(not bad, f"the small mīm of an iqlāb is never a sound to be heard {bad[:3]}")
ws = G["_words"](1, 7); k = next(i for i, w in enumerate(ws) if w.endswith("\u0651\u0622\u0644\u0651\u0650\u064a\u0646\u064e") or "\u0636" in w and "\u0644\u0651" in w); x = exp(ws); r = hear(x); w = json.loads(G["check"](1, 7, *r, True))["words"]; ok(all(y["ok"] for y in w), "al-Fātiḥah 7 said right: nothing marked")
x = exp(G["_words"](91, 1)); m = x.replace("\u0634" * 2, "\u0644\u0634", 1); ok(m != x and "lam shamsiyyah" in notes(91, 1, hear(m)), "the l of al- said before a sun letter: named as that")
x = exp(G["_words"](1, 7)); m = x.replace("\u0646\u0639", "\u06ba" * 3 + "\u0639", 1); ok(m != x and "izhar" in notes(1, 7, hear(m)), "a nūn hidden where it must be clear: said in words, not with a sign")
n = 0; bad = []
for s, a in [(1, a) for a in range(1, 8)] + [(s, a) for s in range(93, 115) for a in range(1, 6)]:
    try: ws = G["_words"](s, a)
    except Exception: continue
    n += 1; r = json.loads(G["check"](s, a, *hear(exp(ws)), True))["words"]; bad += [(s, a, w["word"]) for w in r if not w["ok"]]
ok(n > 90 and not bad, f"{n} āyāt said right: nothing marked {bad[:3]}")
tw = G["to_words"]; G["pt_lex"](open(os.path.join(W, "..", "..", "static", "data", "pt-lex.json"), encoding="utf8").read())
D = json.load(open(os.path.join(W, "..", "data", "adhkar.json"), encoding="utf8"))
w0 = next(w for w in D["me_yad"]["ar"].split() if "\u0633\u0652\u0644" in w)
ok(tw(w0)[0].startswith("\u0648\u064e\u0628\u0650\u0671\u0644") and G["_pt"](w0)[0]["ok"], "wa + bi + al (wa bil-islām) can be read and judged")
bare = w0.replace("\u0648\u064e\u0628\u0650", "\u0628"); ok(tw(bare)[0].startswith("\u0628\u0650\u0671"), "a bāʾ written without its vowel before al- is bi, not ba")
u = [(k, x["w"]) for k, v in D.items() if k != "__left" and isinstance(v, dict) and v.get("ar") for x in G["_pt"](v["ar"]) if not x["ok"] and x["w"] != "\u0640"]; ok(not u, f"every word of every duʿāʾ can be judged {u[:5]}")
nm = [k for k in D if k.startswith("nmz_")]; ok(len(nm) > 70 and all("\u0621" <= D[k]["ar"][0] <= "\u064a" or D[k]["ar"][0] == "\u0671" for k in nm) and D["nmz_60"]["ar"].startswith("\u0648"), f"{len(nm)} Names of Allah begin with their first letter (al-Wāsiʿ had lost it)")
