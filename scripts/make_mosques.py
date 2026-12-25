#!/usr/bin/env python3
"""Build the Mosque Finder list: static/data/mosques/<MF_V>/ (index.json + one small file per area).

Source: Overture Maps "places" theme (open data: Meta, Microsoft, Foursquare and others; CDLA-Permissive-2.0, Foursquare part
Apache-2.0; no OpenStreetMap data in it), read from one Parquet file, e.g. the copy on Hugging Face:
  https://huggingface.co/datasets/do-me/overture-places  (places_04_2026.pyramid.parquet, 12 GB)

Usage: python3 scripts/make_mosques.py <places.parquet> <new version folder, e.g. 20261222a>     (needs: pip install duckdb)
Only the corrections changed (no 12 GB source needed): python3 scripts/make_mosques.py --fixes <old version> <new version>
A new build goes in a NEW folder name (the service worker caches by path): change MF_V + MF_FILES in src/js/mosques/mosque-list.js and delete the old folder.

Kept: a place whose NAME says it is a masjid (any common spelling or script), or an ʿīdgāh / Islamic centre that the source files
under mosques. Left out: dargāhs, shrines, imāmbārgāhs, madrasas, shops and hotels "near" a masjid.
The source gives each place a confidence score; below 0.4 a masjid is kept but flagged, and the app says "Location not confirmed".
Corrections: scripts/mosque_fixes.json = {rename:{id:name}, remove:[id], add:[[name, lat, lon, address]]} (a renamed one counts as confirmed).
Never fill or check this list from Google Maps data: Google's terms do not allow stored or derived lists.
Phones, e-mails and websites are not copied (many are private people's). Duplicates: same name within 200 m, or any two within 35 m.
"""
import sys, re, json, math, os, shutil, unicodedata, collections
if sys.argv[1] == "--fixes":   # apply mosque_fixes.json to the list already in the app
    import hashlib
    here = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(os.path.dirname(here), "static/data/mosques")
    FIX = json.load(open(os.path.join(here, "mosque_fixes.json"), encoding="utf8")); A, B = (os.path.join(D, v) for v in sys.argv[2:4])
    name = lambda t: "_".join(str(int(x)) if x == int(x) else repr(x) for x in t[:3])
    ix = json.load(open(A + "/index.json")); F = {tuple(t[:3]): json.load(open(f"{A}/{name(t)}.json", encoding="utf8")) for t in ix["t"]}
    seen = {m[0] for S in F.values() for m in S}; log = []
    assert all(i in seen for i in FIX["rename"]), "a renamed id is not in the list"
    for k, S in F.items():
        S[:] = [m for m in S if m[0] not in FIX["remove"] or log.append(("removed", m))]
        for m in S:
            if m[0] in FIX["rename"] and m[1] != FIX["rename"][m[0]]: m[1], m[2] = FIX["rename"][m[0]], ""; del m[6:]; log.append(("renamed", m))
    for n, la, lo, a in FIX["add"]:
        i = ("u" + hashlib.sha1(f"{n}{la}{lo}".encode()).hexdigest()[:12])[:10]
        if i in seen: continue
        k = [k for k in F if k[0] <= la < k[0] + k[2] and k[1] <= lo < k[1] + k[2]]; assert len(k) == 1, "no area file there: do a full build"
        near = [m for m in F[k[0]] if math.hypot(m[3] - la, (m[4] - lo) * math.cos(math.radians(la))) * 111195 < 35]; assert not near, f"already in the list: {near}"
        F[k[0]].append(m := [i, n, "", la, lo, a]); F[k[0]].sort(key=lambda m: (m[3], m[4])); log.append(("added", m)); assert len(F[k[0]]) <= 1500, "area file full: do a full build"
    os.rename(A, B)
    for t in ix["t"]:
        S = F[tuple(t[:3])]; assert S, "empty area file: do a full build"; t[3] = len(S)
        json.dump(S, open(f"{B}/{name(t)}.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    ix["n"] = sum(t[3] for t in ix["t"]); json.dump(ix, open(B + "/index.json", "w"), separators=(",", ":")); print(*log, ix["n"], sep="\n"); sys.exit()
import duckdb
SRC, VER = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "static/data/mosques", VER)
MAX = 1500          # masjids in one area file before it is split in four
W = (r"\bm[ao]s+?[jz]h?[iey]+[dt]s?h?\b|\bmas?jidh?\w*|\bmosji[dt]\w*|\bmesji[dt]\w*|\bmasz?h?i[dt]\b|\bmaszid\b|\bmadjid\b|\bmosqu[eé]e?s?\b|\bmosk[eé]e?[ën]?\w*|\bmoschee\w*|\bmoschea\b|\bmezquita\b|\bmesquita\b"
     r"|\bmu[sz]h?s?h?[ao]l+a[hk]?\b|\bmus+[ao]l+a[hk]?\b|\bmusol+ah?\b|\bsurau\b|\bmeunasah\b|\bc[aâ]m[iîı]+(s[iı])?\b|(ulu|sultan)[cç]amii?\b|\bmasjd\b|\bmescid\w*|\bcamii?\w*\b|\bd[zž]+amij\w*|\bxhami\w*|\bju'?m+a[h']? ?masj\w*|\bpalli ?vasal\b|\bpallivaasal\b"
     r"|مسجد|مساجد|جامع |^جامع|مصلى|مزگەوت|मस्जिद|मस्जीद|मसजिद|মসজিদ|মাসজিদ|মস্জিদ|மசூதி|பள்ளிவாசல்|మసీదు|മസ്ജിദ്|പള്ളി|ಮಸೀದಿ|મસ્જિદ|ਮਸਜਿਦ|මස්ජිද|පල්ලිය|มัสยิด|មស្ជិទ|ဗလီ|мечеть|мечет|мечит|мешіт|мешит|масжид|масчид|џамија|джамия|мәчет|清真寺|모스크|モスク|マスジド|τζαμί|τέμενος|מסגד|մզկիթ|მეჩეთი|መስጊድ|məscid|cümə")
WEAK = r"\bislami[ck]\w* ?(cent|soci|assoc|found|comm|cult|cong)\w*|\bmuslim (cent|soci|assoc|comm)\w*|\bcentre (islami|culturel islami)\w*|\bcentro (cultural )?isl[aá]mic\w*|\bislamisches? (zentrum|kultur)\w*"
EID = r"\be?i+d+[ -]?g[ah]+[ah]*\b|عید ?گاہ|عيدگاه|ईदगाह|ঈদগাহ?"
BAD = (r"\b(near|opp|opposite|behind|beside|next to|nearby|front of)\b|\b(hotel|oyo|resort|guest ?house|lodge|hostel|inn|suites?|apartments?|villas?|homestay|kost|kontrakan|pharmacy|medicals?|clinic|hospital|bank|atm|post office|police|parking|shop|store|toko|warung|restaurants?|cafe|kedai|bakery|biryani|catering|travels?|tours?|walks?|tailors?|mobiles?|motors?|garage|salon|jewell?ers?|traders?|enterprises?|furniture|electronics?|hardware|textiles?|studio|photography|properties|property|realty|estates?|consultants?|manpower|marketing|online|news|tv|radio|channel|page|lovers|fans|youth club|cricket|football|futsal|gym|kids|playground|graveyard|qabr[ia]+stan|cemetery|makam|museum|monument|ruins|supplier|suppliers|konstruksi|kubah|karpet|kontraktor|jual|sewa|rental|laundry|bengkel|salesman|remaja|ikatan|panitia|forum|alumni|halaqah?|kajian|tpq|tpa|tk|paud|sdit?|smpit?|smait?|mts|ponpes|pesantren|school|college|university|universitas|academy|akademi|kindergarten|nursery|institute|ngo)\b"
       r"|\b(masjid|mosque|masjidh) (road|rd|street|st|lane|gali|bus stop|metro|station|parking)\W*$|\b(imam ?bar+[ga]*[ah]*|imambar\w*|azakhana|aza khan\w*|ashurkhana|husain?iyya)\b|امام ?بارگاہ|इमामबाड़ा|\b(church|temple|mandir|gurud?wara|cathedral|chapel|synagogue|kirche|iglesia|parish)\b"
       r"|\b(camiseta|camisa|camino|camion|camila|camille|camilo|camiones|camioneta|camille?|camillo|camiño|caminho)\w*")
# a place word is fine in a masjid's name ("Station Masjid") only when the source files it under mosques
PLACE = r"\b(bus|station|halte|terminal|metro|market|bazaa?r|mall|park|garden|fountain)\b|\b(road|rd|street|st|lane|gali|chowk|more|mod|bridge|circle|tiraha|colony|nagar|jalan|jl|simpang)\W*$"
# without a masjid word in the name these are something else
NOT = r"\b(dargha?h?|durgah?|mazaa?r|maqbara|shrine|tomb|rauza|roza|ziyarat|astana|khanqah?|khanka|darbar|baba|pir|peer|maa?dra?s[ae]h?|madarsa|madersha|jamia|darul|dar[- ]ul|trust|tajbagh)\b|درگاہ|مزار|دربار|दरगाह|मज़ार"
rx = {k: re.compile(v, re.I) for k, v in dict(W=W, WEAK=WEAK, EID=EID, BAD=BAD, NOT=NOT, PLACE=PLACE).items()}
CATS = ("mosque", "religious_organization", "church_cathedral", "landmark_and_historical_building", "religious_school", "community_center", "cultural_center", "temple", "attractions_and_activities")
PRE = "(?i)mas|mos|mez|mesq|mus|mush|cami|mesc|xham|amij|surau|meunasah|pall|cümə|مسجد|مساجد|جامع|مصلى|مزگەوت|[ऀ-෿฀-๿က-႟ሀ-፿ក-៿Ѐ-ӿ一-鿿가-힯぀-ヿ]"

def clean(s):
    s = unicodedata.normalize("NFC", s or ""); s = re.sub(r"[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff\x00-\x1f]", " " if False else "", s)
    return re.sub(r"\s+", " ", s).strip(" ,.-–|•*_")
def latin(s): return bool(re.search(r"[A-Za-z]", s)) and not re.search(r"[^\u0000-\u024f\u1e00-\u1eff\u02b0-\u02ff\u2000-\u206f]", s)
def norm(s):
    s = unicodedata.normalize("NFKD", s.lower()); s = "".join(c for c in s if not unicodedata.combining(c))
    s = re.sub(r"\b(masjid|masjed|maszid|mosjid|mesjid|mosque|camii?|cami|the|al|as|an|ar|e|i|ul|wa)\b", " ", s)
    return re.sub(r"[\W_]+", "", s)
def dist(a, b):
    dy = (a[0]-b[0])*111195; dx = (a[1]-b[1])*111195*math.cos(math.radians(a[0])); return math.hypot(dx, dy)

con = duckdb.connect()
rows = con.execute(f"""select id, names.primary, names.common['en'], categories.primary, confidence, bbox.ymin, bbox.xmin, addresses[1].freeform, addresses[1].locality, addresses[1].country
  from read_parquet(?) where coalesce(operating_status,'open')<>'permanently_closed' and names.primary is not null
  and (categories.primary='mosque' or ((categories.primary is null or categories.primary in {CATS}) and regexp_matches(names.primary, ?)))""", [SRC, PRE]).fetchall()
stat, drop, L = collections.Counter(), collections.defaultdict(list), []
for i, n, en, cat, cf, la, lo, ad, loc, cc in rows:
    n = clean(n); t = clean(en) if isinstance(en, str) else ""
    nz = n.replace("\u200c", "").replace("\u200d", ""); both = nz + " " + t; mosq = cat == "mosque"
    w, eid, weak = rx["W"].search(both), rx["EID"].search(both), rx["WEAK"].search(both)
    why = None
    inst = mosq and re.search(r"\b(university|college|hospital|police|airport)\b.*\b(masjid|mosque)$", n, re.I) and not re.search(r"\b(near|opp|hotel)\b", n, re.I)
    cf = cf or 0
    if not n or len(n) > 90 or "@" in n or "http" in n.lower(): why = "name"
    elif (rx["BAD"].search(both) and not inst) or (not mosq and rx["PLACE"].search(both)): why = "bad"
    elif w: 
        if not mosq and re.search(r"പള്ളി|පල්ලිය|جامع", both) and not re.search("مسجد", both): why = "other word"   # also means church / university
    elif not mosq: why = "not mosque"
    elif rx["NOT"].search(both) and not eid: why = "shrine/madrasa"
    elif not (eid or (weak and cf >= .6)): why = "no masjid word"
    if why:
        stat[why] += 1; drop[why].append((cc, n)); continue
    main, sub = (t, n) if t and t != n and not latin(n) else (n, "")
    a = clean(ad)
    if loc and clean(loc).lower() not in a.lower(): a = (a + ", " if a else "") + clean(loc)
    if re.search(r"\+?\d[\d\s-]{8,}", a): a = clean(loc)          # a phone number typed into the address
    if a.lower() == main.lower(): a = ""
    L.append([i.replace("-", ""), main, sub, la, lo, a[:110], 1 if eid and not w else 0, cf, cc])
FIX = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "mosque_fixes.json"), encoding="utf8"))
seen = {m[0][:10] for m in L}; miss = [i for i in [*FIX["rename"], *FIX["remove"]] if i not in seen]; assert not miss, f"fixes for ids that are not in the source any more: {miss}"
L = [m for m in L if m[0][:10] not in FIX["remove"]]
for m in L:
    if m[0][:10] in FIX["rename"]: m[1], m[2], m[7] = FIX["rename"][m[0][:10]], "", 2
