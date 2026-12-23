#!/usr/bin/env python3
"""Cross-check hadith-api against sunnah.com. Writes two small patch files per book (read by the app; see HB_SNG / HB_SNA in src/js/hadith/sources.js):

  static/data/hadith-sn/<book>.json     {"<hadith number>": [grade, ref]}      the grade sunnah.com shows (Darussalam), e.g. ["Sahih (Darussalam)", "nasai:1"]
  static/data/hadith-ar-sn/<book>.json  {"<hadith number>": [ref, arabic|null]} Arabic for entries whose Arabic is EMPTY in hadith-api.
                                        arabic is null when static/data/hadith-ar/<book>.json (hadith-json) already has the same text
                                        (the app then says "two sources agree"); otherwise the Arabic comes from sunnah.com only.

Nothing is typed by hand: Arabic and grades are copied by program. An entry is matched to sunnah.com only when it is certain:
  * every hadith-api entry that HAS Arabic is matched to sunnah.com by its normalised Arabic (unique, in the same order) = "anchors";
  * an EMPTY entry between two anchors is filled when  (a) both sides hold the same number of hadith (gap rule; everything between is empty), or
    (b) hadith-api's number equals sunnah.com's reference number for the anchors on BOTH sides and for the candidate (number rule);
  * if hadith-json already has Arabic for the entry and it differs from sunnah.com, nothing is written for it (conflict, listed in the report).
Grades are written for every anchored entry whose sunnah.com page shows a grade. Only Abu Dawud, Tirmidhi, Nasai and Ibn Majah have grades there.
Bukhari has no book pages here: its few empty entries are fetched one by one (sunnah.com/bukhari:<n>) and filled by the number rule.

Usage: python3 scripts/make_hadith_sunnah.py <cache_dir> [--download]
  --download fetches the book pages (~300, one every ~2 s, plain curl with a generic user-agent; robots.txt allows it) and hadith-api's ara-<book>.json
  into cache_dir; without it the cache is reused. Then it writes the files and prints a report."""
import json, os, re, sys, time, html, subprocess, unicodedata, collections, bisect

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "static", "data")
HA = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-%s.json"
UA = "Mozilla/5.0 (compatible; research-script)"
BOOKS = ["nasai", "abudawud", "tirmidhi", "ibnmajah", "muslim", "malik"]
GRADED = {"nasai", "abudawud", "tirmidhi", "ibnmajah"}

def curl(url):
    return subprocess.run(["curl", "-s", "-A", UA, "--max-time", "120", url], capture_output=True).stdout

def norm(s):
    s = unicodedata.normalize("NFKD", s or "")
    s = re.sub(r"[ً-ٰٟۖ-ۭـ‏‎]", "", s)
    s = s.replace("أ", "ا").replace("إ", "ا").replace("آ", "ا").replace("ى", "ي").replace("ة", "ه")
    return re.sub(r"[^\w]", "", s)

def clean(x):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", x))).strip()

def parse(path_or_text):
    s = path_or_text if "\n" in path_or_text[:200] or "<" in path_or_text[:50] else open(path_or_text, encoding="utf-8", errors="replace").read()
    out = []
    for p in re.split(r'<div class="actualHadithContainer', s)[1:]:
        ref = re.search(r'<table class=hadith_reference.*?<a href="/([^"]+)"', p, re.S)
        a = re.search(r'<div class="arabic_hadith_full arabic">(.*?)</div>\s*</div>\s*<!-- End hadith', p, re.S)
        g = re.search(r"<table class=gradetable.*?</table>", p, re.S)
        grades = []
        if g:
            for tr in re.findall(r"<tr>(.*?)</tr>", g.group(0), re.S):
                grades += [c for c in (clean(t) for t in re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)) if c and not c.startswith("Grade")]
        if not ref: ref = re.search(r"share\(this, '/(urn/\d+)'", p)       # Muwatta has no /malik:N link, only a /urn/<id> permalink
        out.append({"ref": ref.group(1) if ref else None, "ar": clean(a.group(1)) if a else "", "grades": grades})
    return out

def download(cache):
    os.makedirs(os.path.join(cache, "raw"), exist_ok=True)
    for b in BOOKS:
        f = os.path.join(cache, "ara-%s.json" % b)
        if not os.path.exists(f):
            open(f, "wb").write(curl(HA % b))
        idx = curl("https://sunnah.com/" + b).decode("utf-8", "replace")
        ids = []
        for x in re.findall(r'href="/%s/([a-z0-9]+)"' % b, idx):
            if x not in ids and x not in ("about", "letter"): ids.append(x)
        json.dump(ids, open(os.path.join(cache, "raw", b + ".books.json"), "w"))
        for i in ids:
            f = os.path.join(cache, "raw", "%s_%s.html" % (b, i))
            if os.path.exists(f) and os.path.getsize(f) > 20000: continue
            for _ in range(3):
                d = curl("https://sunnah.com/%s/%s" % (b, i))
                if len(d) > 20000 and b"actualHadithContainer" in d:
                    open(f, "wb").write(d); break
                time.sleep(10)
            time.sleep(2)

