# al-Adab al-Mufrad (own-books.js): the library's first book that is not from hadith-api
from playwright.sync_api import sync_playwright
import json,os
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
DATA=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","static","data","hadith-lib","adab.json"),encoding="utf-8"))
H={x[0]:x for x in DATA["h"]}
TR=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","static","data","hadith-lib","adab-tr.json"),encoding="utf-8"))
ok(set(TR)=={f"{n:g}" for n in H} and all(v[0].strip() and v[1].strip() for v in TR.values()),"every report has an English and an Urdu translation")
ok(len(DATA["h"])==1343 and sorted({int(n) for n in H})==list(range(1,1323)) and all(x[3] and x[2].strip() for x in DATA["h"]),"data: 1 to 1322 without a gap, each with its text and a grade")
E=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","static","data","hadith-emb");V=[d for d in os.listdir(E) if os.path.isdir(os.path.join(E,d))]
IDS=json.load(open(os.path.join(E,V[0],"ids.json")));N=sum(map(len,IDS.values()))
LIB=lambda b:[x[0] for x in json.load(open(os.path.join(E,"..","hadith-lib",b+".json"),encoding="utf-8"))["h"]]
ok(len(V)==1 and list(IDS)[-3:]==["adab","mundhiri","suyuti"] and all(IDS[b]==LIB(b) for b in list(IDS)[-3:]) and all(os.path.getsize(os.path.join(E,V[0],l+".bin"))==N*384 for l in ("ar","en","ur")),"search index: this book, at-Targhīb and al-Jāmiʿ aṣ-Ṣaghīr stand last, every hadith in it")
GOOD=json.load(open(os.path.join(E,V[0],"sahih.json")))
ok(all(set(GOOD[b])=={x[0] for x in json.load(open(os.path.join(E,"..","hadith-lib",b+".json"),encoding="utf-8"))["h"] if x[3] and x[3][0][0].startswith(("Sahih","Hasan")) and not x[3][0][2]} for b in("mundhiri","suyuti")),"search index: the grades that rank the two collections are those on the cards")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);g=b.new_page(viewport={"width":390,"height":844});errs=[];net=[]
    g.on("pageerror",lambda e:errs.append(str(e)));g.on("request",lambda r:net.append(r.url))
    g.add_init_script("window.__sh=null;navigator.share=d=>{window.__sh=d;return Promise.resolve()}")
    card=lambda n:g.locator(f"article.hd:has([data-hbm='adab|{n}'])").first
    def go(h):g.goto("http://localhost:8099/#"+h);g.wait_for_timeout(1200)
    go("hadith");ok("al-Adab al-Mufrad" in g.inner_text("#hdBody") and not any("hadith-lib" in u for u in net),"listed in the library, its file not loaded yet")
    go("hadith-adab");ok(g.locator("#hdBody ul.list li").count()==57 and "OpenITI" in g.inner_text("#hdBody"),"57 chapters and its own credit")
    ok(g.locator("#hdW").count()==0,"no search box of its own: Search all books has it")
    ok(g.evaluate("document.documentElement.scrollWidth<=innerWidth"),"nothing wider than the phone")
    for n in [273,290,288,320,341.2,895,1322]:
        go(f"hadith-adab-{n:g}");c=card(f"{n:g}");c.wait_for(timeout=9000);t=c.inner_text();w=H[n][3][0]
        ok(c.locator(".hdar").text_content()==H[n][2],f"{n:g}: the text is the data's, letter by letter")
        ok((w[1] in t) if " " in w[1] else c.locator("p.hdsn").count()==0,f"{n:g}: his words stand there when they say more than the tag")
        ok(("not for every word" in t)==bool(w[2]),f"{n:g}: a grade of a part is marked")
        ok(c.locator("[data-ptpractice]").count()==0 and c.locator("[data-hsay=ar]").count()==1 and "hadith-api" not in t and c.locator(".hdown a").count()==2,f"{n:g}: Arabic can be played but not practised, two links to a published translation")
        ok(c.locator("details.hdaid:not([open])").count()==2 and [c.locator(f".hdtr[data-tl={l}]").text_content() for l in ("en","ur")]==TR[f"{n:g}"][:2],f"{n:g}: 🤖 English and Urdu, closed until tapped")
    go("hadith-adab-290");card(290).locator("[data-hshare]").click();g.locator("#csSheet [data-shgo]").click();g.wait_for_timeout(800);s=g.evaluate("window.__sh")["text"]
    ok(H[290][2][:60] in s and H[290][3][0][1] in s and "OpenITI" in s and "hadith-api" not in s,"share: text, grade in his words, where it is from")
    go("hadith-adab-273");card(273).locator("[data-hbm]").click();go("hadith-bookmarks");ok("Adab al-Mufrad 273" in g.inner_text("#hdBody"),"bookmark")
    go("hadith-search");ok(g.locator("#hssB option[value=adab]").count()==1,"smart search offers the book")
    h=g.evaluate("""()=>{const p=document.createElement('p');p.textContent='al-Adab al-Mufrad 716, Ṣaḥīḥ al-Adab al-Mufrad 551, al-Adab al-Mufrad 2000';document.body.append(p);refLinks(p);return [...p.querySelectorAll('a')].map(a=>a.getAttribute('href'))}""")
    ok(h==["#hadith-adab-716"],f"a citation opens it; another numbering or a number it does not have does not {h}")
    er=[e for e in errs];er and print(er);ok(not er,"no page errors");b.close()
