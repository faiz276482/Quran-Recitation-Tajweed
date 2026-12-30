#!/usr/bin/env python3
"""static/data/tafsir-ahsan/<surah>.json = Tafsīr Aḥsan al-Bayān (Hafiz Salahuddin Yusuf, Urdu): one list per sūrah, the notes of each āyah ("" = the book has none).

Text: equranlibrary.com (one page per āyah). Checked, āyah by āyah, against the same tafsīr on tohed.com; no word is typed or changed by hand.
Usage: python3 scripts/make_tafsir_ahsan.py <cache folder> --download eq     (or: tohed; goes on where it stopped, a few requests at a time)
       python3 scripts/make_tafsir_ahsan.py <cache folder>                   builds the files and prints every difference between the two sites
Needs: certifi."""
import html, json, os, re, ssl, sys, threading, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COUNT = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6]
ALL = [(s + 1, a + 1) for s, n in enumerate(COUNT) for a in range(n)]
SITE = {"eq": ("http://equranlibrary.com/tafseer/ahsanulbayan/%d/%d", 6), "tohed": ("https://tohed.com/tafsir/ahsan/%d/%d/", 4)}

def cut(site, t):
    """the notes on the page as HTML; "" = the page is there but has no notes; None = not the page we expect"""
    if site == "eq":
        if "Ahsan-ul-Bayan" not in t: return None
        m = re.search(r'<section id="tafseer".*?<div class="text-urdu[^"]*">(.*?)</div></section>', t, re.S)
        return m[1] if m else ""
    m = re.search(r'id="tafseer-ahsan-body">(.*?)<(?:button|/div>\s*</div>)', t, re.S)
    return m[1] if m else "" if 'class="taf-nav"' in t else None

def download(site, cache):
    url, jobs = SITE[site]; d = os.path.join(cache, site); os.makedirs(d, exist_ok=True)
    f = lambda k: os.path.join(d, "%d_%d.html" % k); todo = [k for k in ALL if not os.path.exists(f(k))]
    ctx = ssl.create_default_context()
    try: import certifi; ctx = ssl.create_default_context(cafile=certifi.where())
    except ImportError: pass
    bad, lock, t0, n = [], threading.Lock(), time.time(), [0]
    def one(k):
        if len(bad) > 60: return                    # the site is in trouble: leave it alone
        for wait in (3, 10, 0):
            try:
                t = urllib.request.urlopen(urllib.request.Request(url % k, headers={"User-Agent": "Mozilla/5.0"}), timeout=60, context=ctx).read().decode("utf-8")
                x = cut(site, t)
                if x is None: raise ValueError("unexpected page")
                with open(f(k), "w", encoding="utf8") as o: o.write(x)
                break
            except Exception as e:
                err = str(e); time.sleep(wait)
        else:
            with lock: bad.append((k, err))
        with lock:
            n[0] += 1
            if n[0] % 200 == 0: print(site, n[0], "of", len(todo), round(time.time() - t0), "s, failed", len(bad), flush=True)
    with ThreadPoolExecutor(jobs) as p: list(p.map(one, todo))
    print(site, "done, failed:", len(bad), bad[:5], flush=True)

