"""Full journey: the real built app (site/) + the real service code + a fresh local database + many simulated phones.
Never touches the live service or its data.   python3 server/test/e2e.py      (needs: sh scripts/build.sh, cd server && npm i, Playwright for Python; SHOT=/tmp/x saves pictures)"""
import datetime, json, os, re, shutil, signal, subprocess, sys, tempfile, threading, time, urllib.error, urllib.request, http.server, functools
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.join(os.path.dirname(__file__),"../..")); S=R+"/server"; ST=tempfile.mkdtemp(prefix="jamat-e2e-"); SHOT=os.environ.get("SHOT"); SVC="http://127.0.0.1:8791"; APP="http://localhost:8098/"; F=N=0
def ok(c,m,x=""):
    global F,N; N+=1; F+=not c; print(("PASS " if c else "FAIL ")+m+("" if c else "   >>> "+str(x)[:700]),flush=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
web=http.server.ThreadingHTTPServer(("127.0.0.1",8098),functools.partial(H,directory=R+"/site")); threading.Thread(target=web.serve_forever,daemon=True).start()
env={k:v for k,v in os.environ.items() if not k.lower().endswith("_proxy")}; env.update(CI="1",WRANGLER_SEND_METRICS="false")
subprocess.run(["npx","wrangler","d1","execute","jamat-times","--local","--persist-to",ST,"--file","schema.sql","-y"],cwd=S,env=env,capture_output=True,check=True)
W=subprocess.Popen(["npx","wrangler","dev","--local","--persist-to",ST,"--port","8791","--ip","127.0.0.1","--var","TEST:1","--var","SECRET:a-long-test-secret","--var","ADMIN_KEY:owner-password-1","--var","LIST:http://127.0.0.1:8098/data/mosques"],cwd=S,env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True)
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def call(u,data=None,h={}):
    try: r=op.open(urllib.request.Request(SVC+u,data=data,headers=h,method="POST" if data is not None else "GET"),timeout=30); return r.status,r.read()
    except urllib.error.HTTPError as e: return e.code,e.read()
IST=datetime.timezone(datetime.timedelta(hours=5,minutes=30)); CLK=[datetime.datetime(2026,12,24,11,0,tzinfo=IST)]   # a Thursday
def at(d,h,m=0): CLK[0]=datetime.datetime(2026,12,24,h,m,tzinfo=IST)+datetime.timedelta(days=d)
ms=lambda:str(int(CLK[0].timestamp()*1000)); T="5b98d2d3e4"   # Tanti Bagh Ahle Hadees Masjid
def raw(p,b,ip): s,d=call(p,json.dumps(b).encode(),{"x-now":ms(),"x-ip":ip}); return dict(json.loads(d),s=s)
adm=lambda **b:raw("/admin",dict(b,key="owner-password-1"),"99.0.0.1"); DOWN=[0]; LOG=[]
try:
  for _ in range(120):
    try: call("/x"); break
    except Exception: time.sleep(.5)
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROME_EXE") or None); errs=[]
    def phone(i,tab=0,far=0):
        c=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,service_workers="block",timezone_id="Asia/Kolkata",locale="en-US",geolocation={"latitude":22.5525+far,"longitude":88.3666},permissions=["geolocation"]); ip=f"10.{i}.0.1"
        c.add_init_script(("" if tab else "const _mm=window.matchMedia.bind(window);window.matchMedia=q=>/standalone/.test(q)?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:_mm(q);")+"window.__JT='https://jt.test';localStorage.getItem('nz-place')||localStorage.setItem('nz-place',JSON.stringify({name:'Kolkata',lat:22.5525,lon:88.3666,tz:'Asia/Kolkata'}))")
        def f(r):
            if DOWN[0]: return r.abort()
            u=r.request.url[15:]; LOG.append((i,u,r.request.post_data or "")); s,d=call(u,r.request.post_data_buffer,{"x-now":ms(),"x-ip":ip,"Origin":"http://localhost:8098"}); r.fulfill(status=s,body=d,headers={"Access-Control-Allow-Origin":"*","Content-Type":"application/json"})
        c.route("https://jt.test/**",f); c.i=i; return c
    def go(c,fresh=1):
        """opens the app now (as after a while: asks the service again)"""
        for g in c.pages: g.close()
        c.clock.set_fixed_time(CLK[0]); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e))); g.goto(APP+"#mosque-finder"); g.wait_for_selector(f'[data-mf="{T}"]'); g.wait_for_timeout(500)
        if fresh and g.locator("[data-jtsync]").count(): g.evaluate("jtAll().rf=[];mfDraw()"); g.locator("[data-jtsync]").first.click(); g.wait_for_timeout(500)
        return g
    card=lambda g:g.locator(f'[data-mf="{T}"] .jtb').last.inner_text().replace("\n"," | ").replace("\u202f"," "); cell=lambda g,k:g.locator(f'[data-mf="{T}"] [data-jk={k}]').inner_text().replace("\n"," | ").replace("\u202f"," ")
    def sheet(g): g.locator(f'[data-mf="{T}"] [data-jts]').first.click(); g.wait_for_selector("#csSheet"); return g
    def send(g,want="Your vote is saved"):
        g.click("#jtGo")
        try: g.wait_for_selector(f'[data-jty="1"], #csSheet >> text={want}',timeout=9000)
        except Exception: pass
        if g.locator('[data-jty="1"]').count(): g.click('[data-jty="1"]')
        try: g.wait_for_selector(f"#csSheet >> text={want}",timeout=9000); return True
        except Exception: return g.inner_text("#csSheet")[-400:]
    def vote(c,k,v):
        g=sheet(go(c)); q=g.locator(f'[data-jtv="{k}:{v}"]')
        if q.count(): q.click()
        else: g.fill(f"[data-jti={k}]",f"{v//60:02d}:{v%60:02d}")
        r=send(g); return g,r
    P={i:phone(i) for i in range(1,16)}
    print("\n— Thursday: the first worshipper adds the times —")
    t=phone(40,tab=1); g=go(t); sheet(g); ok(g.locator("#jtGo,[data-jti],[data-jtv]").count()==0 and "Install the app" in g.inner_text("#csSheet"),"browser tab: can look, cannot vote")
    g=go(P[1]); ok(g.locator(f'[data-mf="{T}"] .jtb').count()==0,"no times yet"); g.evaluate("t=>localStorage.setItem('mf-jam',JSON.stringify({[t]:{n:'Tanti Bagh Ahle Hadees Masjid',la:22.55291,lo:88.36657,tz:'Asia/Kolkata',at:Date.now(),t:{fajr:'05:15',dhuhr:'12:15',asr:'15:15',maghrib:5,isha:'20:15',jumuah:'12:30',jumuah2:'13:30'}}}))",T)
    g=sheet(go(P[1])); LOG.clear(); g.click("[data-jtfill]"); ok("Send 7 votes" in g.inner_text("#jtGo") and g.is_visible("[data-jti=jumuah2]"),"noted times fill in, second Jumuʿah too"); r=send(g); ok(r is True,"consent asked once, 7 votes saved",r)
    V=[json.loads(x[2]) for x in LOG if x[1]=="/v"]; ok(len(V)==1 and len(V[0]["t"])==7,"…in ONE call",LOG); ok(all(not re.search(r"22\.5525|88\.3666\b",x[2]+x[1]) for x in LOG),"the phone’s own location is never sent")
    g=go(P[2]); x=card(g); ok(x.count("Unconfirmed")==7 and x.count("1 of 3")==6 and "1 of 5" in x,"a second phone sees all 7, Unconfirmed 1 of 3 (second Jumuʿah: 1 of 5)",x); sheet(g); ok("The 2nd Jumuʿah is not confirmed" in x and "go to the first Jumuʿah" in x,"…with the warning not to rely on the second Jumuʿah yet",x); g.click("[data-jtall]"); ok("Send 6 votes" in g.inner_text("#jtGo"),"“Select all” leaves the second Jumuʿah out: it must be checked by itself"); g.click('[data-jtv="jumuah2:810"]'); ok(send(g) is True,"…7 votes sent"); g=sheet(go(P[3])); g.click("[data-jtall]"); g.click('[data-jtv="jumuah2:810"]'); send(g); x=card(go(P[4])); ok("Confirmed" not in x.replace("Unconfirmed","") and "waiting for another day" in x,"3 votes on one day: still waiting for another day",x)
    print("\n— Friday: confirmed, two Jumuʿah jamāʿats —")
    at(1,11); g=sheet(go(P[4])); [q.click() for q in g.locator("[data-jtv]:not([data-jtv$=':-1'])").all()]; r=send(g); ok(r is True,"a fourth phone on the next day",r); x=card(go(P[5])); ok(x.count("✓ Confirmed")==6 and "4 of 5" in x and "not confirmed" in x,"6 confirmed; the second Jumuʿah is still unconfirmed with 4 of 5, with the warning",x); g=sheet(go(P[15])); g.click('[data-jtv="jumuah2:810"]'); send(g); g=go(P[5]); x=card(g); ok(x.count("✓ Confirmed")==7 and "Unconfirmed" not in x,"a fifth vote: all 7 confirmed, the warning is gone",x); ok("Next jamāʿat: Jumuʿah 12:30 PM" in x,"next: Jumuʿah, not Dhuhr",x)
    if SHOT: g.locator(f'[data-mf="{T}"]').last.screenshot(path=SHOT+"_1_confirmed.png")
    at(1,12,45); ok("Next jamāʿat: 2nd Jumuʿah 1:30 PM" in card(go(P[5])),"12:45: next is the second Jumuʿah"); at(1,14); ok("Next jamāʿat: ʿAṣr 3:15 PM" in card(go(P[5])),"14:00: next is ʿAṣr")
    print("\n— wrong entries —")
    g=sheet(go(P[5])); g.fill("[data-jti=asr]","04:15"); r=send(g,"Check AM / PM"); ok(r is True,"ʿAṣr at 4:15 AM is refused, with the reason",r); g.fill("[data-jti=asr]",""); g.fill("[data-jti=jumuah2]","12:00"); r=send(g,"later than the first one"); ok(r is True,"second Jumuʿah before the first is refused",r)
    z=phone(41,far=.05); g=sheet(go(z)); g.fill("[data-jti=isha]","20:00"); LOG.clear(); r=send(g,"within 1 km of the masjid"); ok(not [x for x in LOG if x[1]=="/v"],"5 km away: nothing is sent",r)
    print("\n— ʿAṣr is contested, then really changes —")
    at(3,11); g,r=vote(P[5],"asr",930); g=go(P[6]); x=cell(g,"asr"); ok("3:15 PM" in x and "⚠ Contested" in x and "3:30 PM? (1 of 5)" in x,"ONE different vote: contested, both times shown",x)
    if SHOT: g.locator(f'[data-mf="{T}"]').last.screenshot(path=SHOT+"_2_contested.png")
    vote(P[6],"asr",930); at(4,11); vote(P[7],"asr",930); vote(P[8],"asr",930); x=cell(go(P[2]),"asr"); ok("3:15 PM" in x and "4 of 5" in x,"4 votes do not replace it",x); vote(P[9],"asr",930); x=cell(go(P[2]),"asr"); ok(x.startswith("ʿAṣr | 3:30 PM") and "✓ Confirmed" in x and "or" not in x.split("Confirmed")[1],"the 5th does, and the old votes do not contest it",x)
    at(6,11); vote(P[10],"dhuhr",735); x=cell(go(P[2]),"asr"); ok("3:30 PM" in x and "✓ Confirmed" in x,"days later the old time has not come back",x)
    print("\n— a gang of five sets a wrong ʿIshāʾ; the owner undoes it —")
    for i in (11,12,13): vote(P[i],"isha",1290)
    at(7,11)
    for i in (14,15): vote(P[i],"isha",1290)
    x=cell(go(P[2]),"isha"); ok("9:30 PM" in x and "✓ Confirmed" in x,"(five phones, two days: 9:30 PM is confirmed)",x)
    o=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,extra_http_headers={"x-now":ms(),"x-ip":"99.0.0.1"}).new_page(); o.on("pageerror",lambda e:errs.append("admin "+str(e))); o.on("dialog",lambda d:d.accept()); o.goto(SVC+"/admin"); o.fill("#k","wrong-password-1"); o.click("#f button"); o.wait_for_selector("text=Wrong password"); o.fill("#k","owner-password-1"); o.click("#f button"); o.wait_for_selector("text=Latest votes"); ok(True,"owner page: wrong password refused, right one opens")
    k11=P[11].pages[-1].evaluate("JSON.parse(localStorage['jt-id']).k").split(".")[0]; o.locator(f'[data-b="{k11}"]').first.click(); o.wait_for_selector("text=its votes are undone"); x=cell(go(P[2]),"isha"); ok("8:15 PM" in x and "4 of 5" in x,"owner bans ONE of them: 8:15 PM is back",x)
    if SHOT: o.screenshot(path=SHOT+"_3_owner.png")
    g=sheet(go(P[11])); g.fill("[data-jti=fajr]","05:20"); r=send(g,"Temporarily banned"); x=g.inner_text("#csSheet"); ok(r is True and "30-day ban" in x,"the banned phone is told: 30 days, until when",x[:500])
    if SHOT: g.screenshot(path=SHOT+"_4_ban.png")
    o.locator(f'[data-l="{k11}"]').click(); o.wait_for_selector("[data-l]",state="detached"); at(7,12); r=raw("/v",{"k":P[11].pages[-1].evaluate("JSON.parse(localStorage['jt-id']).k"),"m":T,"mv":"20261222b","la":22.55291,"lo":88.36657,"near":1,"app":1,"t":{"fajr":315}},"10.11.0.1"); ok(r["s"]==200,"owner lifts the ban: it can vote again",r)
    print("\n— someone invents a second Jumuʿah to deceive people —")
    T2="b46f657c6c"; tt=T; T=T2; g=sheet(go(P[11])); g.fill("[data-jti=jumuah]","12:45"); g.click("[data-jtj2]"); g.fill("[data-jti=jumuah2]","14:00"); send(g); g,r=vote(P[12],"jumuah2",840); x=card(go(P[3])); ok("2nd Jumuʿah | 2:00 PM" in x and "2 of 5" in x and "Do not rely on it" in x and "Next" not in x,"two people claim 2:00 PM: shown as unconfirmed with the warning, never as the next jamāʿat",x)
    g=sheet(go(P[3])); g.click('[data-jtv="jumuah2:-1"]'); ok(send(g) is True,"a worshipper reports it as false"); g=go(P[5]); x=card(g); ok("✗ 1 says it is false" in x and "reported as false: 1 person says there is none here" in x and "go to the first Jumuʿah" in x,"everyone is warned at once",x)
    if SHOT: g.locator(f'[data-mf="{T}"]').last.screenshot(path=SHOT+"_5_false.png"); sheet(g); g.locator("[data-jp=jumuah2]").scroll_into_view_if_needed(); g.screenshot(path=SHOT+"_6_false_sheet.png")
    for i in (5,6): g=sheet(go(P[i])); g.click('[data-jtv="jumuah2:-1"]'); send(g)
    ok("2nd Jumuʿah | 2:00" in card(go(P[2])),"(3 reports on one day: still shown, with the warning)"); at(8,12); g=sheet(go(P[7])); g.click('[data-jtv="jumuah2:-1"]'); send(g); g=go(P[2]); x=card(g); ok("2nd Jumuʿah" not in x and "12:45 PM" in x,"next day, one more report: the false second Jumuʿah is gone, the first stays",x); sheet(g); ok("no second Jumuʿah here" in g.inner_text("#csSheet"),"…the sheet says why")
    g=sheet(go(P[11])); g.click("[data-jtj2]"); g.fill("[data-jti=jumuah2]","14:00"); send(g); ok("2nd Jumuʿah" not in card(go(P[2])),"the deceiver adds it again: it does not come back on the card"); T=tt
    print("\n— spam: four different Fajr times in a day —")
    at(9,11)
    for i,v in ((12,316),(13,322),(14,328),(15,334)): g,r=vote(P[i],"fajr",v)
    g=go(P[2]); x=card(g); ok("Being checked" in x and "5:15 AM" in x,"locked: card says it is being checked, the confirmed time stays",x); sheet(g); ok(g.locator("#jtGo").count()==0,"…and nobody can vote"); adm(do="unlock",m=T); x=card(go(P[2])); ok("Being checked" not in x and "✓ Confirmed" in cell(go(P[2]),"fajr"),"owner unlocks: spam votes gone, Fajr confirmed",x)
    print("\n— backup, delete, service down —")
    at(11,11); g=go(P[1]); bak=g.evaluate("JSON.stringify({app:'tajweed-reader',version:1,data:bkData()})"); ok(re.search(r"[0-9a-f]{24}\.[0-9a-f]{32}",bak),"backup file holds the random ID"); f=ST+"/b.json"; open(f,"w").write(bak); go(P[2]); g=P[2].pages[-1]; own=g.evaluate("JSON.parse(localStorage['jt-id']).k"); g.goto(APP+"#home"); g.wait_for_timeout(300); g.set_input_files("#bkFile",f); g.wait_for_timeout(4000)
    g=sheet(go(P[2])); ok(g.evaluate("JSON.parse(localStorage['jt-id']).k")==own and "Voting is paused until" in g.inner_text("#csSheet") and g.locator("#jtGo").count()==0,"restored on another phone: it keeps its own ID, voting pauses",g.inner_text("#csSheet")[:300]); g=sheet(go(P[1])); g.fill("[data-jti=isha]","20:20"); r=send(g,"Voting is paused until"); ok(r is True,"…and the phone the backup came from is paused too",r); at(12,12); g=sheet(go(P[1])); g.fill("[data-jti=isha]","20:20"); r=send(g); ok(r is True,"…after 24 hours it votes again",r)
    g=sheet(go(P[1])); g.on("dialog",lambda d:d.accept()); n=g.locator(".jtmy").count(); g.click("[data-jtdel=isha]"); g.wait_for_selector("text=Your vote for ʿIshāʾ is deleted"); ok(g.locator(".jtmy").count()==n-1 and g.locator("[data-jp=isha] .jtx").count()==0,"✕ removes one vote, the others stay"); g.fill("[data-jti=isha]","20:20"); r=send(g); ok(r is True,"…and it can be given again",r); g.close()
    g=go(P[1]); k1=g.evaluate("JSON.parse(localStorage['jt-id']).k"); n0=adm(do="home")["count"]["votes"]; g.on("dialog",lambda d:d.accept()); g.click("summary:has-text('your privacy')"); g.click("[data-jtforget]"); g.wait_for_selector("text=✓ Deleted"); M=adm(do="masjid",m=T); ok(not [v for v in M["votes"] if v["d"]==k1.split(".")[0]] and k1.split(".")[0] not in json.dumps(M["conf"]) and adm(do="home")["count"]["votes"]==n0-7,"Delete my votes: all 7 gone, also from the confirmations"); ok(g.evaluate("JSON.parse(localStorage['jt-id']).k")==k1 and "✓ Confirmed" in cell(go(P[2]),"dhuhr"),"…the ID stays, confirmed times stay")
    DOWN[0]=1; g=go(P[2]); x=card(g); ok("12:15 PM" in x and "Not answering" in g.inner_text(".jtl"),"service down: saved times still show, with a note",x); sheet(g); g.fill("[data-jti=isha]","20:10"); r=send(g,"answering now"); ok(r is True,"…voting says to try later",r); DOWN[0]=0
    print("\n— voting, changing and deleting, on a masjid of its own —")
    T3="cb609adad1"; T=T3; at(12,13); rmv=lambda g,k:(g.once("dialog",lambda d:d.accept()),g.click(f"[data-jtdel='{k}']"),g.wait_for_selector("#csSheet >> text=deleted",timeout=9000)); votes=lambda:len(adm(do="masjid",m=T)["votes"])
    g,r=vote(P[3],"dhuhr",740); ok(r is True and "✓ Your vote" in g.inner_text("[data-jp=dhuhr]") and "1 of 3" in g.inner_text("[data-jp=dhuhr]") and g.locator("[data-jp=dhuhr] [data-jtv]").count()==0,"who adds a time has voted: “Your vote”, 1 of 3, no button to vote again")
    if SHOT: g.locator("[data-jp=dhuhr]").scroll_into_view_if_needed(); g.screenshot(path=SHOT+"_7_mine.png")
    g=sheet(go(P[3])); g.fill("[data-jti=dhuhr]","12:20"); send(g); ok("1 of 3" in cell(go(P[4]),"dhuhr") and votes()==1,"typing the same time again still counts once")
    g=sheet(go(P[4])); ok("✓ Correct" in g.inner_text("[data-jp=dhuhr]") and g.locator(".jtx").count()==0 and "Delete my" not in g.inner_text("#csSheet"),"another phone: ✓ Correct, nothing to delete"); vote(P[4],"dhuhr",740); vote(P[5],"dhuhr",740); x=cell(go(P[6]),"dhuhr"); ok("3 of 3" in x or "another day" in card(P[6].pages[-1]),"three phones on one day: waiting for another day",x)
    for i in (4,5): g=sheet(go(P[i])); rmv(g,"dhuhr")
    ok("1 of 3" in cell(go(P[6]),"dhuhr") and votes()==1,"two of them delete their vote: back to 1 of 3 for everyone")
    at(13,9); vote(P[6],"dhuhr",740); x=cell(go(P[2]),"dhuhr"); ok("2 of 3" in x and "✓ Confirmed" not in x,"next day, one more vote: 2 of 3, deleted votes do not help to confirm",x); vote(P[7],"dhuhr",740); x=cell(go(P[2]),"dhuhr"); ok("✓ Confirmed" in x,"the third real vote confirms it",x)
    vote(P[8],"dhuhr",760); x=cell(go(P[2]),"dhuhr"); ok("⚠ Contested" in x and "12:40 PM? (1 of 5)" in x,"one different vote: contested",x); g=sheet(go(P[8])); rmv(g,"dhuhr"); x=cell(go(P[2]),"dhuhr"); ok("Contested" not in x and "✓ Confirmed" in x,"…it is deleted: no longer contested",x)
    g=sheet(go(P[3])); rmv(g,"dhuhr"); x=cell(go(P[2]),"dhuhr"); c=adm(do="masjid",m=T)["conf"]; ok("12:20 PM" in x and "✓ Confirmed" in x and P[3].pages[-1].evaluate("JSON.parse(localStorage['jt-id']).k").split(".")[0] not in json.dumps(c),"who added it deletes: the confirmed time stays, without the link to that phone",x)
    vote(P[9],"asr",930); vote(P[9],"asr",940); x=cell(go(P[2]),"asr"); ok("3:40 PM" in x and "1 of 3" in x and "3:30" not in x,"changing your mind moves the one vote",x)
    DOWN[0]=1; g=sheet(go(P[9],0)); g.once("dialog",lambda d:d.accept()); g.click("[data-jtdel=asr]"); g.wait_for_selector("#csSheet >> text=answering now"); ok("✓ Your vote" in g.inner_text("[data-jp=asr]"),"service down: delete says try later, the vote is still shown as yours"); DOWN[0]=0
    vote(P[9],"isha",1210); g=sheet(go(P[9])); ok("Delete my 2 votes for this masjid" in g.inner_text("#csSheet"),"“Delete my 2 votes for this masjid”")
    if SHOT: g.locator("[data-jtdel='']").scroll_into_view_if_needed(); g.screenshot(path=SHOT+"_8_delete.png")
    g.once("dialog",lambda d:d.dismiss()); n=votes(); g.click("[data-jtdel='']"); g.wait_for_timeout(300); ok(votes()==n,"Cancel deletes nothing"); LOG.clear(); rmv(g,""); ok(len(LOG)==1 and votes()==n-2,"OK: both go in one call"); x=card(go(P[2])); ok("ʿAṣr" not in x.split("Dhuhr",1)[1] and "ʿIshāʾ" not in x and "12:20 PM" in x,"times that only that phone gave disappear for everyone, the confirmed one stays",x)
    g,r=vote(P[9],"asr",930); ok(r is True and "1 of 3" in cell(go(P[2]),"asr"),"after deleting it can vote again, once",r); T=tt
    print("\n— a crowd —")
    m2="cc2e22822a"; ips=[f"20.{i}.{j}.1" for i in range(10) for j in range(10)]; at(13,12)
    with ThreadPoolExecutor(20) as X:
        K=list(X.map(lambda ip:raw("/join",{},ip)["k"],ips)); t0=time.time(); A=list(X.map(lambda z:raw("/v",{"k":z[0],"m":m2,"mv":"20261222b","la":22.53816,"lo":88.39137,"near":1,"app":1,"t":{"dhuhr":780,"isha":1185}},z[1]),zip(K,ips)))
    s=[a["s"] for a in A]; M=adm(do="masjid",m=m2); u=json.loads(M["M"]["pub"]); ok(s.count(200)==100 and u["dhuhr"]["o"][0][1]==100 and u["isha"]["o"][0][1]==100,f"100 phones vote at the same moment: 200 votes, all counted ({time.time()-t0:.1f} s on this machine)",(s.count(200),u))
    print("\n— two months later —")
    at(75,12); [raw("/clean",{},"1.1.1.1") for _ in range(6)]; h=adm(do="home")["count"]; ok(h["votes"]==0 and h["phones"]>=115,"after 60 days all votes are deleted, IDs stay",h); d=json.dumps([adm(do="masjid",m=T)["conf"],adm(do="masjid",m=m2)["conf"],adm(do="backup")]); ok(not re.search(r"[0-9a-f]{24}",d),"…confirmed times hold no IDs"); x=card(go(P[2])); ok("12:15 PM" in x and "Nobody has checked" in x,"confirmed times stay, with a warning that nobody checked them lately",x)
    ok(not errs,"no script errors in the app or the owner page",errs[:3]); b.close()
except Exception as e:
    import traceback; traceback.print_exc(); F+=1
finally:
    os.killpg(W.pid,signal.SIGTERM); web.shutdown(); shutil.rmtree(ST,ignore_errors=True)
print(f"\nTOTAL {N-F} pass, {F} fail"); sys.exit(1 if F else 0)
