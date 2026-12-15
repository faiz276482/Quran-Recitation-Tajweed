from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);ctx=b.new_context(service_workers='allow')
    pg=ctx.new_page();pg.on('console',lambda m:print('console',m.text[:200]))
    pg.goto('http://localhost:8099/#home');pg.wait_for_timeout(3000);pg.evaluate("navigator.serviceWorker.ready");pg.reload();pg.wait_for_timeout(3000)
    for mode in ('reload','no-cache','default'):
        print(mode,pg.evaluate("async m=>{try{const r=await fetch('/data/hadith-extra/bukhari.json',{cache:m});return r.status+' '+(await r.arrayBuffer()).byteLength}catch(e){return 'ERR '+e}}",mode))
    print(pg.evaluate("fetch('/sw.js').then(r=>r.text()).then(t=>t.includes('resync asks'))"))
    b.close()
