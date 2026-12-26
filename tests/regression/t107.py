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
 await put('hsearch-v1','https://huggingface.co/Xenova/multilingual-e5-small/resolve/x/onnx/model_quantized.onnx',4*1048576-1024);
 await put('hsearch-v1','https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/ort-wasm-simd-threaded.wasm',1024);
 await put('data-v1','/data/hadith-emb/20261219k/ar.bin',1048576);
 await put('data-v1','/data/quran-emb/20261221c/ar.bin',1048576);
 await put('data-v1','/data/surahs/1.json',2048);
 await put('hadith-v1','https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-bukhari/sections/1.min.json',5000);
 await put('hadith-v1','https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/eng-bukhari/sections/1.min.json',5000);
 await put('hadith-v1','https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/urd-bukhari/sections/1.min.json',5000);
 await put('adhan-v1','/__adhan/cur',300000);
 await put('runtime-v1','https://fonts.example/x.woff2',4000)}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); ctx=b.new_context(viewport={"width":390,"height":844},service_workers="block",accept_downloads=True)
    pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(U+"#home"); pg.wait_for_selector("a[data-hs=storage]")
    ok(pg.is_visible("a[data-hs=storage]") and "Storage & data" in pg.inner_text("a[data-hs=storage]"),"home shows the 🗄️ Storage & data banner")
    pg.evaluate("localStorage.setItem('bookmarks',JSON.stringify([{s:1,a:1},{s:2,a:255}]));localStorage.setItem('hss-hist',JSON.stringify(['x','y','z']));localStorage.setItem('qss-hist',JSON.stringify(['q']));localStorage.setItem('chk-q','\"std\"')")
    pg.evaluate(SEED)
    pg.click("a[data-hs=storage]"); pg.wait_for_selector("[data-stg='chk'] .stsz"); pg.evaluate("document.querySelectorAll('.stg').forEach(d=>d.open=true)"); pg.wait_for_timeout(100)   # the groups are cards that open; what was opened stays open
    ok(pg.evaluate("location.hash")=="#storage" and "Storage & data" in pg.inner_text("#toolView h1"),"banner opens the Storage & data page")
    sz=lambda g:pg.inner_text(f"[data-stg='{g}'] .stsz")
    ok(sz("chk")=="5.0 MB","checker: model + engine measured ("+sz("chk")+")")
    ok("not saved" in pg.inner_text("[data-stg='chk'] .stparts") and "3.0 MB" in pg.inner_text("[data-stg='chk'] .stparts"),"checker parts listed (standard saved, high-accuracy not saved)")
    ok(sz("voice")=="1.0 MB" and sz("ort")=="1.0 MB" and sz("hss")=="6.0 MB","voice, shared runtime and smart search measured")
    ok(sz("adhan")=="293 KB" and sz("hadith")!="Not saved" and sz("quran")!="Not saved" and sz("other")!="Not saved","adhan, hadith, Quran and other files measured")
    ok("✓ Saved on this phone" in pg.inner_text("[data-stg='chk']"),"checker shows ✓ saved (standard model + engine)")
    ok(pg.query_selector("[data-stg='hss'] [data-stdl]") is None and "✓" in pg.inner_text("[data-stg='hss']"),"smart search shows ✓ saved")
    ok(pg.query_selector("[data-stg='voice'] [data-stdl]") is not None,"voice offers ⤓ Download (pronunciation files missing)")
    pg.evaluate("document.getElementById('stKind').open=true"); ok("2 items" in pg.inner_text("#stMine") and "3 items" in pg.inner_text("#stMine"),"your data: bookmark and history counts"); pg.evaluate("document.getElementById('stKind').open=false")
    mq=pg.inner_text("[data-stg='mosque']"); ok("Choose your place" in mq and pg.query_selector("[data-stg='mosque'] [data-stdl]") is None,"masjid list: no place chosen → a note, nothing to download")
    # rules every download group must follow — present AND future groups (owner's rule 2026-12-21, see the comment above ST_DL)
    for G in pg.evaluate("stTest.groups()"):
        if G["keep"]: continue
        ok(G["dl"],f"group “{G['id']}”: has a ⤓ Download (dl) that brings back what ✕ / 🗑 deletes")
        ok(G["all"] in (True,False,0,1,"fn"),f"group “{G['id']}”: says whether ⤓ Download everything includes it (all = {G['all']})")
        bad=[k for k,m in zip(G["parts"],G["okMissing"]) if m is not False and k not in G["opt"]]
        ok(not bad,f"group “{G['id']}”: a missing part turns ✓ off (so Download shows), unless listed as an option in opt {bad}")
    pg.click("#stAllB"); pg.wait_for_function("document.getElementById('stAllMsg').textContent.includes('✓')")
    m=pg.inner_text("#stAllMsg"); n=pg.inner_text("#stAll .sttab")
    ok("Everything a browser tab can save is saved" in m and "Not saved here: Hadith for offline (Arabic, English and Urdu)" in m and "Install the app" in m,"⤓ Download everything in a browser tab: says what it could NOT save and to install the app ("+m[:120]+")")
    ok("does not save the hadith" in n and "To install" in n,"browser tab: the panel says up front that hadith / Qurʾān text need the installed app, with how to install")
    ok("Only the installed app can save this" in pg.inner_text("[data-stg='hadith']") and "To install" in pg.inner_text("[data-stg='hadith']"),"hadith card in a browser tab: same note and how to install")
    ok("Used" in pg.inner_text("#stUse") or " used" in pg.inner_text("#stUse"),"usage summary shown")
    # delete one part
    pg.click("[data-stx='chk:py']"); pg.wait_for_selector("#csSheet.ask"); ok("download again" in pg.inner_text("#csSheet"),"deleting a part asks first")
    pg.click("#csSheet [data-ok]"); pg.wait_for_function("document.querySelector(\"[data-stg='chk'] .stmsg\").textContent.includes('Deleted')")
    ok(sz("chk")=="3.0 MB" and pg.evaluate("caches.open('tajweed-v1').then(c=>c.match('https://local/wheel:xmltodict@1.0.6')).then(r=>!r)"),"✕ deleted only the Python engine")
    ok(pg.query_selector("[data-stg='chk'] [data-stdl]") is not None,"…and the checker now offers ⤓ Download again")
    pg.evaluate("document.getElementById('stKind').open=true"); ok("Hadith search history" in pg.inner_text("#stMine") and "Qurʾān search history" in pg.inner_text("#stMine"),"your data: hadith and Qurʾān search history listed apart"); pg.evaluate("document.getElementById('stKind').open=false")
    pg.click("[data-stx='hss:qix']"); pg.click("#csSheet [data-ok]"); pg.wait_for_function("document.querySelector(\"[data-stg='hss'] .stmsg\").textContent.includes('Deleted')")
    ok(sz("hss")=="5.0 MB" and pg.query_selector("[data-stg='hss'] [data-stdl]") is not None,"✕ Qurʾān search index deleted alone → smart search offers ⤓ Download again")
    # delete a whole group
    pg.click("[data-stdel='hss']"); pg.click("#csSheet [data-ok]"); pg.wait_for_function("document.querySelector(\"[data-stg='hss'] .stsz\").textContent==='Not saved'")
    ok(sz("hss")=="Not saved" and pg.evaluate("caches.open('data-v1').then(c=>c.match('/data/hadith-emb/20261219k/ar.bin')).then(r=>!r)"),"🗑 Delete all removed the smart-search model and its index")
    ok(sz("voice")=="1.0 MB" and sz("ort")=="1.0 MB","other downloads untouched")
    # hadith: Arabic / English / Urdu listed and deleted apart; Download everything saves all three
    for vw in (390,320):
        pg.set_viewport_size({"width":vw,"height":844}); pg.wait_for_timeout(200)
        o=pg.evaluate("[...document.querySelectorAll('.stg button,.stg .stparts span')].filter(e=>{const r=e.getBoundingClientRect(),c=e.closest('.stg').getBoundingClientRect();return r.width&&(r.right>c.right-4||e.tagName==='BUTTON'&&(r.height>56||e.scrollWidth>e.clientWidth+2))}).map(e=>e.textContent.slice(0,30))"); ok(not o,f"cards at {vw} px: nothing over the edge, no squeezed button {o[:3]}")
    pg.set_viewport_size({"width":390,"height":844})
    hp=pg.inner_text("[data-stg='hadith'] .stparts")
    ok("Arabic" in hp and "English" in hp and "Urdu" in hp and pg.query_selector("[data-stx='hadith:ur']") is not None,"saved hadith: Arabic, English and Urdu listed, each with ✕")
    pg.evaluate("localStorage.setItem('hadith-off',JSON.stringify({ur:true,rev:'x'}))")
    pg.click("[data-stx='hadith:ur']"); pg.click("#csSheet [data-ok]"); pg.wait_for_function("document.querySelector(\"[data-stg='hadith'] .stmsg\").textContent.includes('Deleted')")
    ok(pg.evaluate("caches.open('hadith-v1').then(c=>c.keys()).then(k=>k.map(r=>r.url).join(' '))").count("-bukhari")==2 and pg.evaluate("stTest.offl().ur")==False,"✕ Urdu deleted only the Urdu files, and Urdu is no longer chosen for offline")
    pg.evaluate("window._mm=matchMedia;window.matchMedia=q=>/standalone/.test(q)?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){}}:window._mm(q)")   # act as the installed app
    pg.evaluate("stTest.stubDl()"); pg.click("#stAllB"); pg.wait_for_selector("#csSheet.ask"); a=pg.inner_text("#csSheet")
    ok("Smart search" in a and "Recitation checker" in a and "Arabic, English and Urdu" in a and "Natural Arabic voice" not in a and "Adhan" not in a,"⤓ Download everything lists what is missing (checker engine, smart search), not the optional voice / adhan")
    pg.click("#csSheet [data-ok]"); pg.wait_for_function("document.getElementById('stAllMsg').textContent.startsWith('Done')")
    ok(pg.evaluate("stCalls.includes('chk')&&stCalls.includes('hss')&&stCalls.includes('hadith:all')&&!stCalls.includes('voice')"),"…and downloads them one after another, hadith in Arabic, English and Urdu "+str(pg.evaluate("stCalls")))
    pg.evaluate("window.matchMedia=window._mm")
    pg.evaluate("localStorage.setItem('nt-cfg',JSON.stringify({snd:'w:aaqib'}));localStorage.setItem('nt-snd',JSON.stringify({id:'w:aaqib'}));localStorage.setItem('tts-voice-ar','\"piper\"');localStorage.setItem('chk-q','\"high\"')")
    pg.click("[data-stdel='voice']"); pg.click("#csSheet [data-ok]"); pg.wait_for_function("document.querySelector(\"[data-stg='voice'] .stmsg\").textContent.includes('Deleted')")
    ok(pg.evaluate("localStorage.getItem('tts-voice-ar')")=='""',"deleting the natural voice sets the voice back to the phone's")
    pg.click("[data-stx='chk:std']"); pg.click("#csSheet [data-ok]"); pg.wait_for_function("document.querySelector(\"[data-stg='chk'] .stmsg\").textContent.includes('Deleted')")
    ok(pg.evaluate("localStorage.getItem('chk-q')")=='"high"',"deleting the standard model leaves the high-accuracy choice")
    pg.click("[data-stdel='adhan']"); pg.click("#csSheet [data-ok]"); pg.wait_for_function("document.querySelector(\"[data-stg='adhan'] .stsz\").textContent==='Not saved'")
    ok(pg.evaluate("JSON.parse(localStorage.getItem('nt-cfg')).snd")=="" and pg.evaluate("localStorage.getItem('nt-snd')")=="null","adhan deleted → reminder sound back to “Off — notification only”")
    ok(pg.query_selector("[data-stg='app'] [data-stdel]") is None,"the app itself has no delete button")
    # your data: delete one kind (reloads)
    pg.evaluate("document.getElementById('stKind').open=true"); pg.click("[data-stmx='hss']"); pg.click("#csSheet [data-ok]"); pg.wait_for_selector("#toolView [role=status]")
    ok("Deleted: Hadith search history" in pg.inner_text("#toolView") and pg.evaluate("localStorage.getItem('hss-hist')") is None and pg.evaluate("localStorage.getItem('qss-hist')") is not None and pg.evaluate("localStorage.getItem('bookmarks')") is not None,"deleting search history keeps the bookmarks")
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
    pg.set_input_files("#bkFile","/tmp/bk107.json"); pg.click("#bkGo"); pg.wait_for_timeout(2500); pg.wait_for_selector("#stDl .stg")
    cols=pg.evaluate("JSON.parse(localStorage.getItem('collections'))")
    ok(cols and cols[0]["name"]=="Night" and len(cols[0].get("items",[]))==2 and cols[0]["items"][1].get("g")==1,"import keeps a collection's items and groups")
    ok(len(pg.evaluate("JSON.parse(localStorage.getItem('bookmarks'))"))==3,"import merges bookmarks")
    # home backup still works
    pg.goto(U+"#home"); pg.click("#backup>summary"); pg.wait_for_selector("#bkCopy")
    ctx.grant_permissions(["clipboard-read","clipboard-write"]); pg.click("#bkCopy"); pg.wait_for_timeout(300)
    ok("Copied" in pg.inner_text("#bkMsg"),"home backup panel still works")
    # reset
    pg.goto(U+"#storage"); pg.wait_for_selector("#stReset"); pg.click("#stReset"); pg.wait_for_selector("#csSheet.ask")
    ok("everything" in pg.inner_text("#csSheet"),"reset asks first")
    pg.click("#csSheet [data-ok]"); pg.wait_for_timeout(2500); pg.wait_for_selector("a[data-hs=storage]")
    left=pg.evaluate("caches.keys()"); ls=pg.evaluate("Object.keys(localStorage)")
    ok(pg.evaluate("location.hash")=="#home" and not [k for k in left if k!="nt-v1"] and "bookmarks" not in ls and "collections" not in ls,"reset cleared data and downloads and opened home ("+str(left)+" "+str(ls)[:80]+")")
    ok(not errs,"no page errors "+str(errs[:3]))
    b.close()