import hashlib
for n, la, lo, a in FIX["add"]: L.append(["u" + hashlib.sha1(f"{n}{la}{lo}".encode()).hexdigest()[:12], n, "", la, lo, a, 0, 2, "fix"])
# duplicates, best first: a real name before a bare "Masjid", then confidence
grid, keep = collections.defaultdict(list), []
L.sort(key=lambda m: (0 if norm(m[1]) else 1, -m[7]))
for m in L:
    p, k = (m[3], m[4]), norm(m[1]); cx, cy = int(p[0]//.003), int(p[1]//.003); r = max(1, math.ceil(1/max(.05, math.cos(math.radians(p[0])))))
    if any(dist(p, (o[3], o[4])) < (200 if norm(o[1]) == k and k else 60 if not k else 35) for x in (-1, 0, 1) for y in range(-r, r+1) for o in grid[cx+x, cy+y]): stat["duplicate"] += 1; continue
    grid[cx, cy].append(m); keep.append(m)
ids = collections.Counter(m[0][:10] for m in keep); assert max(ids.values()) == 1, "id clash: use more characters"
# area files: 10° squares, split in four while they hold more than MAX
if os.path.isdir(OUT): shutil.rmtree(OUT)
os.makedirs(OUT); index = []
def put(S, s, w, z):
    if not S: return
    if len(S) > MAX and z > .2:
        h = z/2
        for a in (0, 1):
            for b in (0, 1): put([m for m in S if (m[3] >= s+h) == bool(a) and (m[4] >= w+h) == bool(b)], s+a*h, w+b*h, h)
        return
    k = "_".join(str(int(x)) if x == int(x) else repr(float(x)) for x in (s, w, z))   # = [s,w,z].join("_") in the app
    index.append([s, w, z, len(S)]); S.sort(key=lambda m: (m[3], m[4]))
    json.dump([[m[0][:10], m[1], m[2], round(m[3], 5), round(m[4], 5), m[5]] + ([f] if (f := m[6] + (2 if m[7] < .4 else 0)) else []) for m in S], open(f"{OUT}/{k}.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
T = collections.defaultdict(list)
for m in keep: T[math.floor(m[3]/10)*10, math.floor(m[4]/10)*10].append(m)
for (s, w), S in sorted(T.items()): put(S, s, w, 10)
json.dump({"n": len(keep), "t": index}, open(f"{OUT}/index.json", "w"), separators=(",", ":"))
print("kept", len(keep), "in", len(index), "files,", round(sum(os.path.getsize(f"{OUT}/{f}") for f in os.listdir(OUT))/1e6, 1), "MB;", dict(stat))
print(collections.Counter(m[8] for m in keep).most_common(14))
if len(sys.argv) > 3:
    import random; random.seed(int(sys.argv[3]))
    for c in ("IN", "PK", "BD", "GB", "US", "TR", "SA", "ID"):
        print("\nKEPT", c, " | ".join(m[1] for m in random.sample([m for m in keep if m[8] == c], 45)))
    for k, v in drop.items():
        x = [n for c, n in v if c == "IN"] if k != "no masjid word" else [f"{c}:{n}" for c, n in v]
        print("\nDROPPED", k, " | ".join(random.sample(x, min(70, len(x)))))
