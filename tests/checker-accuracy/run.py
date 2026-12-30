"""HOW GOOD IS THE RECITATION CHECKER? Real recordings through the app's own checker, compared with the saved results.

SPECIAL: not part of the regression suite and never run by itself (it needs internet, a ~78 MB download and about 10 minutes). Offer it to the owner
when the checker changes (src/workers/, its model, or how a recording is prepared); run it when he says yes. See README.md.

  sh scripts/build.sh                                      # the test runs site/ as it was built last
  python3 tests/checker-accuracy/run.py                    # compare with expected.json, print the accuracy
  python3 tests/checker-accuracy/run.py --set drop,swap    # only these sets
  python3 tests/checker-accuracy/run.py --loose | --high   # Strict off | the High accuracy model (accuracy only: expected.json holds Strict + Standard)
  python3 tests/checker-accuracy/run.py --against <commit> # the site/ of that commit instead of this one
  python3 tests/checker-accuracy/run.py --save             # the owner accepts the new results: write expected.json
  python3 tests/checker-accuracy/run.py --fresh            # listen to everything again

Every result is kept as it comes (~/.cache/checker-accuracy/runs/, one file per checker and settings; owner, 2026-12-30): the same checker is never
run twice. --save after a run takes seconds, and a run that was stopped goes on where it was. Any change to the checker starts a new file.
"""
import argparse, functools, hashlib, http.server, io, json, os, re, subprocess, sys, tarfile, tempfile, threading, time, urllib.request
from collections import Counter
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); J = lambda *p: os.path.join(HERE, *p)
A = argparse.ArgumentParser(); A.add_argument("--set"); A.add_argument("--loose", action="store_true"); A.add_argument("--high", action="store_true"); A.add_argument("--against"); A.add_argument("--save", action="store_true"); A.add_argument("--fresh", action="store_true"); A = A.parse_args()
CACHE = os.path.join(os.path.expanduser("~"), ".cache", "checker-accuracy"); os.makedirs(CACHE + "/qari", exist_ok=True)
ALL = json.load(open(J("set.json"), encoding="utf8")); BY = {x["f"]: x for x in ALL}; SETS = list(dict.fromkeys(x["set"] for x in ALL)); want = A.set.split(",") if A.set else SETS
if set(want) - set(SETS): sys.exit("Sets: " + ", ".join(SETS))
if A.save and (A.loose or A.high or A.against): sys.exit("--save keeps only the normal settings of this version")
L = [x for x in ALL if x["set"] in want]

