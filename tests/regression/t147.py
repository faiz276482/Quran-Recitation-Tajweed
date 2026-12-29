"""Inheritance: every family of a large set is worked out twice, by the app (node) and by the rules written a second time here; known cases of the scholars; money adds up.
And the four new guides: titles match points, every cited hadith exists in the hadith data and has the grading that is named, every pointer leads somewhere. No browser."""
import json,re,subprocess,itertools,os,sys,urllib.request
from fractions import Fraction as F
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..",".."))
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
src=open("src/js/guides/inheritance.js",encoding="utf8").read();eng=src[:src.index("const ihLoad=")]
def app(L,extra=""):
    js=eng+"\nconst L=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(JSON.stringify(L.map(H=>{const R=ihShare(H);return {stop:R.stop||0,none:R.none||0,left:R.left?[R.left.n,R.left.d]:0,awl:!!R.awl,radd:!!R.radd,r:R.rows.map(x=>[x.k,x.c,x.f.n,x.f.d]),m:[100,1234567.89,1].map(n=>ihMoney(n,R.rows).flat().reduce((a,b)=>a+b,0))}})))"
    return json.loads(subprocess.run(["node","-e",js],input=json.dumps(L),capture_output=True,text=True,check=True).stdout)
def mine(H):   # person by person: name -> share of all of that kind
    g=lambda k:H.get(k,0);S,D,M,Fa,B,Z,U=g("s"),g("d"),g("m"),g("f"),g("br"),g("si"),g("mb");kids=S+D;sib=B+Z+U;o={}
    if H["x"]=="f" and g("h"):o["sp"]=F(1,4) if kids else F(1,2)
    if H["x"]=="m" and g("w"):o["sp"]=F(1,8) if kids else F(1,4)
    if M:o["mo"]=F(1,6) if kids or sib>=2 else (1-o["sp"])/3 if Fa and "sp" in o else F(1,3)
    if Fa and kids:o["fa"]=F(1,6)
    if D and not S:o["da"]=F(1,2) if D==1 else F(2,3)
    kalalah=not kids and not Fa
    if U and kalalah:o["ut"]=F(1,6) if U==1 else F(1,3)
    if Z and not B and kalalah:o["si"]=F(1,2) if Z==1 else F(2,3)
    t=sum(o.values(),F(0));tail=None
    if S:tail=[("so",2*S),("da",D)]
    elif Fa:tail=[("fa",1)]
    elif B or (Z and D):tail=[("br",2*B),("si",Z)]
    if not o and not tail:return "none"
    if tail and t>=1 and B and U>=2 and "sp" in o and H["x"]=="f":return "stop"
    if t>1:o={k:v/t for k,v in o.items()}
    elif tail:
        n=sum(b for _,b in tail)
        for k,b in tail:
            if b and t<1:o[k]=o.get(k,F(0))+(1-t)*F(b,n)
    elif t<1:
        if "near" not in H:o["left"]=1-t
        elif H["near"]:o["near"]=1-t
        else:
            q={k:v for k,v in o.items() if k!="sp"}
            if not q:return "stop"
            z=sum(q.values());o.update({k:v+(1-t)*v/z for k,v in q.items()})
    return o
K={"Husband":"sp","Wife":"sp","Wives":"sp","Mother":"mo","Father":"fa","Son":"so","Sons":"so","Daughter":"da","Daughters":"da","Brother":"br","Brothers":"br","Sister":"si","Sisters":"si","Brothers and sisters by the mother":"ut","Brother or sister by the mother":"ut","His nearest male relative":"near","Her nearest male relative":"near"}
L=[]
for x,sp,s,d,m,f,br,si,mb,near in itertools.product("mf",(0,1,3),(0,1,2),(0,1,3),(0,1),(0,1),(0,1,2),(0,1,2),(0,1,2),(None,True,False)):
    H=dict(x=x,s=s,d=d,m=m,f=f,br=br,si=si,mb=mb,o=[])
    if x=="m":H["w"]=sp
    elif sp<3:H["h"]=sp
    else:continue
    if near is not None:H["near"]=near
    L.append(H)
