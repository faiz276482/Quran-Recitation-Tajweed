from playwright.sync_api import sync_playwright
import json
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
INIT="""const mm=window.matchMedia.bind(window);window.matchMedia=q=>/standalone/.test(q)?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:mm(q);"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);ctx=b.new_context(viewport={'width':390,'height':844},service_workers='allow');ctx.add_init_script(INIT)
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8099/#home');pg.wait_for_timeout(4000)
    pg.evaluate("navigator.serviceWorker.ready");pg.reload();pg.wait_for_timeout(4000)
    print('controller',pg.evaluate("!!navigator.serviceWorker.controller"))
    st=pg.evaluate("document.getElementById('offS').textContent");print('1 initial:',st)
    print('hidden card?',pg.evaluate("document.getElementById('offl').classList.contains('hide')"))
    # seed full hadith cache with tiny fake bodies, old data (no rev)
    n=pg.evaluate("""async()=>{const ks=[];const r=await fetch('/js/app.js');const t=await r.text();
      const base='https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/';
      const m=t.match(/const HBOOKS=\\{|HBOOKS=/);return t.length}""")
    print('app.js loaded',n>5e5)
    b.close();print(errs)
