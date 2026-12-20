from playwright.sync_api import sync_playwright
import os
EXE=os.environ.get("CHROME_EXE") or None
U="http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
# 📖 Muṣḥaf view (Madani page breaks, Arabic only, qari playback with focus) and the text-size controls of every reader view.
STUB="""(()=>{const P=HTMLMediaElement.prototype;window.__urls=[];window.__END=40;
Object.defineProperty(P,'paused',{get(){return !this._pl}});
P.play=function(){this._pl=true;window.__urls.push(this.getAttribute('src'));const me=this;this.dispatchEvent(new Event('play'));setTimeout(()=>{if(!me._pl)return;me._pl=false;me.dispatchEvent(new Event('ended'))},window.__END);return Promise.resolve()};
P.pause=function(){this._pl=false;this.dispatchEvent(new Event('pause'))};
Object.defineProperty(P,'src',{set(v){this.setAttribute('src',v)},get(){return this.getAttribute('src')||''}})})()"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); c=b.new_context(viewport={"width":390,"height":844}); c.add_init_script(STUB); pg=c.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(U+"#surah-2"); pg.wait_for_timeout(2500)
    pg.click('#vt button[data-v="mus"]'); pg.wait_for_timeout(600)
    ok(pg.is_visible("#musView") and not pg.is_visible("#full") and not pg.is_visible("#intro"),"Muṣḥaf shows only the pages (no intro / history, no full-surah cards)")
    ok(pg.locator("#musView .tr, #musView .en, #musView .tz").count()==0,"no transliteration or translation on the page")
    info=lambda:pg.evaluate("[document.querySelector('.musnav span').innerText.replace(/\\n/g,' '),document.querySelector('.musft span').title]")
    ok(info()==["1 / 48 āyāt 1–5","Page 2 of the muṣḥaf"],"al-Baqarah = 48 pages; first is muṣḥaf page 2 with āyāt 1–5 "+str(info()))
    ok(pg.locator(".musttl").count()==1 and pg.locator(".musbism").count()==1,"first page has the surah title and Bismillāh")
    pg.click('[data-mp="1"]'); pg.wait_for_timeout(1600); ok(info()==["2 / 48 āyāt 6–16","Page 3 of the muṣḥaf"],"Next page = muṣḥaf page 3, āyāt 6–16")
    pg.click('[data-mp="-1"]'); pg.wait_for_timeout(1600); ok(info()[1]=="Page 2 of the muṣḥaf","Previous page goes back")
    ok(pg.evaluate("getComputedStyle(document.querySelector('.musp')).backgroundImage").startswith("linear-gradient"),"ruled line under every line of text")
    # swipe (right-to-left book: swipe right = next page, swipe left = previous; the page follows the finger)
    def swipe(x1,steps=(45,),end=True):
        return pg.evaluate("""([x1,st,end])=>{const tg=document.querySelector('#musPage .musp');const ev=(t,x)=>{const T=new Touch({identifier:1,target:tg,clientX:x,clientY:400});tg.dispatchEvent(new TouchEvent(t,{touches:t==='touchend'?[]:[T],changedTouches:[T],bubbles:true}))};
          ev('touchstart',30);for(const x of st)ev('touchmove',x);ev('touchmove',x1);const lf=document.querySelector('#musBook .musleaf'),sl=document.querySelector('#musBook .musslide');const r=[lf?lf.style.transform:'',sl?sl.style.transform:'',document.querySelectorAll('#musBook .muspage').length];if(end)ev('touchend',x1);return r}""",[x1,list(steps),end])
    pg.evaluate("scrollTo(0,0)"); pg.wait_for_timeout(1200)
    r=swipe(140,end=False); ok(r[0].startswith("rotateY(") and r[0]!="rotateY(0deg)" and r[2]>=4,"Two pages (default): an open spread, the leaf turns over the spine with the finger "+str(r))
    pg.evaluate("()=>{const tg=document.querySelector('#musPage .musp')||document.getElementById('musBook');const T=new Touch({identifier:1,target:tg,clientX:140,clientY:400});tg.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[T],bubbles:true}))}"); pg.wait_for_timeout(1600)
    ok(info()[1]=="Page 3 of the muṣḥaf","letting go past a third finishes the turn: swipe right = next page")
    pg.wait_for_timeout(400); swipe(-300,steps=(15,-50,-150)); pg.wait_for_timeout(1600); ok(info()[1]=="Page 2 of the muṣḥaf","swipe left = previous page")
    pg.wait_for_timeout(400); swipe(60,steps=(45,)); pg.wait_for_timeout(1600); ok(info()[1]=="Page 2 of the muṣḥaf" and pg.locator("#musBook > *").count()==1,"a short, slow swipe falls back to the same page (fold removed)")
    # One page: the incoming page slides over this one (next from the left, previous from the right)
    pg.click("#readSet"); pg.wait_for_timeout(300); pg.click('#csSheet [data-csg="mt"] button[data-v="one"]'); pg.click("#csSheet .csdone")
    ok(pg.evaluate("localStorage.getItem('mus-turn')")=='"one"',"Page turn can be set to One page in Settings")
    pg.evaluate("scrollTo(0,0)"); pg.wait_for_timeout(300)
    r=swipe(150,end=False); ok(r[1].startswith("translateX(-") and r[0]=="","One page: the next page slides in from the left with the finger "+str(r))
    pg.evaluate("()=>{const tg=document.querySelector('#musBook');const T=new Touch({identifier:1,target:tg,clientX:150,clientY:400});tg.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[T],bubbles:true}))}"); pg.wait_for_timeout(900)
    ok(info()[1]=="Page 3 of the muṣḥaf","…and lands on the next page")
    pg.wait_for_timeout(300); r=swipe(-200,steps=(15,-60),end=False); ok(r[1].startswith("translateX(") and not r[1].startswith("translateX(-"),"previous page slides in from the right "+str(r))
    pg.evaluate("()=>{const tg=document.querySelector('#musBook');const T=new Touch({identifier:1,target:tg,clientX:-200,clientY:400});tg.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[T],bubbles:true}))}"); pg.wait_for_timeout(900)
    ok(info()[1]=="Page 2 of the muṣḥaf","…and lands on it")
    # next / previous surah (muṣḥaf order: Next on the left)
    t=pg.evaluate("[...document.querySelectorAll('#musPN button')].map(b=>b.innerText.replace(/\\n/g,' '))")
    ok(len(t)==2 and t[0].startswith("‹ Next surah") and "Imran" in t[0].replace("ʿ","").replace("'","").replace("-","") and t[1].startswith("Previous surah ›"),"Next / Previous surah buttons, Next on the left "+str(t))
    pg.click('#musPN [data-ms="1"]'); pg.wait_for_timeout(1500)
    ok(pg.evaluate("location.hash")=="#surah-3" and info()[1]=="Page 50 of the muṣḥaf","‹ Next surah opens Āl ʿImrān at its first page (50) "+str(info()))
    pg.click('#musPN [data-ms="-1"]'); pg.wait_for_timeout(1500)
    ok(pg.evaluate("location.hash")=="#surah-2" and info()[1]=="Page 49 of the muṣḥaf","Previous surah opens al-Baqarah at its last page (49) "+str(info()))
    ok(pg.inner_text('[data-mp="1"]')=="‹ Next surah","on the last page, ‹ Next page becomes ‹ Next surah")
    pg.click('[data-mp="1"]'); pg.wait_for_timeout(1500); ok(pg.evaluate("location.hash")=="#surah-3","…and turns into the next surah")
    pg.goto(U+"#surah-2"); pg.wait_for_timeout(1500); pg.evaluate("document.querySelector('.musnav [data-mp]')&&0")
    while info()[1]!="Page 2 of the muṣḥaf":
        pg.click('[data-mp="-1"]'); pg.wait_for_timeout(1500)
    # playback with focus
    pg.click("#ma2"); pg.wait_for_timeout(200); ok("āyah 3" in pg.inner_text("#musPlay"),"tapping an āyah sets where ▶ starts")
    pg.evaluate("window.__END=60000;window.__urls.length=0"); pg.click("#musPlay"); pg.wait_for_timeout(400)
    ok(pg.inner_text("#musPlay").startswith("■") and pg.evaluate("document.getElementById('ma2').classList.contains('now')"),"▶ plays from the chosen āyah and marks it")
    ok(pg.evaluate("document.getElementById('musView').classList.contains('foc')"),"focus on: the other āyāt are dimmed")
    ok(all("everyayah" in u or "islamic" in u for u in pg.evaluate("window.__urls")),"plays the qari only (no translation audio)")
    pg.click("#musPlay"); pg.wait_for_timeout(300); ok(pg.inner_text("#musPlay").startswith("▶") and not pg.evaluate("document.getElementById('musView').classList.contains('foc')"),"■ stops and lifts the focus")
    # automatic page turn: play the last āyah of page 2 quickly
    pg.click("#ma4"); pg.evaluate("window.__END=30"); pg.click("#musPlay"); pg.wait_for_timeout(1500)
    ok(info()[1]!="Page 2 of the muṣḥaf","the page turns by itself while playing ("+info()[1]+")")
    pg.click("#fpStop") if pg.is_visible("#fpStop") else None; pg.wait_for_timeout(300)
    # settings
    pg.click("#readSet"); pg.wait_for_timeout(300); t=pg.inner_text("#csSheet")
    ok("Qari" in t and "Page turn" in t and "Focus while playing" in t and "Tajweed colours" in t and "Arabic text size" in t and "Repeat the āyah" not in t and "Show translation" not in t,"Muṣḥaf settings: qari, focus, tajweed colours, text size only")
    fs=lambda:pg.evaluate("getComputedStyle(document.querySelector('.musp')).fontSize")
    a=fs(); pg.click('#csSheet [data-fs="ar"][data-d="1"]'); pg.wait_for_timeout(200)
    ok(float(fs()[:-2])>float(a[:-2]) and "110%" in pg.inner_text("#csSheet"),"＋ makes the muṣḥaf text bigger (%s → %s)"%(a,fs()))
    pg.click('#csSheet [data-musf]'); pg.wait_for_timeout(100); ok(pg.evaluate("localStorage.getItem('mus-focus')")=="false","focus can be turned off")
    pg.click("#csSheet .csdone")
    pg.reload(); pg.wait_for_timeout(2500)
    ok(pg.evaluate("document.getElementById('reader').classList.contains('mus')") and pg.is_visible("#musView"),"the Muṣḥaf view is remembered after a reload")
    # āyah-by-āyah and full views get the size controls
    pg.click('#vt button[data-v="ayah"]'); pg.wait_for_timeout(400); pg.click("#readSet"); pg.wait_for_timeout(300); t=pg.inner_text("#csSheet")
    ok("Arabic text size" in t and "translation size" in t,"Āyah by āyah settings have both text-size controls")
    tr=lambda:pg.evaluate("getComputedStyle(document.querySelector('#tr')).fontSize"); a=tr()
    pg.click('#csSheet [data-fs="tr"][data-d="1"]'); pg.click('#csSheet [data-fs="tr"][data-d="1"]'); pg.wait_for_timeout(200)
    ok(float(tr()[:-2])>float(a[:-2]),"transliteration grows (%s → %s)"%(a,tr()))
    arc=lambda:float(pg.evaluate("getComputedStyle(document.querySelector('#card .ar')).fontSize")[:-2]); a=arc()
    pg.click('#csSheet [data-fs="ar"][data-d="1"]'); pg.wait_for_timeout(200); ok(arc()>a,"Arabic size applies to the āyah card (%.1f → %.1f px)"%(a,arc()))
    pg.click("#csSheet .csdone"); pg.click('#vt button[data-v="full"]'); pg.wait_for_timeout(500); pg.click("#readSet"); pg.wait_for_timeout(300)
    ok("Arabic text size" in pg.inner_text("#csSheet"),"Full surah settings have the size controls too")
    print("errors",errs); ok(not errs,"no page errors"); b.close()
