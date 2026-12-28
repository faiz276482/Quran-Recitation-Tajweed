"""A duʿāʾ, a hadith and a Quran duʿāʾ play in the bottom player (owner, 2026-12-28): seek bar, pause / resume, stop, and the words light up,
also in the practise sheet. The last two āyāt of al-Baqarah show both āyāt; the three Quls and al-Kāfirūn stand as one block each; every guide's
main page has a share button (its link and a picture of the page)."""
from playwright.sync_api import sync_playwright
import os,io,wave,struct,math,re
EXE=os.environ.get("CHROME_EXE") or None;U="http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
def tone(sec):
    f=io.BytesIO();w=wave.open(f,"wb");w.setnchannels(1);w.setsampwidth(2);w.setframerate(8000);w.writeframes(b"".join(struct.pack("<h",int(6000*math.sin(i*.35))) for i in range(int(8000*sec))));w.close();return f.getvalue()
FP="()=>({show:!document.getElementById('floatP').classList.contains('hide'),lbl:document.getElementById('fpLbl').textContent,btn:document.getElementById('fpPause').title,seek:!document.getElementById('fpSeek').classList.contains('off'),t:document.getElementById('fpT').textContent,bar:!!document.getElementById('dFocusBar')&&getComputedStyle(document.getElementById('dFocusBar')).display!=='none',w:!!CSS.highlights.get('rdw'),z:+getComputedStyle(document.getElementById('floatP')).zIndex})"
CEN="(()=>{const f=document.getElementById('floatP').getBoundingClientRect(),p=document.getElementById('fpPause').getBoundingClientRect(),v=id=>document.getElementById(id).checkVisibility({visibilityProperty:true});return [Math.round(f.left+f.width/2-(p.left+p.width/2)),v('fpSpdB'),v('fpSlpB')]})()"
# the phone's voice: a fake that "speaks" 15 letters a second and says when it starts and ends
VOICE="""(()=>{const S=window.speechSynthesis,q=[];let cur=null;window.__said=[];window.SpeechSynthesisUtterance=function(t){this.text=t};   // the fake voices are plain objects, which a real utterance refuses
 const run=()=>{if(cur||!q.length)return;cur=q.shift();window.__said.push(cur.text);const u=cur;u.onstart&&u.onstart({});u._t=setTimeout(()=>{cur=null;u.onend&&u.onend({});run()},Math.max(300,u.text.length/15*1000))};
 S.speak=u=>{q.push(u);run()};S.cancel=()=>{q.length=0;if(cur){clearTimeout(cur._t);const u=cur;cur=null;u.onerror&&u.onerror({error:'interrupted'})}};
 S.getVoices=()=>[{lang:'ar-SA',name:'A',voiceURI:'A',localService:true},{lang:'en-US',name:'E',voiceURI:'E',localService:true},{lang:'ur-PK',name:'U',voiceURI:'U',localService:true}]})()"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--autoplay-policy=no-user-gesture-required"]);errs=[]
    c=b.new_context(viewport={"width":390,"height":844},service_workers="block");g=c.new_page();g.on("pageerror",lambda e:errs.append(str(e)))
    body=tone(6)
    def h(r):
        u=r.request.url
        if u.startswith(U) or re.search(r"jsdelivr|githubusercontent",u):return r.continue_()
        if re.search(r"everyayah|islamic\.network",u):return r.fulfill(status=200,body=body,content_type="audio/wav",headers={"access-control-allow-origin":"*"})
        return r.abort()
    c.route("**/*",h);c.add_init_script(VOICE);c.add_init_script("window.__h={};const M=navigator.mediaSession,h0=M.setActionHandler.bind(M);M.setActionHandler=(k,f)=>{__h[k]=f;h0(k,f)}")
    LOCK="[navigator.mediaSession.metadata&&navigator.mediaSession.metadata.title,navigator.mediaSession.playbackState]"
    g.goto(U+"#home");g.evaluate("localStorage.setItem('tts-voice-ar','\"\"');localStorage.setItem('tts-userec','false')")
    go=lambda h,w=1800:(g.goto("about:blank"),g.goto(U+h),g.wait_for_timeout(w))
    # the last two āyāt of al-Baqarah, before sleep
    go("#dua-s-sleep/q:baqarah_end2");n=g.evaluate("document.querySelectorAll('[data-dq=\"baqarah_end2\"] .nzar').length");ok(n==2,f"Before Sleep: the last two āyāt of al-Baqarah show both āyāt ({n})")
    # a Quran duʿāʾ in the player: seek bar, pause, resume, stop
    g.click('[data-dq="baqarah_end2"] [data-dqplay]');g.wait_for_timeout(2500);s=g.evaluate(FP)
    ok(s["show"] and s["seek"] and s["btn"]=="Pause" and "285" in s["lbl"] and not s["bar"],f"the qari: the bottom player with its seek bar and the āyah, no second bar {s}")
    ok(not g.is_visible("#fpSlpB") and g.is_visible("#fpSpdB"),"the sleep timer (the Quran's) is hidden, the speed is there")
    k=g.evaluate(CEN);ok(abs(k[0])<=2 and k[1] and not k[2],f"…and Pause stays in the middle of the player {k}")
    g.wait_for_timeout(5000);ok("286" in g.evaluate(FP)["lbl"],"the next āyah: the player says 286 "+g.evaluate(FP)["lbl"])
    g.click("#fpPause");g.wait_for_timeout(400);ok(g.evaluate(FP)["btn"]=="Resume","Pause");a=g.evaluate(FP)["t"];g.wait_for_timeout(1200);ok(g.evaluate(FP)["t"]==a,"…really paused")
    g.click("#fpPause");g.wait_for_timeout(1200);ok(g.evaluate(FP)["btn"]=="Pause","Resume")
    # the qari's seek bar is not checked here: this test's fake server cannot answer part of a file, so the browser cannot jump in it (the phone's voice is checked below)
    g.click("#fpStop");g.wait_for_timeout(400);ok(not g.evaluate(FP)["show"] and "Qari" in g.inner_text('[data-dq="baqarah_end2"] [data-dqplay]'),"■ stops it and the card's button is back")
    # a duʿāʾ read by the phone's voice
    go("#dua-s-sleep/sl_bismika");g.click('.nzdk [data-hsay="ar"] >> nth=0');g.wait_for_timeout(1000);s=g.evaluate(FP)
    ok(s["show"] and s["seek"] and s["lbl"].startswith("Arabic") and s["w"],f"a duʿāʾ: the player, the seek bar and the word highlight {s}")
    g.click("#fpPause");g.wait_for_timeout(300);n=len(g.evaluate("window.__said"));g.wait_for_timeout(1200);ok(g.evaluate(FP)["btn"]=="Resume" and len(g.evaluate("window.__said"))==n,"Pause stops the voice")
    g.click("#fpPause");g.wait_for_timeout(500);ok(g.evaluate(FP)["btn"]=="Pause" and len(g.evaluate("window.__said"))>n,"Resume reads on")
    first=g.evaluate("window.__said[0]");g.evaluate("()=>{const r=document.getElementById('fpRange');r.value=700;r.dispatchEvent(new Event('input'));r.dispatchEvent(new Event('change'))}");g.wait_for_timeout(300)
    ok(len(g.evaluate("window.__said.at(-1)"))<len(first),"the seek bar jumps in the phone's voice: it reads on from a later word")
    L=g.evaluate(LOCK);ok(L[0] and L[0].startswith("Arabic") and L[1]=="playing",f"the lock screen shows the duʿāʾ, not the Quran reader {L}")
    g.evaluate("__h.pause()");g.wait_for_timeout(300);ok(g.evaluate(FP)["btn"]=="Resume" and g.evaluate(LOCK)[1]=="paused","the lock screen's Pause pauses it")
    g.evaluate("__h.play()");g.wait_for_timeout(300);ok(g.evaluate(FP)["btn"]=="Pause" and g.evaluate(LOCK)[1]=="playing","…and Play goes on")
    h0=g.evaluate("location.hash");g.evaluate("__h.previoustrack()");g.wait_for_timeout(300);ok(g.evaluate("location.hash")==h0 and g.evaluate(FP)["show"],"back starts the duʿāʾ again and never moves the reader")
    g.evaluate("__h.stop()");g.wait_for_timeout(2300);ok(not g.evaluate(FP)["show"] and g.evaluate(LOCK)==[None,"none"],"the lock screen's ■ stops it, and the card leaves the notifications")
    # a player that cannot change speed (the natural Arabic voice) has no speed button
    g.evaluate("(()=>{window.__m={duration:9,currentTime:0,paused:false,hold(){this.paused=true},go(){this.paused=false}};fpOwn({m:__m,stop:()=>fpFree(__m),lbl:()=>'test',noRate:1})})()");g.wait_for_timeout(300)
    ok(g.evaluate(FP)["show"] and not g.is_visible("#fpSpdB") and not g.is_visible("#fpSlpB"),"natural voice: no speed and no sleep timer");g.click("#fpPause");ok(g.evaluate("__m.paused"),"…its Pause");g.click("#fpStop");g.wait_for_timeout(300);ok(g.is_visible("#fpSpdB") or not g.evaluate(FP)["show"],"…and ■")
    # practise sheet: Listen first lights the words on the sheet, under the player
    g.click('.nzdk [data-ptpractice] >> nth=0');g.wait_for_timeout(600);g.click("#ptListen");g.wait_for_timeout(1000);s=g.evaluate(FP)
    on=g.evaluate("(()=>{const h=CSS.highlights.get('rdp');if(!h)return false;for(const r of h)return document.getElementById('ptText').contains(r.startContainer);return false})()")
    ok(s["show"] and s["seek"] and s["z"]>70 and on,f"practise: Listen first lights the words on the sheet, the player stands over it {s}")
    g.click("#fpStop");g.click("#ptClose")
    # a hadith in the practise sheet
    go("#hadith-bukhari-1",3500);g.click("article.hd [data-ptpractice] >> nth=0");g.wait_for_timeout(600);g.click("#ptListen");g.wait_for_timeout(1500);s=g.evaluate(FP)
    ok(s["show"] and s["seek"],f"hadith practise: the player and its seek bar {s}");g.click("#fpStop")
    # the three Quls and al-Kāfirūn: one block each
    go("#dua-s-sleep/q:quls");q=g.evaluate("(()=>{const d=document.querySelector('[data-dq=\"quls\"]');return [d.querySelectorAll('.nzar').length,d.querySelectorAll('.nzay').length,d.querySelectorAll('.nztl').length]})()");ok(q==[3,15,3],f"three Quls: Arabic, transliteration and meaning, one block for each sūrah {q}")
    go("#dua-s-sleep/q:kafirun");q=g.evaluate("(()=>{const d=document.querySelector('[data-dq=\"kafirun\"]');return [d.querySelectorAll('.nzar').length,d.querySelectorAll('.nzay').length,d.querySelectorAll('.dqs').length]})()");ok(q==[1,6,1],f"al-Kāfirūn as one block {q}")
    g.click('[data-dq="kafirun"] [data-dqplay]');g.wait_for_timeout(2500);ok(g.evaluate("!!document.querySelector('[data-dq=\"kafirun\"] .nzay.rdcOn')"),"the qari's highlight follows the āyah inside the block");g.click("#fpStop")
    # share a guide
    for gd in ["guides","pillars","ramguide","hajjguide","prayers","bidah","shirk","virasat","purify"]:
        go("#dua-s-"+gd,1200)
        if not g.locator(f'[data-gdshare="{gd}"]').count():ok(False,"no share button on "+gd);continue
        g.click(f'[data-gdshare="{gd}"]');g.wait_for_timeout(2500);t=g.evaluate("(()=>{const s=document.querySelector('.shw pre');return [s&&s.textContent,!!document.querySelector('#shPic img')]})()")
        ok(t[0] and ("#dua-s-"+gd) in t[0] and t[1],f"{gd}: Share gives the page's link and its picture")
    g.screenshot(path="/tmp/t153.png")
    # the natural Arabic voice, faked: a worker that answers with silent parts (owner's screenshot, 2026-12-28: patchy tint, player off centre), light and dark
    WK="""window.Worker=class{postMessage(m){const me=this;if(m.type==='init')setTimeout(()=>me.onmessage&&me.onmessage({data:{type:'ready'}}),50);
     if(m.type==='say'){const n=m.chunks.length;m.chunks.forEach((t,i)=>setTimeout(()=>{const sr=16000,pcm=new Float32Array(Math.round(sr*Math.max(1,t.length/12)));me.onmessage&&me.onmessage({data:{type:'pcm',id:m.id,i,n,pcm,sr}})},80*(i+1)))}}terminate(){}}"""
    SHOT=os.environ.get("SHOT")
    for scheme in("light","dark"):
        c2=b.new_context(viewport={"width":390,"height":844},service_workers="block",color_scheme=scheme);g=c2.new_page();g.on("pageerror",lambda e:errs.append(str(e)))
        c2.route("**/*",h);c2.add_init_script(WK);g.goto(U+"#home");g.evaluate("localStorage.setItem('tts-voice-ar','\"piper\"');localStorage.setItem('tts-userec','false')")
        go("#hadith-bukhari-1",4000);g.wait_for_selector("article.hd.now",timeout=60000);g.wait_for_timeout(600)
        g.click("article.hd.now [data-ptpractice]");g.wait_for_timeout(400);g.click("#ptListen");g.wait_for_timeout(2500)
        R=g.evaluate("(()=>{const p=document.getElementById('ptText'),h=CSS.highlights.get('rdp');let on=false;if(h)for(const r of h)on=p.contains(r.startContainer);return {on,rdc:!!CSS.highlights.get('rdc'),rdw:!!CSS.highlights.get('rdw'),bg:getComputedStyle(p).backgroundColor}})()")
        ok(R["on"] and not R["rdc"] and not R["rdw"] and R["bg"] in("rgba(0, 0, 0, 0)","transparent"),f"{scheme}, practise with the natural voice: no tint behind the words, only the word being read is marked {R}")
        k=g.evaluate(CEN);ok(abs(k[0])<=2 and not k[1] and not k[2],f"{scheme}: speed and sleep timer hidden, Pause still in the middle {k}")
        if SHOT:g.screenshot(path=SHOT+f"-practise-natural-{scheme}.png")
        # a jump back after scrolling down: the word comes back below the page's own header
        g.evaluate("(()=>{let e=document.getElementById('ptText');while(e&&!(getComputedStyle(e).overflowY.match(/auto|scroll/)&&e.scrollHeight>e.clientHeight))e=e.parentElement;window.__sc=e;if(e)e.scrollTop=e.scrollHeight})()")
        g.evaluate("()=>{const r=document.getElementById('fpRange');r.value=0;r.dispatchEvent(new Event('input'));r.dispatchEvent(new Event('change'))}");g.wait_for_timeout(1500)
        W=g.evaluate("(()=>{const h=CSS.highlights.get('rdp');let r=null;if(h)for(const x of h)r=x.getBoundingClientRect();const hd=document.querySelector('#ptSheet .lkhd').getBoundingClientRect();return r&&[Math.round(r.top),Math.round(hd.bottom)]})()")
        ok(W and W[0]>=W[1],f"{scheme}: after a jump back the word is below the sticky header {W}")
        g.click("#ptExit");g.wait_for_timeout(400)
        # the same voice on the hadith card: one soft tint behind the whole text
        g.click("article.hd.now [data-hsay=ar]");g.wait_for_timeout(2500)
        R=g.evaluate("(()=>({box:!!document.querySelector('article.hd.now .hdar.rdcOn'),rdc:!!CSS.highlights.get('rdc'),rdw:!!CSS.highlights.get('rdw')}))()")
        ok(R["box"] and not R["rdc"] and R["rdw"],f"{scheme}, hadith card with the natural voice: one tint behind the text, the moving word on it {R}")
        if SHOT:g.screenshot(path=SHOT+f"-hadith-natural-{scheme}.png")
        g.click("#fpStop");c2.close()
    ok(not errs,"no page errors "+str(errs[:2]))
# the natural Arabic voice: its parts on one timeline (piperCtl, run by node with a fake sound card): a jump forward, back, inside a part, while paused
import subprocess,json
JS=r"""const src=require('fs').readFileSync(process.argv[1],'utf8'),TTS={};eval(src.slice(src.indexOf('function piperCtl'),src.indexOf('async function piperSay'))+';global.piperCtl=piperCtl');
let now=10;const ctx={get currentTime(){return now},state:'running',suspend(){this.state='suspended'},resume(){this.state='running'},destination:{},createBufferSource(){const s={start(){},stop(){},connect(){}};return s}};
const mk=()=>{now=10;TTS.ctx=ctx;TTS.srcs=[];TTS.pn=4;const parts=[0,1,2,3].map(i=>({s:i*11,e:i*11+10}));TTS.sched=parts.map((P,i)=>({i,b:{},at:10+5*i,d:5,P}));return piperCtl(parts,()=>{})};
const hl=t=>{const x=TTS.sched.find(q=>t>=q.at&&t<q.at+q.d);return x?x.i:null},out={};
for(const [k,a,b] of [['fwd',1,12],['back',12,3],['in',1,3.5]]){const P=mk();now=10+a;P.currentTime=b;now+=1.05;out[k]=[+P.currentTime.toFixed(2),hl(now)]}
{const P=mk();now=11;P.hold();P.currentTime=12;out.paused=[P.paused,ctx.state];P.go();now+=1.05;out.paused.push(+P.currentTime.toFixed(2),ctx.state)}
console.log(JSON.stringify(out))"""
src=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","src/js/audio/voices.js")
R=json.loads(subprocess.run(["node","-e",JS,src],capture_output=True,text=True).stdout)
ok(R["fwd"]==[13.0,2] and R["back"]==[4.0,0] and R["in"]==[4.5,0],f"natural voice: a jump forward, back and inside a part lands on the right second and part {R}")
ok(R["paused"]==[True,"suspended",13.0,"running"],f"natural voice: a jump while paused, then Resume {R['paused']}")
