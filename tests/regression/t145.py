from playwright.sync_api import sync_playwright
import os
EXE=os.environ.get("CHROME_EXE") or None
U="http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
# First launch of the installed app: the Quran is saved for offline in the background. The loading pill must stay away (it flickered once per surah), the Offline card tells how far it is.
INIT="""(()=>{const m=window.matchMedia.bind(window);window.matchMedia=q=>/standalone/.test(q)?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){}}:m(q);
 const f=window.fetch.bind(window);window.__g=[];window.fetch=(u,o)=>{const s=String(u&&u.url||u),d=/data\\/(surahs|hadith|pt-lex)/.test(s);if(d)__g.push(s);return d?new Promise(r=>setTimeout(r,window.__slow||0)).then(()=>f(u,o)):f(u,o)};
 window.__p=[];window.__s=new Set();addEventListener('DOMContentLoaded',()=>{const e=document.getElementById('busyPill'),t=document.getElementById('busyTx'),s=document.getElementById('offS');
  new MutationObserver(()=>{if(e.classList.contains('on'))__p.push(t.textContent)}).observe(e,{attributes:true,attributeFilter:['class']});
  new MutationObserver(()=>__s.add(s.textContent)).observe(s,{childList:true,subtree:true,characterData:true})})})()"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); c=b.new_context(viewport={"width":390,"height":844}); c.add_init_script(INIT)
    c.route(lambda u:not u.startswith(U),lambda r:r.abort())
    pg=c.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(U+"#home"); pg.evaluate("window.__slow=700")   # a slow phone: longer than the 300 ms after which the pill shows
    pg.wait_for_function("[...__s].filter(x=>/Saving the Quran/.test(x)).length>=4",timeout=60000)
    ok(pg.evaluate("[...document.querySelectorAll('#offS .spin')].length===1&&/Saving the Quran for offline… \\d+ of 114 surahs/.test(offS.textContent)"),"the Offline card says how far it is, with one ring: "+pg.inner_text("#offT")); ok("of 114 surahs" in pg.inner_text("#offT"),"…also on the row on Home, without opening it")
    ok(pg.evaluate("__p.filter(x=>!/weather|location/i.test(x))")==[],"no loading pill while the files are saved "+str(pg.evaluate("__p.slice(0,5)")))
    n=pg.evaluate("__p.length"); pg.evaluate("location.hash='#surah-110'"); pg.wait_for_timeout(1000)
    pg.wait_for_function("document.querySelector('#ar')&&document.querySelector('#ar').textContent.length>5",timeout=15000); ok(True,"a surah still opens while the rest is saved")
    pg.evaluate("window.__slow=0;location.hash='#home'"); pg.wait_for_function("/all 114 surahs saved/.test(offS.textContent)",timeout=90000)
    ok(pg.evaluate("caches.open('data-v1').then(c=>c.keys()).then(k=>k.filter(r=>/surahs/.test(r.url)).length)")>=114,"all 114 surahs are saved, the card says so"); ok(pg.evaluate("offT.textContent").startswith("Quran and"),"the row on Home is back to its normal line")
    ok(pg.evaluate("n=>__p.slice(n).filter(x=>/^Loading (surah)?…?$/.test(x)).length<=1",n),"…and the pill came at most once, for the surah that was opened")
    ok(not errs,"no page errors "+str(errs[:2])); b.close()
