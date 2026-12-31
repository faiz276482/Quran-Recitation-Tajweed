from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
def card(pg,k,n):
    pg.goto(f"http://localhost:8099/#hadith-{k}-{n}"); pg.wait_for_timeout(3500)
    return pg.locator(f"article.hd:has([data-hbm='{k}|{n}'])").first
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#home"); pg.wait_for_timeout(1500); pg.evaluate("localStorage.removeItem('hadith-tr')")
    dor=lambda c:c.locator("a[href^='https://dorar.net/hadith/search']").count()
    c=card(pg,"nasai","36")
    ok(c.locator(".hdwarn",has_text="Check this grade").count()==1,"nasai 36 visible warning"); ok("Check the grade" in c.inner_text(),"nasai 36 grade links"); ok(dor(c)>=1,"nasai 36 Dorar link")
    print("  ",c.locator(".hdwarn").first.inner_text()[:100])
    c=card(pg,"nasai","37")
    ok(c.locator(".hdwarn").count()==0,"nasai 37 no visible warning"); ok(c.locator("details.hdgrd a[href*='dorar.net']").count()==1,"nasai 37 links in All gradings")
    c=card(pg,"abudawud","27"); ok(c.locator("details.hdgrd a[href*='dorar.net']").count()==1 and "#88" in c.text_content(),"abudawud 27 caution+links+Zubair issues")
    c=card(pg,"bukhari","272"); ok(c.locator(".hdgs a[href*='dorar.net']").count()==1,"AI Urdu card has Dorar link")
    c=card(pg,"bukhari","1984"); ok("Check the text" in c.inner_text() and dor(c)==1,"patched card links + Dorar")
    c=card(pg,"bukhari","1"); ok(c.locator(".hdwarn, .hdgs").count()==0,"clean card untouched")
    c=card(pg,"malik","1389"); t=c.inner_text(); ok("Search Google" in t or "Check it on Google" in t,"no-Arabic: google"); ok(dor(c)==1,"Arabic filled from hadith-json: ONE Dorar link (searches its words)")
    print("errors",errs)
