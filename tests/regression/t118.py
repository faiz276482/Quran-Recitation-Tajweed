from playwright.sync_api import sync_playwright
import os,re
EXE=os.environ.get("CHROME_EXE") or None
U="http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
# Shared parts: ONE audio panel in every ⚙ where an āyah can be played (āyah by āyah, full surah, Muṣḥaf, āyah search), one set of choices,
# one voice list; and no second copy of a qari address, a panel row or a phone-voice reader in the source.
SRC=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","src","js")
src={os.path.relpath(os.path.join(d,f),SRC):open(os.path.join(d,f),encoding="utf8").read() for d,_,fs in os.walk(SRC) for f in fs}
where=lambda t:sorted(p for p,s in src.items() for _ in range(s.count(t)))
for t,p in (("quran/audio/128/${ALT","audio/qari-urls.js"),('csGrp("ua"',"app/settings-sheet.js"),('csGrp("lm"',"app/settings-sheet.js"),("Phone: best available","app/settings-sheet.js"),("▶ Both","audio/play-buttons.js")):
    ok([x.replace(os.sep,"/") for x in where(t)]==[p],f"written once, in {p}: {t}")
ok(sorted(set(x.replace(os.sep,"/") for x in where("new SpeechSynthesisUtterance")))==["audio/translation-voice.js"],"the phone's voice is used in one place only: urSpeak reads translations, duʿāʾ and hadith (2026-12-28)")
WK=open(os.path.join(SRC,"..","workers","downloads.js"),encoding="utf8").read(); wk={f:open(os.path.join(SRC,"..","workers",f),encoding="utf8").read() for f in ("checker-worker.js","voice-worker.js","hadith-search-worker.js")}
ok("getReader()" in WK and not any("getReader()" in s or "prog[" in s for s in wk.values()),"the model download is written once for all three workers")
ok('"tajweed-v1"' in wk["checker-worker.js"] and '"tajweed-v1"' in wk["voice-worker.js"] and '"hsearch-v1"' in wk["hadith-search-worker.js"],"…with the same cache names as before (no phone downloads its models again)")
for t,p in (("createMediaStreamSource(stream)}","checker/recorder.js"),("AudioWorkletProcessor","checker/recorder.js"),("Preparing the checker…\";say","checker/recorder.js"),('"menuView","bmView"',"tools/hijri.js"),("a.download=","app/helpers.js"),("dorar.net/hadith/search","app/helpers.js"),("google.com/search","app/helpers.js"),("ur-jalandhry/$","reader/translation-audio.js"),("NotAllowedError\")lost","audio/play-clip.js"),("m.onended=()","audio/play-clip.js"),('store.set("nz-set"',"app/helpers.js"),('type:"winCheck"',"checker/hifz.js"),("🗑 Clear history</button>","search/search-page.js"),('id="dfStop"',"dua/dua-player.js"),('class="panel pil"',"guides/pillars.js"),("storage.persist&&","app/loading.js"),("new Worker(","app/loading.js"),('class="spin',"app/loading.js")):
    w=sorted(set(x.replace(os.sep,"/") for x in where(t))); ok(w==[p],f"only in {p}: {t}"+("" if w==[p] else " "+str(w)))
