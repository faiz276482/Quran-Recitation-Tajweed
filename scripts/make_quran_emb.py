#!/usr/bin/env python3
"""Build the ✨ Qurʾān meaning-search index (find an āyah by what it says) in static/data/quran-emb/<version>/.

Same model and file format as the hadith index (scripts/make_hadith_emb.py; the app's search worker `js-hsearch` reads both):
  ids.json   {"1": [1..7], "2": [1..286], …}   (book = sūrah number, n = āyah number)
  ar.bin     Arabic text of the āyah (the app's own Qurʾān data, site/data/surahs/N.json → texts[i].ar; marks removed for the model)
  en.bin     English, Saheeh International (same file → en)
  ur.bin     Urdu, Abul Aʿlā Maududi (same file → ur; the Jalandhry text the reader loads live is not reachable when building)
  tf.bin     al-Mukhtaṣar fī Tafsīr al-Qurʾān (English), from spa5k/tafsir_api (MIT; text as published on quran.com),
             so an āyah is also found by its topic when the words differ; 5 āyāt explained together with their neighbour have none
  kw.txt / kw.bin, links.json, len.bin, ur-words.txt  keyword index and helpers built from ar + en + ur ONLY (the tafsīr is
             never counted as words “in” the āyah)
int8 vectors, 384 dims, multilingual-e5-small (same revision as the hadith index, so the model is downloaded once).

Usage:  python3 scripts/make_quran_emb.py <e5 model dir> <tafsir dir with 1.json … 114.json> [--v VERSION]
        (tafsir files: https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir/en-tafsir-al-mukhtasar/<surah>.json)
"""
import json, os, sys, time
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
        V[have] = H.embed([rows[i][1][li] for i in have], sess, tok)
        s = float(np.abs(V).max()) / 127 or 1.0
        np.round(V / s).astype(np.int8).tofile(os.path.join(out, lang + ".bin")); scale[lang] = s
    kw = [(b, r[:4]) for b, r in rows]  # words: Arabic + English + Urdu only
    H.write_len(kw, out); H.write_kw(kw, out); H.write_links(kw, out); H.write_urwords(kw, out)
    ids = {}
    for b, r in rows: ids.setdefault(b, []).append(r[0])
    json.dump(ids, open(os.path.join(out, "ids.json"), "w"), separators=(",", ":"))
    json.dump(scale, open(os.path.join(out, "scale.json"), "w"))
    json.dump({"v": v, "model": "Xenova/multilingual-e5-small@" + H.MODEL_REV + " (onnx/model_quantized.onnx)", "dim": 384, "maxlen": H.MAXLEN,
               "ayat": len(rows), "langs": ["ar", "en", "ur", "tf"],
               "sources": {"ar": "app Qurʾān data (site/data/surahs)", "en": "Saheeh International (Tanzil)", "ur": "Abul Aʿlā Maududi (Tanzil)",
                           "tf": "al-Mukhtaṣar fī Tafsīr al-Qurʾān, English (spa5k/tafsir_api, en-tafsir-al-mukhtasar)"}},
              open(os.path.join(out, "index.json"), "w"), indent=1)
    import shutil
    for d in os.listdir(OUT):
        if d != v and os.path.isdir(os.path.join(OUT, d)): shutil.rmtree(os.path.join(OUT, d))
    print("done. Now set QSS_V=\"%s\" in src/index.html" % v)


if __name__ == "__main__":
    main()
