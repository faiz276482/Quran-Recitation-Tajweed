# Live look-up in three of al-Albānī's books (albani-lookup.js); Dorar's relay is answered by this test
from playwright.sync_api import sync_playwright
import json,os
from urllib.parse import urlparse,parse_qs
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
SRC={"531":"صحيح الترغيب","3741":"صحيح الجامع","561":"السلسلة الصحيحة"}
row=lambda t,b,g,n,m="الألباني":f'<div class="hadith">1 - {t}</div><div class="hadith-info"><span class="info-subtitle">الراوي:</span> - <span class="info-subtitle">المحدث:</span> {m} <span class="info-subtitle">المصدر:</span> {b} <span class="info-subtitle">الصفحة أو الرقم:</span> {n} <span class="info-subtitle">خلاصة حكم المحدث:</span> {g}</div>'
S={"mode":"ok","q":{}}
def dorar(r):
    q=S["q"]=parse_qs(urlparse(r.request.url).query);b=SRC[q["s[]"][0]]
    if S["mode"]=="down":return r.abort()
    h="" if S["mode"]=="none" else row("ثان",b,"حسن",77) if q["page"]==["2"] else "".join(row(f"نص {i}",b,"صحيح",100+i) for i in range(13))+row("طويل "*120,b,"له شاهد قوي","5/70")+row("غيره",b,"صحيح",9,"ابن باز")
    r.fulfill(json={"ahadith":{"result":h}})
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);c=b.new_context(viewport={"width":390,"height":844},service_workers="block");g=c.new_page();errs=[];g.on("pageerror",lambda e:errs.append(str(e)))
    c.route("**/api/dorar*",dorar);c.route("**/dorar.net/**",lambda r:r.abort())
    def go(h):g.goto("http://localhost:8099/#"+h);g.wait_for_timeout(900)
    def find(q):g.fill("#albQ",q);g.click("#albGo");g.wait_for_timeout(500);return g.inner_text("#albR")
    go("hadith");L=g.locator("#albF a[href^='#hadith-']");ok(L.count()==3 and not L.first.is_visible() and "live on Dorar" in g.inner_text("#albF summary"),"the library: one closed row for the three")
    g.click("#albF summary");ok(all(x in g.inner_text("#albF") for x in ("Ṣaḥīḥ at-Targhīb wa t-Tarhīb","Ṣaḥīḥ al-Jāmiʿ aṣ-Ṣaghīr","Silsilat al-Aḥādīth aṣ-Ṣaḥīḥah","Only the authentic hadith of")),"opened: the names, and what each book is")
    L.nth(1).click();g.wait_for_timeout(500);ok("Ṣaḥīḥ al-Jāmiʿ" in g.inner_text("#hdBody h2,#hdBody h1"),"a tap opens the look-up")
    for k,i in (("targhib","531"),("jami","3741"),("sahihah","561")):
        S["mode"]="ok";go("hadith-"+k);t=find("نص الحديث")
        ok(S["q"]["s[]"]==[i] and S["q"]["st"]==["w"] and g.locator("#albR .drr").count()==14,f"{k}: this book only, another scholar's row left out")
        ok("Volume 5, page 70" in t and "Dorar.net" in t and "طويل "*119 in g.locator("#albR").text_content(),f"{k}: whole text, volume and page, credit")
        ok((g.locator("#albR .drr a[href*=tohed]").count()>0)==(k!="sahihah"),f"{k}: links by number only where the numbers are his")
        g.click("#albMore");g.wait_for_timeout(500);ok(g.locator("#albR .drr").count()==15 and g.locator("#albMore").count()==0,f"{k}: more results")
        ok(g.evaluate("document.documentElement.scrollWidth<=innerWidth"),f"{k}: nothing wider than the phone")
    S["mode"]="none";ok("no hadith from this book" in find("كلمة"),"nothing found")
    S["mode"]="down";ok("didn’t answer" in find("كلمة"),"Dorar does not answer")
    S["mode"]="ok";g.click("#albAgain");g.wait_for_timeout(500);ok(g.locator("#albR .drr").count()==14,"try again")
    c.set_offline(True);ok("You are offline" in find("نص"),"offline")
    ok(not g.evaluate("JSON.stringify(localStorage).includes('طويل')"),"nothing stored")
    ok(not errs,f"no page errors {errs[:2]}");b.close()
