import os,tempfile
from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
INIT="""const mm=window.matchMedia.bind(window);window.matchMedia=q=>/standalone/.test(q)?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:mm(q);"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);ctx=b.new_context(viewport={'width':390,'height':844},service_workers='allow');ctx.add_init_script(INIT)
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8099/#home');pg.wait_for_timeout(3000);pg.evaluate("navigator.serviceWorker.ready");pg.reload();pg.wait_for_timeout(3500)
    import json;seed=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'seed.json')));pg.evaluate("localStorage.setItem('hadith-off','{\"ur\":false,\"set\":true}')")
    # seed cache with all hadith-api URLs (Arabic+English, no Urdu)
    pg.evaluate("""async(s)=>{const c=await caches.open('hadith-v1');for(const u of s.urls)await c.put(u,new Response('{"hadiths":[]}'));
      const d=await caches.open('data-v1');for(const u of s.pt)await d.put(u,new Response('{}'))}""",seed)
    pg.reload();pg.wait_for_timeout(3500)
    pg.wait_for_timeout(500)
    def show(tag):
        print(tag,'|',pg.evaluate("document.getElementById('offS').textContent").replace(' — resynced ✓',''),'| badge hidden:',pg.evaluate("document.getElementById('offBg').classList.contains('hide')"),'| card offnew:',pg.evaluate("document.getElementById('offl').classList.contains('offnew')"),'| RS hidden:',pg.evaluate("document.getElementById('offRS').classList.contains('hide')"))
    show('A all saved, no rev')
    pg.screenshot(path=os.path.join(tempfile.gettempdir(),'t91a.png'),clip={'x':0,'y':0,'width':390,'height':844})
    # count network requests on resync, cancel after a few
    reqs=[]
    pg.on('request',lambda r:reqs.append((r.url[:90],)) if ('hadith' in r.url or '/data/' in r.url) else None)
    pg.evaluate("document.getElementById('offl').open=document.getElementById('offD').open=true")
    pg.click('#offRS');print('C ends with:',pg.wait_for_function("(document.getElementById('offS').textContent.match(/resynced|could not|stopped/)||[''])[0]",timeout=280000).json_value())
    pg.wait_for_function("/all 114 surahs/.test(document.getElementById('offl').textContent)",timeout=120000)   # the Quran is saved beside it: either may finish first
    pg.wait_for_timeout(1500)
    show('C after full resync');print('stored:',pg.evaluate("localStorage.getItem('hadith-off')"))
    pg.screenshot(path=os.path.join(tempfile.gettempdir(),'t91c.png'))
    pg.reload();pg.wait_for_timeout(3500);show('D after reload')
    pg.evaluate("localStorage.setItem('hadith-off','{\"ur\":false,\"set\":true,\"rev\":\"old\"}')");pg.reload();pg.wait_for_timeout(3500);show('E old rev')
    b.close();print(errs)