A=app(L);bad=[];ns=0
for H,R in zip(L,A):
    w=mine(H);got="none" if R["none"] else "stop" if R["stop"] else {}
    if got=={}:
        for k,c,n,q in R["r"]:got[K[k]]=got.get(K[k],F(0))+F(n,q)
        if R["left"]:got["left"]=F(*R["left"])
        got={k:v for k,v in got.items() if v};w=w if isinstance(w,str) else {k:v for k,v in w.items() if v}
        if sum(got.values())!=1:bad.append(("sum",H,got))
        if not R["left"] and any(abs(a-b)>.004 for a,b in zip(R["m"],(100,1234567.89,1))):bad.append(("money",H,R["m"]))
    if got!=w:bad.append((H,got,w))
ok(not bad,f"{len(L)} families: the app and the second calculation agree, and every one adds up to the whole {bad[:2]}")
def case(n,want,**H):
    H={"x":"m","o":[],**H};R=app([H])[0];got={k:str(F(a,b)) for k,c,a,b in R["r"]};ok(got==want,n+" "+str(got))
case("wife, mother, 2 sons, 1 daughter",{"Wife":"1/8","Mother":"1/6","Sons":"17/30","Daughter":"17/120"},w=1,m=1,s=2,d=1)
case("husband, mother, two sisters: 3, 1, 4 of 8 (IslamQA 109214)",{"Husband":"3/8","Mother":"1/8","Sisters":"1/2"},x="f",h=1,m=1,si=2)
case("wife, both parents, three daughters: 27 parts (IslamQA 131556)",{"Wife":"1/9","Mother":"4/27","Father":"4/27","Daughters":"16/27"},w=1,m=1,f=1,d=3)
case("husband and both parents (IslamQA 169748)",{"Husband":"1/2","Mother":"1/6","Father":"1/3"},x="f",h=1,m=1,f=1)
case("wife and both parents (IslamQA 169748)",{"Wife":"1/4","Mother":"1/4","Father":"1/2"},w=1,m=1,f=1)
case("a daughter and a sister (al-Bukhārī 6734)",{"Daughter":"1/2","Sister":"1/2"},d=1,si=1)
case("two daughters, a wife and his brother, as with Saʿd’s daughters (at-Tirmidhī 2092)",{"Wife":"1/8","Daughters":"2/3","Brother":"5/24"},w=1,d=2,br=1)
case("mother and daughter, nobody else: it comes back 1 to 3",{"Mother":"1/4","Daughter":"3/4"},m=1,d=1,near=False)
S=app([dict(x="m",s=1,o=[k]) for k in("gp","ub","ms","dd","dv")]+[dict(x="m",s=1,o=["sc"]),dict(x="m",d=1,o=["sc"]),dict(x="m",m=1,f=1,o=["gp"]),dict(x="m",f=1,o=["ps"]),dict(x="m",si=1,o=["ps"])])
ok([bool(r["stop"]) for r in S]==[True]*5+[False,True,False,False,True],"it stops for the hard families, and only when that person matters")
# ---- the texts
j=lambda p,n:json.JSONDecoder().raw_decode((lambda t:t[t.index(n)+len(n):])(open(p,encoding="utf8").read()))[0]
FAITH=j("src/data/guide-faith.js","const FAITH=")+j("src/data/guide-seerah.js","const SEERAH=")+j("src/data/guide-medicine.js","const MEDICINE=");FAM=j("src/data/guide-family.js","const FAMILY=")+FAITH;secs=[(g["id"],x) for g in FAM for x in g["secs"]]
ok(all(len(x["pts"])==len(x["titles"]) for _,x in secs),"every point has its title")
bare_he=[t[:60] for _,x in secs for t in x["pts"]+[x["what"]] if (m:=re.search(r"\b([Hh]e|him) ﷺ",t)) and "Prophet ﷺ" not in t[:m.start()]]; ok(not bare_he,f"every line names the Prophet ﷺ first, never only “he” {bare_he[:3]}")
L=re.findall(r"\[\[[^|\]]+\|(https:[^\]]+)\]\]"," ".join(t for _,x in secs for t in x["pts"])); un=[t[:70] for g in FAITH for x in g["secs"] for t in x["pts"] if "(scholars’ ruling)" in t]; ok(len(L)>18 and not un,f"{len(L)} rulings link to the scholar's page; none in the faith guides or the Sīrah without a source {un[:2]}")
SR=next(g for g in FAITH if g["id"]=="seerah"); ids=[x["id"] for x in SR["secs"]]
ok(ids[:1]+ids[7:23]+ids[-4:]==["early","hijrah","madinah","battles","badr","uhud","betrayed","trench","qurayzah","mustaliq","hudaybiyah","khaybar","mutah","makkah","hunayn","tabuk","delegations","farewell","passing","character","left"] and len(ids)==27 and "{{include data/guide-seerah.js}}" in open("src/index.html",encoding="utf8").read(),"the Sīrah has its 26 chapters in order, the battles each on their own, then the stories left out")
unsourced=[t[:60] for x in SR["secs"] for t in x["pts"] if not re.search(r"\d+:\d+|(al-Bukhārī|Muslim|Dāwūd|Tirmidhī|Nasāʾī|Mājah) \d+|\]\]|hadith data|hadith 3620",t)]; ok(not unsourced,f"every line of the Sīrah has its source {unsourced[:3]}")
MD=next(g for g in FAITH if g["id"]=="medicine"); mi=[x["id"] for x in MD["secs"]]
ok(mi[:1]+mi[-3:]==["first","ruqyah","eye","left"] and len(mi)==20 and "{{include data/guide-medicine.js}}" in open("src/index.html",encoding="utf8").read(),"Islamic medicine has its 19 chapters, then the sayings left out")
un=[t[:60] for x in MD["secs"] for t in x["pts"] if not re.search(r"\d+:\d+|(al-Bukhārī|Muslim|Dāwūd|Tirmidhī|Nasāʾī|Mājah) \d+|\]\]|hadith data",t)]; ok(not un,f"every line of it has its source {un[:3]}")
wn=[a for x in MD["secs"] for a,t in zip(x["titles"],x["pts"]) if a.startswith("⚠️") and x["id"]!="first" and "|https://" not in t]; ok(not wn and "does not replace a doctor" in MD["intro"] and any("baby under one year" in a for x in MD["secs"] for a in x["titles"]),f"every health warning links its medical page, and the page says first that it does not replace a doctor {wn[:3]}")
# the story of each chapter (owner, 2026-12-29): every paragraph points to the points it tells ({{title}}), which hold the sources
st=[];sn=0
for g in (SR,MD):
    for x in g["secs"]:
        if x["id"]=="left":continue
        if not x.get("story"):st.append((x["id"],"no story"))
        for t in x.get("story",[]):
            r=re.findall(r"\{\{(.+?)\}\}",t);sn+=len(r)
            if not r or any(y not in x["titles"] for y in r) or re.search(r"\{\d",t):st.append((x["id"],t[:50]))
        m=re.search(r"\b([Hh]e|him) ﷺ"," ".join(x.get("story",[])));
        if m:st.append((x["id"],m[0]))