def sunnah(cache, b):
    out = []
    for i in json.load(open(os.path.join(cache, "raw", b + ".books.json"))):
        f = os.path.join(cache, "raw", "%s_%s.html" % (b, i))
        if os.path.exists(f): out += parse(f)
    return out

def anchors(ds, sn):
    idx = {}
    for j, x in enumerate(sn): idx.setdefault(norm(x["ar"]), []).append(j)
    pairs, last = [], -1
    for i, x in enumerate(ds):
        n = norm(x.get("text") or "")
        if len(n) < 30: continue
        c = [j for j in idx.get(n, []) if j > last]
        if c and (len(c) == 1 or len(idx[n]) == 1):
            pairs.append((i, c[0])); last = c[0]
    return pairs

def refnum(ref):
    m = re.match(r"^[a-z]+:(\d+)$", ref or "")
    return int(m.group(1)) if m else None

def fill(ds, sn, P):
    empty = lambda x: not (x.get("text") or "").strip()
    pa = dict(P); ai = [i for i, _ in P]
    byref = {}
    for j, x in enumerate(sn):
        n = refnum(x["ref"])
        if n is not None: byref.setdefault(n, []).append(j)
    fills, why, left = {}, {}, []
    for i, x in enumerate(ds):
        if not empty(x): continue
        k = bisect.bisect(ai, i)
        a = ai[k - 1] if k > 0 else None; c = ai[k] if k < len(ai) else None
        hn = x["hadithnumber"]
        if a is None or c is None: left.append(hn); continue
        ja, jc = pa[a], pa[c]; seg = ds[a + 1:c]
        if all(empty(y) for y in seg) and len(seg) == jc - ja - 1:
            fills[hn] = sn[ja + 1 + (i - a - 1)]; why[hn] = "gap"; continue
        try: n = int(hn)
        except (TypeError, ValueError): left.append(hn); continue
        if refnum(sn[ja]["ref"]) == ds[a]["hadithnumber"] and refnum(sn[jc]["ref"]) == ds[c]["hadithnumber"] and len(byref.get(n, [])) == 1 and ja < byref[n][0] < jc:
            fills[hn] = sn[byref[n][0]]; why[hn] = "number"; continue
        left.append(hn)
    return fills, why, left

def main():
    cache = sys.argv[1]
    if "--download" in sys.argv: download(cache)
    rep = {}
    for b in BOOKS:
        ds = json.load(open(os.path.join(cache, "ara-%s.json" % b), encoding="utf-8"))["hadiths"]
        sn = sunnah(cache, b); P = anchors(ds, sn)
        fills, why, left = fill(ds, sn, P)
        old = {}
        f = os.path.join(OUT, "hadith-ar", b + ".json")
        if os.path.exists(f): old = json.load(open(f, encoding="utf-8"))
        ar = {}; conflict = []
        for hn, y in fills.items():
            k = str(hn)
            if not norm(y["ar"]): continue              # sunnah.com has no Arabic text for it either (some Muwatta entries)
            if k in old:
                if norm(old[k]) == norm(y["ar"]): ar[k] = [y["ref"], None]
                else: conflict.append(k)
            else: ar[k] = [y["ref"], y["ar"]]
        for k in old:                               # filled by hadith-json but not found on sunnah.com: left as is
            pass
        gr = {}
        if b in GRADED:
            for i, j in P:
                g = [c for c in sn[j]["grades"]]
                if g: gr[str(ds[i]["hadithnumber"])] = [g[0], sn[j]["ref"]]
            for hn, y in fills.items():
                if y["grades"]: gr.setdefault(str(hn), [y["grades"][0], y["ref"]])
        if b == "muslim": ar = {}                    # the 4 Muslim entries it can fill (2339, 5214, 7256, 7301) are omitted from hadith-api's chapter files, so the app never shows them
        for d, name, data in (("hadith-ar-sn", b, ar), ("hadith-sn", b, gr)):
            if data:
                os.makedirs(os.path.join(OUT, d), exist_ok=True)
                with open(os.path.join(OUT, d, name + ".json"), "w", encoding="utf-8", newline="\n") as fh:
                    fh.write("{\n" + ",\n".join(json.dumps(k, ensure_ascii=False) + ": " + json.dumps(v, ensure_ascii=False) for k, v in sorted(data.items(), key=lambda kv: float(kv[0]))) + "\n}\n")   # one entry per line
        empties = sum(1 for x in ds if not (x.get("text") or "").strip())
        rep[b] = dict(dataset=len(ds), sunnah=len(sn), anchors=len(P), empty=empties, filled=len(fills), by=dict(collections.Counter(why.values())),
                      sunnah_only=sum(1 for v in ar.values() if v[1]), agree_with_hadith_json=sum(1 for v in ar.values() if v[1] is None), conflicts=conflict, grades=len(gr), left=len(left))
    print(json.dumps(rep, indent=1))

if __name__ == "__main__":
    main()
