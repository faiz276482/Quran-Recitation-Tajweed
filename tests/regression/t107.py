from playwright.sync_api import sync_playwright
import os, re, json
EXE=os.environ.get("CHROME_EXE") or None
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
U="http://localhost:8099/"
# 🗄️ Storage & data page (#storage): home banner, sizes of downloads (fake cache entries, no network), delete one part / a whole
# group, delete one kind of your data, the shared Backup panel (home + storage page), collections import keeps items, full reset.
SEED="""async()=>{const put=async(c,u,n)=>{const x=await caches.open(c);await x.put(u,new Response(new Uint8Array(n)))};
 await put('tajweed-v1','https://huggingface.co/HisnLabs/tajweed-v2/resolve/main/onnx/model-int8.onnx',3*1048576);
 await put('tajweed-v1','https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.asm.wasm',2*1048576);
 await put('tajweed-v1','https://local/wheel:xmltodict@1.0.6',100);
 await put('tajweed-v1','https://huggingface.co/rhasspy/piper-voices/resolve/main/ar/ar_JO/kareem/medium/ar_JO-kareem-medium.onnx',1048576);
 await put('tajweed-v1','https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/ort-wasm-simd.wasm',1048576);
 await put('hsearch-v1','https://huggingface.co/Xenova/multilingual-e5-small/resolve/x/onnx/model_quantized.onnx',4*1048576);
 await put('data-v1','/data/hadith-emb/20261219k/ar.bin',1048576);
 await put('data-v1','/data/surahs/1.json',2048);
 await put('hadith-v1','https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-bukhari/sections/1.min.json',5000);
 await put('adhan-v1','/__adhan/cur',300000);
 await put('runtime-v1','https://fonts.example/x.woff2',4000)}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); ctx=b.new_context(viewport={"width":390,"height":844},service_workers="block",accept_downloads=True)
    pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(U+"#home"); pg.wait_for_selector("a.stbn[href='#storage']")
    ok(pg.is_visible("a.stbn") and "Storage & data" in pg.inner_text("a.stbn"),"home shows the 🗄️ Storage & data banner")
    pg.evaluate("localStorage.setItem('bookmarks',JSON.stringify([{s:1,a:1},{s:2,a:255}]));localStorage.setItem('hss-hist',JSON.stringify(['x','y','z']));localStorage.setItem('chk-q','\"std\"')")
    pg.evaluate(SEED)
    pg.click("a.stbn"); pg.wait_for_selector("[data-stg='chk'] .stsz")
    ok(pg.evaluate("location.hash")=="#storage" and "Storage & data" in pg.inner_text("#toolView h1"),"banner opens the Storage & data page")
    sz=lambda g:pg.inner_text(f"[data-stg='{g}'] .stsz")
    ok(sz("chk")=="5.0 MB","checker: model + engine measured ("+sz("chk")+")")
    ok("not saved" in pg.inner_text("[data-stg='chk'] .stparts") and "3.0 MB" in pg.inner_text("[data-stg='chk'] .stparts"),"checker parts listed (standard saved, high-accuracy not saved)")
    ok(sz("voice")=="1.0 MB" and sz("ort")=="1.0 MB" and sz("hss")=="5.0 MB","voice, shared runtime and smart search measured")
    ok(sz("adhan")=="293 KB" and sz("hadith")!="—" and sz("quran")!="—" and sz("other")!="—","adhan, hadith, Quran and other files measured")
    ok("✓ Saved on this phone" in pg.inner_text("[data-stg='chk']"),"checker shows ✓ saved (standard model + engine)")
    ok(pg.query_selector("[data-stg='hss'] [data-stdl]") is None and "✓" in pg.inner_text("[data-stg='hss']"),"smart search shows ✓ saved")
    ok(pg.query_selector("[data-stg='voice'] [data-stdl]") is not None,"voice offers ⤓ Download (pronunciation files missing)")
    ok("2 items" in pg.inner_text("#stMine") and "3 items" in pg.inner_text("#stMine"),"your data: bookmark and history counts")
    ok("Used" in pg.inner_text("#stUse") or "used on this phone" in pg.inner_text("#stUse"),"usage summary shown")
    # delete one part
    pg.click("[data-stx='chk:py']"); pg.wait_for_selector("#csSheet.ask"); ok("download again" in pg.inner_text("#csSheet"),"deleting a part asks first")
    pg.click("#csSheet [data-ok]"); pg.wait_for_function("document.querySelector(\"[data-stg='chk'] .stmsg\").textContent.includes('Deleted')")
    ok(sz("chk")=="3.0 MB" and pg.evaluate("caches.open('tajweed-v1').then(c=>c.match('https://local/wheel:xmltodict@1.0.6')).then(r=>!r)"),"✕ deleted only the Python engine")
    ok(pg.query_selector("[data-stg='chk'] [data-stdl]") is not None,"…and the checker now offers ⤓ Download again")
    # delete a whole group
    pg.click("[data-stdel='hss']"); pg.click("#csSheet [data-ok]"); pg.wait_for_function("document.querySelector(\"[data-stg='hss'] .stmsg\").textContent.includes('Deleted')")
    ok(sz("hss")=="—" and pg.evaluate("caches.open('data-v1').then(c=>c.match('/data/hadith-emb/20261219k/ar.bin')).then(r=>!r)"),"🗑 Delete all removed the smart-search model and its index")
    ok(sz("voice")=="1.0 MB" and sz("ort")=="1.0 MB","other downloads untouched")
    pg.evaluate("localStorage.setItem('nt-cfg',JSON.stringify({snd:'w:aaqib'}));localStorage.setItem('nt-snd',JSON.stringify({id:'w:aaqib'}));localStorage.setItem('tts-voice-ar','\"piper\"');localStorage.setItem('chk-q','\"high\"')")
    pg.click("[data-stdel='voice']"); pg.click("#csSheet [data-ok]"); pg.wait_for_function("document.querySelector(\"[data-stg='voice'] .stmsg\").textContent.includes('Deleted')")
    ok(pg.evaluate("localStorage.getItem('tts-voice-ar')")=='""',"deleting the natural voice sets the voice back to the phone's")
    pg.click("[data-stx='chk:std']"); pg.click("#csSheet [data-ok]"); pg.wait_for_function("document.querySelector(\"[data-stg='chk'] .stmsg\").textContent.includes('Deleted')")
    ok(pg.evaluate("localStorage.getItem('chk-q')")=='"high"',"deleting the standard model leaves the high-accuracy choice")
    pg.click("[data-stdel='adhan']"); pg.click("#csSheet [data-ok]"); pg.wait_for_function("document.querySelector(\"[data-stg='adhan'] .stsz\").textContent==='—'")
    ok(pg.evaluate("JSON.parse(localStorage.getItem('nt-cfg')).snd")=="" and pg.evaluate("localStorage.getItem('nt-snd')")=="null","adhan deleted → reminder sound back to “Off — notification only”")
    ok(pg.query_selector("[data-stg='app'] [data-stdel]") is None,"the app itself has no delete button")
    # your data: delete one kind (reloads)
    pg.click("[data-stmx='hss']"); pg.click("#csSheet [data-ok]"); pg.wait_for_selector("#toolView [role=status]")
    ok("Deleted: Smart search history" in pg.inner_text("#toolView") and pg.evaluate("localStorage.getItem('hss-hist')") is None and pg.evaluate("localStorage.getItem('bookmarks')") is not None,"deleting search history keeps the bookmarks")
    # backup on the storage page
    ok("2 āyah bookmarks" in pg.inner_text("#stBk .bkinfo"),"storage page backup panel shows what is saved")
    with pg.expect_download() as d: pg.click("#stBk [data-bk=export]")
    data=json.load(open(d.value.path(),encoding="utf-8"))
    ok(data["app"]=="tajweed-reader" and "bookmarks" in data["data"] and "Saved" in pg.inner_text("#stBk .bkmsg"),"⤓ Export from the storage page (message in that panel)")
    # import keeps collection items (and groups)
    col=[{"id":"c1","name":"Night","s":[],"items":[{"u":"u1","s":67,"r":1},{"u":"g1","g":1,"name":"Short","r":2,"items":[{"u":"u2","s":112,"r":1}]}]}]
    bk={"app":"tajweed-reader","version":1,"data":{"collections":json.dumps(col),"bookmarks":json.dumps([{"s":3,"a":7}])}}
    open("/tmp/bk107.json","w").write(json.dumps(bk))
    pg.click("#stBk [data-bk=import]") if False else None
    pg.set_input_files("#bkFile","/tmp/bk107.json"); pg.wait_for_timeout(2500); pg.wait_for_selector("#stDl .stg")
    cols=pg.evaluate("JSON.parse(localStorage.getItem('collections'))")
    ok(cols and cols[0]["name"]=="Night" and len(cols[0].get("items",[]))==2 and cols[0]["items"][1].get("g")==1,"import keeps a collection's items and groups")
    ok(len(pg.evaluate("JSON.parse(localStorage.getItem('bookmarks'))"))==3,"import merges bookmarks")
    # home backup still works
    pg.goto(U+"#home"); pg.wait_for_selector("#bkCopy")
    ctx.grant_permissions(["clipboard-read","clipboard-write"]); pg.click("#bkCopy"); pg.wait_for_timeout(300)
    ok("Copied" in pg.inner_text("#bkMsg"),"home backup panel still works")
    # 🚫 don't keep downloads
    pg.goto(U+"#storage"); pg.wait_for_selector("#stNcC"); pg.evaluate(SEED); pg.goto(U+"#home"); pg.goto(U+"#storage"); pg.wait_for_selector("[data-stg='chk'] .stsz")
    pg.evaluate("localStorage.setItem('chk-q','\"high\"');localStorage.setItem('tts-voice-ar','\"piper\"')")
    pg.click("#stNcC"); pg.wait_for_selector("#csSheet.ask"); ok(not pg.is_checked("#stNcC") and "bookmarks" in pg.inner_text("#csSheet"),"turning off saving asks first (and says bookmarks stay)")
    pg.click("#csSheet [data-ok]"); pg.wait_for_selector("#stNc [role=status]"); pg.wait_for_timeout(800)
    left=sorted(pg.evaluate("caches.keys()"))
    ok(left==["adhan-v1","cfg-v1"] and pg.evaluate("caches.open('cfg-v1').then(c=>c.match('/__nocache')).then(r=>!!r)") and pg.is_checked("#stNcC"),"switch on: saved files deleted, adhan kept, marker set "+str(left))
    ok(pg.evaluate("localStorage.getItem('chk-q')")=='"std"' and pg.evaluate("localStorage.getItem('tts-voice-ar')")=='""',"switch on: checker back to Standard, voice back to the phone's")
    ok(pg.query_selector("[data-stdl]") is None and "On: nothing new is saved" in pg.inner_text("#stNc"),"no ⤓ Download buttons while saving is off")
    pg.uncheck("#stNcC"); pg.wait_for_selector("#stNc [role=status]")
    ok(not pg.evaluate("caches.open('cfg-v1').then(c=>c.match('/__nocache')).then(r=>!!r)") and pg.evaluate("localStorage.getItem('st-nocache')")=="false","switch off: marker removed")
    # reset
    pg.goto(U+"#storage"); pg.wait_for_selector("#stReset"); pg.click("#stReset"); pg.wait_for_selector("#csSheet.ask")
    ok("everything" in pg.inner_text("#csSheet"),"reset asks first")
    pg.click("#csSheet [data-ok]"); pg.wait_for_timeout(2500); pg.wait_for_selector("a.stbn")
    left=pg.evaluate("caches.keys()"); ls=pg.evaluate("Object.keys(localStorage)")
    ok(pg.evaluate("location.hash")=="#home" and not [k for k in left if k!="nt-v1"] and "bookmarks" not in ls and "collections" not in ls,"reset cleared data and downloads and opened home ("+str(left)+" "+str(ls)[:80]+")")
    ok(not errs,"no page errors "+str(errs[:3]))
    # with the service worker: no-cache mode keeps nothing new
    c2=b.new_context(viewport={"width":390,"height":844}); p2=c2.new_page(); e2=[]; p2.on("pageerror",lambda e:e2.append(str(e)))
    p2.goto(U+"#storage"); p2.wait_for_function("navigator.serviceWorker.controller",timeout=30000)
    p2.click("#stNcC"); p2.click("#csSheet [data-ok]"); p2.wait_for_selector("#stNc [role=status]")
    p2.goto(U+"#surah-2"); p2.wait_for_timeout(2500); p2.reload(); p2.wait_for_timeout(1500)
    ks=sorted(p2.evaluate("caches.keys()")); dv=p2.evaluate("caches.has('data-v1')")
    ok(not dv and not [k for k in ks if k.startswith("shell-")],"service worker keeps nothing while saving is off "+str(ks))
    p2.goto(U+"#storage"); p2.wait_for_selector("#stNcC"); p2.uncheck("#stNcC"); p2.wait_for_selector("#stNc [role=status]")
    p2.goto(U+"#surah-3"); p2.wait_for_timeout(2500)
    ok(p2.evaluate("caches.open('data-v1').then(c=>c.keys()).then(k=>k.length>0)"),"…and saves again once switched back")
    ok(not e2,"no page errors (service worker run) "+str(e2[:3]))
    b.close()
