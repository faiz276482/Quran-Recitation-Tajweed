from playwright.sync_api import sync_playwright
import os
EXE=os.environ.get("CHROME_EXE") or None
U="http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
# Muṣḥaf: pinch out / in with two real (browser-level) fingers = bigger / smaller Arabic, only there; the page is never cut; one finger still turns pages
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]
    for mode in ("spread","one"):
        c=b.new_context(viewport={"width":390,"height":844},service_workers="block",has_touch=True,is_mobile=True); c.route(lambda u:not u.startswith(U),lambda r:r.abort()); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e))); cdp=c.new_cdp_session(g)
        g.goto(U+"#home"); g.evaluate("m=>{localStorage.setItem('mus-turn',JSON.stringify(m));localStorage.setItem('fs-ar','1.1')}",mode); g.goto("about:blank"); g.goto(U+"#surah-36-1"); g.wait_for_timeout(2000); g.click("#vt [data-v=mus]"); g.wait_for_timeout(2500)
        PG="[...document.querySelectorAll('#musBook .muspage')].find(e=>e.dataset.k==MUS.pg&&e.offsetParent)"
        size=lambda:g.evaluate(f"parseFloat(getComputedStyle({PG}.querySelector('.musp')).fontSize)"); st=lambda k:g.evaluate("k=>JSON.parse(localStorage.getItem(k))",k); fit=lambda:g.evaluate(f"(()=>{{const p={PG}.getBoundingClientRect(),b=musBook.getBoundingClientRect();return Math.round(b.bottom-p.bottom)}})()"); pgno=lambda:g.evaluate("MUS.pg")
        def fingers(t,pts): cdp.send("Input.dispatchTouchEvent",{"type":t,"touchPoints":[{"x":x,"y":y,"id":i} for i,(x,y) in enumerate(pts)]})
        def pinch(d0,d1,cy=450,mid=None):
            q=lambda d:[(195-d/2,cy-d/4),(195+d/2,cy+d/4)]; fingers("touchStart",[q(d0)[0]]); fingers("touchStart",q(d0))
            for k in range(1,11): fingers("touchMove",q(d0+(d1-d0)*k/10)); g.wait_for_timeout(16)
            r=mid() if mid else None; fingers("touchEnd",[]); g.wait_for_timeout(1800); return r
        n=mode+": "; s0=size(); z0=g.evaluate("visualViewport.scale")
        m=pinch(100,150,mid=lambda:(g.inner_text(".muspct"),size())); s1=size(); ok(m[0]=="170%" and m[1]>s0*1.4 and s1==m[1],n+f"pinch out: bigger while the fingers move, with the % shown ({m[0]}, {s0:.0f} → {s1:.0f} px)"); ok(st("fs-mus")==1.7 and st("fs-ar")==1.1 and not g.query_selector(".muspct"),n+"remembered for the Muṣḥaf only, the badge goes"); ok(abs(fit())<=12,n+f"the whole page is visible ({fit()})"); ok(pgno()==0 and g.evaluate("visualViewport.scale")==z0 and g.evaluate("MUS.sel")==-1,n+"no page turn, no browser zoom, no āyah selected")
        pinch(200,90); ok(size()<s1*.55 and st("fs-mus")==.8 and abs(fit())<=12,n+f"pinch in: smaller ({size():.0f} px)"); pinch(60,300); pinch(60,300); ok(st("fs-mus")==2,n+"never above 200 %"); pinch(300,40); pinch(300,40); ok(st("fs-mus")==.7,n+"never below 70 %")
        pinch(100,143); g.evaluate("scrollTo(0,document.querySelector('#musBook').getBoundingClientRect().top+scrollY+250)"); g.wait_for_timeout(300); a0=g.evaluate("window.A0=musAnchor(195,450),+A0.id.slice(2)"); y0=g.evaluate("scrollY"); at=lambda:g.evaluate("(()=>{const r=document.getElementById(A0.id).getBoundingClientRect();return Math.round(r.top+A0.fr*r.height-450)})()"); m=pinch(100,170,mid=at); ok(a0>5 and abs(m)<=2 and abs(at())<=2 and g.evaluate("scrollY")!=y0,n+f"scrolled down: āyah {a0} under the fingers stays there (off by {m} px while pinching, {at()} px after)"); pinch(170,100)
        g.evaluate("scrollTo(0,0)"); g.wait_for_timeout(300); k=pgno()
        for t,x in [("touchStart",60)]+[("touchMove",60+20*i) for i in range(1,13)]: fingers(t,[(x,600)]); g.wait_for_timeout(16)
        fingers("touchEnd",[]); g.wait_for_timeout(2600); ok(pgno()==k+1,n+"one finger still turns the page"); s2=size(); ok(abs(s2-size())<.1 and abs(fit())<=12,n+"the next page fits too")
        for t,x in [("touchStart",60)]+[("touchMove",60+20*i) for i in range(1,5)]: fingers(t,[(x,600)]); g.wait_for_timeout(16)
        fingers("touchStart",[(140,600),(300,500)]); g.wait_for_timeout(50); fingers("touchEnd",[]); g.wait_for_timeout(2500); ok(pgno()==k+1 and g.evaluate(f"{PG}.getBoundingClientRect().width")>350,n+"a second finger during a page turn lets the page fall back")
        f0=st("fs-mus"); g.evaluate("musSettings()"); ok(g.inner_text("#csSheet [data-fso=mus]")==f"{round(f0*100)}%" and "Pinch" in g.inner_text("#csSheet"),n+"⚙ shows the same size and tells about the pinch"); [g.click("#csSheet [data-fs=mus][data-d='1']") for _ in range(4)]; g.keyboard.press("Escape"); g.wait_for_timeout(2200); ok(st("fs-mus")>f0 and abs(fit())<=12,n+f"⚙ bigger: nothing is cut off ({fit()})")
        first=lambda:g.evaluate("document.querySelector('#csSheet .csr').innerText.split('\\n')[0]"); g.evaluate("musSettings()"); a=first(); g.keyboard.press("Escape"); g.click("#vt [data-v=full]"); g.wait_for_timeout(400); g.click("#readSet"); b1=first(); g.keyboard.press("Escape"); g.click("#vt [data-v=ayah]"); g.wait_for_timeout(300); g.click("#readSet"); ok(a==b1==first()=="Arabic text size",n+"⚙ on all three screens starts with Arabic text size"); g.keyboard.press("Escape")
        g.click("#vt [data-v=ayah]"); g.wait_for_timeout(400); ok(st("fs-ar")==1.1 and g.evaluate("getComputedStyle(document.querySelector('#reader')).getPropertyValue('--arfs').trim()")=="1.1",n+"Āyah by āyah keeps its own size"); c.close()
    ok(not errs,"no page errors "+str(errs[:2])); b.close()
