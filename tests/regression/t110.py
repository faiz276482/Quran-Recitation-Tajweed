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
    pg.goto(U+"#surah-2"); pg.evaluate("localStorage.setItem('mus-turn',JSON.stringify('one'))"); pg.reload(); pg.wait_for_timeout(2500)
    pg.click('#vt button[data-v="mus"]'); pg.wait_for_timeout(2500)
    ok(pg.is_visible("#musView") and not pg.is_visible("#full") and not pg.is_visible("#intro"),"Muṣḥaf shows only the pages (no intro / history, no full-surah cards)")
    ok(pg.locator("#musView .tr, #musView .en, #musView .tz").count()==0,"no transliteration or translation on the page")
    # info = [counter under the book, muṣḥaf page numbers on screen]
    # pages on screen = book pages that are shown and overlap the visible book area
    info=lambda:pg.evaluate("(()=>{const b=document.getElementById('musBook').getBoundingClientRect();return [document.querySelector('.musnav span').innerText.replace(/\\n/g,' '),[...document.querySelectorAll('.stf__item')].filter(e=>{if(getComputedStyle(e).display==='none')return false;const r=e.getBoundingClientRect();return r.right>b.left+8&&r.left<b.right-8&&e.querySelector('.musft span')}).map(e=>+e.querySelector('.musft span').textContent).sort((a,b)=>a-b)]})()")
    ok(info()==["1 / 48 āyāt 1–5",[2]],"al-Baqarah = 48 pages; first is muṣḥaf page 2 with āyāt 1–5 "+str(info()))
    ok(pg.locator('.muspage[data-k="0"] .musttl').count()==1 and pg.locator('.muspage[data-k="0"] .musbism').count()==1,"first page has the surah title and Bismillāh")
    ok(pg.locator("details.muslg").count()==1 and not pg.evaluate("document.querySelector('details.muslg').open") and pg.locator(".muslgk span").count()>=5,"tajweed colour key: a closed drop-down above the pages")
    ok(pg.locator(".stf__parent").count()==1 and pg.locator(".mpg").count()==50 and pg.locator(".muspage[data-x]").count()==2,"pages are a flip-book (StPageFlip): 48 pages + the neighbouring surahs' edge pages")
    pg.click('[data-mp="1"]'); pg.wait_for_timeout(2000); ok(info()==["2 / 48 āyāt 6–16",[3]],"‹ Next page = muṣḥaf page 3, āyāt 6–16 "+str(info()))
    pg.click('[data-mp="-1"]'); pg.wait_for_timeout(2000); ok(info()[1]==[2],"Previous page › goes back")
    ok(pg.evaluate("getComputedStyle(document.querySelector('.musp')).backgroundImage").startswith("linear-gradient"),"ruled line under every line of text")
    # swipe (right-to-left book: swipe right = next page, swipe left = previous)
    def touch(seq,hold=0):
        return pg.evaluate("""async ([seq,hold])=>{const tg=document.querySelector('.stf__block .stf__item:not([style*="display: none"])')||document.querySelector('.stf__block');const r=document.querySelector('#musFlip').getBoundingClientRect();
          const ev=(t,x,y)=>{const T=new Touch({identifier:1,target:tg,clientX:r.left+x,clientY:r.top+y});tg.dispatchEvent(new TouchEvent(t,{touches:t==='touchend'?[]:[T],changedTouches:[T],bubbles:true,cancelable:true}))};
          let out=null;ev('touchstart',seq[0][0],seq[0][1]);if(hold)await new Promise(z=>setTimeout(z,hold));
          for(const [x,y] of seq.slice(1,-1)){ev('touchmove',x,y);await new Promise(z=>setTimeout(z,16))}
          out=[...document.querySelectorAll('.stf__item')].map(e=>e.style.clipPath||'').filter(x=>x.startsWith('polygon')).length;
          const l=seq[seq.length-1];ev('touchend',l[0],l[1]);return out}""",[seq,hold])
    W=pg.evaluate("document.querySelector('#musFlip').getBoundingClientRect().width"); Hh=pg.evaluate("document.querySelector('#musFlip').getBoundingClientRect().height")
    pg.evaluate("scrollTo(0,0)"); pg.wait_for_timeout(300)
    n=touch([[10,Hh-20]]+[[10+k*W/10,Hh-20-k*6] for k in range(1,8)]+[[10+7*W/10,Hh-62]],hold=320)
    ok(n>=1,"dragging from the left corner curls the page with the finger (%d curled page)"%n); pg.wait_for_timeout(2000)
    ok(info()[1]==[3],"…letting go past the middle turns to the NEXT page (right-to-left) "+str(info()))
    touch([[W-40,300],[W-80,300],[W-160,300]]); pg.wait_for_timeout(2000); ok(info()[1]==[2],"a quick swipe left = previous page "+str(info()))
    touch([[40,300],[80,300],[160,300]]); pg.wait_for_timeout(2000); ok(info()[1]==[3],"a quick swipe right = next page "+str(info()))
    touch([[150,300],[160,330],[175,380],[190,520]]); pg.wait_for_timeout(2000); ok(info()[1]==[3],"a mostly-vertical scroll with some sideways drift does not turn the page "+str(info()))
    touch([[100,300],[120,300],[140,300],[150,300]]); pg.wait_for_timeout(2000); ok(info()[1]==[3],"a short sideways drag falls back "+str(info()))
    pg.click('[data-mp="-1"]'); pg.wait_for_timeout(2000)
    # Two pages: one page in focus; the other page of the spread slides in, beyond it the leaf folds (zoomed out)
    pg.click("#readSet"); pg.wait_for_timeout(300); t=pg.inner_text("#csSheet"); pg.click('#csSheet [data-csg="mt"] button[data-v="spread"]'); pg.wait_for_timeout(3000); pg.click("#csSheet .csdone"); pg.wait_for_timeout(300)
    ok("Page turn" in t and pg.evaluate("localStorage.getItem('mus-turn')")=='"spread"',"Settings → Page turn: Two pages (rebuilds at once)")
    ok(info()==["1 / 48 āyāt 1–5",[2]] and pg.evaluate("document.getElementById('musFlip').offsetWidth")>=2*W-2,"Two pages: page 2 in focus at full size, its partner out of view "+str(info()))
    pg.click('[data-mp="1"]'); pg.wait_for_timeout(1200); ok(info()[1]==[3],"‹ Next slides to page 3, the other page of the spread "+str(info()))
    pg.click('[data-mp="1"]'); pg.wait_for_timeout(150); z=pg.evaluate("document.getElementById('musFlip').style.transform")
    ok("scale(0.5" in z or "scale(0.4" in z or "scale(0.6" in z or "scale(0.7" in z or "scale(0.8" in z or "scale(0.9" in z,"beyond the spread the view zooms out while the leaf folds ("+z+")")
    pg.wait_for_timeout(2600); ok(info()[1]==[4] and "scale(1)" in pg.evaluate("document.getElementById('musFlip').style.transform"),"…then zooms into page 4 "+str(info()))
    pg.click('[data-mp="-1"]'); pg.wait_for_timeout(2800); ok(info()[1]==[3],"Previous page › folds back to page 3 "+str(info()))
    pg.click('[data-mp="-1"]'); pg.wait_for_timeout(1200); ok(info()[1]==[2],"…and slides to page 2 "+str(info()))
    pg.evaluate("localStorage.setItem('mus-turn',JSON.stringify('one'))"); pg.reload(); pg.wait_for_timeout(3000)
    # next / previous surah (muṣḥaf order: Next on the left)
    t=pg.evaluate("[...document.querySelectorAll('#musPN button')].map(b=>b.innerText.replace(/\\n/g,' '))")
    ok(len(t)==2 and t[0].startswith("‹ Next surah") and "Imran" in t[0].replace("ʿ","").replace("'","").replace("-","") and t[1].startswith("Previous surah ›"),"Next / Previous surah buttons, Next on the left "+str(t))
    pg.click('#musPN [data-ms="1"]'); pg.wait_for_timeout(3000)
    ok(pg.evaluate("location.hash")=="#surah-3" and info()[1]==[50],"‹ Next surah opens Āl ʿImrān at its first page (50) "+str(info()))
    pg.click('#musPN [data-ms="-1"]'); pg.wait_for_timeout(3000)
    ok(pg.evaluate("location.hash")=="#surah-2" and info()[1]==[49],"Previous surah opens al-Baqarah at its last page (49) "+str(info()))
    ok(pg.inner_text('[data-mp="1"]')=="‹ Next surah","on the last page, ‹ Next page becomes ‹ Next surah")
    pg.click('[data-mp="1"]'); pg.wait_for_timeout(3000); ok(pg.evaluate("location.hash")=="#surah-3","…and turns into the next surah")
    pg.evaluate("localStorage.setItem('cur-2','0')"); pg.goto(U+"#surah-2"); pg.wait_for_timeout(3000)
    ok(info()[1]==[2],"back on al-Baqarah page 2 "+str(info()))
    # 🔖 bookmark a page, 📤 share its link, #page-P opens it
    ok(pg.inner_text("#musBm")=="🔖 Bookmark page 2" and pg.inner_text("#musSh")=="📤 Share page 2","Bookmark page / Share page buttons name the page")
    pg.click("#musBm"); pg.wait_for_timeout(200)
    ok(pg.inner_text("#musBm")=="★ Page 2 saved" and '"p":2' in pg.evaluate("localStorage.getItem('mus-bm')"),"🔖 saves muṣḥaf page 2")
    pg.evaluate("navigator.share=async d=>{window.__sh=d}"); pg.click("#musSh"); pg.wait_for_timeout(200)
    ok(pg.evaluate("window.__sh&&window.__sh.url").endswith("/#page-2") and "page 2" in pg.evaluate("window.__sh.text"),"📤 shares a link to #page-2 "+str(pg.evaluate("window.__sh&&window.__sh.url")))
    pg.goto(U+"#bookmarks"); pg.wait_for_timeout(1000)
    ok(pg.locator('#bmList a[href="#page-2-2"]').count()==1 and "Muṣḥaf page 2" in pg.inner_text("#bmList"),"Home → Bookmarks lists the page")
    pg.goto(U+"#page-50"); pg.wait_for_timeout(3000)
    ok(pg.evaluate("location.hash")=="#surah-3-1" and info()[1]==[50],"a #page-50 link opens the Muṣḥaf on page 50 "+str(info()))
    pg.goto(U+"#bookmarks"); pg.wait_for_timeout(800); pg.click('#bmList a[href="#page-2-2"]'); pg.wait_for_timeout(3000)
    ok(info()[1]==[2],"tapping the bookmark opens page 2 "+str(info()))
    pg.goto(U+"#bookmarks"); pg.wait_for_timeout(800); pg.click('#bmList [data-unmbm="2:2"]'); pg.wait_for_timeout(300)
    ok(pg.evaluate("localStorage.getItem('mus-bm')")=="[]","✕ removes it")
    pg.goto(U+"#surah-2"); pg.wait_for_timeout(3000)
    # playback with focus
    pg.click("#ma2"); pg.wait_for_timeout(200); ok("āyah 3" in pg.inner_text("#musPlay"),"tapping an āyah sets where ▶ starts")
    ok(pg.is_visible("#musFab") and pg.inner_text("#musFab")=="▶ Play from āyah 3" and pg.evaluate("getComputedStyle(document.getElementById('musFab')).position")=="fixed","a floating ▶ Play from āyah 3 appears (no need to scroll up)")
    pg.evaluate("window.__END=60000;window.__urls.length=0"); pg.click("#musPlay"); pg.wait_for_timeout(400)
    ok(pg.inner_text("#musPlay").startswith("■") and pg.evaluate("document.getElementById('ma2').classList.contains('now')"),"▶ plays from the chosen āyah and marks it")
    ok(pg.locator("#musView .ma.sel").count()==0 and pg.locator("#musFab").count()==0,"once playing, the selection border and the floating button go; only the green highlight stays")
    ok(pg.evaluate("document.getElementById('musView').classList.contains('foc')"),"focus on: the other āyāt are dimmed")
    pg.evaluate("document.querySelectorAll('audio').forEach(a=>a.dispatchEvent(new Event('playing')))"); pg.wait_for_timeout(200)
    ok(pg.evaluate("document.getElementById('ma2').classList.contains('rdcOn')"),"word-follow stays on the muṣḥaf āyah when the audio starts (not the hidden āyah card)")
    ok(all("everyayah" in u or "islamic" in u for u in pg.evaluate("window.__urls")),"plays the qari only (no translation audio)")
    pg.click("#musPlay"); pg.wait_for_timeout(300); ok(pg.inner_text("#musPlay").startswith("▶") and not pg.evaluate("document.getElementById('musView').classList.contains('foc')"),"■ stops and lifts the focus")
    # automatic page turn: play the last āyah of page 2 quickly
    pg.click("#ma4"); pg.evaluate("window.__END=30"); pg.click("#musPlay"); pg.wait_for_timeout(2500)
    ok(info()[1]!=[2],"the page turns by itself while playing ("+str(info()[1])+")")
    pg.click("#fpStop") if pg.is_visible("#fpStop") else None; pg.wait_for_timeout(300)
    # settings
    pg.click("#readSet"); pg.wait_for_timeout(300); t=pg.inner_text("#csSheet")
    ok("Qari" in t and "Page turn" in t and "Focus while playing" in t and "Tajweed colours" in t and "Arabic text size" in t and "Repeat the āyah" not in t and "Show translation" not in t,"Muṣḥaf settings: qari, focus, tajweed colours, text size only")
    fs=lambda:pg.evaluate("getComputedStyle(document.querySelector('.musp')).fontSize")
    a=fs(); pg.click('#csSheet [data-fs="ar"][data-d="1"]'); pg.wait_for_timeout(1500)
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
