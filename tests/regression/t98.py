from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={'width':390,'height':844}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    for h in ['#hadith-nasai-836','#hadith-tirmidhi-45','#hadith-nasai-1801','#hadith-nasai-434.2','#hadith-tirmidhi-3604.04']:
        pg.goto('http://localhost:8099/'+h); pg.wait_for_timeout(5000)
        t=pg.evaluate("()=>[...document.querySelectorAll('p.hdsn')].map(e=>e.innerText.slice(0,230))")
        print(h,'|',t)
    print('errors',errs); b.close()
