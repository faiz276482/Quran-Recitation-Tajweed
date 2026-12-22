from playwright.sync_api import sync_playwright
import os, json, re, datetime, urllib.parse
EXE=os.environ.get("CHROME_EXE") or None
SHOT=os.environ.get("SHOT")
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
U="http://localhost:8099/"
# 📍 Mosque Finder (#mosque-finder): list from a stubbed Overpass server, what is sent (rounded place only), shrines out / duplicates merged,
# jamāʿat times (note, next, Friday, Maghrib after sunset, AM/PM warning, 30-day warning, remove), offline fallback, denied location, Storage + Backup.
LA,LO=28.65432,77.23456
def n(i,dla,dlo,**t): return {"type":"node","id":i,"lat":LA+dla,"lon":LO+dlo,"tags":{k.replace("__",":"):v for k,v in t.items()}}
ELS=[n(1,.002,0,amenity="place_of_worship",religion="muslim",name="मस्जिद नूर",name__en="Masjid Noor",addr__street="Test Road",denomination="sunni"),
 {"type":"way","id":2,"center":{"lat":LA+.00205,"lon":LO},"tags":{"building":"mosque"}},                                  # same masjid, mapped as a building
 n(3,-.02,0,amenity="place_of_worship",religion="muslim",name="Jama Masjid <img src=x onerror=alert(1)>",website="javascript:alert(1)"),
 n(4,.004,0,amenity="place_of_worship",religion="muslim",name="Dargah Test"),
 n(5,.004,.001,amenity="place_of_worship",religion="muslim",name="Old Tomb",historic="tomb"),
 n(6,0,.02,building="mosque"),
 n(7,.0295,0,amenity="place_of_worship",religion="muslim",name="Far Masjid")]+[n(100+i,-.01-i*.0002,.003,amenity="place_of_worship",religion="muslim",name=f"Masjid No {i}") for i in range(30)]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]; sent=[]; mode={"m":"ok"}
    ctx=b.new_context(viewport={"width":390,"height":844},service_workers="block",timezone_id="Asia/Kolkata",locale="en-US",geolocation={"latitude":LA,"longitude":LO},permissions=["geolocation"])
    def ov(r):
        sent.append(r.request.post_data or "")
        r.fulfill(status=200 if mode["m"]=="ok" else 504,content_type="application/json",headers={"Access-Control-Allow-Origin":"*"},body=json.dumps({"elements":ELS if mode["m"]=="ok" else []}))
    ctx.route("https://overpass.private.coffee/**",ov)
    pg=ctx.new_page(); pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.clock.install(time=datetime.datetime(2026,12,22,8,0,tzinfo=datetime.timezone.utc)); T=lambda ms:pg.clock.run_for(ms)   # Tuesday 1:30 PM in Delhi
    pg.goto(U+"#home"); pg.wait_for_selector("a.mt[href='#mosque-finder']")
    ok("Mosque Finder" in pg.inner_text("a.mt[href='#mosque-finder']"),"home tile Mosque Finder")
    pg.click("a.mt[href='#mosque-finder']"); pg.wait_for_selector("#mfLoc")
    ok(not sent,"nothing is sent before a place is set"); pg.click("#mfLoc"); pg.wait_for_selector("[data-mf]")
    q=urllib.parse.unquote_plus(sent[0]); ok("28.65,77.23)" in q and "28.654" not in q and "around:3800" in q,"only the rounded place is sent, 3 km by default")
    ids=pg.evaluate("[...document.querySelectorAll('[data-mf]')].map(e=>e.dataset.mf)")
    ok(ids[0]=="n1" and "w2" not in ids and "n4" not in ids and "n5" not in ids and "n6" in pg.evaluate("JSON.parse(localStorage.getItem('mf-cache')).L.map(m=>m.id)"),"nearest first; duplicate merged; dargah and tomb left out")
    ok(pg.inner_text("#mfCnt")=="33 masjids within 3 km" and "Far Masjid" not in pg.inner_text("#mfList"),"count within 3 km: "+pg.inner_text("#mfCnt"))
    c=pg.inner_text("[data-mf='n1']"); ok("Masjid Noor" in c and "220 m" in c and "N" in c and "Test Road" in c and "Map says: sunni" in c,"card: name, distance, address, what the map says")
    ok("Next jamāʿat" not in pg.inner_text("#toolView"),"no jamāʿat time is shown until one is noted")
    ok(pg.locator("#mfList img").count()==0 and pg.locator("a[href^='javascript']").count()==0,"map text is escaped, only http(s) websites are linked")
    ok(f"destination={LA+.002:.5f},{LO:.5f}" in pg.get_attribute("[data-mf='n1'] a.play","href"),"Directions goes to the masjid")
    ok(len(ids)==25,"25 at first"); pg.click("#mfMore"); ok(pg.locator("[data-mf]").count()==33,"Show more")
    pg.click("[data-mfkm='5']"); T(100); pg.wait_for_function("document.getElementById('mfCnt')&&document.getElementById('mfCnt').textContent.includes('5 km')")
    ok(len(sent)==2 and pg.inner_text("#mfCnt").startswith("34"),"5 km asks again and adds the far one"); pg.click("[data-mfkm='3']"); T(100); pg.wait_for_function("document.getElementById('mfCnt').textContent.includes('3 km')"); ok(len(sent)==2,"back to 3 km uses the saved list")
    # jamāʿat times
    pg.click("[data-mfe='n1']"); pg.wait_for_selector("#csSheet"); pg.wait_for_function("window.adhan")
    def put(k,v): pg.fill(f"[data-mft='{k}']",v); pg.dispatch_event(f"[data-mft='{k}']","change")
    put("asr","04:15"); ok("ʿAṣr 4:15 AM" in pg.inner_text("#mfW"),"4:15 AM for ʿAṣr is questioned"); put("asr","16:15"); ok(not pg.inner_text("#mfW"),"…and 4:15 PM is fine")
    put("fajr","06:15"); put("dhuhr","13:45"); put("isha","20:00"); put("jumuah","13:20"); pg.select_option("[data-mft='maghrib']","5"); 
    if SHOT: pg.screenshot(path=SHOT+"-sheet.png")
    pg.click("#csSheet .csdone")
    c=pg.inner_text("#mfMine"); ok("Next jamāʿat: Dhuhr 1:45 PM · in 15 min" in c.replace("\u202f"," "),"next jamāʿat with countdown")
    mg=re.search(r"Maghrib\s+(\d+):(\d+)",c); ok(bool(mg) and mg[1]=="5" and 32<=int(mg[2])<=37,"Maghrib = sunset + 5 min: "+(mg[0].replace("\n"," ") if mg else "none"))
    ok(pg.locator("[data-mf='n1']").count()==1 and "Noted by you today" in c,"moved to the top section, dated")
    if SHOT: pg.evaluate("scrollTo(0,0)"); pg.screenshot(path=SHOT+"-list.png"); pg.screenshot(path=SHOT+"-full.png",clip={"x":0,"y":0,"width":390,"height":1700},full_page=True)
    ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),"no sideways scroll at 390 px")
    now=lambda *a:(pg.clock.set_fixed_time(datetime.datetime(*a,tzinfo=datetime.timezone.utc)),pg.evaluate("location.hash='#home'"),pg.wait_for_timeout(150),pg.evaluate("location.hash='#mosque-finder'"),pg.wait_for_selector("#mfMine .mfnx"))
    now(2026,12,22,16,0); ok("Fajr 6:15 AM tomorrow · in 8 h 45 min" in pg.inner_text("#mfMine").replace("\u202f"," "),"after ʿIshāʾ: tomorrow’s Fajr")
    now(2026,12,25,7,0); ok("Jumuʿah 1:20 PM · in 50 min" in pg.inner_text("#mfMine").replace("\u202f"," "),"Friday: Jumuʿah instead of Dhuhr")
    mode["m"]="bad"; pg.evaluate("localStorage.setItem('mf-km','10')"); now(2027,1,25,7,0)
    ok(bool(re.search(r"⚠ Noted by you 3\d days ago",pg.inner_text("#mfMine"))),"old times are marked ⚠")
    pg.wait_for_function("document.getElementById('mfList').textContent.includes('Couldn’t reach')",timeout=20000); ok(pg.locator("#mfList [data-mf]").count()>0,"server down: the saved list with its date")
    pg.evaluate("localStorage.removeItem('mf-cache')"); pg.reload(); pg.wait_for_selector("#mfRetry",timeout=20000); ok("Masjid Noor" in pg.inner_text("#mfMine"),"no saved list: Try again, and noted masjids still show")
    mode["m"]="ok"; pg.click("#mfRetry"); pg.wait_for_selector("#mfCnt"); ok(True,"Try again works")
    pg.goto(U+"#storage"); pg.wait_for_selector("#stReset"); ok("Jamāʿat times you noted" in pg.inner_text("#toolView"),"Storage lists the noted times")
    pg.goto(U+"#mosque-finder"); pg.wait_for_selector("[data-mfe='n1']"); pg.click("[data-mfe='n1']"); pg.click("#mfDel"); ok(pg.evaluate("localStorage.getItem('mf-jam')")=="{}" and "Next jamāʿat" not in pg.inner_text("#toolView"),"Remove these times")
    c2=b.new_context(viewport={"width":390,"height":844},service_workers="block"); p2=c2.new_page(); p2.on("pageerror",lambda e:errs.append(str(e)))
    p2.goto(U+"#mosque-finder"); p2.wait_for_selector("#mfLoc"); p2.click("#mfLoc"); p2.wait_for_function("document.getElementById('mfMsg').textContent.length>5",timeout=25000); ok("denied" in p2.inner_text("#mfMsg"),"location denied: says so")
    print("errors",errs); ok(not errs,"no page errors"); b.close()
