#!/usr/bin/env python3
"""Build the ✨ Qurʾān meaning-search index (find an āyah by what it says) in static/data/quran-emb/<version>/.

Same model and file format as the hadith index (scripts/make_hadith_emb.py; the app's search worker `js-hsearch` reads both):
  ids.json   {"1": [1..7], "2": [1..286], …}   (book = sūrah number, n = āyah number)
  ar.bin     Arabic text of the āyah (the app's own Qurʾān data, site/data/surahs/N.json → texts[i].ar; marks removed for the model)
  en.bin     English, Saheeh International (same file → en)
  ur.bin     Urdu, Maulana Muhammad Junagarhi (same file → ur; the app's Urdu translation)
  tf.bin     al-Mukhtaṣar fī Tafsīr al-Qurʾān (English), from spa5k/tafsir_api (MIT; text as published on quran.com),
             so an āyah is also found by its topic when the words differ; 5 āyāt explained together with their neighbour have none
  kw.txt / kw.bin, links.json, len.bin, ur-words.txt  keyword index and helpers built from ar + en + ur ONLY (the tafsīr is
             never counted as words “in” the āyah)
  ar.txt     the Arabic “skeleton” of each āyah, one per line (write_artxt), for exact / word-for-word matches of typed Arabic
  same.bin   Int32 [i, j] pairs of āyāt with (almost) the same Arabic, shown as one card (write_same)
int8 vectors, 384 dims, multilingual-e5-small (same revision as the hadith index, so the model is downloaded once).

Usage:  python3 scripts/make_quran_emb.py <e5 model dir> <tafsir dir with 1.json … 114.json> [--v VERSION]
        (tafsir files: https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir/en-tafsir-al-mukhtasar/<surah>.json)
"""
import json, os, re, sys, time
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_hadith_emb as H

ROOT = H.ROOT
OUT = os.path.join(H.DATA, "quran-emb")


def corpus(tfdir):
    rows = []
    for s in range(1, 115):
        d = json.load(open(os.path.join(ROOT, "site", "data", "surahs", f"{s}.json"), encoding="utf-8"))
        tf = {int(x["ayah"]): H.clean(x.get("text")) for x in json.load(open(os.path.join(tfdir, f"{s}.json"), encoding="utf-8"))}
        for i, t in enumerate(d["texts"]):
            a = i + 1
            rows.append((str(s), (a, H.clean(t["ar"]), H.clean(d["en"][i]), H.clean(d["ur"][i]), tf.get(a, ""))))
    return rows


# Arabic “skeleton” for word-for-word matching of TYPED Arabic against the Qurʾān text (the app's Uthmani script): marks removed,
# every alif form dropped (ٱ, ا, أ, إ, آ and the dagger alif: the Uthmani spelling writes many long alifs as a mark, a keyboard as a
# letter, e.g. ٱلْعَـٰلَمِينَ / العالمين), ى ئ → ي, ؤ → و, ة → ه, lone hamza dropped. The SAME rules are arSkel() in the app's search
# worker: change both together.
SK_DROP = re.compile("[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u0621\u0622\u0623\u0625\u0627\u0671]")
SK_MAP = str.maketrans({"\u0649": "\u064A", "\u0626": "\u064A", "\u0624": "\u0648", "\u0629": "\u0647",
                        "\u06CC": "\u064A", "\u06A9": "\u0643", "\u06C1": "\u0647", "\u06C3": "\u0647"})   # last four: an Urdu keyboard


def skel(t):
    t = SK_DROP.sub("", t or "").translate(SK_MAP)
    return " ".join(re.sub("[^\u0621-\u064A\\s]+", " ", t).split())


