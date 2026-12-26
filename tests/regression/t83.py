from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);pg=b.new_page(viewport={'width':390,'height':844});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.add_init_script("window.__sh=null;navigator.share=async d=>{window.__sh=d};")
    pg.goto('http://localhost:8099/#hadith-malik-524');pg.wait_for_selector('article.hd.now',timeout=60000);pg.wait_for_timeout(2500)
    a=pg.locator('article.hd.now');ds=a.locator('details.hdaid');print('blocks',ds.count())
    def sh():
        pg.evaluate('window.__sh=null');a.locator('[data-hshare]').click();pg.locator('#csSheet [data-shgo]').click();pg.wait_for_timeout(400);return pg.evaluate('window.__sh.text').split('\n\n— via')[0]
    print('CLOSED:',repr(sh()[-400:]))
    ds.nth(0).locator('summary').click();print('ONE OPEN:',repr(sh()[-420:]))
    ds.nth(1).locator('summary').click();print('BOTH OPEN:',repr(sh()[-420:]));print(errs);b.close()
