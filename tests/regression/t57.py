from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844})
    pg.goto("http://localhost:8099/#hadith-bukhari-5710"); pg.wait_for_selector(".hd",timeout=90000); pg.wait_for_timeout(3000)
    print(pg.locator("article.hd").count(),[x[:40] for x in pg.locator("article.hd .hdref").all_inner_texts()][:6])
    c=pg.locator("article.hd",has_text="Bukhari 5710 ").first; pg.wait_for_timeout(500)
    print([x[:30] for x in pg.locator("article.hd .hdref").all_inner_texts()][-3:])
    print(c.count(), c.inner_text()[:500].replace("\n"," | ") if c.count() else "")
