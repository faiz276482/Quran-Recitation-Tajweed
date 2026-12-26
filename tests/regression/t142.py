# Recite and practise as drawn (checker/recite-look.js, checker-help.js, css/practise.css); Muṣḥaf: one page by default, sūrahs beside it fetched early
import os,re
from playwright.sync_api import sync_playwright
U="http://localhost:8099/";ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
# the checker of t123, with an answer for Āyah by āyah: words 1 and 3 wrong (window.__few = only word 3)
FAKE=re.search(r'FAKE="""(.*?)"""',open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"t123.py")).read(),re.S)[1].replace("if(m.type==='ptfollow')","if(m.type==='check'){(window.__ps=window.__ps||[]).push(m.passes);const ws=document.querySelector('#ar').textContent.replace(/[﴿﴾٠-٩]/g,'').trim().split(/\\s+/);return s({score:50,ms:900,all:'zz',words:ws.map((w,i)=>W(w,i!==3&&(window.__few||i!==1)))})}if(m.type==='ptfollow')",1)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROME_EXE") or None,args=["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"]);er=[]
    c=b.new_context(viewport={"width":390,"height":844},permissions=["microphone"],service_workers="block");g=c.new_page();g.on("pageerror",lambda e:er.append(str(e)[:300]));g.add_init_script(FAKE)
    BAR="()=>[...document.querySelectorAll('#rdBar button,#rdBar label')].filter(e=>e.offsetWidth).sort((a,z)=>a.getBoundingClientRect().left-z.getBoundingClientRect().left).map(e=>e.innerText.trim().split(/\\s+/).join(' '))"
    st=lambda:g.evaluate("document.querySelector('#surahView').dataset.rc");V=g.is_visible
    g.goto(U+"#surah-112-1");g.wait_for_timeout(1800);g.click("#blindT",force=True);g.wait_for_timeout(500);x=g.evaluate(BAR);ok(st()=="hide" and "Recite" in x[1] and len(x)==3,"Āyah, text hidden: Show text, Recite, Listen "+str(x))
    ok(V("[data-chkx=ay]"),"🧪 Experimental stands under the āyah")
    g.click("#mic");g.wait_for_timeout(1300);x=g.evaluate(BAR);ok(st()=="rec" and "Cancel" in x[0] and "Stop" in x[1] and "Hint" in x[2] and V("#rcBox .wave") and not V("#tr"),"Āyah, listening: Cancel, Stop with the time, Hint; the wave in the card "+str(x))
    g.click("#rcCancel");g.wait_for_timeout(700);ok(st()=="hide" and not g.evaluate("window.__ps||0"),"Cancel: nothing is checked, the āyah is hidden again")
    g.click("#mic");g.wait_for_timeout(1300);g.click("#mic");g.wait_for_selector("#fb .rcdh");g.wait_for_timeout(400);x=g.evaluate(BAR);ok(st()=="res" and "Before" in x[0] and "Again" in x[1] and "Next" in x[2] and not V("#ar"),"Āyah, result: Before, Again, Next "+str(x))
    ok("2 of 4 words right" in g.inner_text("#sumTxt") and g.inner_text("#fb .hzst")=="Needs work" and V("#fb [data-drl]"),"the count, and the word that needs work with Practise word")
    ok(V("[data-chkgo=high]") and not V("[data-chkgo='2']"),"many words wrong: High accuracy is offered (twice is already on)")
    g.evaluate("()=>{localStorage.setItem('chk-passes',JSON.stringify('1'));chkTip('ay',2,4)}");ok(V("[data-chkgo='2']"),"with one pass, Check twice is offered too")
    n=len(g.evaluate("__ps"));g.click("[data-chkgo='2']");g.wait_for_timeout(1800);x=g.evaluate("__ps");ok(len(x)==n+1 and x[-1]==2,"Check twice: the same recording is checked again, two passes")
    g.evaluate("chkTip('ay',1,4)");ok(not V("[data-chkgo]"),"one wrong word: no such hint")
    g.click("#rcNext");g.wait_for_timeout(900);ok(g.evaluate("document.querySelector('#num').textContent")=="2" and st()=="hide","Next: the next āyah, hidden and ready")
    g.click("[data-chkx=ay]");g.wait_for_timeout(300);ok(V("#csSheet .chkQ") and V("#csSheet .chkP") and "HisnLabs" in g.inner_text("#csSheet"),"🧪 opens the checker, the passes and what experimental means");g.click("[data-csx]")
    g.evaluate("qSettings()");g.wait_for_timeout(200);ok(g.locator("#csSheet .chkQ").count()==1 and g.locator("#csSheet .chkP").count()==1,"the reader's ⚙ has the checker and the passes");g.click("[data-csx]")
    g.click("#vt [data-v=full]");g.wait_for_timeout(600)
    if st()=="":g.click("#hifzB");g.wait_for_timeout(600)
    ok(st()=="hide" and V("[data-chkx=hz]"),"Full sūrah, text hidden, with 🧪");g.fill("#hzFrom","1");g.click("#rdRec");g.wait_for_timeout(2500);x=g.evaluate(BAR);ok(st()=="rec" and "Stop" in x[1] and "Following you" in g.inner_text("#hzState") and g.evaluate("document.querySelector('#hzBar').offsetHeight<260"),"Full sūrah, listening: it follows above the buttons "+str(x))
    C="q=>{const e=document.querySelector(q);return e&&getComputedStyle(e,'::before').content+getComputedStyle(e).backgroundColor}";pale=g.evaluate(C,".hzar .hw.pend")
    g.click("#rdRec");g.wait_for_timeout(3000);x=g.evaluate(BAR);ok(st()=="res" and "right" in g.inner_text("#hzSumT") and "Hide again" in x[0] and "Check again" in x[2],"Full sūrah, result: how many right, Hide again, Again, Check again "+str(x))
    ok(pale=="nonergba(0, 0, 0, 0)" and pale!=g.evaluate(C,".hzar .hw.ok"),f"a word just heard only appears, without a colour; green comes with the check ({pale})");r=g.evaluate("document.querySelector('.hzsum').getBoundingClientRect().top");ok(0<=r<400,f"the result is on the screen by itself ({r:.0f} px from the top)")
    ok(g.evaluate("()=>{const b=document.querySelector('#rdBar').getBoundingClientRect().top;return ['#totop','#tobot'].every(q=>innerHeight-parseFloat(getComputedStyle(document.querySelector(q)).bottom)<=b)}"),"the ↑ and ↓ buttons stand above the bottom row")
    g.evaluate("document.querySelector('#rdRec').classList.add('ld')");ok(g.evaluate("[...document.querySelectorAll('#rdRec>*')].every(e=>getComputedStyle(e).visibility==='hidden')"),"checker loading: the ring stands alone, not on the icon");ok(g.evaluate("getComputedStyle(document.querySelector('#rdRec')).backgroundColor!==getComputedStyle(document.querySelector('#hcRe')).backgroundColor"),"and the whole button is solid")
    g.goto(U+"#dua-s-morning/me_afini");g.wait_for_timeout(1800);g.click(".rail>li.on [data-ptpractice]");g.wait_for_timeout(400);ok(V("[data-chkx=pt]") and g.get_attribute("#ptSheet","data-st")=="","duʿāʾ: the practise page, with 🧪")
    g.click("[data-ptp='1']");ok(g.evaluate("localStorage.getItem('chk-passes')")=='\"1\"',"Once, fast = one pass");g.click("[data-ptp='2']");g.click("#ptGear");ok(V("#csSheet .chkQ"),"its ⚙ has the checker");g.click("[data-csx]")
    ok(g.evaluate("getComputedStyle(document.querySelector('#ptMic')).webkitTapHighlightColor")=="rgba(0, 0, 0, 0)","a tap leaves no square box");g.click("#ptClose")
    ok(not g.evaluate("document.documentElement.classList.contains('pton')"),"closed: the page scrolls again")
    q=[];h=c.new_page();h.on("pageerror",lambda e:er.append(str(e)[:300]));h.on("request",lambda r:q.append(r.url));h.goto(U+"#surah-67");h.wait_for_timeout(4500);ok(all(any(k in u for u in q) for k in("surahs/66.json","surahs/68.json","page-flip")),"the sūrahs before and after and the page turning are fetched early")
    ok(h.evaluate("musTurnMode()")=="one","Muṣḥaf: one page unless the user chose two");print("pageerrors",er);b.close()