if __name__ == "__main__":
    cache = sys.argv[1]
    if "--download" in sys.argv: download(sys.argv[sys.argv.index("--download") + 1], cache); sys.exit()

    # — build —
    import collections, difflib, unicodedata
    def text(x):
        """the page's HTML as plain text, one line per paragraph; the letters stay as they are"""
        x = re.sub(r"\s+", " ", x); x = re.sub(r"<(?:/p|br ?/?|/div)>", "\n", x)
        x = html.unescape(re.sub(r"<[^>]+>", "", x)); x = re.sub(r"[\u200b\u200e\u200f\ufeff]", "", x)
        return "\n".join(l for l in (re.sub(r"[ \u00a0]+", " ", l).strip() for l in x.split("\n")) if l)
    SAME = str.maketrans({"ي": "ی", "ى": "ی", "ئ": "ی", "ك": "ک", "ه": "ہ", "ھ": "ہ", "ة": "ہ", "ۃ": "ہ", "ۂ": "ہ", "ۀ": "ہ", "أ": "ا", "إ": "ا", "آ": "ا", "ٱ": "ا", "ؤ": "و", "ۓ": "ے"})
    def bare(x):
        """only the letters, for comparing: ﷺ and the like written out, no marks, no spaces, one form for each letter"""
        x = unicodedata.normalize("NFKC", x.replace("ﷺ", "صلی اللہ علیہ وسلم")).translate(SAME)
        return re.sub(r"[^\u0621-\u063a\u0641-\u064a\u0671-\u06d3]", "", x).replace("ء", "").replace("صلیاللہعلیہوسلم", "")
    WITH = bare("اس آیت کی تفسیر پچھلی آیت کے ساتھ کی گئی ہے")          # tohed's line for an āyah without a note of its own
    def load(site, k):
        f = os.path.join(cache, site, "%d_%d.html" % k); t = text(open(f, encoding="utf8").read()) if os.path.exists(f) else None
        if t is None: return None
        return "" if len(bare(t)) < 6 or bare(t) == WITH else t
    # Which copy is right where they differ. Every difference was read on 2026-12-30:
    #  - eQuranLibrary has slips (a missing “not” at 2:8, 2:39, 9:5 …, a wrong āyah pasted at 2:132, 16:115, 25:23 …, a note one āyah off at 26:77, 31:2, 68:38): tohed is right;
    #  - on tohed the page of āyah 1 shows the translation in place of the notes, and long notes of sūrah 20 are cut short: eQuranLibrary is right;
    #  - 28:60 (another āyah's note mixed in) and 52:5 (a line missing) are wrong on tohed. At 30:1 and 32:1 there is only a heading, no note.
    def choose(k, a, b):
        if k in ((30, 1), (32, 1)): return ""
        if k in ((28, 60), (52, 5)): return a
        if k[1] == 1 and k not in ((1, 1), (31, 1)): return a
        if k[0] == 20 and len(bare(a)) > len(bare(b)) + 12: return a
        return b
    out, rep, n = {}, [], collections.Counter()
    for k in ALL:
        a, b = load("eq", k), load("tohed", k)
        if a is None: sys.exit("not downloaded yet: eq %d:%d" % k)
        x, y = bare(a), bare(b or ""); out[k] = a
        if b is None: n["not checked"] += 1; continue
        if x == y: n["no note" if not a else "the same"] += 1; continue
        d = [(x[max(0, i - 12):i], x[i:j], y[p:q]) for t, i, j, p, q in difflib.SequenceMatcher(None, x, y, autojunk=False).get_opcodes() if t != "equal"]
        pick = choose(k, a, b); out[k] = pick
        kind = "only on tohed" if not a else "only on eq" if not b else "small" if sum(max(len(p), len(q)) for _, p, q in d) <= 12 else "BIG"
        n[kind] += 1; rep.append({"k": k, "kind": kind, "d": d, "eq": a, "tohed": b})
    print(dict(n)); json.dump(rep, open(os.path.join(cache, "differences.json"), "w", encoding="utf8"), ensure_ascii=False, indent=0)
    # The sites copied the quoted āyāt from a Quran font that keeps its stop signs in the places of other letters and signs (ڮ ڰ ښ …, a small mīm, “qalā” for a madd):
    # in any other font they show as extra letters. Only these codes are taken out; no letter and no vowel of the āyah is touched.
    def clean(t):
        t = re.sub(r"[\u069a\u06ae\u068f\u069b\u06b0\u0694\u0690\u0693\u06d1\u06bc\u06b2\u06ac\u06c6]|[\u0600\u0601\u06dd\u06d7\u06ed\u200c\u200d]", "", t)
        t = re.sub(r"(^|[\s\d(])[\u06d6-\u06ed]+", r"\1", t, flags=re.M)
        return "\n".join(re.sub(r"\( +", "(", re.sub(r"  +", " ", l)).strip() for l in t.split("\n"))
    # a note begins with “āyah۔ note”; the sites often lost a digit of the āyah (12 for 102) or swapped the two. Only the number is put right: the 42 notes whose number
    # is not just a lost digit were read beside the āyah's translation (2026-12-30), and all stand on their right āyah. A second number over 15 is a citation (7:72), not a note.
    slips = []
    def number(k, t):
        P = r"^(\d{1,3})(\s?[-۔]\s?)(\d{1,3})(?=\s|[^\d\s:/.،-])"
        first = [int(m[1]) for m in re.finditer(P, t, re.M)]
        def f(m):
            a, b = int(m[1]), int(m[3]); swap = (b == k[1] or b > 15 and str(b)[::-1] == str(k[1])) and a <= 15 and first.count(a) == 1  # 3:91 has “1۔ 19”
            if a == k[1] or (b > 15 and not swap): return m[0]
            new = "%d%s%d" % (k[1], m[2], a if swap else b); slips.append((k, m[0], new)); return new
        return re.sub(P, f, t, flags=re.M)
    out = {k: number(k, clean(v)) for k, v in out.items()}
    print("numbers put right:", len(slips))
    # both sites quote 42:30 without its “min” in the note on 4:141: that quotation is put in from the app's own Quran text
    ar = re.sub(r"<[^>]+>", "", json.load(open(os.path.join(ROOT, "site", "data", "surahs", "42.json"), encoding="utf8"))["texts"][29]["ar"]).split()[:7]
    m = re.findall(r"\(([^()]+)\) 42:30", out[4, 141]); assert len(m) == 1 and len(ar) == 7
    out[4, 141] = out[4, 141].replace(m[0], " ".join(ar))
    import shutil
    dst = os.path.join(ROOT, "static", "data", "tafsir-ahsan"); shutil.rmtree(dst, ignore_errors=True); os.makedirs(dst)
    for s, c in enumerate(COUNT, 1):
        with open(os.path.join(dst, "%d.json" % s), "w", encoding="utf8") as f: json.dump([out[s, a] for a in range(1, c + 1)], f, ensure_ascii=False, separators=(",", ":"))
    print("with a note:", sum(bool(v) for v in out.values()), "of", len(out), "| changed from eQuranLibrary:", sum(out[r["k"]] != r["eq"] for r in rep))