# the qaris: from EveryAyah, kept outside the repo; a file that is no longer the same is left out and named
need = {x["f"] for x in L if "url" in x} | {f for x in L if "cut" in x for f in (x["of"], x.get("by_of")) if f}; gone = []
for f in sorted(need):
    p = f"{CACHE}/qari/{f}"
    if not os.path.exists(p):
        try: b = urllib.request.urlopen(urllib.request.Request(BY[f]["url"], headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read()
        except Exception as e: gone.append(f"{f} ({e})"); continue
        if hashlib.sha256(b).hexdigest() != BY[f]["sha256"]: gone.append(f + " (changed at the source)"); continue
        open(p, "wb").write(b)
lost = {g.split(" ")[0] for g in gone}; L = [x for x in L if not {x["f"], x.get("of"), x.get("by_of")} & lost]
if gone: print("LEFT OUT, not the recording of the saved test:", *gone[:10], sep="\n  ")

site = os.path.join(ROOT, "site")
if A.against:
    site = tempfile.mkdtemp(); tarfile.open(fileobj=io.BytesIO(subprocess.run(["git", "-C", ROOT, "archive", A.against, "site"], capture_output=True, check=True).stdout)).extractall(site, filter="data"); site += "/site"
class Web(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        m = re.match(r"/__(clips|qari)/([\w.]+)$", path); return super().translate_path(path) if not m else J("clips", m[2]) if m[1] == "clips" else f"{CACHE}/qari/{m[2]}"
    def log_message(self, *a): pass
web = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Web, directory=site)); threading.Thread(target=web.serve_forever, daemon=True).start(); U = f"http://localhost:{web.server_port}/"

# how the app prepares a recording (toPCM16k, trim, rmsOf) is private to the page: the same source is taken from it
app = open(site + "/js/app.js", encoding="utf8").read(); i = app.index("async function toPCM16k"); rms = re.search(r"function rmsOf\([\s\S]*?\n(?=[a-zA-Z/])", app)[0]
PREP = "(()=>{" + rms + "\n" + app[i:app.index("async function send(blob)", i)].replace("async function toPCM16k(", "window.toPCM16k=async function(", 1) + "})()"
RUN = """async ({x,loose})=>{const get=async f=>toPCM16k(await (await fetch((f.endsWith('.mp3')?'/__qari/':'/__clips/')+f)).blob());let a=await get(x.of||x.f);
 if(x.cut){const by=x.by_of?(await get(x.by_of)).slice(...x.by_cut):new Float32Array(0),z=a.slice(x.cut[1]),o=new Float32Array(x.cut[0]+by.length+z.length);o.set(a.slice(0,x.cut[0]));o.set(by,x.cut[0]);o.set(z,x.cut[0]+by.length);a=o}
 const m={surah:x.s,ayah:x.a,audio:a,strict:!loose},r=await ask(x.i1!=null?{...m,type:'winCheck',i0:x.i0,i1:x.i1,k:x.i0}:{...m,type:'check',passes:2});
 return r.words.map(w=>[w.ok?1:w.maybe?2:0,w.heard||'',w.notes||[]])}"""      # 1 right, 2 unsure (gold), 0 wrong (red); the sounds the checker heard; its remarks
page = open(site + "/index.html", encoding="utf8").read(); part = lambda i: re.search(r'<script[^>]*id="' + i + r'"[^>]*>([\s\S]*?)</script>', page)[1]
key = hashlib.sha256("\n".join([part(i) for i in ("phonemes", "py-imam", "py-lev", "py-fuzzy", "py-glue", "js-mel", "js-hear", "js-worker")] + [PREP, RUN, str(A.loose), str(A.high)]).encode()).hexdigest()[:16]
KEPT = f"{CACHE}/runs/{key}.json"; os.makedirs(CACHE + "/runs", exist_ok=True); SIG = lambda x: hashlib.sha256(json.dumps(x, sort_keys=True).encode()).hexdigest()[:12]
OLD = json.load(open(KEPT, encoding="utf8")) if os.path.exists(KEPT) and not A.fresh else {}     # {file: [signature of its line in set.json, result]}
def keep():
    OLD.update({f: [SIG(BY[f]), r] for f, r in R.items() if r}); open(KEPT + ".new", "w", encoding="utf8").write(json.dumps(OLD, ensure_ascii=False)); os.replace(KEPT + ".new", KEPT)
R = {x["f"]: OLD[x["f"]][1] for x in L if x["f"] in OLD and OLD[x["f"]][0] == SIG(x)}; todo = [x for x in L if x["f"] not in R]
if R: print(f"Kept from the last run of this same checker: {len(R)}; still to hear: {len(todo)}", flush=True)
px = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
if todo:
    with sync_playwright() as p:
        b = p.chromium.launch_persistent_context(CACHE + "/browser", executable_path=os.environ.get("CHROME_EXE") or None, viewport={"width": 390, "height": 844}, service_workers="block", **({"proxy": {"server": px, "bypass": "localhost,127.0.0.1"}} if px else {}))
        g = b.new_page(); g.set_default_timeout(600000); g.goto(U + "#surah-1"); g.wait_for_timeout(1500)
        if A.high: g.evaluate("localStorage.setItem('chk-q','\"high\"')"); g.reload(); g.wait_for_timeout(1500)
        print("Loading the checker…", flush=True); g.evaluate("engineReady().then(()=>1)"); g.evaluate(PREP); t = time.time()
        for n, x in enumerate(todo, 1):
            try: R[x["f"]] = g.evaluate(RUN, {"x": x, "loose": A.loose})
            except Exception as e: R[x["f"]] = None; print("  could not check", x["f"], str(e)[:150])
            if n % 10 == 0: keep()
            if n % 50 == 0: print(f"  {n} of {len(todo)}, {time.time() - t:.0f} s", flush=True)
        b.close()
    keep()

# rule by rule: the learners' āyah (5:109) holds a munfaṣil, a ghunnah, an ikhfāʾ and a qalqalah, and `people` say how each was said
RULES = [("munfaṣil held 2 or less", 3, "munfasil", lambda t: run(t, "ا") <= 2, lambda t: run(t, "ا") >= 4), ("ghunnah left out", 4, "ghunnah", lambda t: run(t, "ن") <= 2, lambda t: run(t, "ن") >= 4),
         ("ikhfāʾ: a clear nūn", 5, "ikhfa", lambda t: "ں" not in t and run(t, "ن") == 1, lambda t: "ں" in t), ("no qalqalah", 7, "qalqalah", lambda t: "ڇ" not in t, lambda t: "ڇ" in t)]
run = lambda t, c: max([len(m) for m in re.findall(c + "+", t)] or [0])
REMARKS = {f: [w[2] for w in r] for f, r in R.items() if r}; R = {f: r and [w[:2] for w in r] for f, r in R.items()}
pc = lambda a, b: f"{100 * a / b:.1f} %" if b else "–"
print("\nACCURACY (" + ("Strict off" if A.loose else "Strict") + ", " + ("High" if A.high else "Standard") + (", " + A.against if A.against else "") + ")")
for s in want:
    X = [(x, R[x["f"]]) for x in L if x["set"] == s and R.get(x["f"])]; W = [w for _, r in X for w in r]
    if s in ("drop", "swap"):
        on = sum(r[x["i"]][0] != 1 for x, r in X if x["i"] < len(r)); by = sum(any(0 <= k < len(r) and r[k][0] != 1 for k in (x["i"] - 1, x["i"] + 1)) for x, r in X if x["i"] < len(r) and r[x["i"]][0] == 1)
        print(f"  {s}: one word {'cut out' if s == 'drop' else 'replaced'} in {len(X)} āyāt: marked on the word {on}, beside it {by}, missed {len(X) - on - by}")
    elif s == "qdat":
        c = Counter((t, int(w[0] == 1)) for x, r in X if len(r) == len(x["right"]) for t, w in zip(x["right"], r)); n = sum(c.values())
        print(f"  {s}: same verdict as people {pc(c[1, 1] + c[0, 0], n)} of {n} words; right words marked wrong {pc(c[1, 0], c[1, 0] + c[1, 1])}; mistakes found {pc(c[0, 0], c[0, 0] + c[0, 1])}")
        c = Counter()      # `right` in set.json lets a munfaṣil of 2 and a missing qalqalah pass; the app teaches 4–5 counts and the bounce
        for x, r in X:
            p = x["people"].split(" "); t = list(x["right"])
            if len(p) == 8 == len(r):
                for name, i, word, wrong, right in RULES: t[i] = 0 if name[0] in "mn" and wrong(p[i]) else t[i]
            if len(t) == len(r): c.update((a, int(w[0] == 1)) for a, w in zip(t, r))
        print(f"    by the rules the app teaches: same verdict {pc(c[1, 1] + c[0, 0], sum(c.values()))}; right words marked wrong {pc(c[1, 0], c[1, 0] + c[1, 1])}; mistakes found {pc(c[0, 0], c[0, 0] + c[0, 1])}")
        for name, i, word, wrong, right in RULES:
            Y = [(x["people"].split(" "), REMARKS[x["f"]]) for x, r in X]; Y = [(p[i], any(word in n for n in m[i])) for p, m in Y if len(p) == 8 == len(m)]; A_, B_ = [m for p, m in Y if wrong(p)], [m for p, m in Y if right(p)]
            print(f"    {name}: marked {sum(A_)} of {len(A_)}; said right but marked {sum(B_)} of {len(B_)}")
    else: print(f"  {s}: {len(X)} recordings, {len(W)} words: right {pc(sum(w[0] == 1 for w in W), len(W))}, unsure {sum(w[0] == 2 for w in W)}, wrong {sum(w[0] == 0 for w in W)}")
E = json.load(open(J("expected.json"), encoding="utf8")) if os.path.exists(J("expected.json")) else {}
if A.save:
    E.update({k: v for k, v in R.items() if v}); open(J("expected.json"), "w", encoding="utf8").write("{\n" + ",\n".join(json.dumps(x["f"]) + ":" + json.dumps(E[x["f"]], ensure_ascii=False, separators=(",", ":")) for x in ALL if x["f"] in E) + "\n}\n"); print("Saved: expected.json"); sys.exit()
if A.loose or A.high: sys.exit()
D = [x for x in L if R.get(x["f"]) != E.get(x["f"])]; V = [x for x in D if [w[0] for w in R.get(x["f"]) or []] != [w[0] for w in E.get(x["f"]) or []]]
print(f"\nAGAINST THE SAVED RESULTS: {len(L) - len(D)} of {len(L)} recordings the same, sound for sound; {len(V)} with another verdict")
for x in V[:25]: print(f"  {x['f']} ({x['s']}:{x['a']})", "was", "".join(str(w[0]) for w in E.get(x["f"]) or []), "now", "".join(str(w[0]) for w in R.get(x["f"]) or []))
print("PASS nothing changed" if not D else "CHANGED: better or worse? Show the owner the accuracy above beside README.md; --save only when he accepts it"); sys.exit(1 if D else 0)
