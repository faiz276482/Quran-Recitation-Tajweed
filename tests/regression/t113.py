from playwright.sync_api import sync_playwright
import os, re, json, urllib.request
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
U="http://localhost:8099/"
# ✨ Find an āyah by its meaning (#quran-search): the hadith search's worker and model with the Qurʾān index
# (/data/quran-emb/<QSS_V>/). Downloads the search model from Hugging Face the first time, so it needs internet.
# Checks: link on the Quran list, English / Roman Urdu / Arabic searches, āyah cards (Arabic from the app's data, both
# translations, ▶ Listen, āyāt before / after, Open in reader), sūrah filter, history, ■ Stop, and that the hadith
# search still works in the same worker afterwards.
def run(pg,q,sur=""):
    pg.fill("#qssQ",q); pg.select_option("#qssB",sur); pg.click("#qssGo")
    pg.wait_for_function("document.querySelector('#qssR .hssk') || /failed|offline|Nothing/i.test(document.querySelector('#qssSt').textContent)",timeout=900000)
    pg.wait_for_timeout(300)
    return pg.evaluate("[...document.querySelectorAll('#qssR .qsc')].map(c=>c.dataset.s+':'+c.dataset.a)")
MK=re.compile("[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); ctx=b.new_context(viewport={"width":390,"height":844},service_workers="block"); pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.add_init_script("HTMLMediaElement.prototype.play=function(){return Promise.resolve()}")
    pg.goto(U+"#quran"); pg.wait_for_selector(".qsslink a[href='#quran-search']")
    pg.click(".qsslink a"); pg.wait_for_selector("#qssQ")
    ok(pg.evaluate("location.hash")=="#quran-search" and "Find an āyah by its meaning" in pg.inner_text("#toolView h1"),"✨ link on the Quran list opens the āyah search page")
    ok("Hugging Face" in pg.inner_text("#qssSt") and "tafsīr" in pg.inner_text("#qssSt"),"first-use note names the download and what is compared")
    # ■ Stop during the first-time download
    pg.fill("#qssQ","there is no compulsion in religion"); pg.click("#qssGo")
    pg.wait_for_function("!document.getElementById('jov').classList.contains('hide') && document.getElementById('jovStop').textContent.includes('Stop searching')",timeout=60000)
    pg.click("#jovStop"); pg.wait_for_timeout(300); pg.evaluate("(document.querySelector('#dlAsk [data-ok]')||{click(){}}).click()"); pg.wait_for_timeout(500)   # while it downloads, Stop asks first
    ok(pg.evaluate("document.getElementById('jov').classList.contains('hide')") and "Stopped" in pg.inner_text("#qssSt") and not pg.is_disabled("#qssGo"),"■ Stop searching closes the card and stops")
    r=run(pg,"Allah does not burden a soul beyond its capacity")
    ok(r[:1]==["2:286"],"English: 2:286 first "+str(r[:3]))
    ok(len(r)==10,"10 āyah cards shown")
    d=json.load(urllib.request.urlopen(U+"data/surahs/2.json"))
    c=pg.query_selector("#qssR .qsc")
    ok(d["texts"][285]["ar"] in re.sub("\u200c[\u06d6-\u06dc]","",c.inner_text()) and len(c.query_selector_all(".qsar [class^=t-]"))>5 and d["en"][285][:40] in c.inner_text() and d["ur"][285][:20] in c.inner_text(),"card: Arabic (with tajweed colours), English and Urdu from the app's own Qurʾān data")
    m=pg.inner_text("#qssR .hssk .hssm"); ok(re.match(r"🎯 \d{1,2}% · ",m) is not None and "āyah" in pg.get_attribute("#qssR .hssk .hssm","title"),"🎯 score with the āyah wording ("+m+")")
    ok(pg.get_attribute("#qssR .hssk a","href")=="#surah-2-286","Open in reader → #surah-2-286")
    pg.click("#qssR .qsc [data-qplay]"); ok(pg.inner_text("#qssR .qsc [data-qplay]")=="■ Stop","▶ Listen plays (button turns into ■ Stop)")
    pg.click("#qssR .qsc [data-qplay]"); ok(pg.inner_text("#qssR .qsc [data-qplay]")=="▶ Listen","…and stops")
    pg.click("#qssR .qsc [data-qctx]"); pg.wait_for_function("document.querySelector('#qssR .qsc .qsctx').innerText.includes('Before')")
    t=pg.inner_text("#qssR .qsc .qsctx"); ok("2:285" in t and "After" not in t,"before / after: 2:285 shown, nothing after the last āyah of the sūrah")
    pg.click("#qssMore"); pg.wait_for_function("document.querySelectorAll('#qssR .qsc').length==20"); ok(True,"Show 10 more")
    r=run(pg,"deen mein koi zabardasti nahi")
    ok("Searching in Urdu" in pg.inner_text("#qssRu") and "2:256" in r[:3],"Roman Urdu → Urdu: 2:256 in the top 3 (with Junagarhi's Urdu 4:19, which also says “zabardasti”, can come first) "+str(r[:3]))
    w=MK.sub("",json.load(urllib.request.urlopen(U+"data/surahs/13.json"))["texts"][27]["ar"]).replace("ٱ","ا").split()
    r=run(pg," ".join(w[6:11])); ok(r[:1]==["13:28"],"Arabic words (cut from the app's data): 13:28 first "+str(r[:3]))
    r=run(pg,"patience",sur="2"); ok(r and all(x.startswith("2:") for x in r),"sūrah filter: only Sūrah al-Baqarah "+str(r[:3]))
    pg.click("#qssH summary"); h=pg.inner_text("#qssH")
    ok("Search history" in h and "4 saved" in h and "patience" in h and "Baqarah" in h,"history keeps the searches (with the sūrah filter)")
    pg.click("[data-hh='1']"); pg.wait_for_timeout(300)
    pg.wait_for_function("document.getElementById('jov').classList.contains('hide') && document.querySelector('#qssR .qsc')",timeout=600000)
    ok(pg.input_value("#qssQ")==" ".join(w[6:11]) and pg.evaluate("document.querySelector('#qssR .qsc').dataset.s")=="13","history entry fills the box and searches again (13:28)")
    r=run(pg,"I don't ask you any payment, my reward is from the Lord of the worlds"); a=pg.inner_text("#qssR .qsalso") if pg.query_selector("#qssR .qsalso") else ""
    ok(r and r[0].startswith("26:") and a.count("26:")>=3 and len(set(r[:5]))==5 and not any(x in a for x in r[1:5]),"same Arabic (26:109 / 127 / 145 / 164 / 180) = ONE card with 🔁 “also at” "+str(r[:3])+" "+a[:80])
    r=run(pg,"God helps those who help themselves"); m=pg.inner_text("#qssR .hssk .hssm"); n=int(re.match(r"🎯 (\d+)%",m).group(1))
    ok(n<75,"stricter 🎯 for āyāt: a made-up claim is not “very close” ("+m+")")
    r=run(pg,"الرَّحْمٰنِ الرَّحِيمِ"); m=pg.inner_text("#qssR .hssk .hssm")
    ok(r[:1]==["1:3"] and "100%" in m and "Exact āyah" in m,"Arabic typed as a whole āyah (with a keyboard's plain alif) → that āyah first, 🎯 100% Exact āyah "+str(r[:3])+" "+m)
    ok("1:1" in r[1:5] and "word for word" in pg.locator("#qssR .hssk .hssm").nth(1).inner_text(),"…then the āyāt that hold it word for word "+str(r[:4]))
    r=run(pg,"الرحمٰن الرحیم"); ok(r[:1]==["1:3"],"an Urdu keyboard's ی still finds 1:3 exactly "+str(r[:2]))
    r=run(pg,"صفائی نصف ایمان ہے"); ok("Exact" not in pg.inner_text("#qssR") and "word for word" not in pg.locator("#qssR .hssk").nth(0).inner_text(),"Urdu is not matched letter by letter as Arabic")
    # the hadith search still works in the same worker (its own index)
    pg.goto(U+"#hadith-search"); pg.wait_for_selector("#hssQ")
    pg.fill("#hssQ","actions are judged by intentions"); pg.click("#hssGo")
    pg.wait_for_function("document.querySelector('#hssR .hssk') || /failed/i.test(document.querySelector('#hssSt').textContent)",timeout=900000)
    t=pg.inner_text("#hssR")
    ok("Bukhari" in t or "Muslim" in t or "Nasāʾī" in t,"hadith search afterwards still finds hadith (separate index in the shared worker)")
    pg.goto(U+"#quran-search"); pg.wait_for_selector("#qssQ"); r=run(pg,"every soul shall taste death")
    ok(r and r[0] in ("3:185","21:35","29:57"),"…and the āyah search again after it "+str(r[:3]))
    # ⚙ Listen & translation (shared with the reader): Listen plays qari + translation, Urdu text follows the Urdu translation choice
    r=run(pg,"there is no compulsion in religion")
    ok("Listen plays" in pg.inner_text("#qssLs") and "Junagarhi" in pg.inner_text("#qssR .qsurn"),"settings summary at the top, and the card names its Urdu translation ("+pg.inner_text("#qssR .qsurn")+")")
    pg.click("#qssSet"); pg.wait_for_selector("#csSheet [data-csg='lm']")
    ok(pg.query_selector("#csSheet [data-csg='t']") and pg.query_selector("#csSheet [data-csg='ut']") and pg.query_selector("#csSheet [data-csg='ua']") and pg.query_selector("#csSheet [data-csq]"),"settings sheet: Listen plays, translation audio, Urdu translation, Urdu audio, qari")
    pg.click("#csSheet [data-csg='lm'] [data-v='both']"); pg.click("#csSheet [data-csg='t'] [data-v='ur']"); pg.click("#csSheet [data-csg='ut'] [data-v='jl']")
    pg.wait_for_function("document.querySelector('#qssR .qsurn') && document.querySelector('#qssR .qsurn').textContent.includes('Jalandhry')")
    jl=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","site","data","ur-jalandhry","2.json")))[255]
    ok(jl[:20] in pg.inner_text("#qssR .qsur"),"Urdu translation → Jalandhry: the card shows Jalandhry's Urdu and names it")
    ok(pg.evaluate("localStorage.getItem('ur-tr')")=='"jl"' and pg.evaluate("localStorage.getItem('lmode')")=='"both"',"the choice is saved for the reader too (shared settings)")
    pg.click("#csSheet .csdone")
    pg.evaluate("window.__src=[];HTMLMediaElement.prototype.play=function(){__src.push(this.src);setTimeout(()=>this.dispatchEvent(new Event('ended')),30);return Promise.resolve()}")
    pg.click("#qssR .qsc [data-qplay]"); pg.wait_for_function("document.querySelector('#qssR .qsc [data-qplay]').textContent.includes('Listen')",timeout=20000)
    S=[x for x in pg.evaluate("__src") if x]; qi=[i for i,x in enumerate(S) if "002256" in x or "/ar." in x]; ui=[i for i,x in enumerate(S) if "ur.khan" in x or "urdu_shamshad" in x]
    ok(qi and ui and max(qi)<min(ui) and not any("en.walk" in x for x in S),"▶ Listen = qari, then the Urdu translation recording (blocked hosts here fall through to the next URL) "+str(S))
    pg.click("#qssSet"); pg.click("#csSheet [data-csg='lm'] [data-v='tr']"); pg.click("#csSheet [data-csg='t'] [data-v='en']"); pg.click("#csSheet [data-csg='ut'] [data-v='jg']"); pg.click("#csSheet .csdone")
    pg.evaluate("__src=[]"); pg.click("#qssR .qsc [data-qplay]"); pg.wait_for_function("document.querySelector('#qssR .qsc [data-qplay]').textContent.includes('Listen')",timeout=20000)
    S=[x for x in pg.evaluate("__src") if x]; ok(S and all("en.walk" in x or "Sahih_Intnl" in x for x in S),"Translation only, English → the English recording, no qari "+str(S))
    # the text is highlighted while it is read, as in the reader (shared player: audio/translation-voice.js)
    HL="()=>{const h=CSS.highlights.get('rdw');return [[...document.querySelectorAll('.rdcOn')].map(e=>e.closest('.qsar,.qsur,.qsen')?.className.split(' ').find(x=>x.startsWith('qs'))).join(),h?[...h].map(String).join():'']}"
    pg.evaluate("""()=>{const P=HTMLMediaElement.prototype;Object.defineProperty(P,'duration',{get(){return 10},configurable:true});Object.defineProperty(P,'currentTime',{get(){return 5},set(){},configurable:true});Object.defineProperty(P,'ended',{get(){return false},configurable:true});
      P.play=function(){window.__m=this;return Promise.resolve()};const v={lang:'ur-PK',name:'U',voiceURI:'u',localService:true};speechSynthesis.getVoices=()=>[v];speechSynthesis.cancel=()=>{};window.SpeechSynthesisUtterance=function(t){this.text=t};
      speechSynthesis.speak=u=>{window.__u=u;setTimeout(()=>u.onstart(),20)}}""")
    def listen(**ch):
        pg.click("#qssSet"); [pg.click(f"#csSheet [data-csg='{g}'] [data-v='{v}']") for g,v in ch.items()]; pg.click("#csSheet .csdone"); pg.wait_for_timeout(300); pg.click("#qssR .qsc [data-qplay]"); pg.wait_for_timeout(700)
    stop=lambda:(pg.click("#qssR .qsc [data-qplay]"),pg.wait_for_timeout(200))
    listen(lm="both",t="ur",ut="jg",ua="tts"); h=pg.evaluate(HL); ok(h[0]=="qsar" and h[1],"search card: the qari's words are followed in the Arabic "+str(h))
    pg.evaluate("__m.onended()"); pg.wait_for_timeout(900); h=pg.evaluate(HL); ok(h[0]=="qsur" and h[1],"…then the phone voice's words in the Urdu "+str(h))
    stop(); ok(pg.evaluate(HL)==["",""],"■ Stop clears the highlight")
    listen(lm="tr",ua="rec"); h=pg.evaluate(HL); ok(h==["qsur",""],"Urdu recording with Junagarhi on the card: tinted, no word moves "+str(h)); stop()
    listen(ut="jl"); h=pg.evaluate(HL); ok(h[0]=="qsur" and h[1],"…with Jalandhry the word moves "+str(h)); stop()
    listen(t="en"); h=pg.evaluate(HL); ok(h[0]=="qsen" and h[1] and "Saheeh" not in h[1],"English translation followed too "+str(h)); stop()
    pg.evaluate("localStorage.removeItem('ur-tr');localStorage.removeItem('ur-au')")
    pg.evaluate("localStorage.removeItem('lmode');localStorage.removeItem('lang')")
    ok(not errs,"no page errors "+str(errs[:2]))
    b.close()
