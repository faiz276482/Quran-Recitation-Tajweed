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
    pg.click("#jovStop"); pg.wait_for_timeout(500)
    ok(pg.evaluate("document.getElementById('jov').classList.contains('hide')") and "Stopped" in pg.inner_text("#qssSt") and not pg.is_disabled("#qssGo"),"■ Stop searching closes the card and stops")
    r=run(pg,"Allah does not burden a soul beyond its capacity")
    ok(r[:1]==["2:286"],"English: 2:286 first "+str(r[:3]))
    ok(len(r)==10,"10 āyah cards shown")
    d=json.load(urllib.request.urlopen(U+"data/surahs/2.json"))
    c=pg.query_selector("#qssR .qsc")
    ok(d["texts"][285]["ar"] in c.inner_text() and d["en"][285][:40] in c.inner_text() and d["ur"][285][:20] in c.inner_text(),"card: Arabic, English and Urdu from the app's own Qurʾān data")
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
    ok("Search history (4)" in h and "patience" in h and "Baqarah" in h,"history keeps the searches (with the sūrah filter)")
    pg.click("[data-qh='1']"); pg.wait_for_timeout(300)
    pg.wait_for_function("document.getElementById('jov').classList.contains('hide') && document.querySelector('#qssR .qsc')",timeout=600000)
    ok(pg.input_value("#qssQ")==" ".join(w[6:11]) and pg.evaluate("document.querySelector('#qssR .qsc').dataset.s")=="13","history entry fills the box and searches again (13:28)")
    r=run(pg,"I don't ask you any payment, my reward is from the Lord of the worlds"); a=pg.inner_text("#qssR .qsalso") if pg.query_selector("#qssR .qsalso") else ""
    ok(r and r[0].startswith("26:") and a.count("26:")>=3 and len(set(r[:5]))==5 and not any(x in a for x in r[1:5]),"same Arabic (26:109 / 127 / 145 / 164 / 180) = ONE card with 🔁 “also at” "+str(r[:3])+" "+a[:80])
    r=run(pg,"God helps those who help themselves"); m=pg.inner_text("#qssR .hssk .hssm"); n=int(re.match(r"🎯 (\d+)%",m).group(1))
    ok(n<75,"stricter 🎯 for āyāt: a made-up claim is not “very close” ("+m+")")
    # the hadith search still works in the same worker (its own index)
    pg.goto(U+"#hadith-search"); pg.wait_for_selector("#hssQ")
    pg.fill("#hssQ","actions are judged by intentions"); pg.click("#hssGo")
    pg.wait_for_function("document.querySelector('#hssR .hssk') || /failed/i.test(document.querySelector('#hssSt').textContent)",timeout=900000)
    t=pg.inner_text("#hssR")
    ok("Bukhari" in t or "Muslim" in t or "Nasāʾī" in t,"hadith search afterwards still finds hadith (separate index in the shared worker)")
    pg.goto(U+"#quran-search"); pg.wait_for_selector("#qssQ"); r=run(pg,"every soul shall taste death")
    ok(r and r[0] in ("3:185","21:35","29:57"),"…and the āyah search again after it "+str(r[:3]))
    ok(not errs,"no page errors "+str(errs[:2]))
    b.close()
