from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);pg=b.new_page(viewport={'width':390,'height':844});pg.add_init_script("window.__sh=null;navigator.share=async d=>{window.__sh=d};")
    pg.goto('http://localhost:8099/#hadith-bukhari-2624');pg.wait_for_selector('article.hd.now',timeout=60000);pg.wait_for_timeout(2500)
    a=pg.locator('article.hd.now');a.locator('details.hdaid summary').click()
    a.locator('[data-hshare]').click();pg.locator('#csSheet [data-shgo]').click();pg.wait_for_timeout(400);t=pg.evaluate('window.__sh.text')
    import re;print(re.sub(r'[؀-ۿً-ٟ‏]+','ع',t));b.close()