ok(not st and sn>150,f"every chapter of the Sīrah and of Islamic medicine opens with its story, each paragraph pointing to its points ({sn} pointers) {st[:4]}")
import glob;sg=[f for f in glob.glob("src/**/*.js",recursive=True)+["src/data/adhkar.json"] if "\u0613" in open(f,encoding="utf8").read()];ok(not sg,f"the words are written out, never the small sign {sg}")
ok("p.titles[i]" in open("src/js/guides/pillars.js",encoding="utf8").read(),"List shows the title above each point")
allg={"prayers":j("src/data/guide-prayers.js","const PRAYERS="),"ramguide":j("src/data/guide-ramadan.js","const RAMADAN="),"bidah":j("src/data/guide-bidah.js","const BIDAH="),"shirk":j("src/data/guide-shirk.js","const SHIRK="),**{g["id"]:g for g in FAM}}
SAH="Abū Ayyūb|Abū Bakr|Abū Dharr|Abū Mūsā|Abū Sufyān|[aA]l-(?:Barāʾ|Miqdād|ʿAbbās)|Anas|Asmāʾ|az-Zubayr|Bilāl|Fāṭimah|Hind|Ibn Masʿūd|Ibn ʿAbbās|Ibn Umm Maktūm|Jaʿfar|Jābir|Kaʿb|Khabbāb|Khadījah|Khubayb|Khālid|Muʿādh|Muṣʿab|Salmān|Saʿd|Sumayyah|Surāqah|Ṣuhayb|Thumāmah|Umm Salamah|Waḥshī|Zayd|ʿAbd ar-Raḥmān|ʿAbdullāh|ʿAlī|ʿAmmār|ʿAmr|ʿĀʾishah|ʿĀmir|ʿUmar|ʿUthmān|Ḥamzah|Ḥudhayfah|Ḥāṭib"; norad=[]; OTH=SAH.replace("|ʿAbd ar-Raḥmān|ʿAbdullāh","")+"|Abū (?:Salamah|Rāfiʿ|Hurayrah)|Ibn ʿUmar|Maymūnah|Zaynab|Qays|Thābit|Ubayy|al-Ḥasan(?! al-Baṣrī)|al-Ḥusayn"   # in the baby names “ʿAbdullāh and ʿAbd ar-Raḥmān” are names, not people
for x,W in [(x,SAH if gg is SR else OTH) for gg in [*allg.values(),j("src/data/guide-hajj-and-give.js","const HAJJ=")] for x in gg["secs"]]:
    for t in [*x.get("steps",[]),*x.get("pts",[]),x.get("what",""),re.sub(r"\{\{.*?\}\}"," "," ".join(x.get("story",[])))]:
        u=re.sub(r"“[^”]*”|\[\[.*?\]\]|\([^)]*\d[^)]*\)|Zubair ʿAlī Zaʾī|Banū ʿA[a-z]+ ibn ʿAwf"," ",t).replace(" b. "," ibn ")
        for nm in {m[0]:0 for m in re.finditer(rf"(?<![\wʿʾ-])(?<!ibn )(?:{W})(?![\wʿʾ])",u)}:
            if not re.match(r"[^.;:]{0,110}?raḍiya llāhu ʿan",u[u.index(nm)+len(nm):]):norad.append((x["id"],nm))
