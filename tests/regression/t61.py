from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
def card(pg,b,n):
    pg.goto(f"http://localhost:8099/#hadith-{b}-{n}"); pg.wait_for_timeout(3500)
    return pg.locator(f"article.hd[data-hbm='{b}|{n}'], article.hd:has(button[data-hbm='{b}|{n}'])").first
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#home"); pg.wait_for_timeout(1500)
    pg.evaluate("localStorage.removeItem('hadith-tr')")
    for bk,n in [("muslim","2940"),("malik","1458"),("tirmidhi","1433.3"),("ibnmajah","675"),("abudawud",None)]:
        if n is None: continue
        c=card(pg,bk,n)
        ai=c.locator(".hdtr.ur[data-ai='1']")
        ok(ai.count()==1,f"{bk} {n}: AI Urdu paragraph")
        t=c.inner_text()
        ok("Urdu translated from the Arabic by AI" in c.text_content(),f"{bk} {n}: label")
        ok("Check it on Google" in t,f"{bk} {n}: google row")
        hrefs=[a.get_attribute("href") for a in c.locator(".hdgs a").all()]
        print(" ",[h[:90] for h in hrefs])
        ok(any("urdu+translation" in h or "urdu%20translation" in h for h in hrefs),f"{bk} {n}: urdu google link")
        ok(c.locator("button[data-hsay='ur']").count()==1,f"{bk} {n}: urdu play button")
    # dataset Urdu entry has no AI
    c=card(pg,"muslim","2950"); print(" 2950 urdu ai:",c.locator(".hdtr.ur[data-ai]").count(), "ur:",c.locator(".hdtr.ur").count())
    ok(c.locator(".hdtr.ur[data-ai]").count()==0,"entry with dataset Urdu has no AI marker")
    # hide Urdu -> no AI text
    c=card(pg,"muslim","2940")
    pg.evaluate("localStorage.setItem('hadith-tr',JSON.stringify({en:true,ur:false}))"); pg.reload(); pg.wait_for_timeout(3500)
    c=pg.locator("article.hd").first
    ok(pg.locator(".hdtr.ur").count()==0,"Urdu hidden -> no Urdu paragraphs")
    print("errors",errs)
