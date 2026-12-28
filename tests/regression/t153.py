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
# the phone's voice: a fake that "speaks" 15 letters a second and says when it starts and ends
VOICE="""(()=>{const S=window.speechSynthesis,q=[];let cur=null;window.__said=[];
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
    c.route("**/*",h);c.add_init_script(VOICE)
    g.goto(U+"#home");g.evaluate("localStorage.setItem('tts-voice-ar','\"\"');localStorage.setItem('tts-userec','false')")
    go=lambda h,w=1800:(g.goto("about:blank"),g.goto(U+h),g.wait_for_timeout(w))
    # the last two āyāt of al-Baqarah, before sleep
    go("#dua-s-sleep/q:baqarah_end2");n=g.evaluate("document.querySelectorAll('[data-dq=\"baqarah_end2\"] .nzar').length");ok(n==2,f"Before Sleep: the last two āyāt of al-Baqarah show both āyāt ({n})")
    # a Quran duʿāʾ in the player: seek bar, pause, resume, stop
    g.click('[data-dq="baqarah_end2"] [data-dqplay]');g.wait_for_timeout(2500);s=g.evaluate(FP)
    ok(s["show"] and s["seek"] and s["btn"]=="Pause" and "285" in s["lbl"] and not s["bar"],f"the qari: the bottom player with its seek bar and the āyah, no second bar {s}")
    ok(not g.is_visible("#fpSlpB") and g.is_visible("#fpSpdB"),"the sleep timer (the Quran's) is hidden, the speed is there")
    g.wait_for_timeout(5000);ok("286" in g.evaluate(FP)["lbl"],"the next āyah: the player says 286 "+g.evaluate(FP)["lbl"])
    g.click("#fpPause");g.wait_for_timeout(400);ok(g.evaluate(FP)["btn"]=="Resume","Pause");a=g.evaluate(FP)["t"];g.wait_for_timeout(1200);ok(g.evaluate(FP)["t"]==a,"…really paused")
    g.click("#fpPause");g.wait_for_timeout(1200);ok(g.evaluate(FP)["btn"]=="Pause","Resume")
    g.evaluate("()=>{const r=document.getElementById('fpRange');r.value=600;r.dispatchEvent(new Event('input'));r.dispatchEvent(new Event('change'))}");g.wait_for_timeout(300);ok(g.evaluate(FP)["t"] in("0:03","0:04"),"the seek bar jumps "+g.evaluate(FP)["t"])
    g.click("#fpStop");g.wait_for_timeout(400);ok(not g.evaluate(FP)["show"] and "Qari" in g.inner_text('[data-dq="baqarah_end2"] [data-dqplay]'),"■ stops it and the card's button is back")
    # a duʿāʾ read by the phone's voice
    go("#dua-s-sleep/sl_bismika");g.click('.nzdk [data-hsay="ar"] >> nth=0');g.wait_for_timeout(1000);s=g.evaluate(FP)
    ok(s["show"] and s["seek"] and s["lbl"].startswith("Arabic") and s["w"],f"a duʿāʾ: the player, the seek bar and the word highlight {s}")
    g.click("#fpPause");g.wait_for_timeout(300);n=len(g.evaluate("window.__said"));g.wait_for_timeout(1200);ok(g.evaluate(FP)["btn"]=="Resume" and len(g.evaluate("window.__said"))==n,"Pause stops the voice")
    g.click("#fpPause");g.wait_for_timeout(500);ok(g.evaluate(FP)["btn"]=="Pause" and len(g.evaluate("window.__said"))>n,"Resume reads on")
    g.click("#fpStop");g.wait_for_timeout(400);ok(not g.evaluate(FP)["show"],"■ stops it")
    # practise sheet: Listen first lights the words on the sheet, under the player
    g.click('.nzdk [data-ptpractice] >> nth=0');g.wait_for_timeout(600);g.click("#ptListen");g.wait_for_timeout(1000);s=g.evaluate(FP)
    on=g.evaluate("(()=>{const h=CSS.highlights.get('rdw');if(!h)return false;for(const r of h)return document.getElementById('ptText').contains(r.startContainer);return false})()")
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
    ok(not errs,"no page errors "+str(errs[:2]))
