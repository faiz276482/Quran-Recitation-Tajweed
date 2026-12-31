# al-Jāmiʿ aṣ-Ṣaghīr with its additions (as-Suyūṭī) as a book: text, grades, source letters (own-books.js, scripts/make_hadith_suyuti.py)
from playwright.sync_api import sync_playwright
import json,os,re
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..")
rd=lambda *p:json.load(open(os.path.join(R,"static","data","hadith-lib",*p),encoding="utf-8"))
H=rd("suyuti.json")["h"];TR=rd("suyuti-tr.json");n=[h[0] for h in H]
ok(n==sorted(n) and len(set(n))==len(n)>14500 and all(h[2].strip() for h in H),f"{len(H)} hadith in order, each with its text")
ok(not any(re.search(r"صلى الله عليه وسلم|[;#|]|164[89]",h[2]) for h in H),"no letter is left broken as the corpus had it")
ok(sum("\u0670" in h[2] for h in H)>800,"the small alif is back")
G=[h[3][0] for h in H if h[3]]
ok(len(G)>14200 and all(len(g)==(6 if g[3] else 5) and len(g[1].split())<=(5 if g[2] else 2) for g in G),f"{len(G)} have his grade in a word or two and his number, nothing more")
ok(all((g[3]==0)==bool(re.match("صحيح|حسن",g[1])) for g in G),"Ṣaḥīḥ al-Jāmiʿ: only ṣaḥīḥ and ḥasan; Ḍaʿīf al-Jāmiʿ: only weaker grades")
ok(all(0<g[4]<=(8202,6469)[g[3]] for g in G),"his numbers are inside his books")
ok(set(TR)<={"%g"%x for x in n} and all(t[0] and t[1] for t in TR.values()),f"{len(TR)} translated, both languages each")
S=json.loads(re.search(r'"suyuti": \{.*?"secs": (\[.*?\n    \])',open(os.path.join(R,"src/data/hadith-books.js"),encoding="utf-8").read(),re.S)[1])
c=[sum(1 for x in n if s[2]<=x<=s[3]) for s in S];ok(sum(c)==len(n) and max(c)<=350,f"every hadith stands in one of the {len(S)} parts, none over 350")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);g=b.new_page(viewport={"width":390,"height":844});errs=[];net=[]
    seen=lambda q:q.on("pageerror",lambda e:errs.append(str(e)));seen(g);g.on("request",lambda r:net.append(r.url))
    card=lambda k:g.locator(f"article.hd:has([data-hbm='suyuti|{k}'])").first
    def go(h):g.goto("http://localhost:8099/#"+h);g.wait_for_timeout(1500)
    go("hadith");ok("al-Jāmiʿ aṣ-Ṣaghīr" in g.inner_text("#hdBody") and not any("suyuti" in u for u in net),"listed in the library, not loaded yet")
    go("hadith-suyuti");t=g.inner_text("#hdBody");ok(g.locator("#hdBody ul.list li").count()==len(S) and "fabricated" in t and "OpenITI" in t,"its parts, the warning about weak reports, the source")
    bad=next(h for h in H if h[3] and h[3][0][3]);un=next(h for h in H if not h[3]);part=next(h for h in H if h[3] and h[3][0][2])
    no=next((h for h in H if "%g"%h[0] not in TR),None);P={}
    for h in (H[0],bad,un,part,H[-1],no):   # these pages load side by side, each new, so the test waits once and not once per page
        k=h and "%g"%h[0]
        if h and k not in P:P[k]=b.new_page(viewport={"width":390,"height":844});seen(P[k]);P[k].goto("http://localhost:8099/#hadith-suyuti-"+k)
    for k,g in P.items():card(k).wait_for(timeout=15000)
    g.wait_for_timeout(1500)
    for h in (H[0],bad,un,part,H[-1]):
        k="%g"%h[0];g=P[k];c=card(k);t=c.inner_text();ok(c.locator(".hdar").text_content()==h[2],f"{k}: the text is the data's, letter by letter")
        q=h[3][0] if h[3] else None;a=c.locator(".hdalb a")
        if q:ok(f"{'Ḍaʿīf' if q[3] else 'Ṣaḥīḥ'} al-Jāmiʿ {q[4]}" in t and a.first.get_attribute("href")==(f"https://shamela.ws/book/21659/{q[5]}" if q[3] else f"https://en.tohed.com/hadith/sahih-al-jami-al-saghir/{q[4]}/"),f"{k}: his number and its link")
        else:ok(a.count()==0 and "Not graded" in t,f"{k}: says that it is not graded")
        ok(c.locator(".hdsrct").text_content().startswith(h[4].split("\n")[0]),f"{k}: as-Suyūṭī's source line")
        if q and q[2]:ok("not for every word" in t,f"{k}: says that his grade is not for every word")
        ok(c.locator("[data-ptpractice]").count()==0 and c.locator("[data-hsay=ar]").count()==1,f"{k}: no vowel marks: play, but no Practise")
    if no:k="%g"%no[0];g=P[k];ok("No English or Urdu" in card(k).inner_text(),f"{k}: says that it has no translation yet")
    g=P["1"];t=card("1").locator(".hdsuy").inner_text();ok("Aḥmad" in t and "Muslim" in t and "additions" in t and "al-Bukhārī" not in t,"1: the letters of its sources are explained")
    ok(g.evaluate("document.documentElement.scrollWidth<=innerWidth"),"nothing wider than the phone")
    ok(not errs,"no page errors "+str(errs[:2]))
