"""second pass: finds what a program can see in all batches (signs, numbers, verse quotations, length). Hints to read, not errors.  python3 check.py [kind]"""
import collections, glob, json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); out = collections.defaultdict(list)
H = {"%g" % h[0]: h[2] for h in json.load(open(os.path.join(D, "../../static/data/hadith-lib/mundhiri.json"), encoding="utf-8"))["h"]}
T = {}
for f in sorted(glob.glob(D + "/[0-9]*.txt")):
    for n, b in re.findall(r"^#(\S+)\n(.*?)(?=^#|\Z)", open(f, encoding="utf-8").read(), re.S | re.M):
        T[n] = {k: v for k, v in re.findall(r"^([EUN]): ?(.*)$", b, re.M)}
rat = {}
for n, t in T.items():
    a, e, u = H[n], t["E"], t["U"]
    se, su = (collections.Counter(re.findall(r"~[htep]", x)) for x in (e, u))
    if se != su: out["signs"].append((n, dict(se), dict(su)))
    es = e.count("ﷺ") - ("مرفوع" in u and bool(re.search(r"to the Prophet ﷺ", e)))  # Urdu may say مرفوعاً without naming him
    if u.count("ﷺ") not in (es, e.count("ﷺ")): out["saw"].append((n, a.count("صلى الله عليه وسلم"), e.count("ﷺ"), u.count("ﷺ")))
    if sum(se.values()) != len(re.findall(r"رضي الله (?:تعالى )?عن", a)): out["radiya"].append((n, len(re.findall(r"رضي الله (?:تعالى )?عن", a)), sum(se.values())))
    ref = lambda x: sorted(re.findall(r"\d+:\d+", x))
    if ref(e) != ref(u): out["verse"].append((n, ref(e), ref(u)))
    if re.search(r"[؀-ۿ]", e): out["arabic-in-E"].append(n)
    if re.search(r"[A-Za-z]", re.sub(r"~[htep]", "", u)): out["latin-in-U"].append((n, re.findall(r"[A-Za-z]+", re.sub(r"~[htep]", "", u))[:4]))
    if e.count("“") != e.count("”") or u.count("“") != u.count("”"): out["quotes"].append(n)
    w = len(a.split()); rat[n] = (len(e.split()) / w, len(u.split()) / w, w)
    if w > 12 and not 1.0 <= rat[n][0] <= 2.4 or w > 12 and not 1.0 <= rat[n][1] <= 2.6: out["length"].append((n, w, round(rat[n][0], 2), round(rat[n][1], 2)))
    if re.search(r"\bO Man\b|\bMan ibn\b|\bibn Man\b", e): out["Man"].append(n)
    if "مہر" in u: out["mahr"].append(n)
assert len(T) == len(H)
for k, v in out.items():
    if len(sys.argv) < 2 or sys.argv[1] == k: print("==", k, len(v), *(v if len(sys.argv) > 1 else v[:12]), sep="\n   " if len(sys.argv) > 1 else " ")
