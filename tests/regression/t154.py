"""Owner's bugs, 2026-12-28. 1) The voice row shows the voice really in use: unset, the phone's, or a phone voice that is gone all show the phone's,
so choosing the natural Arabic voice is a real change: it starts the download with its bar, and a failed download says so and goes back to the
phone's voice (hadith ⚙, duʿāʾ ⚙, practise ⚙). 2) Practise has a way out that says “Exit” in every state, the phone's Back closes it, and both bring
you back to the same duʿāʾ or hadith at the same place: cards, list, a hadith far down its page, one opened from the search. 3) Practise ⚙ has the
listening choices (voice, real recording)."""
from playwright.sync_api import sync_playwright
import os,re
EXE=os.environ.get("CHROME_EXE") or None;U=os.environ.get("T_URL") or "http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
SHOT=os.environ.get("SHOT")
VOICES="(()=>{window.SpeechSynthesisUtterance=function(t){this.text=t};speechSynthesis.getVoices=()=>[{lang:'ar-SA',name:'Phone Arabic',voiceURI:'PA',localService:true},{lang:'en-US',name:'E',voiceURI:'E',localService:true}];speechSynthesis.speak=u=>{setTimeout(()=>u.onstart&&u.onstart({}),10)};speechSynthesis.cancel=()=>{}})()"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);errs=[]
    def page(ls,block_model=True):
        c=b.new_context(viewport={"width":390,"height":844},service_workers="block");g=c.new_page();g.on("pageerror",lambda e:errs.append(str(e)))
        c.add_init_script(VOICES)
        if block_model:c.route(re.compile(r"huggingface\.co|hf\.co|piper|\.onnx"),lambda r:r.abort())
        g.goto(U+"#home");g.evaluate("o=>{localStorage.clear();for(const k in o)localStorage.setItem(k,JSON.stringify(o[k]))}",ls);return g
    def go(g,h,w=1500):g.goto("about:blank");g.goto(U+h);g.wait_for_timeout(w)
    shown="document.querySelector('#csSheet [data-csv=\"ar\"]').selectedOptions[0].value"
    label="document.querySelector('#csSheet [data-csv=\"ar\"]').nextElementSibling.textContent.trim()"
    # 1) what the voice row shows, in the three sheets
    for name,ls in [("never chosen",{}),("the phone's",{"tts-voice-ar":""}),("a phone voice that is gone",{"tts-voice-ar":"OLD"}),("one on the phone",{"tts-voice-ar":"PA"}),("natural",{"tts-voice-ar":"piper"})]:
        g=page(ls);go(g,"#dua-s-morning");g.click("[data-dset]");g.wait_for_selector("#csSheet [data-csv=ar]",state="attached")
        want={"one on the phone":"PA","natural":"piper"}.get(name,"");v=g.evaluate(shown);ok(v==want and ("Natural" in g.evaluate(label))==(want=="piper"),f"duʿāʾ ⚙, {name}: the row shows {v or 'the phone'} ({g.evaluate(label)})");g.context.close()
    g=page({"tts-voice-ar":""});go(g,"#hadith-bukhari-1",4000);g.click("[data-hset] >> nth=0");g.wait_for_selector("#csSheet [data-csv=ar]",state="attached");ok(g.evaluate(shown)=="","hadith ⚙: the phone's voice is shown")
    if SHOT:g.screenshot(path=SHOT+"-hadith-voice.png")
    g.evaluate("(()=>{window.__notes=[];new MutationObserver(()=>{const n=document.getElementById('audNote');if(n)__notes.push(n.textContent)}).observe(document.body,{subtree:true,childList:true,characterData:true});window.__st=[];const o=localStorage.setItem.bind(localStorage);localStorage.setItem=(k,v)=>{if(k==='tts-voice-ar')__st.push(v);o(k,v)}})()")
    g.evaluate("(()=>{const s=document.querySelector('#csSheet [data-csv=\"ar\"]');s.value='piper';s.dispatchEvent(new Event('change',{bubbles:true}))})()");g.wait_for_timeout(400)
    ok(g.evaluate("__st[0]")=='"piper"' and any("Downloading the natural Arabic voice" in x for x in g.evaluate("__notes")),f"hadith ⚙: choosing the natural voice stores it and starts the download {g.evaluate('__st')}")
    g.wait_for_function("JSON.parse(localStorage.getItem('tts-voice-ar'))===''",timeout=120000);g.wait_for_timeout(300)
    ok("Couldn’t download the natural Arabic voice" in g.inner_text("body") and g.evaluate(shown)=="" and "Natural" not in g.evaluate(label),"…the download fails: it says so, and the row goes back to the phone's voice")
    if SHOT:g.screenshot(path=SHOT+"-hadith-voice-failed.png")
    g.context.close()
    # 3) practise ⚙
    g=page({"tts-voice-ar":""});go(g,"#dua-s-morning/me_afini");g.click(".rail>li.on [data-ptpractice]");g.wait_for_timeout(400);g.click("#ptGear");g.wait_for_selector("#csSheet [data-csv=ar]",state="attached")
    ok(g.locator("#csSheet [data-csu]").count()==1 and g.evaluate(shown)=="" and "Listen first" in g.inner_text("#csSheet"),"practise ⚙: the Arabic voice and the real recording, with the checker's rows")
    g.evaluate("(()=>{const c=document.querySelector('#csSheet [data-csu]');c.checked=false;c.dispatchEvent(new Event('change',{bubbles:true}))})()");ok(g.evaluate("JSON.parse(localStorage.getItem('tts-userec'))")==False,"…the real-recording switch is saved")
    if SHOT:g.screenshot(path=SHOT+"-practise-settings.png")
    g.click("#csSheet .csdone");g.context.close()
    # 2) the way out
    def round_trip(g,open_js,name,back):
        y0=g.evaluate("scrollY");h0=g.evaluate("location.hash");card=g.evaluate("window.__c="+open_js+",!!window.__c");g.evaluate("__c.querySelector('[data-ptpractice]').click()");g.wait_for_timeout(500)
        ok(g.is_visible("#ptExit") and g.inner_text("#ptExit").strip().endswith("Exit"),f"{name}: a way out that says Exit")
        if back=="phone":g.go_back()
        else:g.click("#ptExit")
        g.wait_for_timeout(700)
        r=g.evaluate("(()=>{const r=__c.getBoundingClientRect();return [document.getElementById('ptSheet').classList.contains('hide'),location.hash,scrollY,r.top,r.bottom,innerHeight,__c.isConnected]})()")
        ok(r[0] and r[1]==h0 and r[6] and (abs(r[2]-y0)<3 or (r[3]>=0 and r[4]<=r[5])) and r[3]<r[5] and r[4]>0,f"{name}, {'phone Back' if back=='phone' else 'Exit'}: back on the same card, in view, at the same place {r} was {[h0,y0]}")
    g=page({"tts-voice-ar":"","du-view":"cards"});go(g,"#dua-s-morning/me_afini")
    round_trip(g,"document.querySelector('.rail>li.on .nzdk')","duʿāʾ card","exit");round_trip(g,"document.querySelector('.rail>li.on .nzdk')","duʿāʾ card","phone")
    # every state: listening, recording is left to t142 (needs the checker); listening + result screen state
    g.evaluate("document.querySelector('.rail>li.on [data-ptpractice]').click()");g.wait_for_timeout(300);g.click("#ptListen");g.wait_for_timeout(800);ok(g.is_visible("#ptExit") and g.is_visible("#ptClose"),"while listening: Exit is still there")
    if SHOT:g.screenshot(path=SHOT+"-practise-listening.png")
    g.evaluate("document.getElementById('ptSheet').dataset.st='res'");ok(g.is_visible("#ptExit"),"on the result: Exit is still there");g.click("#ptExit");g.wait_for_timeout(500);ok(g.evaluate("document.getElementById('ptSheet').classList.contains('hide')") and not g.evaluate("!!document.querySelector('#floatP:not(.hide)')"),"Exit also stops the listening")
    g.context.close()
    g=page({"tts-voice-ar":"","du-view":"list"});go(g,"#dua-s-morning")
    g.evaluate("(()=>{const d=[...document.querySelectorAll('.dsec details[data-dk]')].filter(x=>!x.dataset.dk.startsWith('q:'))[6];d.querySelector('summary').click();window.scrollTo(0,d.getBoundingClientRect().top+scrollY-120)})()");g.wait_for_timeout(500)
    round_trip(g,"[...document.querySelectorAll('.dsec details[open] .nzdk')].pop()","duʿāʾ list, far down","phone");ok(g.evaluate("!!document.querySelector('.dsec details[open] .nzdk')"),"…and the duʿāʾ stays open")
    g.goto(U+"#dua");g.wait_for_timeout(800);g.fill("#dQ","sayyid");g.wait_for_timeout(400);g.click("#dBody a >> nth=0");g.wait_for_timeout(1500)
    round_trip(g,"(document.querySelector('.rail>li.on .nzdk')||[...document.querySelectorAll('details[open] .nzdk')].pop())","from the search","exit");g.context.close()
    g=page({"tts-voice-ar":""});go(g,"#hadith-bukhari-40",6000);g.wait_for_selector("article.hd.now",timeout=60000);g.wait_for_timeout(800)
    round_trip(g,"document.querySelector('article.hd.now')","a hadith far down its page","phone");round_trip(g,"document.querySelector('article.hd.now')","a hadith far down its page","exit")
    g.context.close();g=page({"tts-voice-ar":"","hd-view":"list"});go(g,"#hadith-bukhari-40",6000);g.wait_for_timeout(1500);ok(g.evaluate("scrollY")>2000,"list view: hadith 40 is far down its page")
    round_trip(g,"[...document.querySelectorAll('article.hd')].find(a=>a.getBoundingClientRect().top>=0&&a.getBoundingClientRect().top<innerHeight)","a hadith far down a list","phone");round_trip(g,"[...document.querySelectorAll('article.hd')].find(a=>a.getBoundingClientRect().top>=0&&a.getBoundingClientRect().top<innerHeight)","a hadith far down a list","exit")
    if SHOT:g.screenshot(path=SHOT+"-hadith-back.png")
    ok(not errs,"no page errors "+str(errs[:2]))
