from playwright.sync_api import sync_playwright
import os, json, re, datetime, urllib.parse
EXE=os.environ.get("CHROME_EXE") or None
SHOT=os.environ.get("SHOT")
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
U="http://localhost:8099/"
# 📍 Mosque Finder (#mosque-finder): the app's own list (real files around Old Delhi: every file named in the index exists, no other server is asked),
# then a small fake list for: order, duplicates of a noted masjid after a rebuild, jamāʿat times (note, next, Friday, Maghrib after sunset, AM/PM warning,
# 30-day warning, remove), offline message, denied location, Storage + Backup.
LA,LO=28.65432,77.23456
IX={"n":35,"t":[[20,70,10,34],[20,80,10,1]]}
A=[["n1","Masjid Noor","मस्जिद नूर",LA+.002,LO,"Test Road"],["n3","Jama Masjid <img src=x onerror=alert(1)>","",LA-.02,LO,""],["n6","Masjid (east)","",LA,LO+.02,""],["n7","Far Masjid","",LA+.0295,LO,""],
 ["n8","Eidgah","",LA+.012,LO,"",3]]+[[f"m{i}",f"Masjid No {i}","",LA-.01-i*.0002,LO+.003,""] for i in range(29)]
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]; sent=[]; mode={"m":"real"}
    ctx=b.new_context(viewport={"width":390,"height":844},service_workers="block",timezone_id="Asia/Kolkata",locale="en-US",geolocation={"latitude":LA,"longitude":LO},permissions=["geolocation"])
    def mq(r):
        u=r.request.url; sent.append(u)
        if mode["m"]=="real": return r.continue_()
        if mode["m"]=="bad": return r.abort()
        r.fulfill(content_type="application/json",body=json.dumps(IX if u.endswith("index.json") else A if "20_70_10" in u else [["z","Other Masjid","",25,85,""]]))
    ctx.route("**/data/mosques/**",mq); ctx.on("request",lambda r:other.append(r.url) if "localhost" not in r.url and not re.search(r"adhan|fonts\.|^data:|^blob:",r.url) else None); other=[]
    pg=ctx.new_page(); pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.clock.install(time=datetime.datetime(2026,12,22,8,0,tzinfo=datetime.timezone.utc)); T=lambda ms:pg.clock.run_for(ms)   # Tuesday 1:30 PM in Delhi
    pg.goto(U+"#home"); pg.wait_for_selector("a.mt[href='#mosque-finder']")
    ok("Mosque Finder" in pg.inner_text("a.mt[href='#mosque-finder']"),"home tile Mosque Finder")
    pg.click("a.mt[href='#mosque-finder']"); pg.wait_for_selector("#mfLoc")
    ok(not sent,"nothing is fetched before a place is set"); pg.evaluate("localStorage.removeItem('wx-cache')"); other.clear(); pg.click("#mfLoc"); pg.wait_for_selector("[data-mf]")
    src=open(ROOT+"/src/js/mosques/mosque-list.js",encoding="utf8").read(); V=re.search(r'MF_V="(\w+)",MF_FILES=(\d+)',src); D=f"{ROOT}/static/data/mosques/{V[1]}"; ix=json.load(open(D+"/index.json"))
    nm=lambda t:"_".join(str(int(x)) if x==int(x) else repr(x) for x in t[:3])
    ok(os.listdir(os.path.dirname(D))==[V[1]] and len(os.listdir(D))==int(V[2]) and all(os.path.exists(f"{D}/{nm(t)}.json") for t in ix["t"]),f"real list: one version, {V[2]} files, all named in the index")
    ok(pg.evaluate("async v=>{const x=await (await fetch(`/data/mosques/${v}/index.json`)).json();const r=await Promise.all(x.t.map(t=>fetch(`/data/mosques/${v}/${t.slice(0,3).join('_')}.json`,{method:'HEAD'}).then(r=>r.ok)));return r.every(Boolean)}",V[1]),"…and the app’s own file names find every one")
    ok(any(m[1]=="Tanti Bagh Ahle Hadees Masjid" and abs(m[3]-22.5529)<.0005 and len(m)==6 for t in ix["t"] if t[0]<=22.55<t[0]+t[2] and t[1]<=88.36<t[1]+t[2] for m in json.load(open(f"{D}/{nm(t)}.json"))),"the owner's masjid (Tanti Bagh Ahle Hadees, Kolkata) is in the list")
    k=int(pg.inner_text("#mfCnt").split()[0]); ok(k>60,f"real list: {k} masjids within 3 km of Old Delhi")
    ok(not re.search(r"\bhotel\b|\boyo\b|church|temple",pg.inner_text("#mfList"),re.I),"…no hotels, churches or temples among them")
    ok(not [u for u in other if "open-meteo" not in u],"no other server is asked "+str(other[:2]))
    if SHOT: pg.screenshot(path=SHOT+"-real.png")
    mode["m"]="ok"; pg.reload(); pg.wait_for_selector("[data-mf]")
    ids=pg.evaluate("[...document.querySelectorAll('[data-mf]')].map(e=>e.dataset.mf)"); ok(ids[0]=="n1","nearest first"); sent.clear()
    ok(pg.inner_text("#mfCnt")=="33 masjids within 3 km" and "Far Masjid" not in pg.inner_text("#mfList"),"count within 3 km: "+pg.inner_text("#mfCnt"))
    c=pg.inner_text("[data-mf='n1']"); ok("Masjid Noor" in c and "220 m" in c and "N" in c and "Test Road" in c and "मस्जिद नूर" in c,"card: both names, distance, address")
    ok("Next jamāʿat" not in pg.inner_text("#toolView"),"no jamāʿat time is shown until one is noted")
    ok(pg.locator("#mfList img").count()==0,"names are escaped")
    ok(f"destination={LA+.002}"[:25] in pg.get_attribute("[data-mf='n1'] a.play","href"),"Directions goes to the masjid")
    c8=pg.inner_text("[data-mf='n8']"); ok("ʿĪdgāh" in c8 and "Location not confirmed" in c8 and "not confirmed" not in c,"low-score masjid says “Location not confirmed”, others do not")
    h=pg.locator("[data-mf='m1']").bounding_box()["height"]; ok(h<130,f"cards are compact ({h:.0f} px)")
    pg.click("[data-mfm='n1']"); hr=pg.evaluate("[...document.querySelectorAll('#csSheet .mfl a')].map(a=>a.href)");
    if SHOT: pg.screenshot(path=SHOT+"-more.png")
    pg.click("#csSheet .csdone"); rp=urllib.parse.unquote_plus(hr[2])
    ok("google.com/maps/search/Masjid%20Noor/@28.656" in hr[1],"Check on Google Maps opens the spot"); ok(rp.startswith("https://docs.google.com/forms/d/e/") and "entry.1406174989=Masjid Noor" in rp and "(ID n1)" in rp and "28.656" in rp and str(LA) not in rp,"⚑ Report: Google Form filled in with the masjid, not the user's place")
    gh=urllib.parse.unquote_plus(hr[3]); ok("Quran-Recitation-Tajweed/issues/new?" in gh and "Masjid Noor" in gh and "**ID:** n1" in gh and "28.656" in gh and str(LA) not in gh,"Report on GitHub: issue filled in with the masjid, not the user's place")
    pg.click("[data-mfnew]"); g=lambda:urllib.parse.unquote_plus(pg.get_attribute("#mfsG","href")); ok("A masjid is missing, please add it | " in g() and "28.6" not in g(),"Suggest: “missing” is chosen, no location is sent by default")
    pg.fill("#mfsN","noor masjed"); ok("Masjid Noor" in pg.inner_text("#mfsL"),"Suggest: shows a masjid that is already listed"); 
    if SHOT: pg.screenshot(path=SHOT+"-suggest.png")
    pg.fill("#mfsN","Far"); pg.click("[data-mfgo='n7']"); ok(pg.locator("[data-mf='n7'].mfhit").count()==1 and pg.get_attribute("[data-mfkm='5']","aria-pressed")=="true","…tapping it opens its card, widening the distance"); pg.click("[data-mfkm='3']"); T(3000)
    pg.click("[data-mfnew]"); pg.fill("#mfsN","Zzz Masjid"); ok("No masjid with this name" in pg.inner_text("#mfsL") and "entry.1406174989=Zzz Masjid" in g(),"…not listed: the typed name goes to the form")
    pg.check("#mfsP"); pg.wait_for_function("document.getElementById('mfsM').textContent.includes('✓')"); ok(f"maps?q={LA:.5f},{LO:.5f}" in g(),"location added only after ticking the box"); hh=urllib.parse.unquote_plus(pg.get_attribute("#mfsH","href")); ok("issues/new?" in hh and "Zzz Masjid" in hh and "28.6" not in hh,"suggest on GitHub: name filled in, never the location"); pg.uncheck("#mfsP"); ok("28.6" not in g(),"…and removed again"); pg.click("#csSheet .csdone")
    ok(pg.evaluate("mfLike('tanti bagan ahl-e-hadith',[{id:'a',n:'Tanti Bagh Ahle Hadees Masjid',n2:'',ad:'',la:1,lo:1},{id:'b',n:'Other Masjid',n2:'',ad:'',la:1,lo:1}],{lat:1,lon:1}).map(x=>x.m.id).join()")=="a","spellings of Ahl-e-Hadith match")
    ok(len(ids)==25,"25 at first"); pg.click("[data-mfkm='1']"); T(100); pg.click("[data-mfkm='3']"); T(100); pg.wait_for_selector("#mfMore"); ok(pg.locator("[data-mf]").count()==25,"changing the distance starts again with 25"); pg.locator("#mfMore").scroll_into_view_if_needed(); pg.wait_for_function("!document.getElementById('mfMore')"); I=pg.locator("[data-mf]").evaluate_all("e=>e.map(x=>x.dataset.mf)"); ok(len(I)==33 and len(set(I))==33,"scrolling down loads the rest by itself, none twice"); pg.evaluate("scrollTo(0,0)")
    pg.click("[data-mfkm='5']"); T(100); pg.wait_for_function("document.getElementById('mfCnt')&&document.getElementById('mfCnt').textContent.includes('5 km')")
    ok(not sent and pg.inner_text("#mfCnt").startswith("34"),"5 km adds the far one without fetching again"); pg.click("[data-mfkm='3']"); T(100); pg.wait_for_function("document.getElementById('mfCnt').textContent.includes('3 km')")
    # jamāʿat times
    pg.click("[data-mfe='n1']"); pg.wait_for_selector("#csSheet"); pg.wait_for_function("window.adhan")
    def put(k,v): pg.fill(f"[data-mft='{k}']",v); pg.dispatch_event(f"[data-mft='{k}']","change")
    mw=lambda:pg.evaluate("(Object.values(JSON.parse(localStorage['mf-jam']||'{}'))[0]||{t:{}}).t.maghrib")
    pg.select_option("[data-mft=maghrib]","5"); ok(not pg.is_visible("[data-mgn]"),"Maghrib: no number box for the usual choices"); pg.select_option("[data-mft=maghrib]",label="Other minutes…"); ok(pg.is_visible("[data-mgn]") and mw()==5,"Other minutes: a number box, the old time stays until a number is typed")
    pg.fill("[data-mgn]","45"); ok(mw()==5 and "0 to 30" in pg.inner_text("[data-mgt]"),"45 minutes: not taken, says why"); pg.fill("[data-mgn]","8"); ok(mw()==8 and "today" in pg.inner_text("[data-mgt]"),"8 minutes is saved and shown as a clock time: "+pg.inner_text("[data-mgt]"))
    pg.click("#csSheet .csdone"); pg.click("[data-mfe='n1']"); ok(pg.input_value("[data-mgn]")=="8" and pg.is_visible("[data-mgn]"),"opened again: still 8"); pg.select_option("[data-mft=maghrib]",""); ok(mw() is None and not pg.is_visible("[data-mgn]"),"Not noted removes it")
    put("asr","04:15"); ok("ʿAṣr 4:15 AM" in pg.inner_text("#mfW"),"4:15 AM for ʿAṣr is questioned"); put("asr","16:15"); ok(not pg.inner_text("#mfW"),"…and 4:15 PM is fine")
    put("fajr","06:15"); put("dhuhr","13:45"); put("isha","20:00"); put("jumuah","13:20"); ok(not pg.is_visible("[data-mft='jumuah2']"),"no second Jumuʿah field until it is asked for"); pg.click("[data-mfj2]"); put("jumuah2","13:10"); ok("2nd Jumuʿah 1:10 PM" in pg.inner_text("#mfW"),"a second Jumuʿah before the first is questioned"); put("jumuah2","14:15"); ok(not pg.inner_text("#mfW"),"…and a later one is fine"); pg.select_option("[data-mft='maghrib']","5"); 
    if SHOT: pg.screenshot(path=SHOT+"-sheet.png")
    pg.click("#csSheet .csdone")
    c=pg.inner_text("#mfMine"); ok("Next jamāʿat: Dhuhr 1:45 PM · in 15 min" in c.replace("\u202f"," "),"next jamāʿat with countdown")
    mg=re.search(r"Maghrib\s+(\d+):(\d+)",c); ok(bool(mg) and mg[1]=="5" and 32<=int(mg[2])<=37,"Maghrib = sunset + 5 min: "+(mg[0].replace("\n"," ") if mg else "none"))
    ok(pg.locator("[data-mf='n1']").count()==1 and "Noted by you today" in c,"moved to the top section, dated")
    ok("2nd Jumuʿah" in c and "2:15" in c,"the second Jumuʿah is on the card");
    if SHOT: pg.evaluate("scrollTo(0,0)"); pg.screenshot(path=SHOT+"-list.png"); pg.screenshot(path=SHOT+"-full.png",clip={"x":0,"y":0,"width":390,"height":1700},full_page=True)
    ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),"no sideways scroll at 390 px")
    now=lambda *a:(pg.clock.set_fixed_time(datetime.datetime(*a,tzinfo=datetime.timezone.utc)),pg.evaluate("location.hash='#home'"),pg.wait_for_timeout(150),pg.evaluate("location.hash='#mosque-finder'"),pg.wait_for_selector("#mfMine .mfnx"))
    now(2026,12,22,16,0); ok("Fajr 6:15 AM tomorrow · in 8 h 45 min" in pg.inner_text("#mfMine").replace("\u202f"," "),"after ʿIshāʾ: tomorrow’s Fajr")
    now(2026,12,25,7,0); ok("Jumuʿah 1:20 PM · in 50 min" in pg.inner_text("#mfMine").replace("\u202f"," "),"Friday: Jumuʿah instead of Dhuhr")
    now(2026,12,25,8,0); ok("2nd Jumuʿah 2:15 PM · in 45 min" in pg.inner_text("#mfMine").replace("\u202f"," "),"Friday after the first Jumuʿah: the second one")
    now(2026,12,25,9,0); ok("ʿAṣr 4:15 PM" in pg.inner_text("#mfMine .mfnx").replace("\u202f"," "),"Friday after both: ʿAṣr, never Dhuhr")
    now(2027,1,25,7,0)
    ok(bool(re.search(r"⚠ Noted by you 3\d days ago",pg.inner_text("#mfMine"))),"old times are marked ⚠")
    A[0][0]="new1"; pg.reload(); pg.wait_for_selector("#mfCnt"); ok(pg.locator(".mfn",has_text="Masjid Noor").count()==1,"a rebuilt list with a new id does not double a noted masjid"); A[0][0]="n1"
    mode["m"]="bad"; pg.reload(); pg.wait_for_selector("#mfRetry",timeout=20000); ok("Masjid Noor" in pg.inner_text("#mfMine"),"list can’t load: Try again, and noted masjids still show")
    mode["m"]="ok"; pg.click("#mfRetry"); pg.wait_for_selector("#mfCnt"); ok(True,"Try again works")
    # offline in a city that is not saved: says to turn on the internet, then loads by itself
    ctx.set_offline(True); pg.click("#nzCityB"); pg.fill("#nzCQ","London"); pg.press("#nzCQ","Enter"); pg.wait_for_function("document.getElementById('nzCR').textContent.includes('Turn on the internet')"); ok(True,"offline city search says to turn on the internet")
    mode["m"]="bad"; pg.evaluate("localStorage.setItem('nz-place',JSON.stringify({name:'London',lat:51.5,lon:-0.12,tz:'Europe/London'}))"); ctx.set_offline(False); pg.reload(); pg.wait_for_selector("#mfRetry"); pg.evaluate("Object.defineProperty(navigator,'onLine',{value:false,configurable:true})"); pg.click("#mfRetry"); pg.wait_for_function("document.getElementById('mfList').textContent.includes('You are offline')"); m=pg.inner_text("#mfList"); ok("in London are not saved" in m and "Turn on the internet" in m,"offline, city not saved: "+m[:90])
    mode["m"]="ok"; pg.evaluate("delete navigator.onLine;dispatchEvent(new Event('online'))"); pg.wait_for_selector("#mfCnt"); ok(True,"back online: it loads without a tap"); pg.evaluate("localStorage.removeItem('nz-place')"); pg.reload(); pg.wait_for_selector("[data-mf='n1']")
    pg.goto(U+"#storage"); pg.wait_for_selector("#stReset"); pg.evaluate("document.getElementById('stKind').open=true"); ok("Jamāʿat times you noted" in pg.inner_text("#toolView") and "Mosque Finder list" in pg.inner_text("#toolView"),"Storage: noted times, and the list as a download"); pg.evaluate("document.getElementById('stKind').open=false")
    # Storage saves only the user's place (index + its area files), never the whole world
    mode["m"]="real"; tx=lambda:pg.inner_text("[data-stg='mosque']"); ok(pg.locator("[data-stg='mosque'] [data-stdl]").count()==1,"Storage: the masjid list offers Download")
    sent.clear(); pg.click("[data-stg='mosque']>summary"); pg.click("[data-stg='mosque'] [data-stdl]"); pg.wait_for_function("/Done|Downloaded|Saved|✓/i.test(document.querySelector(\"[data-stg='mosque'] .stmsg\").textContent)"); got={urllib.parse.urlparse(u).path for u in sent}; ok(2<=len(got)<=12 and any(x.endswith("index.json") for x in got),f"Download fetches only this area ({len(got)} files, not {V[2]})")
    pg.evaluate("""async L=>{const c=await caches.open('data-v1');for(const u of L)await c.put(u,await fetch(u));await c.put('/data/mosques/%s/far.json',new Response('[]'))}"""%V[1],sorted(got)); (pg.evaluate("location.hash='#home'"),pg.wait_for_timeout(200),pg.evaluate("location.hash='#storage'"),pg.wait_for_selector("[data-stg='mosque']")); pg.wait_for_function("document.querySelector(\"[data-stg='mosque']\").textContent.includes('✓ Saved')")
    ok(pg.locator("[data-stx='mosque:near']").count()==1 and pg.locator("[data-stx='mosque:far']").count()==1,"…then ✓ Saved; other places are listed apart")
    pg.evaluate("localStorage.setItem('nz-place',JSON.stringify({name:'London',lat:51.5,lon:-0.12,tz:'Europe/London'}))"); (pg.evaluate("location.hash='#home'"),pg.wait_for_timeout(200),pg.evaluate("location.hash='#storage'"),pg.wait_for_selector("[data-stg='mosque']")); pg.wait_for_function("!document.querySelector(\"[data-stg='mosque']\").textContent.includes('✓ Saved')")
    ok(pg.locator("[data-stg='mosque'] [data-stdl]").count()==1,"…a new place offers Download again"); pg.evaluate("localStorage.removeItem('nz-place')"); pg.evaluate("caches.delete('data-v1')"); mode["m"]="ok"
    pg.goto(U+"#mosque-finder"); pg.wait_for_selector("[data-mfe='n1']"); pg.click("[data-mfe='n1']"); pg.click("#mfDel"); ok(pg.evaluate("localStorage.getItem('mf-jam')")=="{}" and "Next jamāʿat" not in pg.inner_text("#toolView"),"Remove these times")
    # home: beside Qibla unless the user arranged the home screen (then after their last tile)
    def home(cfg):
        c=b.new_context(viewport={"width":390,"height":844},service_workers="block"); q=c.new_page(); q.goto(U+"#home"); q.wait_for_selector("a.mt"); K="[...document.querySelectorAll('#hmGrid > *')].map(e=>e.matches('a.mt')?'t:'+e.getAttribute('href'):e.dataset.hs?'s:'+e.dataset.hs:'').filter(Boolean)"
        k=[x for x in dict.fromkeys(q.evaluate(K)) if x!="t:#mosque-finder"]; q.evaluate("([k,c])=>{localStorage.setItem('home-seen',JSON.stringify({k,n:[]}));localStorage.setItem('home-cfg',JSON.stringify(c))}",[k,cfg(k)]); q.reload(); q.wait_for_selector("a.mt"); q.wait_for_timeout(300)
        r=[x for x in q.evaluate(K) if x[0]=="t"],q.locator("a.mt.hmnw").count(); c.close(); return r
    aq=lambda t:t.index("t:#mosque-finder")==t.index("t:#qibla")+1
    t,n=home(lambda k:None); ok(aq(t) and n==1,"home: beside Qibla for a user who never arranged it, tagged NEW")
    t,n=home(lambda k:{"o":k,"h":[]}); ok(aq(t),"…also when an earlier update saved the built-in order")
    t,n=home(lambda k:{"o":[k[4]]+k[:4]+k[5:],"h":[]}); ok(t[-1]=="t:#mosque-finder","…an arranged home keeps its order, the new tile goes last")
    t,n=home(lambda k:{"o":[],"h":["s:coffee"]}); ok(t[-1]=="t:#mosque-finder","…the same when something was hidden")
    c2=b.new_context(viewport={"width":390,"height":844},service_workers="block"); p2=c2.new_page(); p2.on("pageerror",lambda e:errs.append(str(e)))
    p2.goto(U+"#mosque-finder"); p2.wait_for_selector("#mfLoc"); p2.click("#mfLoc"); p2.wait_for_function("document.getElementById('mfMsg').textContent.length>5",timeout=25000); ok("denied" in p2.inner_text("#mfMsg"),"location denied: says so")
    q=b.new_page(viewport={"width":390,"height":844}); q.goto("http://localhost:8099/#mosque-finder"); q.wait_for_selector(".mfsj"); ok([a.get_attribute("href") for a in q.query_selector_all(".mfsj a")]==["#hadith-muslim-4223","#hadith-muslim-4899"],"the ṣadaqah jāriyah line at the top, with links to both hadith"); q.close()
    print("errors",errs); ok(not errs,"no page errors"); b.close()
