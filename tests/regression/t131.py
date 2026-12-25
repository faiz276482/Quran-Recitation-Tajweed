"""Room for the “Powered by Netlify” badge on *.netlify.app: nothing to tap lies under it, on every page and in every sheet; no change on another address."""
import os
from playwright.sync_api import sync_playwright
EXE=os.environ.get("CHROME_EXE") or None; U="http://localhost:8099/"; SHOT=os.environ.get("SHOT")
def ok(c,t): print(("PASS " if c else "FAIL ")+t)
# the badge, as measured on the owner's phone: 163 × 37 px, 18 px from the right and the bottom. Returns what one could tap under it.
UNDER="""()=>{const W=innerWidth,H=innerHeight,out=new Set();for(let x=W-180;x<=W-20;x+=16)for(let y=H-54;y<=H-20;y+=8){const e=document.elementFromPoint(x,y),b=e&&e.closest('button,a,input,select,textarea,summary,label');if(b&&!b.closest('.wrap'))out.add((b.id||b.className||b.tagName)+': '+b.textContent.trim().slice(0,30))}return [...out]}"""
END="()=>{scrollTo(0,document.documentElement.scrollHeight);const L=[...document.querySelectorAll('.wrap button,.wrap a,.wrap input')].filter(b=>b.checkVisibility()&&getComputedStyle(b).position!=='fixed'&&!b.closest('#floatP,.musfabs,#rbPill')).map(b=>b.getBoundingClientRect().bottom+scrollY);return document.documentElement.scrollHeight-Math.max(...L)}"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]
    for w in (360,390):
        c=b.new_context(viewport={"width":w,"height":740},service_workers="block"); c.route(lambda u:not u.startswith(U),lambda r:r.abort()); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e))); g.goto(U+"#home"); g.wait_for_timeout(2500)
        if w==360:
            ok(g.evaluate("[nlBadge('quran-recitation-tajweed.netlify.app'),nlBadge('deploy-preview-44--x.netlify.app'),nlBadge('quran.example.com'),nlBadge('netlify.app.example.com'),nlBadge('localhost')]")==[True,True,False,False,False],"only on *.netlify.app"); ok(not g.evaluate("document.documentElement.classList.contains('nl')"),"nothing changes on another address")
        g.evaluate("document.documentElement.classList.add('nl')"); bad=[]
        for h in ("#home","#quran","#surah-112","#hadith","#dua","#namaz","#namaz-att","#zakat","#qibla","#tasbih","#hijri","#khatm","#hifz-plan","#storage","#mosque-finder","#sources"):
            g.evaluate("h=>{location.hash=h}",h); g.wait_for_timeout(700); e=g.evaluate(END); 
            if e<55: bad.append(f"{h} {e:.0f}")
        ok(not bad,f"{w}px: at the end of every page the last button is above the badge {bad}")
        def sheet(n,js,shut):
            g.evaluate(js) if not js.startswith("#") else g.click(js); g.wait_for_timeout(600); g.evaluate("document.querySelectorAll('.pop>*').forEach(x=>x.scrollTo(0,1e6))"); g.wait_for_timeout(150); u=g.evaluate(UNDER); ok(not u,f"{w}px, {n}: nothing under the badge {u}")
            if SHOT: g.screenshot(path=f"{SHOT}_{w}_{n.replace(' ','_')}.png")
            g.evaluate(shut); g.wait_for_timeout(300)
        rm="document.querySelectorAll('.pop').forEach(x=>x.remove())"
        g.evaluate("location.hash='#home'"); g.wait_for_timeout(500); sheet("Customize home","#hmCfg",rm); sheet("What's new","relOpen()",rm); sheet("Question","colAsk('Sure?','x','Yes',()=>{})",rm); sheet("Scholars","schOpen({any:'x'})",rm)
        g.evaluate("location.hash='#surah-2'"); g.wait_for_timeout(1500); sheet("Save audio","qdSheet(2)",rm); g.evaluate("setView('mus')"); g.wait_for_timeout(2000); g.evaluate("scrollTo(0,300)"); g.click("#ma0"); sheet("Mushaf row","1","1"); g.evaluate("musMean&&document.querySelectorAll('.musfabs button')[1].click()"); g.wait_for_timeout(1200); sheet("Back pill","1","1")
        g.evaluate("$q=0,document.getElementById('floatP').classList.remove('hide')"); sheet("Player","1","1"); r=g.evaluate("(()=>{const a=document.querySelector('.rbpill').getBoundingClientRect(),f=document.getElementById('floatP').getBoundingClientRect();return [a.top-f.bottom,innerWidth-181-a.right,a.width]})()"); ok(r[0]>=0 and r[1]>=0,f"{w}px: back pill sits under the player and beside the badge {[round(x) for x in r]}"); c.close()
    ok(not errs,f"no page errors {errs[:2]}")
