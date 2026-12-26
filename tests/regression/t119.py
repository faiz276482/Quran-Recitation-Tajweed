from playwright.sync_api import sync_playwright
import os
EXE=os.environ.get("CHROME_EXE") or None
U="http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
# The one loading look: every wait shows the shared ring / bar. All outside requests hang here, so each page stays in its loading state.
VIS="s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return r.width>5&&r.height>3&&getComputedStyle(e).animationName!=='none'}"
RING="s=>getComputedStyle(document.querySelector(s),'::before').animationName==='spin'"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); c=b.new_context(viewport={"width":390,"height":844},service_workers="block",timezone_id="Asia/Kolkata",geolocation={"latitude":22.57,"longitude":88.36},permissions=["geolocation"])
    c.route(lambda u:not u.startswith(U) or "/data/mosques/" in u or "/api/" in u,lambda r:None)
    c.route("**/fonts.g*/**",lambda r:r.abort())   # a font file that never answers would hold back the page itself
    pg=c.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    def go(h,w=700): pg.goto("about:blank"); pg.goto(U+h,wait_until="commit"); pg.wait_for_selector("#jov",state="attached"); pg.wait_for_timeout(w)
    go(""); pg.evaluate("localStorage.setItem('qibla-loc',JSON.stringify([22.57,88.36,Date.now()]))")
    for h,s,n in (("#home","#tdW .spin","home weather"),("#namaz","#nzBody .spin.big","prayer times"),("#namaz-att","#nzBody .spin.big","prayer attendance"),("#ramadan-calendar","#rcBody .spin.big","Ramaḍān calendar"),("#mosque-finder","#mfList .spin.big","Mosque Finder"),("#hadith-bukhari-1",".hdload .spin.big","hadith chapter")):
        go(h,1200); ok(pg.evaluate(VIS,s),"loading ring: "+n)
    go("#surah-112-2",1200); pg.click("#playB"); pg.wait_for_timeout(600)
    ok(pg.evaluate(RING,"#playB") and pg.evaluate(VIS,"#audioMsg .spin"),"▶ Listen: ring in the button and in the line under it")
    pg.evaluate("document.querySelector('#card details.tfs').open=true"); pg.wait_for_timeout(200); pg.evaluate("document.querySelector('#card details.tfsec').open=true"); pg.wait_for_timeout(300)
    ok(pg.evaluate(VIS,"#card .tfo .spin"),"tafsīr section")
    say=lambda t:pg.evaluate("t=>{const e=document.getElementById('micState');ldSay(e,t);return [e.textContent,!!e.querySelector('.spin')]}",t)
    ok([say(t) for t in ("Preparing the checker…","Checking your recitation… part 2 of 3","Downloading x (~1.4 MB)…")]==[["Preparing the checker…",True],["Checking your recitation… part 2 of 3",True],["Downloading x (~1.4 MB)…",True]],"working texts get the ring, the words stay the same")
    ok([say(t)[1] for t in ("Recording… 0:01 / 5:00","Listening — āyah 1","Finish the word — stopping when you pause…","Done ✓","Stopped. Tap Search…")]==[False]*5,"recording, listening and finished texts do not")
    pg.evaluate("chkBegin('Checking your recitation…','x')"); pg.wait_for_timeout(300); ok(pg.evaluate(VIS,"#jov .spin") and pg.evaluate(VIS,"#jovBar i"),"checking card: ring and moving bar")
    pg.evaluate("jovPart([2,4])"); pg.wait_for_timeout(400); w=pg.evaluate("jovBar.firstElementChild.getBoundingClientRect().width/jovBar.getBoundingClientRect().width"); ok(abs(w-.375)<.02,f"…part 2 of 4 fills the bar to {w:.0%}"); pg.evaluate("jovHide()")
    pg.evaluate("dlShow('recitation checker',{got:5e6,total:24e6})"); ok(pg.inner_text("#dlPc").endswith("21%") and not pg.evaluate("dlFill.parentNode.classList.contains('ind')"),"download bar: MB and %"); pg.evaluate("dlShow('recitation checker',{got:5e6,total:24e6,cached:true})"); ok(pg.evaluate("dlFill.parentNode.classList.contains('ind')") and "from this phone" in pg.inner_text("#dlTx"),"…from this phone: a moving bar, no %")
    pg.evaluate("dlShow('recitation checker',{got:78e6,total:78e6})"); ok("Download finished. Getting the recitation checker ready…"==pg.inner_text("#dlTx") and pg.inner_text("#dlPc")=="" and pg.evaluate("dlFill.parentNode.classList.contains('ind')"),"after the last MB the bar says it is getting ready, not “100 %” for ever"); pg.evaluate("dlHide()")
    go("#storage"); pg.wait_for_selector("[data-stg='chk']"); pg.evaluate("document.querySelector(\"[data-stg='chk']\").open=true"); pg.wait_for_selector("[data-stg='chk'] [data-stdl]"); pg.evaluate("document.querySelector(\"[data-stg='chk'] [data-stdl]\").click()"); pg.wait_for_timeout(500)
    ok(pg.evaluate(RING,"[data-stg='chk'] [data-stdl]") and pg.evaluate(VIS,"[data-stg='chk'] .dlbar i"),"Storage → Download: ring in the button, bar on the card")
    r=b.new_context(viewport={"width":390,"height":844},reduced_motion="reduce",service_workers="block"); r.route(lambda u:not u.startswith(U),lambda x:x.abort()); q=r.new_page(); q.goto(U+"#home",wait_until="commit"); q.wait_for_selector("#jov",state="attached"); q.wait_for_timeout(700); q.evaluate("jovShow('Checking…','')")
    ok(q.evaluate("getComputedStyle(document.querySelector('#jov .spin')).animationName")=="ldfade","phone set to “reduce motion”: the ring fades in and out instead of standing still")
    ok(not errs,"no page errors "+str(errs[:2])); b.close()
