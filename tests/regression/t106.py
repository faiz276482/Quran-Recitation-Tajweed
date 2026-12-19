from playwright.sync_api import sync_playwright
import os, re
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
U="http://localhost:8099/"
# ✨ Smart hadith search (find a hadith by its meaning). Downloads the search model from Hugging Face (~135 MB) the first time,
# so it needs internet and takes a while. Checks: English / Urdu / Arabic queries find the expected hadith, results are normal
# hadith cards, "Show 10 more", results survive a re-render (bookmark), and the offline note when a result's chapter isn't saved.
def run(pg,q):
    pg.fill("#hssQ",q); pg.click("#hssGo")
    pg.wait_for_function("document.querySelector('#hssR .hssk') || /failed|offline/i.test(document.querySelector('#hssSt').textContent)",timeout=900000)
    pg.wait_for_timeout(300)
    # one line per result: its label line + the "📚 also in" list (the same hadith in other books counts as found)
    return pg.evaluate("""[...document.querySelectorAll('#hssR > .hssk')].map(p=>{let t=p.innerText,n=p.nextElementSibling;while(n&&!n.classList.contains('hssk')){if(n.classList.contains('hssalso'))t+=' · '+n.querySelector('summary').innerText.split(': ').slice(1).join(': ');n=n.nextElementSibling}return t})""")
def has(lines,k,labels): return any(re.search(r"(^|[ .·])"+re.escape(x)+r"($|[ ·—])",l) for l in lines[:k] for x in labels)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); ctx=b.new_context(viewport={"width":390,"height":844},service_workers="block"); pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(U+"#hadith"); pg.wait_for_selector("#hssD"); pg.click("#hssD summary")
    ok("note" and "Hugging Face" in pg.inner_text("#hssSt"),"first-use note names the download")
    hid=lambda:pg.evaluate("document.getElementById('hssExp').classList.contains('hide')")
    ok(hid(),"🧪 Experimental info starts closed"); pg.click("#hssExpT")
    ok(not hid() and pg.get_attribute("#hssExpT","aria-expanded")=="true" and "ranks hadith already in this app" in pg.inner_text("#hssExp"),"🧪 Experimental tag opens the hadith-search info (same component as hifz)")
    pg.click("#hssExpT"); ok(hid(),"…and closes it again")
    r=run(pg,"a man gave water to a thirsty dog and was forgiven")
    ok(has(r,5,["Bukhari 3321","Bukhari 2363","Bukhari 2466","Bukhari 173","Bukhari 3467"]),"English: thirsty-dog hadith in the top 5 "+str([x[:40] for x in r[:3]]))
    ok(len(pg.query_selector_all("#hssR .hd"))==10,"10 results shown as hadith cards")
    ok("possible matches" in pg.inner_text("#hssSt"),"results say they are possible matches")
    r=run(pg,"Smiling is considered charity")
    ok(has(r,3,["Tirmidhi 1956","Tirmidhi 1970"]),"keywords count too: 'smiling … charity' finds the smile hadith in the top 3 "+str([x[:40] for x in r[:3]]))
    r=run(pg,"يُعتبر الابتسام صدقة")
    ok(has(r,1,["Tirmidhi 1956"]),"Arabic, another form of the word (ابتسام / تبسمك): Tirmidhi 1956 first (not the Bismillāh letter Ibn Mājah 1800)")
    r=run(pg,"مسکرانا صدقہ ہے")
    ok(has(r,5,["Tirmidhi 1956","Tirmidhi 1970"]),"Urdu: smiling is charity in the top 5")
    r=run(pg,"حیا ایمان کا حصہ ہے")
    ok(has(r,10,["Bukhari 9","Bukhari 24","Abu Dawud 4676"]),"Urdu: modesty-is-part-of-faith hadith in the top 10")
    r=run(pg,"went to the graveyard and said I would love to see our brothers")
    ok(has(r,5,["Muwatta 58","Muwaṭṭaʾ 58","Malik 58"]),"reviewed 🤖 AI English is searched: Muwaṭṭaʾ 58 in the top 5 "+str([x[:40] for x in r[:3]]))
    ok("AI-written translations" in pg.inner_text("#hssExp") if pg.query_selector("#hssExp") else False,"🧪 note says the reviewed AI translations are searched")
    r=run(pg,"a woman went to hell because of a cat she locked up")
    ok(has(r,5,["Bukhari 2365","Bukhari 3318","Bukhari 3482"]),"English: the woman and the cat in the top 5")
    n=len(pg.query_selector_all("#hssR .hd")); pg.click("#hssMore"); pg.wait_for_function("document.querySelectorAll('#hssR .hd').length>%d"%n,timeout=120000)
    ok(len(pg.query_selector_all("#hssR .hd"))==20,"Show 10 more adds ten cards")
    pg.click("#hssR [data-hbm]"); pg.wait_for_timeout(2500)
    ok(len(pg.query_selector_all("#hssR .hd"))==20 and pg.input_value("#hssQ").startswith("a woman"),"results and query kept after a bookmark re-renders the page")
    pg.click("#hssR [data-hbm]"); pg.wait_for_timeout(1500)   # undo the bookmark
    r=run(pg,"Bilal calls the adhan at night so keep eating until Ibn Umm Maktum calls")
    a=pg.query_selector("#hssR > details.hssalso")
    ok(a is not None and has(r,1,["Muslim 2538","Tirmidhi 203","Nasāʾī 639","Nasāʾī 637","Bukhari 617","Bukhari 1918"]),"repeats grouped: the Bilal hadith is first, other books listed under 📚 also in")
    if a:
        a.click(); pg.wait_for_function("document.querySelector('#hssR > details.hssalso .hssalsoB .hd')",timeout=120000)
        ok(len(pg.query_selector_all("#hssR > details.hssalso .hssalsoB .hd"))>=1 and re.search("Ṣaḥīḥ|Ḍaʿīf|Ḥasan|ṣaḥīḥ|ḍaʿīf|ḥasan",pg.inner_text("#hssR > details.hssalso .hssalsoB .hd")) is not None,"📚 also in opens each copy as its own full card with its grading")
    ctx.set_offline(True)
    r=run(pg,"the best of you are those who learn the Quran and teach it")
    ok(has(r,5,["Bukhari 5027","Bukhari 5028"]),"offline: the search itself still runs (model kept on the phone) "+str([x[:30] for x in r[:5]]))
    ok(pg.query_selector("#hssOff") is not None,"offline: note to connect / save hadith when a result's chapter isn't saved")
    print("errors",errs); b.close()
