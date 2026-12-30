"""Which tests belong to which part of the app. tests/map.json is measured by  run_all.py --map  (see cover.py): {src file: {function: [tests that used it]}}."""
import json, os, re, subprocess
T = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(T); MAP = os.path.join(T, "map.json"); REG = os.path.join(T, "regression")
# --page <name>: every script that opens that page
PAGES = {
 "home": r"tag-seen|#home|hmCfg|homeWidgets", "quran-list": r"#quran\b(?!-)|renderList|rchip", "ayah": r"#surah-|#playB", "full-surah": r"data-v=.?.?full|setView\(.full|#fullPlay|\"full\"", "mushaf": r"mus(View|Book|Play|page|Mark)|\"mus\"|#page-",
 "tajweed-checker": r"engineReady|#mic\b|#rdRec|#ptMic|ptStart|ptcheck|winCheck|drill|chkTip", "swipe-cards": r"\.rail|ayRail", "theme": r"thSwitch|data-th|prefers-color|color_scheme", "hadith": r"#hadith(?!-search)", "hadith-search": r"#hadith-search|hss", "quran-search": r"#quran-search|qss",
 "guides": r"dua-s-(pillars|hajjguide|ramguide|prayers|bidah|shirk|virasat|purify|iman|tawbah|seerah|medicine)|FAMILY|FAITH|SEERAH|MEDICINE", "dua": r"#dua", "namaz": r"#namaz", "attendance": r"namaz-att|nz-att|pwBox", "mosque-finder": r"mosque-finder|mf-", "jamaat-times": r"__JT|jtSheet", "collections": r"collections|cpStart", "bookmarks": r"#bookmarks|dua-fav|mus-bm",
 "tasbih": r"#tasbih", "calendars": r"#hijri|ramadan-calendar|ramguide", "zakat": r"#zakat|zk2", "qibla": r"#qibla", "storage": r"#storage", "khatm": r"#khatm|khBox|khMark", "hifz-plan": r"hifz-plan|hifz-rev",
 "audio": r"playClip|t151|floatP|#playB|__urls|qari", "settings": r"csSheet|csAudio", "offline-backup": r"offHadith|offQuran|offS\b|backup|bkinfo", "reminders": r"nt-cfg|ntPlan|ntCard", "share": r"data-shgo|shareB|musSh|hshare", "list-or-cards": r"data-gdv", "counting": r"data-nzc|data-cntnext", "routes": r"rbPill|reflink|toolView"}
# changes that no function counter can see
LOOK = ["t102", "t118", "t119", "t124", "t131"]
OTHER = [(r"src/css/|src/index\.html", LOOK), (r"src/data/guide", ["t146", "t147"]), (r"src/workers/", ["t106", "t113", "t122", "t123"]), (r"src/data/(quran-|text|tajweed|segs|surah|ipk|trans|tr)|scripts/split", ["t110", "t114", "t125", "t143", "t144"]), (r"src/data/adhkar|src/data/.*(pray|hajj|ramadan|shirk|bidah|pil)", "dua"),
 (r"hadith-emb", "hadith-search"), (r"quran-emb", "quran-search"), (r"static/data/hadith|src/data/.*hadith", "hadith"), (r"static/data/mosques|scripts/.*mosque", "mosque-finder"), (r"static/data/ur-", ["t114"]), (r"static/sw\.js", "offline-backup"), (r"^server/", "jamaat-times")]
num = lambda t: int(re.sub(r"\D", "", t))
def scripts(): return sorted((f[:-3] for f in os.listdir(REG) if re.match(r"t\d+\.py$", f)), key=num)
def page(name):
    if name not in PAGES: raise SystemExit("No such page. Pages: " + ", ".join(PAGES))
    return [t for t in scripts() if re.search(PAGES[name], open(os.path.join(REG, t + ".py"), encoding="utf8").read())]
def changed(base):
    """{file: changed line numbers} against base (default: where this branch left main), uncommitted work included"""
    g = lambda *a: subprocess.run(["git", "-C", ROOT, *a], capture_output=True, text=True, errors="replace").stdout
    base = base or g("merge-base", "HEAD", "origin/main").strip() or "HEAD"; out, f = {}, None
    for l in g("diff", "-U0", base, "--", "src", "static", "server", "scripts", "tests").splitlines():
        if l.startswith("+++ "): f = l[6:] if l[4:] != "/dev/null" else None; out.setdefault(f, []) if f else None
        m = re.match(r"@@ -\S+ \+(\d+)(?:,(\d+))?", l)
        if m and f: a, n = int(m[1]), int(m[2] or 1); out[f] += range(a, a + max(1, n))
    for f in g("ls-files", "-o", "--exclude-standard", "src", "static", "tests").splitlines(): out[f] = [1]
    return out
