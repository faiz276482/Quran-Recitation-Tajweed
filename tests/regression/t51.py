import os,tempfile
from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":1100})
    pg.goto("http://localhost:8099/#hadith-malik-1388"); pg.wait_for_selector(".hd",timeout=60000); pg.wait_for_timeout(1500)
    c=pg.locator("article.hd",has_text="Muwaṭṭaʾ 1388 ").first; c.scroll_into_view_if_needed()
    c.locator("details.hdapi:not(.hdaid) summary").click(); pg.wait_for_timeout(200)
    bb=c.bounding_box(); print(bb)
    pg.evaluate("window.scrollTo(0, document.querySelector('article.hd').getBoundingClientRect().top + scrollY + 500)"); pg.wait_for_timeout(300); pg.screenshot(path=os.path.join(tempfile.gettempdir(),"fix2.png"))
