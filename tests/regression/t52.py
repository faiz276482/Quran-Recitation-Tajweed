from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":1100})
    pg.goto("http://localhost:8099/#hadith-malik-1388"); pg.wait_for_selector(".hd",timeout=60000); pg.wait_for_timeout(1500)
    c=pg.locator("article.hd",has_text="Muwaṭṭaʾ 1388 ").first
    print(len(c.inner_text()), pg.locator("article.hd").count())
    for ch in c.locator(":scope > *").all():
        print(ch.evaluate("e=>e.tagName+'.'+e.className"), (ch.bounding_box() or {"height":None})["height"], len(ch.inner_text()))
