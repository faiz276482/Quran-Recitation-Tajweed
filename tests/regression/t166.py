# al-Albānī's number, grade and link beside hadith of the app (data/hadith-alb), and al-Mundhirī's at-Targhīb wa-t-Tarhīb as a book (own-books.js)
from playwright.sync_api import sync_playwright
import json,os,re
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","static","data")
rd=lambda *p:json.load(open(os.path.join(R,*p),encoding="utf-8"))
A={b:rd("hadith-alb",b+".json") for b in ("bukhari","muslim","abudawud","tirmidhi","nasai","ibnmajah","malik","adab")}
ok(all(re.fullmatch(r"(صحيح|حسن)( (صحيح|لغيره|موقوف))*",g) for a in A.values() for g in a["g"]),"numbers: the only words kept are his short grades")
ok(all(len(x)==3 and all(isinstance(y,int) for y in x) and x[0] in (0,1,2) and 0<x[1]<=(3775,8202,4100)[x[0]] for a in A.values() for L in a["h"].values() for x in L),"…else only numbers, all inside his books")
D=rd("hadith-lib","mundhiri.json");H=D["h"];TR=rd("hadith-lib","mundhiri-tr.json");n=[h[0] for h in H]
ok(n==sorted(n) and len(set(n))==len(n)>5700 and all(h[2].strip() for h in H),f"book: {len(H)} reports in order, each with its text")
G=[h[3][0] for h in H if h[3]]
ok(len(G)>5300 and all(len(g)==(6 if g[3] else 5) and len(g[1].split())<=(12 if g[2] else 4) for g in G),f"{len(G)} have his grade (at most four words) and his number")
ok(all((g[3]==0)==bool(re.match(r"صحيح|حسن",g[1])) for g in G if not g[2]),"his Ṣaḥīḥ volume holds only ṣaḥīḥ and ḥasan, the Ḍaʿīf one only weaker grades")
P1=[h for h in H if h[3] and h[3][0][2]];ok(len(P1)>20 and all("، " in h[3][0][1] for h in P1),f"{len(P1)} where he grades parts apart name every grade")
ok(len({(g[3],g[4]) for g in G})==len(G),"no number of his is given twice")
S=re.search(r'"mundhiri": \{.*?"secs": (\[.*?\n    \])',open(os.path.join(R,"..","..","src","data","hadith-books.js"),encoding="utf-8").read(),re.S);S=json.loads(S[1])
ok(S[0][2]==1 and all(sum(1 for x in n if s[2]<=x<=s[3]) for s in S) and sum(sum(1 for x in n if s[2]<=x<=s[3]) for s in S)==len(n),"every report stands in one of the 25 books")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);g=b.new_page(viewport={"width":390,"height":844});errs=[];net=[]
    g.on("pageerror",lambda e:errs.append(str(e)));g.on("request",lambda r:net.append(r.url));g.add_init_script("window.__sh=null;navigator.share=d=>{window.__sh=d;return Promise.resolve()}")
    card=lambda b,n:g.locator(f"article.hd:has([data-hbm='{b}|{n}'])").first
    def go(h):g.goto("http://localhost:8099/#"+h);g.wait_for_timeout(1500)
    go("hadith");ok("at-Targhīb wa-t-Tarhīb" in g.inner_text("#hdBody") and not any("hadith-lib" in u for u in net),"listed in the library, not loaded yet")
    go("hadith-mundhiri");ok(g.locator("#hdBody ul.list li").count()==25 and "fabricated" in g.inner_text("#hdBody") and "OpenITI" in g.inner_text("#hdBody"),"25 books, the warning about weak reports, the source")
    for k in (174,1766,2,5766):
        h=next(x for x in H if x[0]==k);go(f"hadith-mundhiri-{k}");c=card("mundhiri",k);t=c.inner_text()
        ok(c.locator(".hdar").text_content()==h[2],f"{k}: the text is the data's, letter by letter")
        a=c.locator(".hdalb a");q=h[3][0] if h[3] else None
        ok((a.count()==0 and "Not graded" in t) if not q else (f"{'Ḍaʿīf' if q[3] else 'Ṣaḥīḥ'} at-Targhīb {q[4]}" in t and a.first.get_attribute("href")==(f"https://shamela.ws/book/179/{q[5]}" if q[3] else f"https://en.tohed.com/hadith/sahih-al-targhib-wat-tarhib/{q[4]}/") and "His grade differs" not in t),f"{k}: his number, grade and link, or a clear “Not graded”")
        ok(c.locator("[data-ptpractice]").count()==0 and c.locator("[data-hsay=ar]").count()==1,f"{k}: no vowel marks: play, but no Practise")
    go(f"hadith-mundhiri-1313");ok("not for every word" in card("mundhiri",1313).inner_text(),"1313: says that his grade is not for every word")
    go("hadith-mundhiri-5766");c=card("mundhiri",5766);s=c.locator("details.hdsrcs");ok(s.count()==1 and s.get_attribute("open") is None,"al-Mundhirī's notes are folded")
    ok(g.evaluate("document.documentElement.scrollWidth<=innerWidth"),"nothing wider than the phone")
    go("hadith-tirmidhi-18");c=card("tirmidhi",18);t=c.locator(".hdalb").inner_text()
    ok("Ṣaḥīḥ al-Jāmiʿ 7325" in t and "sahih-al-jami-al-saghir/7325/" in c.locator(".hdalb a").first.get_attribute("href") and "His grade differs" in t,"Tirmidhi 18: number and link, and a warning because his grade for that book is weak")
    k,v=next((k,x) for k,L in A["muslim"]["h"].items() for x in L if x[0]==2 and len(L)==1);go("hadith-muslim-"+k)
    ok(card("muslim",k).locator(".hdalb a").first.get_attribute("href")==f"https://shamela.ws/book/9442/{v[2]}","aṣ-Ṣaḥīḥah opens at its page")
    card("muslim",k).locator("[data-hshare]").click();g.locator("#csSheet [data-shgo]").click();g.wait_for_timeout(900)
    ok(f"aṣ-Ṣaḥīḥah {v[1]}" in json.dumps(g.evaluate("window.__sh"),ensure_ascii=False),"Share carries his number")
    ok(not errs,"no page errors "+str(errs[:2]))
