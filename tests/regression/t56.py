from playwright.sync_api import sync_playwright
from urllib.parse import unquote
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    for rt,key in (("bukhari-5710","Bukhari 5710"),("nasai-1368","Nasāʾī 1368")):
        pg.goto(f"http://localhost:8099/#hadith-{rt}"); pg.wait_for_selector(".hd",timeout=90000); pg.wait_for_timeout(2500)
        c=pg.locator("article.hd",has_text=key).first
        print("==",key,"|",c.locator(".hdnoar").first.inner_text() if c.locator(".hdnoar").count() else "NO NOTE")
        for a in c.locator(".hdgs a").all(): print("  ",a.inner_text(),"->",unquote(a.get_attribute("href"))[:110])
    print("errors",errs)