ok(not norad,f"every guide says raḍiya llāhu ʿanhu after the Companions' names {norad[:5]}")
P=[m for _,x in secs for t in x["pts"] for m in re.findall(r"\[\[[^|\]]+\|([a-z0-9]+)/([a-z0-9]+)\]\]",t)]
ok(P and all(any(s["id"]==b for s in allg[a]["secs"]) for a,b in P),f"{len(P)} pointers lead to a chapter")
DQs=open("src/js/guides/guide-family.js",encoding="utf8").read();ok(all(f"{e[2:]}:[" in DQs for g in FAM for e in g["top"]+[e for x in g["secs"] for e in x["ev"]]),"every āyah card exists")
D=os.environ.get("HADITH_DIR","/tmp/hd");os.makedirs(D,exist_ok=True);B={"al-Bukhārī":"bukhari","Muslim":"muslim","Abū Dāwūd":"abudawud","at-Tirmidhī":"tirmidhi","an-Nasāʾī":"nasai","Ibn Mājah":"ibnmajah"};T={}
try:
    for b in B.values():
        f=f"{D}/eng-{b}.json"
        if not os.path.exists(f):urllib.request.urlretrieve(f"https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/eng-{b}.json",f)
        T[b]={str(x.get("arabicnumber") if b=="muslim" else x["hadithnumber"]).split(".")[0]:x for x in reversed(json.load(open(f))["hadiths"])}
except Exception as e:print("not checked, no hadith data here:",e);T={}
# a hadith of a book that is not in the data: its page is linked, with the book, the number and who graded it (owner, 2026-12-29)
OB=r"Musnad Aḥmad|al-Adab al-Mufrad|Ibn Ḥibbān|al-Ḥākim|al-Bayhaqī|aṭ-Ṭayālisī|aṭ-Ṭabarānī|ad-Dārimī|Ṣaḥīḥ (?:al-Jāmiʿ|at-Targhīb)|aṣ-Ṣaḥīḥah";n=0;bad=[]
for g in FAITH:
    for x in g["secs"]:
        if x["id"]=="left":continue
        for t in x["pts"]:
            for m in re.finditer(rf"(?:{OB})[^\[\]().;]*?\d",t):
                n+=1
                if not (t[:m.start()].endswith("[[") and re.match(r"[^|\]]*\|https://(?:dorar\.net/h|en\.tohed\.com/hadith/|surahquran\.com/Hadith-|shamela\.ws/book/)[^\]]*\]\] — (?:ṣaḥīḥ|ḥasan) per [^)]*[^\W\d]\)",t[m.end():])):bad.append((x["id"],t[m.start():m.end()+30]))