ok(sorted(set(x.replace(os.sep,"/") for x in where("JSON.parse(localStorage")))==["app/theme.js","reader/script-and-text.js"],"saved settings are read in one place (plus the theme, which runs in <head> before it)")
ok(sorted(set(x.replace(os.sep,"/") for x in where("getCurrentPosition(")))==["app/location.js","mosques/finder-page.js","mosques/shared-times.js"],"location is asked in one place (plus the two that must not save it)")
PANEL="()=>[...document.querySelectorAll('#csSheet .csb>*')].filter(e=>e.querySelector('[data-csg=lm],[data-csg=t],[data-csg=ut],[data-csg=ua],[data-csq]')||/Shamshad/.test(e.textContent)).map(e=>e.outerHTML).join('')"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); c=b.new_context(viewport={"width":390,"height":844},service_workers="block"); pg=c.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    press=lambda g,v:pg.click(f'#csSheet [data-csg="{g}"] button[data-v="{v}"]'); on=lambda g:pg.get_attribute(f'#csSheet [data-csg="{g}"] button[aria-pressed="true"]',"data-v")
    ls=lambda k:pg.evaluate("k=>localStorage.getItem(k)",k)
    def opened(v):
        if v=="search": pg.goto(U+"#quran-search"); pg.wait_for_selector("#qssSet"); pg.click("#qssSet")
        else: pg.goto(U+"#surah-112"); pg.wait_for_timeout(600); pg.click(f'#vt button[data-v="{v}"]'); pg.wait_for_timeout(900); pg.click("#readSet")
        pg.wait_for_selector("#csSheet")
    H={}
    for v in ("ayah","full","mus","search"): opened(v); H[v]=pg.evaluate(PANEL); pg.click("#csSheet .csdone")
    ok(len(H["ayah"])>800 and len(set(H.values()))==1,"the audio panel is exactly the same in āyah by āyah, full surah, Muṣḥaf and āyah search")
    # a choice made on one screen shows on the next, for every row
    want={"lm":"both","t":"ur","ut":"jl","ua":"tts"}
    for g,x in want.items():
        v={"lm":"mus","t":"mus","ut":"search","ua":"full"}[g]; opened(v); press(g,x); pg.wait_for_timeout(500); ok(on(g)==x,f"{v}: {g} → {x}"); pg.click("#csSheet .csdone")
    for v in ("ayah","full","mus","search"):
        opened(v); got={g:on(g) for g in want}; ok(got==want,f"{v} shows all four choices {got}"); pg.click("#csSheet .csdone")
    ok(ls("ur-tr")=='"jl"' and ls("ur-au")=='"tts"' and ls("lang")=='"ur"' and ls("lmode")=='"both"',"…and they are saved")
    opened("mus"); q=pg.evaluate("document.querySelectorAll('#csSheet [data-csq] option')[3].value"); pg.select_option("#csSheet [data-csq]",q); pg.wait_for_timeout(200); pg.click("#csSheet .csdone")
    opened("search"); ok(pg.input_value("#csSheet [data-csq]")==q and ls("fatiha-rec")==f'"{q}"',"the qari chosen in the Muṣḥaf is the one in the āyah search"); pg.select_option("#csSheet [data-csq]",index=1); pg.wait_for_timeout(200)
    n=pg.evaluate("document.querySelector('#csSheet [data-csq]').selectedOptions[0].textContent.replace(/\\s*\\(default\\)/,'').trim()"); ok(n in pg.inner_text("#qssLs"),"the search page's summary line follows a new qari ("+pg.inner_text("#qssLs")+")"); pg.click("#csSheet .csdone")
    # each screen keeps its own rows, and they work
    opened("mus"); t=pg.inner_text("#csSheet"); ok(all(x in t for x in ("Script","Page turn","Focus while playing","Tajweed colours","Arabic text size")),"Muṣḥaf keeps its own rows")
    a=ls("colours"); pg.click('#csSheet [data-csc="colT"]'); pg.wait_for_timeout(300); ok(ls("colours")!=a,"a tick box works (Tajweed colours)"); pg.click('#csSheet [data-csc="colT"]'); pg.wait_for_timeout(300)
    press("mt","one"); pg.wait_for_timeout(300); ok(ls("mus-turn")=='"one"' and on("mt")=="one","Page turn works"); press("s","ipk"); pg.wait_for_timeout(500); ok(on("s")=="ipk","Script works"); press("s","madani"); pg.click("#csSheet .csdone")
    opened("ayah"); t=pg.inner_text("#csSheet"); ok(all(x in t for x in ("Repeat the āyah","Show transliteration","Show translation","Keep playing","Tanzil transliteration","translation size")) and "under each āyah" not in t,"Āyah by āyah keeps its own rows"); pg.click("#csSheet .csdone")
    opened("full"); t=pg.inner_text("#csSheet"); ok("under each āyah" in t and "Repeat the āyah" not in t,"Full surah keeps its own rows"); pg.click("#csSheet .csdone")
    ok(not errs,"no page errors "+str(errs[:2])); b.close()
