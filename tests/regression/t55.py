from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#hadith-bukhari-2624"); pg.wait_for_selector(".hd",timeout=90000); pg.wait_for_timeout(2500)
    c=pg.locator("article.hd",has_text="Bukhari 2624").first
    t=c.inner_text(); print(t[:60].replace("\n"," "))
    c.locator("details.hdaid summary").click(); ok("Suhayb" in c.locator(".hdtr[data-tl=en][data-ai]").inner_text(),"AI English = Suhayb narration (after tap)")
    ok(c.locator("details.hdapi:not(.hdaid)").count()==1,"dataset (Asma) English behind button")
    c.locator("details.hdapi:not(.hdaid) summary").click(); ok("My mother came to me" in c.locator(".hdapitx").inner_text(),"button reveals the Asma text")
    pg.goto("http://localhost:8099/#hadith-bukhari-2620"); pg.wait_for_selector(".hd",timeout=90000); pg.wait_for_timeout(2000)
    ok(pg.locator("article.hd",has_text="Bukhari 2620").first.locator("details.hdapi:not(.hdaid)").count()==0,"2620 untouched")
    print("errors",errs)
