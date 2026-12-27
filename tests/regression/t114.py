from playwright.sync_api import sync_playwright
import os, json, re, urllib.request
EXE=os.environ.get("CHROME_EXE") or None
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
press=lambda g,q:g.click(q if g.is_visible(q) else "#fpPause" if q=="#playB" else "#fpStop")   # while something plays only the player is on the screen (owner, 2026-12-27)
U="http://localhost:8099/"
# Urdu Qurʾān translation: Junagarhi by default, Jalandhry as an option (Settings → Urdu translation), and the Urdu translation
# audio as the recording (default) or the phone's Urdu voice reading the text on screen (Settings → Urdu translation audio).
INIT="""
window.__src=[];window.__said=[];
HTMLMediaElement.prototype.play=function(){window.__src.push(this.src);return Promise.resolve()};
window.__voices=[{lang:'ur-PK',name:'Urdu test voice',voiceURI:'ur-test',localService:true}];
class FakeU{constructor(t){this.text=t}};window.SpeechSynthesisUtterance=FakeU;
Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>window.__voices,cancel(){},speak(u){window.__said.push(u.text);setTimeout(()=>{u.onstart&&u.onstart();setTimeout(()=>u.onend&&u.onend(),50)},20)},addEventListener(){},onvoiceschanged:null},configurable:true});
"""
norm=lambda t:re.sub(r"\s+"," ",re.sub(r"[()]"," ",t)).strip()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); ctx=b.new_context(viewport={"width":390,"height":844},service_workers="block"); pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.add_init_script(INIT)
    pg.goto(U+"#home"); pg.evaluate("localStorage.setItem('lang',JSON.stringify('ur'));localStorage.removeItem('ur-tr');localStorage.removeItem('ur-au')")
    pg.goto(U+"#surah-112-1"); pg.reload(); pg.wait_for_function("document.getElementById('en') && document.getElementById('en').textContent.length>5")
    jg=json.load(urllib.request.urlopen(U+"data/surahs/112.json"))["ur"][0]; jl=json.load(urllib.request.urlopen(U+"data/ur-jalandhry/112.json"))[0]
    ok(pg.inner_text("#en").strip()==jg and pg.inner_text("#trSrc")=="Muhammad Junagarhi","default Urdu = Junagarhi ("+jg[:30]+")")
    pg.click("#readSet"); pg.wait_for_selector("[data-csg='ut']")
    t=pg.inner_text(".cs") if pg.query_selector(".cs") else pg.inner_text("body")
    ok("Urdu translation" in t and "Urdu translation audio" in t and "Ahl-e-Hadith" in t,"settings: Urdu translation + Urdu translation audio rows with the note")
    ok(pg.get_attribute("[data-csg='ut'] [data-v='jg']","aria-pressed")=="true" and pg.get_attribute("[data-csg='ua'] [data-v='rec']","aria-pressed")=="true","defaults: Junagarhi, Recording")
    pg.click("[data-csg='ut'] [data-v='jl']"); pg.wait_for_function("document.getElementById('trSrc').textContent.includes('Jalandhry')",timeout=15000)
    ok(pg.inner_text("#en").strip()==jl and pg.evaluate("localStorage.getItem('ur-tr')")=='"jl"',"Jalandhry chosen: its text and label show ("+jl[:30]+")")
    pg.keyboard.press("Escape"); pg.reload(); pg.wait_for_function("document.getElementById('trSrc').textContent.includes('Jalandhry')",timeout=15000)
    ok(pg.inner_text("#en").strip()==jl,"…and it is kept after a reload")
    # default audio = the recording
    pg.evaluate("window.__src=[]"); pg.click("#trB"); pg.wait_for_timeout(1500)
    src=pg.evaluate("window.__src"); ok(any("ur.khan" in x or "shamshad" in x for x in src) and not pg.evaluate("window.__said.length"),"Recording plays the Urdu recording "+str([x[-40:] for x in src][:1]))
    pg.click("#trB"); pg.wait_for_timeout(200)
    # phone voice reads the text on screen
    pg.click("#readSet"); pg.wait_for_selector("[data-csg='ua']"); pg.click("[data-csg='ua'] [data-v='tts']"); pg.keyboard.press("Escape")
    ok(pg.evaluate("localStorage.getItem('ur-au')")=='"tts"',"Phone voice saved")
    pg.evaluate("window.__src=[];window.__said=[]"); pg.click("#trB"); pg.wait_for_function("window.__said.length>0",timeout=5000)
    ok(norm(pg.evaluate("window.__said[0]"))==norm(jl) and not [x for x in pg.evaluate("window.__src") if "khan" in x or "shamshad" in x],"Phone voice reads the Jalandhry text on screen, no recording")
    pg.wait_for_timeout(300); ok(pg.inner_text("#trB").strip()=="Meaning","…and the button is back to ▶ when it ends")
    pg.click("#readSet"); pg.wait_for_selector("[data-csg='ut']"); pg.click("[data-csg='ut'] [data-v='jg']"); pg.keyboard.press("Escape"); pg.wait_for_function("document.getElementById('trSrc').textContent.includes('Junagarhi')")
    pg.evaluate("window.__said=[]"); pg.click("#trB"); pg.wait_for_function("window.__said.length>0",timeout=5000)
    ok(norm(pg.evaluate("window.__said[0]"))==norm(jg),"Phone voice reads Junagarhi after switching back")
    pg.wait_for_timeout(300)
    # no Urdu voice on the phone → the recording, with a note
    pg.evaluate("window.__voices=[];window.__src=[];window.__said=[]"); pg.click("#trB"); m=pg.inner_text("#audioMsg"); pg.wait_for_timeout(1500)  # read the note at once (offline test hosts soon replace it with “couldn’t load”)
    ok(any("ur.khan" in x or "shamshad" in x for x in pg.evaluate("window.__src")) and "no Urdu voice" in m and not pg.evaluate("window.__said.length"),"no Urdu voice: falls back to the recording and says so")
    # highlight: always tinted; the word moves only when the voice reads the words on screen (owner, 2026-12-24)
    HL="()=>{const h=CSS.highlights.get('rdw');return [[...document.querySelectorAll('.rdcOn')].filter(e=>e.offsetParent).map(e=>e.id||e.className).join(),h?[...h].map(String).join():'']}"
    INIT2="""(()=>{const P=HTMLMediaElement.prototype;Object.defineProperty(P,'duration',{get(){return 10}});Object.defineProperty(P,'currentTime',{get(){return 5},set(){}});Object.defineProperty(P,'ended',{get(){return false}});
      Object.defineProperty(P,'src',{set(v){this._s=v},get(){return this._s||''}});Object.defineProperty(P,'paused',{get(){return true}});
      speechSynthesis.speak=u=>{window.__u=u;setTimeout(()=>{u.onstart();u.onboundary({name:'word',charIndex:u.text.indexOf(' ',12)+1})},20)}})()"""
    for v in ("ayah","full","full, then ayah"):
        for tr,au,moves in (("jg","tts",True),("jl","tts",True),("jl","rec",True),("jg","rec",False)):
            c2=b.new_context(viewport={"width":390,"height":844},service_workers="block"); c2.add_init_script(INIT+INIT2); c2.route("**/api.alquran.cloud/**",lambda r:r.abort()); p2=c2.new_page(); p2.on("pageerror",lambda e:errs.append(str(e)))
            p2.goto(U+"#surah-78"); p2.evaluate("([v,t,a])=>Object.entries({view:v,lang:'ur','ur-tr':t,'ur-au':a,lmode:'tr'}).forEach(([k,x])=>localStorage.setItem(k,JSON.stringify(x)))",[v.split(",")[0],tr,au]); p2.reload(); p2.wait_for_timeout(2000)
            if "then" in v: p2.click('#vt button[data-v="ayah"]'); p2.wait_for_timeout(200)
            p2.click('#fa3 [data-fa="play"]' if v=="full" else "#playB"); p2.wait_for_timeout(700); h=p2.evaluate(HL)
            ok((h[0]=="en" or v=="full" and "rdcOn" in h[0]) and bool(h[1])==moves,f"{v} · {tr} text · {au}: text tinted, word {'moves' if moves else 'does not move'} {h}")
            if au=="tts" and v=="ayah":
                p2.evaluate("window.__u.onend()"); p2.wait_for_timeout(100); ok(p2.evaluate(HL)==["",""],"…and the tint goes when the voice ends")
            c2.close()
    # a voice that never reports its words: the word is followed by time and lines up with a (fake) voice of 9 letters a second
    INIT3="""speechSynthesis.speak=u=>{const W=[...u.text.matchAll(/\\S+/g)].map(m=>[m[0],Math.max(1,m[0].replace(/[^\\p{L}\\p{N}]/gu,'').length)]),tot=W.reduce((a,x)=>a+x[1],0);
      const say={W,tot,t0:performance.now()+30,text:u.text};(window.__parts=window.__parts||[]).push(say);setTimeout(()=>{if(!window.__stop){window.__now=say;u.onstart();if(window.__one)u.onboundary({name:'word',charIndex:0})}},30);setTimeout(()=>{if(!window.__stop){u.onend()}},30+tot/9*1000)};
      speechSynthesis.cancel=()=>{};window.__off=()=>{const s=window.__now,h=CSS.highlights.get('rdw');if(!s||!h)return null;let x=(performance.now()-s.t0)/1000*9,k=0;while(k<s.W.length-1&&x>s.W[k][1]){x-=s.W[k][1];k++}
        const w=[...h].map(String).join('');let b=99;s.W.forEach((y,j)=>{if(y[0].replace(/[()]/g,'')===w.replace(/[()]/g,''))b=Math.min(b,Math.abs(j-k))});return [k,w,b,window.__parts.length]}"""
    for v,one in (("ayah",0),("full",0),("ayah",1)):   # one = the voice sends a single event at the start of each part, then nothing
        c3=b.new_context(viewport={"width":390,"height":844},service_workers="block"); c3.add_init_script(INIT+INIT3+f";window.__one={one};"); p3=c3.new_page(); p3.on("pageerror",lambda e:errs.append(str(e)))
        p3.goto(U+"#surah-2-282"); p3.evaluate("v=>Object.entries({view:v,lang:'ur','ur-tr':'jg','ur-au':'tts',lmode:'tr'}).forEach(([k,x])=>localStorage.setItem(k,JSON.stringify(x)))",v); p3.reload(); p3.wait_for_timeout(2500)
        p3.click('#fa281 [data-fa="play"]' if v=="full" else "#playB"); p3.wait_for_timeout(600); a0=p3.evaluate("window.__off()")
        p3.wait_for_function("window.__parts.length>=3",timeout=60000); off=[]
        for _ in range(10): p3.wait_for_timeout(500); off.append(p3.evaluate("window.__off()"))
        ok(a0 and len({x[1] for x in off if x})>3 and all(x and x[2]<=1 for x in off),f"{v}{' (one event at the start only)' if one else ''}: no word events from the voice, the word still moves and stays within one word of it "+str([x and x[2] for x in off]))
        ok(p3.evaluate("[...document.querySelectorAll('.rdcOn')].filter(e=>e.offsetParent).length")==1,"…with the whole text tinted")
        if v=="ayah" and not one:
            p3.click("#fpStop"); p3.wait_for_timeout(200); n=p3.evaluate("window.__parts.length"); p3.evaluate("window.__stop=0"); p3.wait_for_timeout(9000)
            ok(p3.evaluate("[CSS.highlights.has('rdw'),document.querySelectorAll('.rdcOn').length]")==[False,0] and p3.evaluate("window.__parts.length")==n,"stop: highlight goes and no further part is read")
        c3.close()
    ok(not errs,"no page errors "+str(errs[:2]))
    b.close()