def write_artxt(rows, out):
    """ar.txt: one line per āyah (index order) = skel(Arabic), so the app finds an āyah you typed exactly, or word for word."""
    with open(os.path.join(out, "ar.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(skel(r[1]) for _, r in rows))


def write_same(rows, out, ratio=0.85, k=60):
    """same.bin: Int32 [i, j] pairs of āyāt whose Arabic is (almost) the same (e.g. 26:127 = 26:145 = 26:164, 37:108 = 37:119,
    the refrain of ar-Raḥmān), so the search shows them as ONE card with “same words also at …” instead of filling the first
    places with copies. Candidates = the k nearest by the Arabic vector (ar.bin, already written); kept when the Arabic without
    marks matches with difflib ratio ≥ 0.85 (chosen on the 600-āyah test set, review/quran-search.md)."""
    import difflib
    a = np.fromfile(os.path.join(out, "ar.bin"), np.int8).astype(np.float32).reshape(-1, 384)
    a /= np.maximum(np.linalg.norm(a, axis=1, keepdims=True), 1e-6)
    T = [H.MARKS.sub("", r[1]).replace(" ", "") for _, r in rows]
    pairs = set()
    for i in range(len(rows)):
        sims = a @ a[i]
        for j in np.argsort(-sims)[1:k + 1]:
            j = int(j)
            if sims[j] < 0.8: break
            x = (min(i, j), max(i, j))
            if x in pairs: continue
            if difflib.SequenceMatcher(None, T[i], T[j]).ratio() >= ratio: pairs.add(x)
    np.array(sorted(pairs), np.int32).tofile(os.path.join(out, "same.bin"))
    print("same-text āyah pairs", len(pairs), flush=True)


def main():
    mdir, tfdir = sys.argv[1], sys.argv[2]
    v = sys.argv[sys.argv.index("--v") + 1] if "--v" in sys.argv else time.strftime("%Y%m%d")
    import onnxruntime as ort
    from tokenizers import Tokenizer
    rows = corpus(tfdir)
    print("āyāt", len(rows), "tafsīr", sum(1 for _, r in rows if r[4]), flush=True)
    so = ort.SessionOptions(); so.intra_op_num_threads = os.cpu_count() or 2
    sess = ort.InferenceSession(os.path.join(mdir, "model_quantized.onnx"), so)
    tok = Tokenizer.from_file(os.path.join(mdir, "tokenizer.json"))
    out = os.path.join(OUT, v); os.makedirs(out, exist_ok=True)
    scale = {}
    for li, lang in ((1, "ar"), (2, "en"), (3, "ur"), (4, "tf")):
        have = [i for i, (_, r) in enumerate(rows) if r[li]]
        print(lang, len(have), "texts", flush=True)
        V = np.zeros((len(rows), 384), np.float32)
        # Arabic: the Uthmani alif waṣla ٱ as a plain alif, as people type it (300 typed Arabic searches: first 101 → 128, top 10 138 → 177)
        V[have] = H.embed([rows[i][1][li].replace("\u0671", "\u0627") if lang == "ar" else rows[i][1][li] for i in have], sess, tok)
        s = float(np.abs(V).max()) / 127 or 1.0
        np.round(V / s).astype(np.int8).tofile(os.path.join(out, lang + ".bin")); scale[lang] = s
    kw = [(b, r[:4]) for b, r in rows]  # words: Arabic + English + Urdu only
    H.write_len(kw, out); H.write_kw(kw, out); H.write_links(kw, out); H.write_urwords(kw, out)
    write_same(rows, out); write_artxt(rows, out)
    ids = {}
    for b, r in rows: ids.setdefault(b, []).append(r[0])
    json.dump(ids, open(os.path.join(out, "ids.json"), "w"), separators=(",", ":"))
    json.dump(scale, open(os.path.join(out, "scale.json"), "w"))
    json.dump({"v": v, "model": "Xenova/multilingual-e5-small@" + H.MODEL_REV + " (onnx/model_quantized.onnx)", "dim": 384, "maxlen": H.MAXLEN,
               "ayat": len(rows), "langs": ["ar", "en", "ur", "tf"],
               "sources": {"ar": "app Qurʾān data (site/data/surahs)", "en": "Saheeh International (Tanzil)", "ur": "Muhammad Junagarhi (Tanzil, via fawazahmed0/quran-api)",
                           "tf": "al-Mukhtaṣar fī Tafsīr al-Qurʾān, English (spa5k/tafsir_api, en-tafsir-al-mukhtasar)"}},
              open(os.path.join(out, "index.json"), "w"), indent=1)
    import shutil
    for d in os.listdir(OUT):
        if d != v and os.path.isdir(os.path.join(OUT, d)): shutil.rmtree(os.path.join(OUT, d))
    print("done. Now set QSS_V=\"%s\" in src/js/search/quran-search.js" % v)


if __name__ == "__main__":
    main()
