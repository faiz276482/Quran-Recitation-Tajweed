from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
INIT="window.__sh=null;navigator.share=async d=>{window.__sh=d};"
def tail(pg,art,n=480):
    pg.evaluate('window.__sh=null');art.locator('[data-hshare]').click();pg.locator('#csSheet [data-shgo]').click();pg.wait_for_timeout(400)
    t=pg.evaluate('window.__sh&&window.__sh.text');return t[-n:].split('\n\n— via')[0]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);pg=b.new_page(viewport={'width':390,'height':844});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.add_init_script(INIT)
    def go(h):
        pg.goto('http://localhost:8099/#'+h);pg.wait_for_selector('article.hd',timeout=60000);pg.wait_for_timeout(2500)
    go('hadith-bukhari-2624');a=pg.locator('article.hd.now')
    print('A closed (api Urdu + AI En closed):',repr(tail(pg,a)))
    a.locator('details.hdaid summary').click();print('A open:',repr(tail(pg,a)))
    go('hadith-nasai-4437');a=pg.locator('article.hd.now')
    print('B closed:',repr(tail(pg,a,260)))
    # find malik card with two AI blocks
    go('hadith-malik-s1')
    cards=pg.locator('article.hd');n=cards.count();found=None
    for i in range(n):
        if cards.nth(i).locator('details.hdaid').count()==2: found=i;break
    print('malik cards',n,'two-ai card',found)
    if found is not None:
        a=cards.nth(found);ds=a.locator('details.hdaid')
        ds.nth(0).locator('summary').click();ds.nth(1).locator('summary').click()
        print('C both open:',repr(tail(pg,a,520)))
    print('errors',errs);b.close()
