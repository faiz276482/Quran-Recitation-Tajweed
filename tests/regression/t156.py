"""Practise, From memory (owner's bug, 2026-12-28): the next word stays hidden until it is heard or Hint is tapped, and only its dashed line shows
where one is; Hint stands there before Recite too (from memory only) and shows one word for 2.5 s, counted again from each tap; Read along hides
nothing. Light and dark, at phone size. The checker is faked (t123): it hears __take words at a time. SHOT=/tmp/x saves the pictures."""
from playwright.sync_api import sync_playwright
import os,re
EXE=os.environ.get("CHROME_EXE") or None;U=os.environ.get("T_URL") or "http://localhost:8099/";SHOT=os.environ.get("SHOT")
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
FAKE=re.search(r'FAKE="""(.*?)"""',open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"t123.py")).read(),re.S)[1]+""";(()=>{const P=Worker.prototype.postMessage;
Worker.prototype.postMessage=function(m){if(m.type!=='ptfollow')return P.call(this,m);const n=window.__take||0,ws=n?m.text.split(' ').slice(m.start,m.start+n+1):[];window.__take=0;
setTimeout(()=>this.onmessage({data:{type:'result',id:m.id,result:{words:ws.map((w,i)=>({word:w,heard:true,t:[i*.1,i*.1+.1]})),covered:ws.length}}}),40)}})()"""
# what the eye sees of word i: hidden = its letters are blurred; line = a dashed line that is not blurred with them
LOOK="""()=>[...document.querySelectorAll('#ptText .pw')].map(e=>{const b=x=>/blur/.test(getComputedStyle(x).filter),t=e.firstElementChild;return {hid:b(e)||!!t&&b(t),nx:e.classList.contains('nx'),line:!b(e)&&getComputedStyle(e).borderBottomStyle==='dashed'}})"""
BTN="()=>[...document.querySelectorAll('.ptbtns button')].filter(e=>e.offsetWidth).map(e=>{const r=e.getBoundingClientRect();return [e.id,Math.round(r.left),Math.round(r.right),Math.round(r.top),e.scrollWidth<=e.clientWidth]})"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"]);er=[]
    for th in("light","dark"):
        c=b.new_context(viewport={"width":390,"height":844},permissions=["microphone"],service_workers="block",color_scheme=th);g=c.new_page();g.on("pageerror",lambda e:er.append(str(e)[:300]));g.add_init_script(FAKE)
        g.add_init_script("localStorage.getItem('pt-mode')||localStorage.setItem('pt-mode','\"mem\"')")
        shot=lambda n:SHOT and g.screenshot(path=f"{SHOT}-{n}-{th}.png")
        hid=lambda:[i for i,x in enumerate(g.evaluate(LOOK)) if x["hid"]];g.goto(U+"#dua-s-morning/me_afini");g.wait_for_timeout(1800);g.click(".rail>li.on [data-ptpractice]");g.wait_for_timeout(700)
        n=len(g.evaluate(LOOK));al=list(range(n));x=g.evaluate(BTN);ids=[k[0] for k in x]
        ok(ids==["ptListen","ptPeek","ptMic"] and hid()==al,f"{th}, ready: every word hidden; Listen first, Hint, Recite {ids}")
        ok(x[0][3]==x[1][3]<x[2][3] and all(k[4] and k[1]>=0 and k[2]<=390 for k in x) and x[2][1]==x[0][1] and x[2][2]==x[1][2],f"{th}, ready: Listen first and Hint side by side, Recite below as wide as both, nothing cut {x}");shot("ready")
        g.click("#ptPeek");g.wait_for_timeout(500);ok(hid()==al[1:],f"{th}, ready: Hint shows the first word only");shot("ready-hint")
        g.wait_for_timeout(1000);g.click("#ptPeek");g.wait_for_timeout(1500);ok(hid()==al[1:],"…tapped again: 2.5 s from the last tap");g.wait_for_timeout(1500);ok(hid()==al,"…then hidden again")
        g.click("#ptMic");g.wait_for_selector("#ptSheet[data-st=rec]");g.wait_for_timeout(600);w=g.evaluate(LOOK)
        ok(hid()==al and w[0]["nx"] and w[0]["line"],f"{th}, listening: the first word is hidden too, its dashed line is sharp");ok(g.is_visible("#ptPeek") and g.is_visible("#ptMic") and not g.is_visible("#ptListen"),"listening: Hint and Stop");shot("listening")
        g.click("#ptPeek");g.wait_for_timeout(500);ok(hid()==al[1:],f"{th}, listening: Hint shows the word to say");shot("listening-hint")
        g.wait_for_timeout(2600);ok(hid()==al,"…and hides it again");g.click("#ptPeek");g.wait_for_timeout(500);ok(hid()==al[1:],"…and shows it again at the next tap")
        g.evaluate("window.__take=2");g.wait_for_function("document.querySelectorAll('#ptText .pw.rev').length===2",timeout=15000);g.wait_for_timeout(500);w=g.evaluate(LOOK)
        ok(hid()==al[2:] and w[2]["nx"] and w[2]["line"],f"{th}: two words heard stay in sight, the third is marked and hidden");shot("two-heard")
        g.click("#ptPeek");g.wait_for_timeout(500);ok(hid()==al[3:],"Hint now shows the third")
        g.click("#ptClose");g.wait_for_timeout(500);g.click(".rail>li.on [data-ptpractice]");g.wait_for_timeout(400);g.click("[data-pm=read]");g.wait_for_timeout(500);ok(hid()==[] and not g.is_visible("#ptPeek"),f"{th}, Read along: nothing hidden, no Hint before Recite");c.close()
    print("errors",er);b.close()
