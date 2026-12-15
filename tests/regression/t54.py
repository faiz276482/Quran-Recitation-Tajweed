from playwright.sync_api import sync_playwright
from urllib.parse import unquote
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    for n,key in ((1389,"Muwaṭṭaʾ 1389 "),(1388,"Muwaṭṭaʾ 1388 ")):
        pg.goto(f"http://localhost:8099/#hadith-malik-{n}"); pg.wait_for_selector(".hd",timeout=60000); pg.wait_for_timeout(1200)
        c=pg.locator("article.hd",has_text=key).first
        for a in c.locator(".hdgs a").all(): print(n,a.inner_text(),"->",unquote(a.get_attribute("href")))
    print("errors",errs)
