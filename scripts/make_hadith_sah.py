#!/usr/bin/env python3
"""aṣ-Ṣaḥīḥah in smart search: numbers and links only (owner, 2026-12-31).

    python3 scripts/make_hadith_sah.py <work folder> <model dir>          # writes sah.json, sah_*.bin into the present index folder
    python3 scripts/make_hadith_sah.py <work folder> <model dir> --match  # only reports how the pages were matched

al-Albānī's series is rights-reserved. Its text, and the translations of it on tohed.com, are read HERE, on the machine that runs this
script, only to turn each hadith into a meaning vector and to find its page. What is written holds no text: his number, the page of
its online copy, the page number on tohed.com, which hadith of the app has the same wording, and 384 numbers a language that show
which searches it is close to. Never write a text, a note or a translation of his from here, and never commit the folder.

<work folder>: cover.json ({number: {txt, len, page: [page id, …], best: [[share, …, …, book, number, …]]}}),
tohed-en.jsonl, tohed-ur.jsonl (one JSON object per page: n = page number there, h = the hadith part of the page).
byalb.json (optional): {number: [page number, …]} as islamicurdubooks.com lists them, for numbers that the text alone leaves open.
<model dir>: as for make_hadith_emb.py.

Output, static/data/hadith-emb/<v>/: sah.json = [[number, Shamela page, tohed.com page or 0, [book, number] of the app or 0], …],
sah_ar.bin, sah_en.bin, sah_ur.bin = one int8 row of 384 per entry (all zero = no text in that language), sah_len.bin as len.bin.
"""
import html, json, os, re, sys
from collections import Counter, defaultdict
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
import make_hadith_emb as E
from make_hadith_albani import norm



def pages(path):
    out = {}
    if not os.path.exists(path): return out
    for line in open(path, encoding="utf-8"):
        d = json.loads(line)
        ar = re.search(r'(?s)class="hadith-arabic"[^>]*>(.*?)</div>', d["h"])
        tr = re.search(r'(?s)class="hadith-(?:english|urdu|translation)[^"]*"[^>]*>(.*?)</div>', d["h"])
        f = lambda m: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", m[1]))).strip() if m else ""
        out[d["n"]] = (f(ar), f(tr))
    return out


def match(cover, P, listed=None):
    """number → its page on tohed.com: the page prints the same Arabic, so three-word runs must agree both ways; the best one and
    clearly better than the next one with another text"""
    runs = lambda t: {t[i:i + 3] for i in range(len(t) - 2)} if len(t) > 2 else {t}
    pg = {n: runs(tuple(norm(a).split())) for n, (a, _) in P.items() if a}
    by = defaultdict(list)
    for n, r in pg.items():
        for g in r: by[g].append(n)
    got = {}
    for k, x in cover.items():
        a = runs(tuple(norm(x["txt"]).split())); c = Counter()
        for g in a:
            for n in by.get(g, ()): c[n] += 1
        L = sorted(((v / max(1, len(a)) * v / max(1, len(pg[n])), n) for n, v in c.most_common(8)), reverse=True)
        if not L or L[0][0] < .5: continue
        best = pg[L[0][1]]; twin = lambda n: len(best & pg[n]) >= .8 * max(len(best), len(pg[n]))   # the site prints some hadith on two pages
        rival = next((s for s, n in L[1:] if not twin(n)), 0)
        if L[0][0] - rival >= .1: got[k] = min([L[0][1]] + [n for s, n in L[1:] if twin(n) and L[0][0] - s < .1])
    twice = {n for n, c in Counter(got.values()).items() if c > 1}
    got = {k: n for k, n in got.items() if n not in twice}
    # what the text left open: the page another list gives for his number, if at least 70 % of the shorter text's words are in the other
    for k, L in (listed or {}).items():
        if k in got or k not in cover: continue
        a = set(norm(cover[k]["txt"]).split()); b = {n: set(norm(P[n][0]).split()) for n in L or () if n in P and P[n][0] and n not in got.values()}
        s, n = max(((len(a & w) / max(1, min(len(a), len(w))), -n) for n, w in b.items()), default=(0, 0))
        if s >= .7: got[k] = -n
    return got


def body(t, lang):
    """the hadith alone: no blessings in brackets, no chain"""
    t = re.sub(r"\((?:may Allah|peace)[^)]*\)|ﷺ|رضی اللہ (?:عنہ|عنہا|عنہما|عنہم)", " ", t)
    t = re.sub(r"\s+", " ", t).strip()
    return E.strip_isnad_en(t) if lang == "en" else E.strip_isnad(t, "ur")


def main():
    C, mdir = sys.argv[1], sys.argv[2]
    cover = json.load(open(os.path.join(C, "cover.json"), encoding="utf-8"))
    P = {l: pages(os.path.join(C, f"tohed-{l}.jsonl")) for l in ("en", "ur")}
    f = os.path.join(C, "byalb.json"); listed = json.load(open(f)) if os.path.exists(f) else None
    M = match(cover, {**P["ur"], **P["en"]}, listed)
    print("numbers", len(cover), "pages read", {l: len(p) for l, p in P.items()}, "matched", len(M))
    if "--match" in sys.argv: return
    import onnxruntime as ort
    from tokenizers import Tokenizer
    so = ort.SessionOptions(); so.intra_op_num_threads = 4
    S = ort.InferenceSession(os.path.join(mdir, "model_quantized.onnx"), so); T = Tokenizer.from_file(os.path.join(mdir, "tokenizer.json"))
    keep = [k for k in sorted(cover, key=int) if cover[k]["len"] >= 3]
    tx = {"ar": [re.sub(r"\s+", " ", cover[k]["txt"]).strip() for k in keep]}
    for l in ("en", "ur"): tx[l] = [body(P[l].get(M.get(k), ("", ""))[1], l) for k in keep]
    out = os.path.join(E.OUT, sorted(os.listdir(E.OUT))[-1])
    for l, L in tx.items():
        V = np.zeros((len(keep), 384), np.float32); have = [i for i, t in enumerate(L) if len(t) > 15]
        if have: V[have] = E.embed([L[i] for i in have], S, T)
        np.clip(np.round(V / (float(np.abs(V).max()) / 127 or 1)), -127, 127).astype(np.int8).tofile(os.path.join(out, f"sah_{l}.bin"))
        print(l, len(have), flush=True)
    has = {(b, float(n)) for b, L in json.load(open(os.path.join(out, "ids.json"))).items() for n in L}   # only hadith the app can show
    same = lambda x: next(([b[3], b[4]] for b in x["best"] if b[0] >= .86 and b[1] >= .8 and (b[3], float(b[4])) in has), 0)
    J = [[int(k), cover[k]["page"][0], M.get(k, 0), same(cover[k])] for k in keep]
    json.dump(J, open(os.path.join(out, "sah.json"), "w"), separators=(",", ":"))
    np.array([min(255, max(len(E.MARKS.sub("", tx[l][i])) for l in tx) // 2) for i in range(len(keep))], np.uint8).tofile(os.path.join(out, "sah_len.bin"))
    print("entries", len(J), "with a tohed.com page", sum(1 for x in J if x[2]), "same wording in the app", sum(1 for x in J if x[3]), out)


if __name__ == "__main__": main()
