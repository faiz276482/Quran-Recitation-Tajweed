from playwright.sync_api import sync_playwright
import os,tempfile
EP=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EP);pg=b.new_page(viewport={'width':390,'height':844});err=[]
    pg.on('pageerror',lambda e:err.append(str(e)))
    for r in ('bukhari-1288','nasai-5436','bukhari-4549','malik-1405','bukhari-4695','bukhari-1157'):
        pg.goto('http://localhost:8099/#hadith-'+r);pg.wait_for_timeout(2500)
        n=r.split('-')[1];a=pg.locator(f'#hd-{n}, article.hd.now').first
        art=pg.locator('article.hd.now').first
        notes=art.locator('.hdai').all_text_contents()
        inl=art.locator('.hdtr[data-ai] a.reflink').all_text_contents()
        print(r,'| inline links:',inl,'| notes:',[x[:110] for x in notes if '📖' in x])
    # click inline link
    pg.goto('http://localhost:8099/#hadith-bukhari-1288');pg.wait_for_timeout(2500)
    pg.evaluate("document.querySelectorAll('article.hd.now details.hdaid').forEach(d=>d.open=true)");pg.locator('article.hd.now .hdtr[data-ai] a.reflink').first.click();pg.wait_for_timeout(1500);print(pg.url)
    print('errors',err);b.close()
