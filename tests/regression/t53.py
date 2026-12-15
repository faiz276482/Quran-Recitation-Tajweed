from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#hadith-malik-1388"); pg.wait_for_selector(".hd",timeout=60000); pg.wait_for_timeout(1500)
    c=pg.locator("article.hd",has_text="Muwaṭṭaʾ 1388 ").first
    t=c.inner_text(); i=t.find("Muwaṭṭaʾ 1388 or"); print(t[i-20:i+260].replace("\n"," | "))
    hs=[a.get_attribute("href") for a in c.locator(".hdgs a").all()]; print(len(hs),[h[:80] for h in hs])
    ok(len(hs)==5 and "hadith%201" in hs[0] and hs[3]=="https://sunnah.com/malik/33/1" and "dorar.net/hadith/search" in hs[4],"AI card has Google (this/English/Urdu), Sunnah.com and Dorar links")
    ok(c.locator(".hdnoar").count()==0,"no missing-text note on AI card")
    pg.goto("http://localhost:8099/#hadith-malik-1386"); pg.wait_for_selector(".hd",timeout=60000); pg.wait_for_timeout(1000)
    ok(pg.locator("article.hd",has_text="Muwaṭṭaʾ 1387 ").first.locator(".hdgs").count()==0,"normal entry: no search row")
    print("errors",errs)
