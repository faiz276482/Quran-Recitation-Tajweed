from playwright.sync_api import sync_playwright
import os
EXE=os.environ.get("CHROME_EXE") or None
U="http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
# ■ Stop on every download (asks first, says what is lost), and ▶ Your recording + what the checker heard. Downloads are stand-ins that crawl and never end.
FAKE="""Object.defineProperty(Navigator.prototype,'onLine',{get:()=>true});window.__end=0;window.Worker=class{constructor(){this.g=0;this.t=setInterval(()=>this.onmessage&&this.onmessage({data:{type:'progress',got:this.g+=1e6,total:9e7}}),100)}postMessage(){}addEventListener(){}terminate(){clearInterval(this.t);window.__end++}};
{const f=window.fetch;window.fetch=(u,o)=>{if(!/hadith-emb|quran-emb|wikimedia/.test(String(u)))return f(u,o);const s=o&&o.signal;return Promise.resolve(new Response(new ReadableStream({start(c){const t=setInterval(()=>c.enqueue(new Uint8Array(20000)),50);s&&s.addEventListener('abort',()=>{clearInterval(t);window.__end++;c.error(new DOMException('aborted','AbortError'))})}})))}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]
    def page(h,ls=None):
        c=b.new_context(viewport={"width":390,"height":844},service_workers="block"); c.route(lambda u:not u.startswith(U),lambda r:r.abort()); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e))); g.add_init_script(FAKE)
        g.goto(U+"#home"); g.evaluate("o=>{for(const k in o)localStorage.setItem(k,JSON.stringify(o[k]))}",ls or {}); g.goto("about:blank"); g.goto(U+h); g.wait_for_timeout(1200); return g
    T=lambda g,s:g.inner_text(s); bar=lambda g:g.evaluate("dlToast.classList.contains('on')&&dlToast.getBoundingClientRect().top>=0"); get=lambda g,k:g.evaluate("k=>JSON.parse(localStorage.getItem(k))",k)
    def ask(g,btn="#dlX",keep=False):
        g.click(btn); g.wait_for_selector("#dlAsk"); t=T(g,"#dlAsk"); n=g.evaluate("__end")
        g.click("#dlAsk .row2 [data-csx]"); g.wait_for_timeout(300); still=bar(g) or keep; same=g.evaluate("__end")==n
        g.click(btn); g.wait_for_selector("#dlAsk"); g.click("#dlAsk [data-ok]"); g.wait_for_timeout(500); return t,still and same
    # the checker, High chosen by mistake
    g=page("#surah-112-1",{"chk-q":"high"}); g.click("#mic"); g.wait_for_selector("#dlX:visible"); t,s=ask(g)
    ok("progress is lost" in t and s,"checker: ■ Stop asks first; Keep downloading keeps it"); ok(g.evaluate("__end")==1 and not bar(g) and "Download stopped" in T(g,"#micState") and get(g,"chk-q")=="std" and "Standard" in T(g,"#micSub") if g.query_selector("#micSub") else g.evaluate("__end")==1 and not bar(g) and "Download stopped" in T(g,"body") and get(g,"chk-q")=="std","…stopped: the worker ends, the bar goes, a clear text, High goes back to Standard")
    g.click("#mic"); g.wait_for_selector("#dlX:visible"); ok(True,"…and the mic starts it again"); g.context.close()
    # the natural voice: must not start again on the next page
    g=page("#hadith-bookmarks",{"tts-voice-ar":"piper"}); g.evaluate("arWorker()"); g.wait_for_selector("#dlX:visible"); t,s=ask(g); g.evaluate("arPrewarm()"); g.wait_for_timeout(1900)
    ok("Arabic voice" in t and s and get(g,"tts-voice-ar")=="" and not bar(g),"Arabic voice: stopped, back to the phone's voice, does not start again by itself"); g.context.close()
    # both searches: the card's button and the bar's
    for h,q,go,st in (("#hadith-search","#hssQ","#hssGo","#hssSt"),("#quran-search","#qssQ","#qssGo","#qssSt")):
        g=page(h); g.fill(q,"mercy"); g.click(go); g.wait_for_selector("#dlX:visible"); t,s=ask(g,"#jovStop"); ok("lost" in t and s and "Stopped" in T(g,st) and g.is_hidden("#jov") and not bar(g) and g.evaluate("__end")>=1,h+": ■ Stop searching asks while it downloads, then stops")
        g.click(go); g.wait_for_selector("#dlX:visible"); ask(g); ok("Stopped" in T(g,st) and g.is_hidden("#jov"),"…the bar's ■ Stop does the same"); g.context.close()
    # Storage: a card, and Download everything
    g=page("#storage"); g.wait_for_selector("[data-stg='hss']"); g.evaluate("document.querySelector(\"[data-stg='hss']\").open=true");  g.click("[data-stg='hss'] [data-stdl]"); g.wait_for_selector("[data-ststop='hss']"); g.wait_for_timeout(900); t,s=ask(g,"[data-ststop='hss']"); g.wait_for_timeout(900)
    ok(s and T(g,"[data-stg='hss'] .stmsg")=="Stopped." and g.is_visible("[data-stg='hss'] [data-stdl]"),"Storage: ■ Stop on the card, then Download is back"); g.click("#stAllB"); g.click("#csSheet [data-ok]"); g.wait_for_selector("#dlX:visible"); ask(g); g.wait_for_timeout(1500)
    ok("Stopped" in T(g,"#stAllMsg") and not bar(g) and not g.is_disabled("#stAllB"),"Download everything: stopping one stops the rest ("+T(g,"#stAllMsg")[:40]+")"); g.context.close()
    # adhan sound
    g=page("#storage",{"nt-snd-last":"w:aaqib"}); g.wait_for_selector("[data-stg='adhan']"); g.evaluate("document.querySelector(\"[data-stg='adhan']\").open=true"); g.wait_for_selector("[data-stg='adhan'] [data-stdl]"); g.click("[data-stg='adhan'] [data-stdl]"); g.wait_for_selector("#dlX:visible"); t,s=ask(g); g.wait_for_timeout(900); ok("adhan" in t and s and T(g,"[data-stg='adhan'] .stmsg")=="Stopped." and get(g,"nt-snd") is None,"adhan sound: stopped, nothing saved")
    ok(g.evaluate("(()=>{dlShow('recitation checker',{got:5,total:9,cached:true});const a=dlX.classList.contains('hide');dlShow('recitation checker',{got:5,total:9});dlX.click();dlHide();return a&&!document.getElementById('dlAsk')})()"),"loading from the phone has no ■ Stop; a download that ends closes the question"); g.wait_for_timeout(500)
    ok(g.evaluate("dlToast.getBoundingClientRect().bottom<-30"),"hidden bar: no shadow left at the top"); g.context.close()
    # practise a word: hear yourself, see what was heard
    b.close(); b=p.chromium.launch(executable_path=EXE,args=["--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream"]); c=b.new_context(viewport={"width":390,"height":844},service_workers="block",permissions=["microphone"]); c.route(lambda u:not u.startswith(U),lambda r:r.abort()); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e)))
    g.add_init_script("""window.__bad=false;window.__pl=[];window.Worker=class{postMessage(m){const s=d=>setTimeout(()=>this.onmessage({data:d}),50);if(m.type==='init')return s({type:'ready'});if(window.__bad)return s({type:'error',id:m.id,message:'No recitation heard.'});const T=document.querySelector('#ar').textContent.trim();window.__all=T;
      const W=(ok)=>({word:T.split(' ')[0],ok,notes:[],madd:[],expected:'',heard:'',t:[0,1]});s({type:'result',id:m.id,result:m.type==='winCheck'?{sub:[0,1],all:T,words:[W(false),W(true)]}:{score:0,ms:1,all:T,words:[W(false),W(false)]}})}addEventListener(){}terminate(){}};
      const st=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){__pl.push(a);return st.apply(this,a)}""")
    g.goto(U+"#surah-112-1"); g.wait_for_timeout(1200); g.click("#mic"); g.wait_for_timeout(2500); g.click("#mic"); g.wait_for_selector("[data-drl]",timeout=15000); ok(g.evaluate("document.querySelector('#ayMe .meh').textContent===__all") and g.evaluate("()=>{const n=__pl.length;document.querySelector('[data-rcall=m]').click();return new Promise(r=>setTimeout(()=>r(__pl.length>n),500))}"),"Āyah by āyah: the recording plays back and the text shows what the checker heard")
    def drill(): g.click("[data-drl]"); g.wait_for_timeout(1800); g.click("[data-drl]"); g.wait_for_timeout(900)
    drill(); ok(g.is_visible("#drl .merow button") and g.evaluate("document.querySelector('#drl .meh').textContent===__all"),"Practise this word: ▶ Your recording and what the checker heard"); ok(g.evaluate("document.querySelector('#drl .drsay').textContent.trim()===__all.split(' ').slice(0,2).join(' ')") and not g.query_selector("#fb .hzold"),"…the words to say stay on the screen, the first result is gone"); g.evaluate("__pl.length=0"); g.click("#drl .merow button"); g.wait_for_timeout(200)
    ok(g.evaluate("__pl.length===1&&__pl[0][2]>.5") and "Stop" in T(g,"#drl .merow button"),"…plays the recording"); g.click("#drl .merow button"); g.wait_for_timeout(300); ok(T(g,"#drl .merow button")=="▶ Your recording","…tap again stops it")
    g.evaluate("__bad=true"); drill(); ok("Couldn't check" in T(g,"#drl") and g.is_visible("#drl .merow button"),"nothing recognised: the recording can still be played")
    ok(not errs,"no page errors "+str(errs[:2])); b.close()
