from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#sources"); pg.wait_for_timeout(2500)
    d=pg.locator("details:has(summary:has-text('scraped in'))"); print("details",d.count())
    t=d.first.text_content(); print("391.2" in t,"5114" in t,"4290" in t,len(t)); print("a scrape of Sunnah.com" in pg.locator("#sources").text_content())
    print(errs)
