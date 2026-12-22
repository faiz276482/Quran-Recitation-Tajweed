# Masjidbox in Mosque Finder: matching to our own list, times on the card, both sources side by side, and every kind of failure (the API is faked).
from playwright.sync_api import sync_playwright
import os, json, datetime
EXE=os.environ.get("CHROME_EXE") or None
SHOT=os.environ.get("SHOT")
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
U="http://localhost:8099/"
LA,LO=51.5,-.06
IX={"n":9,"t":[[50,-10,10,9]]}
A=[["a","Masjid Noor","",LA,LO,"Test Road"],["b","Taqwa Mosque","",LA+.004,LO,""],["c","Jama Masjid","",LA+.008,LO,""],["d","Masjid Bilal","",LA+.012,LO,""],["e","Masjid","",LA+.016,LO,""],["f","Zakariya Masjid","",LA+.02,LO,""],["g","London Muslim Centre","",LA+.024,LO,""],["h","East London Mosque","",LA+.0245,LO,""],["i","Noor Islam Zakaria Masjid","",LA-.01,LO,""]]
def mj(i,n,la,claim=True): return {"id":"msj_"+i,"name":n,"object":"masjid","timezone":"Europe/London","links":dict({"report":"https://hub.masjidbox.com/report/x"},**({"claim":"https://dashboard.masjidbox.com/hub/claim/"+i} if claim else {})),"location":{"latitude":la,"longitude":LO}}
N=[mj("noor","Noor <b>Mosque</b> Trust",LA+.0005),mj("other","Masjid Umar",LA+.0001),mj("taqwa","Masjid Taqwah",LA+.0045),mj("bilal","Bilal Mosque",LA+.012),mj("gen","Mosque",LA+.0161),mj("jam","Jamia Masjid",LA+.0095),mj("elm","East London Mosque Trust",LA+.0243),mj("umar2","Masjid Islam Hamza Bilal",LA-.0098)]
for x in N: x["location"]["city"]="London"
def month(ty="masjid",us="adhan_and_iqamah",st="fresh"):
    D=[]
    for d in range(1,32):
        P={k:{"athan":a,"iqamah":None if ty!="masjid" else q} for k,a,q in (("fajr","06:20","06:45"),("dhuhr","12:05","13:00"),("asr","14:10","14:30"),("maghrib","15:57","16:02"),("isha","17:35","19:30"))}
        fri=datetime.date(2026,12,d).weekday()==4
        D.append({"date":f"2026-12-{d:02d}","prayers":P,"jumuahServices":[{"athan":"12:10","iqamah":"12:45"},{"athan":"13:10","iqamah":"13:30"}] if fri and ty=="masjid" else None})
    s={"type":ty,"status":st}
    if ty=="masjid": s["usage"]=us
    return {"object":"prayer_times_schedule","timezone":"Europe/London","data":D,"source":s,"links":{"report":"https://hub.masjidbox.com/report/x"}}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); errs=[]; calls=[]; held=[]; checks=[]; M={"m":"ok","t":month()}
    ctx=b.new_context(viewport={"width":390,"height":844},service_workers="block",timezone_id="Europe/London",locale="en-GB")
    ctx.route("**/data/mosques/**",lambda r:r.fulfill(content_type="application/json",body=json.dumps(IX if r.request.url.endswith("index.json") else A)))
    H={"access-control-allow-origin":"*","access-control-allow-headers":"authorization","access-control-expose-headers":"retry-after"}
    def hub(r):
        u=r.request.url
        if r.request.method=="OPTIONS": return r.fulfill(status=204,headers=H)
        m=M["m"]
        if "calculation-methods" in u: checks.append(u)
        else: calls.append((u,r.request.headers.get("authorization","")))
        if m=="down": return r.abort()
        if m=="hang": held.append(r); return
        if m=="junk": return r.fulfill(headers=H,content_type="application/json",body="<html>")
        if m=="odd": return r.fulfill(headers=H,content_type="application/json",body='{"data":[{"id":1},null,{"id":"x","location":{}}],"source":null}')
        if m=="404x" and "/prayer-times/" in u: return r.fulfill(status=404,headers=H,body="{}")
        if m in("500","403","429"): return r.fulfill(status=int(m),headers=dict(H,**{"retry-after":"120"}),body="{}")
        if "calculation-methods" in u: return r.fulfill(headers=H,content_type="application/json",body='{"object":"list","data":[]}')
        if "referrals" in u: return r.fulfill(headers=H,content_type="application/json",body=json.dumps({"url":"https://dashboard.masjidbox.com/hub/suggest?ref=abc"}))
        r.fulfill(headers=H,content_type="application/json",body=json.dumps({"object":"list","data":N} if "/nearby" in u else M["t"]))
    ctx.route("https://hub.masjidbox.com/**",hub); ctx.route("https://dashboard.masjidbox.com/**",lambda r:r.fulfill(body="add page"))
    ctx.add_init_script(f"if(!localStorage.getItem('nz-place'))localStorage.setItem('nz-place',JSON.stringify({{name:'London',lat:{LA-.001},lon:{LO+.0123456},tz:'Europe/London'}}))")
    pg=ctx.new_page(); pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.clock.install(time=datetime.datetime(2026,12,22,10,0,tzinfo=datetime.timezone.utc))
    pg.goto(U+"#mosque-finder"); pg.wait_for_selector("[data-mf=f]")
    ls=lambda:json.loads(pg.evaluate("localStorage.getItem('mf-mb')||'{}'"))
    card=lambda i:pg.inner_text(f"[data-mf={i}]")
    def tap(i,wait=600): pg.click(f"[data-mfe={i}]"); pg.wait_for_timeout(wait); return pg.inner_text("#mbBox")
    def close(): pg.keyboard.press("Escape"); pg.evaluate("document.querySelector('#csSheet')&&document.querySelector('#csSheet').remove()")
    def fresh(): pg.evaluate("localStorage.removeItem('mf-mb');localStorage.removeItem('mf-jam')"); pg.reload(); pg.wait_for_selector("[data-mf=f]"); pg.wait_for_timeout(400); calls.clear()
    ok(not calls,"nothing is asked of Masjidbox until a masjid's times are tapped"); n0=pg.locator("[data-mf]").count()
    t=tap("a"); ok("6:45" in t and "1:00" in t.replace("13:00","1:00") and "Prayer times provided by Masjidbox" in t,"times found and shown in the sheet")
    ok(len(calls)==2 and f"lat={LA}&lon={LO}" in calls[0][0] and "0.047" not in calls[0][0] and all(c[1].startswith("Bearer mbx_pk_") for c in calls),"2 calls, with the masjid's pin and not the user's place")
    ok("msj_noor/" in calls[1][0],"matched by name, not to the nearer masjid with another name"); close(); c=card("a")
    ok("Prayer times provided by Masjidbox" in c and "Report an error" in c and "Claim this masjid" in c,"card: source, Report an error and Claim beside the times")
    ok("Noor <b>Mosque</b> Trust" in c and pg.locator("[data-mf=a] .mbl b").count()==0,"their name is shown as plain text"); ok("12:45" in c and ("13:30" in c or "1:30" in c),"both Jumuʿah jamāʿats")
    if SHOT: pg.screenshot(path=SHOT+"_card.png")
    ok(pg.locator("[data-mf]").count()==n0 and "Masjid Umar" not in pg.inner_text("#mfList"),"our list is unchanged: no masjid added or hidden")
    tap("a"); ok(len(calls)==2,"a second tap the same day uses the saved times")
    pg.fill("[data-mft=fajr]","06:45"); pg.fill("[data-mft=dhuhr]","13:15"); pg.dispatch_event("[data-mft=dhuhr]","change"); close(); c=card("a")
    ok("Noted by you" in c and "Prayer times provided by Masjidbox" in c and "Dhuhr: different from the time you noted" in c,"both are shown, and only the prayer that differs is marked")
    ok(json.loads(pg.evaluate("localStorage.getItem('mf-jam')"))["a"]["t"]["dhuhr"]=="13:15","the user's note is not changed")
    if SHOT: pg.screenshot(path=SHOT+"_both.png")
    ok("mf-mb" not in pg.evaluate("JSON.stringify(typeof bkData==='function'?bkData():{})"),"not in the Backup file")
    ok("19:30" in tap("b") or "7:30" in pg.inner_text("#mbBox"),"one-letter spelling difference still matches (Taqwa / Taqwah)"); close()
    ok("not found on Masjidbox" in tap("c"),"“Jama Masjid” is not matched to a “Jamia Masjid” 170 m away"); close()
    ok("6:45" in tap("e"),"a masjid without a name matches only on the same spot"); close(); ok("not found on Masjidbox" in tap("f"),"no match = said plainly"); k=len(calls); close(); tap("f"); ok(len(calls)==k,"…and not asked again this visit"); close()
    ok('not found on Masjidbox' in tap('g'),'“London Muslim Centre” is not matched to “East London Mosque” by the city name'); close(); ok('6:45' in tap('h'),'East London Mosque is matched'); close(); ok('not found on Masjidbox' in tap('i'),'one shared word out of three is not enough'); close()
    for us,want in (("adhan_only",None),("iqamah_in_adhan","6:20")):
        fresh(); M["t"]=month(us=us); t=tap("d"); ok(("6:20" in t) if want else ("has not given its jamāʿat times" in t),"usage "+us+" read as documented"); close()
    fresh(); M["t"]=month("calculated"); t=tap("d"); ok("has not given its jamāʿat times" in t and "Claim this masjid" in t and "Masjid data provided by Masjidbox" in t and "d" not in ls(),"calculated times are never shown as jamāʿat times"); close()
    import urllib.parse
    M["t"]=month("calculated"); fresh(); ok("🕌 Jamāʿat times" in card("d") and "to see a masjid’s times" in pg.inner_text("#mfList"),"while Masjidbox answers: clearer button and a hint line")
    tap("d"); L=pg.eval_on_selector_all("#mbBox .mbj a","e=>e.map(x=>x.href)"); w=urllib.parse.unquote(L[1]) if len(L)==2 else ""
    ok(len(L)==2 and L[0]=="https://dashboard.masjidbox.com/hub/claim/bilal" and w.startswith("https://wa.me/?text=") and "Bilal Mosque" in w and L[0] in w,"no times there: add them (claim page) or invite on WhatsApp")
    pg.fill("[data-mft=fajr]","06:31"); pg.dispatch_event("[data-mft=fajr]","change"); ok(all("06:31" not in c[0] and "6:31" not in c[0] for c in calls) and "6:31" not in w,"the user's own times are not sent anywhere")
    if SHOT: pg.screenshot(path=SHOT+"_join.png")
    close(); M["t"]=month(); fresh(); tap("f"); ok(pg.locator("#mbBox [data-mbadd]").count()==1,"not on Masjidbox: offer to add it there")
    if SHOT: pg.screenshot(path=SHOT+"_nf.png")
    M["m"]="down"; pg.click("#mbBox [data-mbadd]"); pg.wait_for_timeout(500); ok("didn’t open" in pg.inner_text("#mbBox") and "masjidbox" not in pg.inner_text("#csSheet").lower() and "＋ Jamāʿat times" in card("d") and pg.locator(".mbt").count()==0,"if that fails: said plainly, and the old button text returns"); close(); M["m"]="ok"
    fresh(); M["t"]=month(us="unknown",st="stale"); t=tap("d"); ok("not up to date" in t and "not confirmed" in t,"stale / unconfirmed is said"); close(); M["t"]=month()
    seen=lambda:"masjidbox" in pg.evaluate("document.getElementById('toolView').innerText+[...document.querySelectorAll('#toolView details>:not(summary)')].filter(e=>![...e.querySelectorAll('[data-mbx]')].every(x=>x.hidden)).map(e=>e.textContent).join()+(document.getElementById('csSheet')||{innerText:''}).innerText").lower()
    fresh(); ok(seen() and checks,"it answers the check: Masjidbox is on the page"); tap("d"); close(); saved=pg.evaluate("localStorage.getItem('mf-mb')"); ok("Masjidbox" in card("d"),"(times saved for the next checks)")
    for m in ("down","500","403","429","junk"):
        M["m"]=m; pg.evaluate("s=>localStorage.setItem('mf-mb',s)",saved); pg.reload(); pg.wait_for_selector("[data-mf=f]"); pg.wait_for_timeout(500); calls.clear()
        ok(not seen() and pg.locator("[data-mf]").count()==n0 and pg.locator("[data-mbadd]").count()==0 and "Suggest a missing masjid" in pg.inner_text("[data-mfnew]"),f"check fails ({m}): nothing about Masjidbox, the page is as before")
        if SHOT and m=="down": pg.screenshot(path=SHOT+"_down.png",full_page=True)
        t=tap("d"); ok(t=="" and not seen() and not calls and pg.locator("[data-mft]").count()==6,f"check fails ({m}): the times sheet has only the user's notes, no more calls")
        pg.fill("[data-mft=fajr]","06:30"); pg.dispatch_event("[data-mft=fajr]","change"); ok("d" in json.loads(pg.evaluate("localStorage.getItem('mf-jam')||'{}'")),f"check fails ({m}): a note is saved"); close(); pg.evaluate("localStorage.removeItem('mf-jam')")
        M["m"]="ok"
    M["m"]="ok"; pg.reload(); pg.wait_for_selector("[data-mf=f]"); pg.wait_for_timeout(500); ok("Prayer times provided by Masjidbox" in card("d"),"back again: the saved times return")
    M["m"]="500"; t=tap("a"); ok(t=="" and not seen() and pg.locator("[data-mft]").count()==6,"it fails after the check: everything about it goes, the sheet stays open"); close()
    M["m"]="ok"; k=len(checks); pg.evaluate("location.hash='#home'"); pg.wait_for_timeout(200); pg.evaluate("location.hash='#mosque-finder'"); pg.wait_for_selector("[data-mf=f]"); pg.wait_for_timeout(300); ok(len(checks)==k and not seen(),"not asked again within a minute")
    pg.clock.run_for(61000); pg.evaluate("location.hash='#home'"); pg.wait_for_timeout(200); pg.evaluate("location.hash='#mosque-finder'"); pg.wait_for_selector("[data-mf=f]"); pg.wait_for_timeout(500); ok(len(checks)==k+1 and seen(),"after a minute it is checked again and comes back")
    ctx.set_offline(True); pg.wait_for_timeout(300); ok(not seen() and pg.locator("[data-mf]").count()==n0,"phone offline: hidden too, the list stays"); ctx.set_offline(False); pg.wait_for_timeout(600); ok(seen(),"…and back online it returns")
    M["m"]="hang"; pg.reload(); pg.wait_for_selector("[data-mf=f]"); pg.wait_for_timeout(300); ok(not seen(),"while the check is waiting nothing is shown"); pg.clock.run_for(9500); pg.wait_for_timeout(300); ok(not seen(),"no answer in 9 s: stays hidden")
    for r in held:
        try: r.abort()
        except Exception: pass
    M["m"]="ok"; pg.evaluate("s=>localStorage.setItem('mf-mb',s)",saved); fresh(); tap("d"); close(); pg.evaluate("(()=>{const J=JSON.parse(localStorage.getItem('mf-mb'));J.d.at-=2*864e5;localStorage.setItem('mf-mb',JSON.stringify(J))})()"); M["m"]="404x"; pg.reload(); pg.wait_for_selector("[data-mf=f]"); pg.wait_for_timeout(700)
    ok("d" not in ls() and "Masjidbox" not in card("d") and seen(),"one masjid removed from Masjidbox (404): only its times are deleted"); M["m"]="ok"
    pg.evaluate("localStorage.setItem('mf-mb',JSON.stringify({d:5,a:{id:1},b:null}))"); pg.reload(); pg.wait_for_selector("[data-mf=f]"); pg.wait_for_timeout(300); ok(pg.locator("[data-mf]").count()==n0,"broken saved data does not break the page")
    fresh(); M["m"]="ok"; ok(pg.locator("[data-mbadd]").count()==1 and pg.locator("[data-mfnew]").count()==1,"Add your mosque on Masjidbox first, our own Suggest form kept")
    with ctx.expect_page() as w: pg.click("[data-mbadd]")
    w.value.wait_for_url("**/hub/suggest?ref=abc"); ok(True,"Add your mosque opens their link in a new tab"); w.value.close()
    M["m"]="down"; pg.click("[data-mbadd]"); pg.wait_for_timeout(500); ok("didn’t open" in pg.inner_text("#mfAddM") and not seen() and len(ctx.pages)==1,"…if it can't, the tab closes and the Masjidbox part goes")
    pg.click("[data-mfnew]"); ok(pg.is_visible("#mfsN"),"Suggest form opens"); close()
    if SHOT: pg.screenshot(path=SHOT+"_end.png",full_page=True)
    print("pageerrors",errs); b.close()
