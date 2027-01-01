"""The duʿāʾ search (owner, 2027-01-01): English in any spelling, Urdu, Roman Urdu and Arabic, the Quran duʿāʾ and whole sections; the same inside a section and in the Tasbīḥ list."""
from playwright.sync_api import sync_playwright
import os
EXE=os.environ.get("CHROME_EXE") or None;U="http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
# words typed -> a card that must be among the first n
WANT=[(w,"#dua-s-adhanmasjid/adhan_after",3) for w in ("adhan","adhaan","azan","azaan","adhān","Azan","dua after azan","azan ke baad ki dua","اذان","أذان","اذان کے بعد کی دعا")]
WANT+=[("wasilah","#dua-s-adhanmasjid/adhan_after",3),("وسیلہ","#dua-s-adhanmasjid/adhan_after",3),("614","#dua-s-adhanmasjid/adhan_after",1),
 ("wuzu","#dua-s-lavwudu/wudu_after",4),("sone ki dua","#dua-s-sleep",1),("نیند","#dua-s-sleep",1),("qarz","#dua-s-emoindebt",1),("قرض","#dua-s-emoindebt",1),("سفر","#dua-s-travel",1),("ramzan","#dua-s-ramadan",1),
 ("ghar se nikalne ki dua","#dua-s-home/home_out1",2),("masjid mein dakhil hone ki dua","/masjid_in",2),("rabbana atina","/q%3Aqd_hasanah",1),("ربنا اتنا في الدنيا حسنة","/q%3Aqd_hasanah",1),("دنیا میں نیکی","/q%3Aqd_hasanah",1),
 ("رب زدني علما","/q%3Aqd_ilm",1),("ayatul kursi","/q%3Akursi",1),("subhanallah","/subhanallah",1),("lā ḥawla","",1)]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);errs=[];g=b.new_context(viewport={"width":390,"height":844},service_workers="block").new_page();g.on("pageerror",lambda e:errs.append(str(e)))
    g.goto(U+"#dua");g.wait_for_timeout(1500)
    with g.expect_response("**/dua-quran.json*"):g.fill("#dQ","x")
    g.wait_for_timeout(600);L=lambda:g.evaluate("[...document.querySelectorAll('#dBody .dlist a')].map(a=>a.getAttribute('href'))")
    for q,h,n in WANT:
        g.fill("#dQ",q);r=L();ok(any(x.endswith(h) for x in r[:n]),f"{q} → {h or 'something'} {r[:n] if not any(x.endswith(h) for x in r[:n]) else ''}")
    g.fill("#dQ","neend se uthne ki dua");ok("#dua-s-waking" in L()[0],"waking comes before sleeping")
    for q in ("zzqx","zzqx wwxq"):g.fill("#dQ",q);ok(not L() and g.locator("#dBody [role=status]").count()==1,f"{q}: nothing found, and it says so")
    g.fill("#dQ","azan");ok(g.evaluate("[...document.querySelectorAll('#dBody .dlist b')].every(x=>x.textContent.trim())"),"every result has a title");g.click("#dBody a[href$='/adhan_after']");g.wait_for_timeout(900);ok(g.evaluate("location.hash").endswith("adhan_after") and g.locator("[data-dk=adhan_after] .nzar").first.is_visible(),"a tap opens the duʿāʾ")
    g.goto(U+"#dua");g.wait_for_timeout(700);g.evaluate("localStorage.setItem('du-view',JSON.stringify('list'))");g.goto(U+"#dua-s-adhanmasjid");g.wait_for_timeout(900);V=lambda:g.evaluate("[...document.querySelectorAll('.dsec>li:not(.hide) details')].map(x=>x.dataset.dk)")
    n=len(V());g.fill("#dSQ","azan");v=V();ok("adhan_after" in v and len(v)<n,f"inside a section too ({len(v)} of {n})");g.fill("#dSQ","");ok(len(V())==n,"cleared: all are back")
    g.goto(U+"#tasbih");g.wait_for_timeout(900);g.click("[data-a=list],[data-a=pickl],button:has-text('Change'),button:has-text('Choose')");g.wait_for_timeout(500)
    for q in ("subhan allah","سبحان الله","istigfar"):g.fill("#tsbQ",q);ok(0<g.locator("#tsbSh .tsbit:not(.hide)").count()<40,f"the Tasbīḥ list: {q}")
    g.goto(U+"#home");g.evaluate("localStorage.removeItem('dua-tab')");g.goto(U+"#dua");g.wait_for_timeout(700);ok(g.locator("#dBody .dcard[href='#dua-s-adhanmasjid']").is_visible(),"Adhān & Masjid stands on the first tab (owner, 2027-01-01)")
    ok(not errs,"no page errors "+str(errs[:2]));b.close()