def touched(base=None, warn=None):
    """{test: why}; warn (a list) gets the changed functions that every page runs at start-up"""
    M = json.load(open(MAP, encoding="utf8")); why = {}
    add = lambda ts, w: [why.setdefault(t if isinstance(t, str) else f"t{t}", w) for t in ts]
    for f, lines in changed(base).items():
        m = re.match(r"tests/regression/(?:expected/)?(t\d+)\.", f)
        if m: add([m[1]] if m[1] in scripts() else [], f); continue
        fns = M["files"].get(f[4:]) if f.startswith("src/js/") else None
        if fns is None:
            if f.startswith("src/js/") and os.path.basename(f) == "releases.js": add(["t109"], f)
            for r, ts in OTHER:
                if re.search(r, f): add(page(ts) if isinstance(ts, str) else ts, f)
            continue
        src = open(os.path.join(ROOT, f), encoding="utf8").read().splitlines(); hit = set(); names = [n for n in fns if n]
        st = {x.split("|")[1] for x in M.get("startup", []) if x.startswith(f[4:] + "|")} - {""}; core = set()
        for n in lines:
            for k in range(min(n, len(src)) - 1, -1, -1):          # the function written on this line, or the nearest one above it
                has = lambda x: re.search(r"(?<![\w$.])" + re.escape(x) + r"\s*(=(?!=)|\([^()]*\)\s*\{)", src[k]); core |= {x for x in st if has(x)} if k == n - 1 else set()
                h = {x for x in names if re.search(r"(?<![\w$.])" + re.escape(x) + r"\s*(=|\(|:)", src[k])}
                if h: hit |= {(x) for x in h}; break
        if core and warn is not None: warn.append(f"{f[4:]}: " + ", ".join(sorted(core)[:6]))
        for x in sorted(hit) or list(fns): add(fns[x], f"{f[4:]}" + (f" · {x}()" if x and hit else ""))
    return dict(sorted(((t, w) for t, w in why.items() if t in scripts()), key=lambda x: num(x[0])))
def write(cov, startup):
    """cov = {test: [\"js/…|function\"]}; what every page runs at start-up says nothing about a test, so it is left out"""
    F = {}
    for t, L in cov.items():
        for x in L:
            if x in startup: continue
            f, n = x.split("|"); F.setdefault(f, {}).setdefault(n, []).append(num(t))
    for f in F: F[f] = {n: sorted(set(v)) for n, v in sorted(F[f].items())}
    with open(MAP, "w", encoding="utf8") as o:
        o.write('{"files":{\n' + ",\n".join(json.dumps(f) + ":" + json.dumps(F[f], ensure_ascii=False, separators=(",", ":")) for f in sorted(F)) + "\n},\n\"startup\":" + json.dumps(sorted(startup), ensure_ascii=False, separators=(",", ":")) + "}\n")
    draw(F)
def merge(cov, startup):
    """measure some tests again and leave the others as they were"""
    M = json.load(open(MAP, encoding="utf8")); mine = {num(t) for t in cov}; old = {}
    for f, d in M["files"].items():
        if f.startswith("js/") and not os.path.exists(os.path.join(ROOT, "src", f)): continue
        for n, L in d.items():
            for t in L:
                if t not in mine: old.setdefault(f"t{t}", []).append(f + "|" + n)
    write({**old, **cov}, startup | set(M.get("startup", [])))
def draw(F):
    P = {p: page(p) for p in PAGES}; few = lambda L: " ".join(L)
    s = "# Test map\n\nMade by `python3 tests/run_all.py --map`; do not edit.\n\n- Only what a change touched: `python3 tests/run_all.py --touched` (add `--list` to see it without running).\n- One page: `python3 tests/run_all.py --page mushaf`.\n\n## Pages → tests\n\n```mermaid\nmindmap\n  root((Quran Tajweed Reader))\n"
    G = {"Quran": ["quran-list", "ayah", "full-surah", "mushaf", "quran-search", "khatm", "hifz-plan", "tajweed-checker", "swipe-cards", "collections", "audio"], "Hadith and duas": ["hadith", "hadith-search", "dua", "guides", "bookmarks"], "Prayer": ["namaz", "attendance", "reminders", "mosque-finder", "jamaat-times", "qibla", "tasbih"], "Year": ["calendars", "zakat"], "App": ["home", "settings", "share", "list-or-cards", "counting", "theme", "storage", "offline-backup", "routes"]}
    for a, L in G.items():
        s += f"    {a}\n" + "".join(f"      {p}\n        {len(P[p])} tests\n" for p in L)
    s += "```\n\n| Page (`--page`) | Tests |\n|---|---|\n" + "".join(f"| {p} | {few(P[p])} |\n" for p in PAGES)
    s += "\n## Code → tests\n\nTests that use at least one function of the file beyond what every page runs at start-up.\n\n| File | Tests |\n|---|---|\n"
    for f in sorted(F):
        t = sorted({x for v in F[f].values() for x in v}); s += f"| `{f}` | {len(t)}: {few('t%d' % x for x in t) if len(t) <= 40 else 'most of them; --touched picks by function'} |\n"
    open(os.path.join(T, "MAP.md"), "w", encoding="utf8").write(s)