ok(n>15 and not bad,f"{n} hadith from other books link their page and name who graded them ṣaḥīḥ or ḥasan {bad[:3]}")
if T:
    T["tirmidhi"]["3620"]["grades"]=[{**y,"grade":"Sahih"} if "Albani" in y["name"] else y for y in T["tirmidhi"]["3620"]["grades"]]   # the data cut it to “Munkar”: he said ṣaḥīḥ, only the mention of Bilāl is munkar (en.tohed.com/hadith/tirmidhi/3620)
    miss=[];wrong=[];n=0;ng=0
    G=lambda b,k,w:next((y["grade"] for y in T[b][k].get("grades",[]) if w in y["name"]),"")
    norm=lambda g:"daif" if "daif" in g.lower() else "sahih" if "sahih" in g.lower() and "hasan" not in g.lower() else "hasan"
    word=lambda w:"daif" if "ḍaʿīf" in w else "hasan" if "ḥasan" in w else "sahih"
    for gid,x in secs:
        for t in x["pts"]:
            for bk,nums in re.findall(r"(al-Bukhārī|Muslim|Abū Dāwūd|at-Tirmidhī|an-Nasāʾī|Ibn Mājah) (\d+(?:, \d+)*)",t):
                for k in nums.split(", "):
                    n+=1
                    if k not in T[B[bk]]:miss.append((gid,bk,k))
            for bk,k,g in re.findall(r"(Abū Dāwūd|at-Tirmidhī|an-Nasāʾī|Ibn Mājah) (\d+)(?: — |\)\. Scholars differ[^:]*: )([^).;]*)",t):
                b=B[bk];a,z=G(b,k,"Albani"),G(b,k,"Zubair");ng+=1
                if "per" in g:
                    ga=re.search(r"([^,;]*?) per al-Albānī",g);gz=re.search(r"([^,;]*?) per Zubair",t[t.index(k):]);
                    good=(not ga or word(ga[1])==norm(a)) and (not gz or word(gz[1].split("and")[-1])==norm(z))
                else:good=word(g)==norm(a) and word(g)==norm(z)
                if not good:wrong.append((bk,k,g,a,z))
    low=[(bk,k) for g in FAITH for x in g["secs"] if x["id"]!="left" for t in x["pts"]+[x["what"],g["intro"]] for bk,k in re.findall(r"(Abū Dāwūd|at-Tirmidhī|an-Nasāʾī|Ibn Mājah) (\d+)",t) if norm(G(B[bk],k,"Albani") or "daif")=="daif"]
    bare=[(bk,k) for g in FAITH for x in g["secs"] for t in x["pts"] for bk,k,e in re.findall(r"(Abū Dāwūd|at-Tirmidhī|an-Nasāʾī|Ibn Mājah) (\d+)(?!\d)( — )?",t) if not e]
    lf=[t for g in FAITH for x in g["secs"] if x["id"]=="left" for t in x["pts"]]; plain=[t[:60] for t in lf if re.search(r"[Nn]umbers? \d|\d in the Sunan",t)]; wk=[(bk,k) for t in lf for bk,k,e in re.findall(r"(Abū Dāwūd|at-Tirmidhī|an-Nasāʾī|Ibn Mājah) (\d+)( — ḍaʿīf)?",t) if norm(G(B[bk],k,"Albani") or "daif")=="daif" and not e]
    ok(not plain and not wk,f"a weak hadith left out is a reference that opens, with ḍaʿīf beside it, never a bare number {plain[:3]} {wk[:3]}")
    ok(not low and not bare,f"the guides of guide-faith.js, guide-seerah.js and guide-medicine.js use only hadith that al-Albānī graded ṣaḥīḥ or ḥasan, and each names its grading {low[:4]} {bare[:4]}")
    ok(not miss,f"{n} cited hadith numbers exist in the data {miss[:4]}");ok(not wrong,f"{ng} named gradings are those of the data {wrong[:6]}")
