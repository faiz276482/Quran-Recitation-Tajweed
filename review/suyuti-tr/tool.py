"""al-Jāmiʿ aṣ-Ṣaghīr: tools for the AI translation (rules: README.md here).
    python3 tool.py list              every batch: numbers, and whether NNN.txt is there
    python3 tool.py ar 012            the Arabic of batch 012 (T = text, S = as-Suyūṭī's source line), to translate
    python3 tool.py show 012          the same with English, Urdu and note, to check
    python3 tool.py check [012 …]     what is missing or breaks a rule (all batches when none is named); exit 1 on a hard mistake
A batch = up to 150 hadith or 2,500 Arabic words, always cut the same way, so NNN.txt always means the same hadith."""
import json, os, re, sys

D = os.path.dirname(os.path.abspath(__file__))
H = json.load(open(os.path.join(D, "../../static/data/hadith-lib/suyuti.json"), encoding="utf-8"))["h"]
B = [[]]; w = 0
for h in H:
    if len(B[-1]) == 150 or w > 2500: B.append([]); w = 0
    B[-1].append(h); w += len(h[2].split())
path = lambda k: os.path.join(D, "%03d.txt" % k)


def read(k):
    R = {}; n = None
    for i, l in enumerate(open(path(k), encoding="utf-8").read().split("\n"), 1):
        if l.startswith("#"):
            n = l[1:].strip()
            if n in R: print(f"{k:03d}:{i} twice: {n}")
            R[n] = {}
        elif l.strip():
            if l[:2] not in ("E:", "U:", "N:") or n is None or l[0] in R[n]: print(f"{k:03d}:{i} line not understood: {l[:60]}"); return None
            R[n][l[0]] = l[2:].strip()
    return R


def check(k):
    R = read(k); hard = R is None; R = R or {}; soft = []
    want = ["%g" % h[0] for h in B[k - 1]]
    for n in want:
        if n not in R: print(f"{k:03d} missing {n}"); hard = True
    for n in R:
        if n not in want: print(f"{k:03d} not of this batch: {n}"); hard = True
    for h in B[k - 1]:
        n = "%g" % h[0]; r = R.get(n)
        if not r: continue
        e, u = r.get("E", ""), r.get("U", "")
        if not e or not u: print(f"{n} English or Urdu is missing"); hard = True; continue
        if re.search(r"[\u0600-\u06FF]", e.replace("ﷺ", "")): print(f"{n} Arabic letters in the English"); hard = True
        if re.search(r"[A-Za-z]", re.sub(r"~[hetp]", "", u)): print(f"{n} Latin letters in the Urdu"); hard = True
        if re.search(r"[يك\u064B-\u0652]", u): print(f"{n} Arabic ي / ك or vowel marks in the Urdu: write ی / ک"); hard = True
        if re.search(r"~(?![hetp]\b)", e + " " + u): print(f"{n} unknown sign after ~"); hard = True
        for t, name in ((e, "English"), (u, "Urdu")):
            if re.search(r"(?:the Prophet|Messenger of Allah|نبی کریم|رسول اللہ)(?! ?ﷺ)(?!’s ﷺ)", t): soft.append(f"{n} {name}: the Prophet without ﷺ")
        if len(re.findall(r"~[hetp]", e)) != len(re.findall(r"~[hetp]", u)): soft.append(f"{n} the ~ signs differ between English and Urdu")
        a = len(h[2].split())
        if a > 6 and not 0.7 < len(u.split()) / a < 3.6: soft.append(f"{n} Urdu has {len(u.split())} words for {a} Arabic ones")
        if a > 6 and not 0.8 < len(e.split()) / a < 4: soft.append(f"{n} English has {len(e.split())} words for {a} Arabic ones")
    for s in soft: print("  look:", s)
    print(f"{k:03d}: {len(R)} of {len(want)}, {len(soft)} to look at" + (", MISTAKES" if hard else ""))
    return hard


a = sys.argv[1:] or ["list"]; K = [int(x) for x in a[1:]]
if a[0] == "list":
    for k, b in enumerate(B, 1): print("%03d  %g-%g  %d hadith %s" % (k, b[0][0], b[-1][0], len(b), "done" if os.path.exists(path(k)) else ""))
elif a[0] in ("ar", "show"):
    R = read(K[0]) if a[0] == "show" else {}
    for h in B[K[0] - 1]:
        n = "%g" % h[0]; print("#" + n + "\nT: " + h[2] + "\nS: " + h[4].replace("\n", " / "))
        for x, t in R.get(n, {}).items(): print(x + ": " + t)
elif a[0] == "check": sys.exit(any([check(k) for k in K or [k for k in range(1, len(B) + 1) if os.path.exists(path(k))]]))
