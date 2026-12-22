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
    b=p.chromium.launch(executable_path=EXE); errs=[]; calls=[]; held=[]; M={"m":"ok","t":month()}
    ctx=b.new_context(viewport={"width":390,"height":844},service_workers="block",timezone_id="Europe/London",locale="en-GB")
    ctx.route("**/data/mosques/**",lambda r:r.fulfill(content_type="application/json",body=json.dumps(IX if r.request.url.endswith("index.json") else A)))
    H={"access-control-allow-origin":"*","access-control-allow-headers":"authorization","access-control-expose-headers":"retry-after"}
    def hub(r):
        u=r.request.url
        if r.request.method=="OPTIONS": return r.fulfill(status=204,headers=H)
        calls.append((u,r.request.headers.get("authorization","")))
        m=M["m"]
        if m=="down": return r.abort()
        if m=="hang": held.append(r); return
        if m=="junk": return r.fulfill(headers=H,content_type="application/json",body="<html>")
        if m=="odd": return r.fulfill(headers=H,content_type="application/json",body='{"data":[{"id":1},null,{"id":"x","location":{}}],"source":null}')
        if m in("500","403","404","429"): return r.fulfill(status=int(m),headers=dict(H,**{"retry-after":"120"}),body="{}")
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
    def fresh(): pg.evaluate("localStorage.removeItem('mf-mb');localStorage.removeItem('mf-jam')"); pg.reload(); pg.wait_for_selector("[data-mf=f]"); calls.clear()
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
    fresh(); M["t"]=month(us="unknown",st="stale"); t=tap("d"); ok("not up to date" in t and "not confirmed" in t,"stale / unconfirmed is said"); close(); M["t"]=month()
    for m in ("down","500","403","junk","odd","429"):
        fresh(); M["m"]=m; t=tap("d"); good=("Couldn’t check Masjidbox" in t) or (m=="odd" and "not found" in t)
        ok(good and pg.locator("[data-mft]").count()==6 and pg.locator("[data-mf]").count()==n0,f"API {m}: a calm line, the notes form and the list still work")
        pg.fill("[data-mft=fajr]","06:30"); pg.dispatch_event("[data-mft=fajr]","change"); ok("d" in json.loads(pg.evaluate("localStorage.getItem('mf-jam')||'{}'")),f"API {m}: a note is saved")
        if m=="429": k=len(calls); pg.click("#mbTry"); pg.wait_for_timeout(300); ok(len(calls)==k,"over the limit: no more calls until retry-after")
        if m=="down": M["m"]="ok"; pg.click("#mbTry"); pg.wait_for_timeout(600); ok("Prayer times provided" in pg.inner_text("#mbBox"),"Try again works once it is back")
        close()
    fresh(); M["m"]="hang"; pg.click("[data-mfe=d]"); pg.wait_for_timeout(200); ok("Looking for this masjid" in pg.inner_text("#mbBox"),"waiting line"); pg.clock.run_for(9500); pg.wait_for_timeout(300); ok("Couldn’t check Masjidbox" in pg.inner_text("#mbBox"),"no answer in 9 s: gives up"); close()
    for r in held:
        try: r.abort()
        except Exception: pass
    fresh(); M["m"]="ok"; tap("d"); close(); M["m"]="down"; pg.evaluate("(()=>{const J=JSON.parse(localStorage.getItem('mf-mb'));J.d.at-=2*864e5;localStorage.setItem('mf-mb',JSON.stringify(J))})()"); pg.reload(); pg.wait_for_selector("[data-mf=f]"); pg.wait_for_timeout(500)
    ok("Prayer times provided by Masjidbox" in card("d"),"daily refresh fails: the saved times stay"); M["m"]="404"; pg.reload(); pg.wait_for_selector("[data-mf=f]"); pg.wait_for_timeout(600); ok("d" not in ls() and "Masjidbox" not in card("d"),"removed from Masjidbox (404): its times are deleted here too")
    pg.evaluate("localStorage.setItem('mf-mb',JSON.stringify({d:5,a:{id:1},b:null}))"); pg.reload(); pg.wait_for_selector("[data-mf=f]"); pg.wait_for_timeout(300); ok(pg.locator("[data-mf]").count()==n0,"broken saved data does not break the page")
    fresh(); M["m"]="ok"; ok(pg.locator("[data-mbadd]").count()==1 and pg.locator("[data-mfnew]").count()==1,"Add your mosque on Masjidbox first, our own Suggest form kept")
    with ctx.expect_page() as w: pg.click("[data-mbadd]")
    w.value.wait_for_url("**/hub/suggest?ref=abc"); ok(True,"Add your mosque opens their link in a new tab"); w.value.close()
    M["m"]="down"; pg.click("[data-mbadd]"); pg.wait_for_timeout(500); ok("Couldn’t open Masjidbox" in pg.inner_text("#mbAddM") and len(ctx.pages)==1,"…and says so when it can't")
    pg.click("[data-mfnew]"); ok(pg.is_visible("#mfsN"),"Suggest form opens"); close()
    if SHOT: pg.screenshot(path=SHOT+"_end.png",full_page=True)
    print("pageerrors",errs); b.close()
