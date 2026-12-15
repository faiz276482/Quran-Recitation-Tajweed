from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#sources"); pg.wait_for_timeout(2500)
    li=pg.locator("li:has(> b:has-text('Where the hadith data comes from'))"); print(li.count())
    print(li.first.locator("ul > li").count(), [a.get_attribute("href") for a in li.first.locator("a").all()])
    print(errs)
