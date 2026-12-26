"""Every in-app link goes back to where it came from: page, scroll position, opened sections (owner's rule, 2026-12-25)."""
import os
from playwright.sync_api import sync_playwright
EXE=os.environ.get("CHROME_EXE") or None; U="http://localhost:8099/"
def ok(c,t): print(("PASS " if c else "FAIL ")+t)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]; c=b.new_context(viewport={"width":390,"height":844},service_workers="block"); c.route(lambda u:not u.startswith(U),lambda r:r.abort()); c.add_init_script("try{localStorage.setItem('gd-view',JSON.stringify('list'))}catch(e){}"); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e)))
    g.goto(U+"#home"); g.evaluate("localStorage.setItem('nz-place',JSON.stringify({name:'Kolkata',lat:22.57,lon:88.36,tz:'Asia/Kolkata'}))"); g.reload(); g.wait_for_timeout(2500)
    go=lambda h,w=900:(g.evaluate("h=>{location.hash=h}",h),g.wait_for_timeout(w)); pill=lambda:g.inner_text("#rbPill") if g.query_selector("#rbPill") else ""; Y=lambda:g.evaluate("Math.round(scrollY)"); H=lambda:g.evaluate("location.hash")
    def trip(name,start,sel,first=None,wait=900):
        go(start,1300)
        if first: g.click(first); g.wait_for_timeout(300)
        e=g.locator(sel).first; e.scroll_into_view_if_needed(); g.wait_for_timeout(200); y=Y(); fr=H(); e.click(); g.wait_for_timeout(wait); to,t=H(),pill()
        if not t: ok(False,f"{name}: no way back from {to}"); return
        g.click("#rbPill"); g.wait_for_timeout(1300); ok(H()==fr and to!=fr and abs(Y()-y)<12 and not pill(),f"{name}: {to} → back at {fr}, {y} → {Y()}px ({t})")
    trip("counter → Sunnah prayers","#namaz-att","[data-owed=p] a.seclink","[data-owed=p] details>summary"); ok(g.evaluate("document.querySelector('[data-owed=p] details').open"),"the opened box is open again")
    trip("guide → duʿāʾ section","#dua-s-ramguide/day","#pil-day a.bm[href='#dua-s-ramadan']")
    go("#namaz",1300); e=g.locator("a.lkr[href='#dua-s-prayers']:visible").first; e.scroll_into_view_if_needed(); g.wait_for_timeout(200); y=Y(); e.click(); g.wait_for_timeout(900); ok(not pill() and g.is_visible("a.back[href='#namaz']"),"a page whose own ← leads back there needs no pill"); g.click("a.back[href='#namaz']"); g.wait_for_timeout(1300); ok(H()=="#namaz" and abs(Y()-y)<12,f"…and its ← returns to the exact place too ({y} → {Y()}px)")
    # a link inside the page that is open
    go("#dua-s-ramguide",1300); g.click("[data-owed=f] details>summary") if not g.is_visible("[data-owed=f] .owl") else None; e=g.locator("[data-owed=f] a[href$='/kaffarah']"); e.scroll_into_view_if_needed(); y=Y(); e.click(); g.wait_for_timeout(600); y2=Y(); ok(y2>y+300 and "where you were" in pill(),f"same page: goes down to the section {y} → {y2}px"); 
    # from there to a hadith, back to the section, then back to the counter
    g.locator("#pil-kaffarah a.reflink[href^='#hadith-']").first.click(); g.wait_for_timeout(900); ok(H().startswith("#hadith-") and "Rama" in pill(),"then a hadith: "+pill()); g.click("#rbPill"); g.wait_for_timeout(1500); ok(H()=="#dua-s-ramguide" and Y()>y+200 and "where you were" in pill(),f"back at the section ({Y()}px), and one more step back is offered"); g.click("#rbPill"); g.wait_for_timeout(1200); ok(abs(Y()-y)<12 and not pill(),f"back at the counter ({Y()}px)")
    g.locator("[data-owed=f] a[href$='/excused']").click(); g.wait_for_timeout(500); go("#home"); ok(not pill(),"leaving for home: no old pill stays")
    # the browser's own Back button
    go("#namaz-att",1300); g.click("[data-owed=p] details>summary"); g.locator("[data-owed=p] a.seclink").click(); g.wait_for_timeout(900); g.go_back(); g.wait_for_timeout(1300); ok(H()=="#namaz-att" and not pill(),"the phone's Back does the same")
    # lists keep their own ←
    go("#home"); g.click("a.mt[href='#zakat']"); g.wait_for_timeout(700); ok(not pill(),"a home tile: no pill, the page has ← Home")
    go("#quran"); g.locator("a[href^='#surah-']:visible").first.click(); g.wait_for_timeout(1000); ok(not pill(),"the sūrah list: no pill")
    ok(not errs,f"no page errors {errs[:2]}")
