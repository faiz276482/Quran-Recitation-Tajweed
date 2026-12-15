from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);pg=b.new_page(viewport={'width':390,'height':844});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    for r in ('nasai-4437','bukhari-1288','nasai-5436'):
        pg.goto('http://localhost:8099/#hadith-'+r);pg.wait_for_selector('article.hd.now',timeout=60000);pg.wait_for_timeout(2500)
        t=pg.inner_text('article.hd.now');i=t.find('🤖');print(r,len(t),t[i:i+200].replace('\n',' '))
    pg.goto('http://localhost:8099/#sources');pg.wait_for_timeout(1500)
    t=pg.inner_text('#sources');print('sources ok' if 'all 2,719 Urdu texts' in t else 'SOURCES MISSING')
    print('errors',errs);b.close()
