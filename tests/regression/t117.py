from playwright.sync_api import sync_playwright
import os, json, re, datetime
EXE=os.environ.get("CHROME_EXE") or None; SHOT=os.environ.get("SHOT"); U="http://localhost:8099/"; F=0
def ok(c,m): print(("PASS " if c else "FAIL ")+m)
# 👥 Shared jamāʿat times in Mosque Finder, against a small fake of the service (the real one is attack-tested in server/test/run.mjs):
# hidden when off, tags, next jamāʿat only from confirmed times, rival, out of season, votes, 1 km check, caching (ask rarely, only changes), offline / down, Backup.
LA,LO=28.65432,77.23456; C="114_308"; API="https://jt.test"
IX={"n":3,"t":[[20,70,10,3]]}; A=[["n1","Masjid Noor","",LA+.002,LO,"Test Road"],["n2","Masjid Bilal <img src=x onerror=alert(1)>","",LA+.004,LO,""],["n3","Far Masjid","",LA+.02,LO,""]]
NOW=datetime.datetime(2026,12,23,7,0,tzinfo=datetime.timezone.utc); T0=int(NOW.timestamp()*1000); D=864*10**5
def rec(i,pub): a=next(x for x in A if x[0]==i); return [i,a[3],a[4],"Asia/Kolkata",pub,a[1]]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]; calls=[]; M={"on":1,"ver":3,"new":[],"vote":None}
    DB={"n1":{"dhuhr":{"c":[810,T0-D],"o":[[825,2,T0-D]]},"asr":{"o":[[960,1,T0-D]]},"isha":{"c":[1170,T0-50*D]},"fajr":{"c":[290,T0-D]},"maghrib":{"c":[5,T0-D]}}}
    ctx=b.new_context(viewport={"width":390,"height":844},service_workers="block",timezone_id="Asia/Kolkata",locale="en-US",geolocation={"latitude":LA,"longitude":LO},permissions=["geolocation"])
    ctx.route("**/data/mosques/**",lambda r:r.fulfill(content_type="application/json",body=json.dumps(IX if r.request.url.endswith("index.json") else A)))
    def api(r):
        u=r.request.url[len(API):]; B=json.loads(r.request.post_data) if r.request.post_data else None; calls.append((u,B)); H={"Access-Control-Allow-Origin":"*"}
        if not M["on"]: return r.abort()
        say=lambda o,s=200:r.fulfill(status=s,headers=H,content_type="application/json",body=json.dumps(o))
        if u=="/join": return say({"k":"a"*24+"."+"b"*32})
        if u=="/forget": return say({"ok":1})
        if u=="/v":
            if M["vote"]: return say(*M["vote"])
            for k,v in B["t"].items(): DB.setdefault(B["m"],{}).setdefault(k,{}).setdefault("o",[]).append([v,1,T0])
            return say({"ok":list(B["t"]),"bad":[],"r":rec(B["m"],DB[B["m"]])})
        had=dict(x.split(":") for x in u.split("c=")[1].split(",")); v=int(had.get(C,-1))
        return say({"c":{} if v==M["ver"] else {C:[M["ver"],[rec(i,DB[i]) for i in (DB if not v else M["new"])],0 if v else 1]}})
    ctx.route(API+"/**",api); pg=ctx.new_page(); pg.on("pageerror",lambda e:errs.append(str(e))); pg.clock.install(time=NOW)   # Wednesday 12:30 PM in Delhi
    pg.add_init_script("const _mm=window.matchMedia.bind(window);window.matchMedia=q=>/standalone/.test(q)&&!sessionStorage.getItem('tab')?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:_mm(q)")   # act as the installed app
    pg.add_init_script("localStorage.getItem('off')||(window.__JT='"+API+"')")
    pg.goto(U); pg.evaluate("localStorage.setItem('off','1');localStorage.setItem('nz-place',JSON.stringify({name:'Delhi',lat:%f,lon:%f,tz:'Asia/Kolkata'}))"%(LA,LO)); pg.goto(U+"#mosque-finder"); pg.reload(); pg.wait_for_selector("[data-mf=n1]")
    off=pg.evaluate("!jtU()")
    if off: ok(not calls and "shared" not in pg.inner_text("#toolView").lower() and pg.locator("[data-mfe=n1]").count()==1,"no service address: the feature is hidden, own notes work as before")
    pg.evaluate("localStorage.removeItem('off')"); calls.clear(); pg.reload(); pg.wait_for_selector("[data-mf=n1] .jtb"); pg.wait_for_function("window.NZ===undefined||true"); pg.wait_for_timeout(500); pg.evaluate("mfDraw()")
    card=lambda i="n1":pg.inner_text(f"[data-mf={i}]"); cell=lambda k:pg.inner_text(f"[data-mf=n1] [data-jk={k}]")
    ok(len(calls)==1 and str(LA) not in calls[0][0] and C+":0" in calls[0][0],"one question on opening, by 25 km square, never the location")
    ok("✓ Confirmed" in cell("dhuhr") and "1:30" in cell("dhuhr") and "or 1:45" in cell("dhuhr") and "2 of 3" in cell("dhuhr"),"confirmed time with a rival beside it"); ok("Unconfirmed\n1 of 3" in cell("asr"),"unconfirmed time is tagged with its votes")
    ok("Old time?" in cell("fajr"),"a confirmed time outside today’s prayer time says so"); ok("for 50 days" in card(),"a time nobody checked for 45 days gets a warning"); ok("Next jamāʿat: Dhuhr 1:30" in card(),"next jamāʿat from a confirmed time")
    pg.clock.fast_forward(75*60000); ok("Next jamāʿat: Maghrib" in card(),"…an unconfirmed ʿAṣr is skipped"); 
    if SHOT: pg.screenshot(path=SHOT+"_card.png",full_page=True)
    # — caching —
    calls.clear(); pg.reload(); pg.wait_for_selector("[data-mf=n1] .jtb"); pg.wait_for_timeout(300); n1=len(calls); calls.clear(); pg.reload(); pg.wait_for_selector("[data-mf=n1] .jtb"); pg.wait_for_timeout(300); ok(not calls,"opened again within 10 minutes: nothing is asked, saved times show")
    pg.clock.fast_forward(11*60000); pg.wait_for_timeout(200); ok(len(calls)==1 and f"{C}:3" in calls[0][0],"after 10 minutes: “anything newer than version 3?”"); DB["n2"]={"dhuhr":{"o":[[800,1,T0]]}}; M.update(ver=4,new=["n2"]); calls.clear(); pg.clock.run_for(6000); pg.click("[data-jtsync]"); pg.wait_for_selector("[data-mf=n2] .jtb"); ok("✓ Confirmed" in cell("dhuhr") and len(calls)==1,"↻ Refresh: only the changed masjid comes, the rest stays"); ok(pg.locator("#mfList img").count()==0,"names are escaped")
    DB["n2"]={}; M["ver"]=5; pg.clock.run_for(6000); pg.click("[data-jtsync]"); pg.wait_for_timeout(300); ok(pg.locator("[data-mf=n2] .jtb").count()==0,"times removed by the owner disappear")
    M["on"]=0; pg.clock.run_for(6000); pg.click("[data-jtsync]"); pg.wait_for_timeout(300); ok("1:30" in cell("dhuhr") and "Not answering" in pg.inner_text(".jtl"),"service down: saved times stay"); calls.clear(); pg.clock.fast_forward(50*60000); ok(not calls,"…and it waits an hour before asking again"); M["on"]=1; pg.clock.fast_forward(15*60000); pg.wait_for_timeout(200); ok(len(calls)==1,"…then asks once")
    DB["n3"]={"dhuhr":{"o":[[800,2,T0],[810,1,T0]]},"asr":{"o":[[950,1,T0]]},"isha":{"o":[[1180,1,T0]]},"fajr":{"c":[340,T0]}}; M.update(ver=6,new=["n3"]); pg.clock.run_for(6000); pg.click("[data-jtsync]"); pg.wait_for_selector("[data-mf=n3] .jtb"); pg.click("[data-jts=n3]"); pg.click("[data-jtall]"); s=pg.evaluate("[...document.querySelectorAll('#csSheet .sel')].map(b=>b.dataset.jtv).join()"); ok(s=="dhuhr:800,asr:950,isha:1180","“Select all”: every unconfirmed time (the one with most votes), not the confirmed ones"); pg.click('[data-jtv="dhuhr:810"]'); pg.fill("[data-jti=asr]","15:55"); ok(pg.locator("#csSheet .sel").count()==2 and "Send 3 votes" in pg.inner_text("#jtGo"),"one choice per prayer: another time or a typed one replaces it")
    if SHOT: pg.evaluate("document.querySelectorAll('#csSheet,#csSheet *').forEach(e=>e.scrollTop=0)"); pg.screenshot(path=SHOT+"_all.png")
    pg.evaluate("localStorage.setItem('jt-id',JSON.stringify({k:'',my:{},ok:1}))"); ctx.set_geolocation({"latitude":LA+.02,"longitude":LO}); calls.clear(); pg.click("#jtGo"); pg.wait_for_selector("text=Your vote is saved"); v=[c for c in calls if c[0]=="/v"]; ok(len(v)==1 and v[0][1]["t"]=={"dhuhr":810,"isha":1180,"asr":955},"3 votes, ONE call"); pg.click("#csSheet .csdone"); pg.evaluate("localStorage.removeItem('jt-id')"); ctx.set_geolocation({"latitude":LA,"longitude":LO})
    pg.evaluate("sessionStorage.setItem('tab','1')"); pg.reload(); pg.wait_for_selector("[data-mf=n1] .jtb"); ok("install the app" in pg.inner_text(".jtl") and "✓ Confirmed" in cell("dhuhr"),"browser tab: times show, with a hint to install"); calls.clear(); pg.click("[data-jts=n1]"); x=pg.inner_text("#csSheet"); ok("Install the app to add or confirm times" in x and "To install:" in x and "1:30" in x and "No time yet" in x and pg.locator("#csSheet [data-jtv],#csSheet [data-jti],#jtGo").count()==0,"…its sheet shows the times and how to install, no voting")
    if SHOT: pg.screenshot(path=SHOT+"_tab.png")
    ok(not calls,"…and nothing is sent"); pg.click("[data-jtmine]"); ok(pg.locator("[data-mft=isha]").count()==1,"…own notes still work in a tab"); pg.click("#csSheet .csdone"); pg.evaluate("sessionStorage.removeItem('tab')"); pg.reload(); pg.wait_for_selector("[data-mf=n1] .jtb"); calls.clear()
    # — voting —
    calls.clear(); pg.click("[data-jts=n1]"); ok("One vote" not in pg.inner_text("#csSheet") and pg.locator("#csSheet [data-jtv]").count()==6,"sheet: every time has ✓ Correct")
    pg.click("#jtGo"); ok("fill in a time first" in pg.inner_text("#jtM") and not calls,"nothing filled in: said so, nothing sent"); pg.click('[data-jtv="asr:960"]'); ok("Send 1 vote" in pg.inner_text("#jtGo") and "Selected" in pg.inner_text('[data-jtv="asr:960"]') and not calls,"✓ Correct only selects, nothing is sent"); pg.click("#jtGo"); pg.wait_for_selector("text=Before your first vote"); ok(not calls,"before the first vote: asks first, nothing sent yet")
    if SHOT: pg.screenshot(path=SHOT+"_agree.png")
    pg.click('[data-jty=""]'); ok("Nothing was sent" in pg.inner_text("#jtM") and not calls,"“Not now” sends nothing"); pg.click("#jtGo"); pg.click('[data-jty="1"]'); pg.wait_for_selector("text=Your vote is saved"); v=[c for c in calls if c[0]=="/v"][0][1]; ok([c[0] for c in calls]==["/join","/v"] and v["t"]=={"asr":960} and v["near"]==1 and v["la"]==A[0][3] and str(LO+0) in str(v["lo"]),"✓ Correct: joins once, sends the vote with the masjid’s place"); ok("Your vote" in pg.inner_text('[data-jtv="asr:960"]'),"…and shows it as yours")
    ok(pg.locator("[data-jp=jumuah] .jto").count()==0,"no time yet for Jumuʿah"); pg.fill("[data-jti=jumuah]","13:15"); pg.select_option("[data-jti=maghrib]","10"); calls.clear(); pg.click("#jtGo"); pg.wait_for_function("document.querySelector('[data-jp=jumuah] .jto')"); ok(len(calls)==1 and calls[0][1]["t"]=={"maghrib":10,"jumuah":795},"several times go in one call, without joining again"); ok("1:15" in pg.inner_text("[data-jp=jumuah]") and "1 of 3" in pg.inner_text("[data-jp=jumuah]"),"the new time shows at once as unconfirmed")
    if SHOT: pg.evaluate("document.querySelectorAll('#csSheet,#csSheet *').forEach(e=>e.scrollTop=0)"); pg.screenshot(path=SHOT+"_sheet.png")
    M["vote"]=({"e":"time","bad":["fajr"]},422); pg.fill("[data-jti=fajr]","17:30"); pg.click("#jtGo"); pg.wait_for_selector("text=Check AM / PM"); ok("Fajr" in pg.inner_text("#jtM"),"impossible time: names the prayer")
    for e,t in (("masjids","5 masjids"),("many","tomorrow"),("zzz","isn’t answering")): M["vote"]=({"e":e},429); pg.click("#jtGo"); pg.wait_for_function("t=>document.getElementById('jtM').textContent.includes(t)",arg=t)
    ok(True,"limits, block and unknown errors have plain messages"); M["vote"]=({"e":"locked","r":rec("n1",dict(DB["n1"],lock=1))},423); pg.click("#jtGo"); pg.wait_for_selector("#csSheet >> text=being checked"); ok(pg.locator("#csSheet [data-jtv]").count()==0 and pg.locator("#jtGo").count()==0,"locked masjid: no voting"); M["vote"]=None
    pg.click("#csSheet .csdone"); ok("Being checked" in card(),"…and the card says so")
    pg.click("[data-jts=n1]") if not pg.locator("#csSheet").count() else None; pg.click("#csSheet .csdone")
    for i,(u,d,n,want) in enumerate([(T0+30*D,30,60,("Temporarily banned","until January 2","30-day ban","next ban is 60 days","Ban aaaaaa")),(T0+90*D,90,0,("Temporarily banned","will be permanent")),(-1,0,0,("Permanently banned","can no longer add"))]):
        M["vote"]=({"e":"blocked","until":u,"bans":i+1,"days":d,"next":n},403); pg.click("[data-jts=n2]"); pg.fill("[data-jti=dhuhr]","13:10"); pg.click("#jtGo"); pg.wait_for_function("w=>w.every(x=>(document.querySelector('.jtban')||{innerText:''}).innerText.includes(x))",arg=list(want)); 
        if SHOT and not i: pg.screenshot(path=SHOT+"_ban.png")
        pg.click("#csSheet .csdone")
    ok(True,"ban messages: end date, length, what comes next, permanent"); pg.click("[data-jts=n2]"); ok("Permanently banned" in pg.inner_text("#csSheet"),"…shown at once the next time"); M["vote"]=None; pg.fill("[data-jti=dhuhr]","13:10"); pg.click("#jtGo"); pg.wait_for_selector("text=Your vote is saved"); ok(pg.locator(".jtban").count()==0,"…and gone when the owner lifts the ban"); pg.click("#csSheet .csdone")
    ctx.set_geolocation({"latitude":LA+1,"longitude":LO}); pg.clock.fast_forward(11*60000); calls.clear(); pg.click("[data-jts=n3]"); pg.fill("[data-jti=isha]","19:45"); pg.click("#jtGo"); pg.wait_for_selector("text=within 1 km of the masjid to add"); ok(not [c for c in calls if c[0]=="/v"],"far from the masjid: nothing is sent")
    ctx.clear_permissions(); pg.click("#jtGo"); pg.wait_for_timeout(300); ok("Allow location" in pg.inner_text("#jtM") or "within 1 km" in pg.inner_text("#jtM"),"location refused: says why it is needed"); pg.click("[data-jtmine]"); pg.fill("[data-mft=isha]","19:50"); pg.dispatch_event("[data-mft=isha]","change"); pg.click("#csSheet .csdone"); ok("Noted by you" in pg.inner_text("[data-mf=n3]"),"own notes still work, only on this phone"); pg.click("[data-jts=n3] >> nth=0"); pg.click("[data-jtfill]"); ok(pg.input_value("[data-jti=isha]")=="19:50","“Fill in the times I noted”"); pg.click("#csSheet .csdone")
    pg.reload(); pg.wait_for_selector("[data-mf=n1]"); pg.click("summary:has-text('your privacy')"); x=pg.inner_text("#toolView"); ok("What we never ask for or keep" in x and "60 days" in x and "Who sees it" in x,"the full data policy is in Mosque Finder"); 
    if SHOT: pg.locator("details:has-text('What is public')").first.screenshot(path=SHOT+"_policy.png")
    pg.once("dialog",lambda d:d.accept()); calls.clear(); pg.click("[data-jtforget]"); pg.wait_for_selector("text=✓ Deleted"); ok(calls[0][0]=="/forget" and calls[0][1]["k"].startswith("aaa") and pg.evaluate("JSON.parse(localStorage.getItem('jt-id'))")=={"k":"a"*24+"."+"b"*32,"my":{},"ok":1},"“Delete my votes”: asks the service; the random ID stays on the phone")
    bk=pg.evaluate("Object.keys(bkData())"); ok("mf-jam" in bk and "jt-id" in bk and "jt" not in bk,"Backup: own notes and the random ID yes, the saved copy no"); ok(pg.evaluate("document.documentElement.scrollWidth")<=390,"no sideways scroll")
    import tempfile; ID2="c"*24+"."+"d"*32
    def imp(k):
        fn=tempfile.mktemp(suffix=".json"); open(fn,"w").write(json.dumps({"app":"tajweed-reader","version":1,"data":{"jt-id":json.dumps({"k":k,"my":{}}),"jt":"{}"}})); pg.set_input_files("#bkFile",fn); pg.wait_for_function("[...document.querySelectorAll('.bkmsg')].some(e=>e.textContent.startsWith('Imported'))"); pg.evaluate("window.__old=1")
        with pg.expect_navigation(): pg.clock.run_for(1500)
        pg.wait_for_function("!window.__old&&document.readyState==='complete'"); return pg.evaluate("(JSON.parse(localStorage.getItem('jt-id'))||{}).k")
    pg.goto(U+"#home"); pg.wait_for_timeout(300); ok(imp(ID2).startswith("aaa"),"Import: a phone that has an ID keeps its own"); pg.goto(U+"#storage"); pg.wait_for_selector("#stReset"); ok("random ID" in pg.inner_text("#toolView") and pg.evaluate("stMine().every(r=>!r.ks.includes('jt-id'))"),"Storage: says that the ID stays, no row deletes it")
    pg.click("#stReset"); pg.wait_for_selector("text=Reset the whole app?"); ok("not your phone number" in pg.inner_text("#csSheet") if pg.locator("#csSheet").count() else "not your phone number" in pg.inner_text("body"),"Reset dialog says the ID stays"); pg.get_by_role("button",name="Reset everything").last.click(); pg.wait_for_function("!localStorage.getItem('mf-jam')"); pg.wait_for_timeout(500); ok(pg.evaluate("JSON.parse(localStorage.getItem('jt-id'))")=={"k":"a"*24+"."+"b"*32,"my":{}},"Reset everything: all gone except the random ID"); pg.clock.run_for(3000); pg.wait_for_timeout(500); ok(pg.locator(".hmnw").count()==0,"…and the app opens like a first visit (no NEW tags)")
    # — a hostile service, a broken saved copy, a poisoned backup —
    X='<img src=x onerror="window.PWN=1">'; evil=[["n1",LA+.002,LO,"Asia/Kolkata",{"dhuhr":{"c":[X,T0],"o":[[X,X,T0]]},"asr":{"o":[[960,X,T0],[950,1,T0]]},"zzz":X},X],[X,LA,LO,X,{},X],None,5,["n2",LA,LO,X,{"dhuhr":{"c":[800,T0]}}]]
    pg.evaluate("([p,id])=>{localStorage.setItem('nz-place',p);localStorage.setItem('jt-id',JSON.stringify({k:id,my:'x',ban:{until:-1,days:'<img src=x onerror=PWN=1>',next:'<img src=x onerror=PWN=1>'}}))}",[json.dumps({"name":"Delhi","lat":LA,"lon":LO,"tz":"Asia/Kolkata"}),"a"*24+"."+"b"*32]); ctx.unroute(API+"/**"); ctx.route(API+"/**",lambda r:r.fulfill(status=200,headers={"Access-Control-Allow-Origin":"*"},content_type="application/json",body=json.dumps({"c":{C:[9,evil,1],"1_1":X}}))); pg.goto(U+"#mosque-finder"); pg.reload(); pg.wait_for_selector("[data-mf=n1]"); pg.wait_for_timeout(700); pg.click("[data-jts=n1]"); pg.wait_for_timeout(200); ok(not pg.evaluate("window.PWN") and pg.locator("#toolView img[src=x],#csSheet img[src=x]").count()==0 and "3:50" in pg.inner_text("#csSheet"),"PEN a hostile answer cannot put code into the page; its valid times still show"); pg.click("#csSheet .csdone")
    for bad in ('{"c":{"114_308":null}}','{"c":{"114_308":{"m":5}}}','{"c":[1]}','[]','{"c":{"114_308":{"v":1,"at":1,"m":{"n1":["n1"]}}}}','nonsense'):
        pg.evaluate("b=>localStorage.setItem('jt',b)",bad); pg.reload(); pg.wait_for_selector("[data-mf=n1] [data-jts]")
    ok(not errs,"PEN a broken saved copy never breaks the page"); pg.goto(U+"#home"); pg.evaluate("localStorage.removeItem('jt-id')"); pg.wait_for_timeout(300)
    try: r=imp(X+"."+X)
    except Exception as e: r=str(e)
    ok(not r and not pg.evaluate("window.PWN"),"PEN a poisoned backup: a false ID is not taken over")
    pg.evaluate("localStorage.removeItem('jt-id')"); pg.goto(U+"#home"); pg.wait_for_timeout(300); ok(imp(ID2)==ID2,"Import after clearing the browser: the ID comes back from the backup")
    print("errors",errs); b.close()
