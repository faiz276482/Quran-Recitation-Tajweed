# Redesigned Quran page + citations (owner, 2026-12-26): one header helper, no star signs, every hadith in the sūrah notes and famous āyāt has a number and a link.
import re,os,glob
from playwright.sync_api import sync_playwright
U="http://localhost:8099/"; EXE=os.environ.get("CHROME_EXE")
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
here=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../src/"); rd=lambda f:open(here+f,encoding="utf8").read()
src={f:open(f,encoding="utf8").read() for f in glob.glob(here+"**/*",recursive=True) if re.search(r"\.(js|css|html)$",f) and "/data/" not in f and "releases.js" not in f}
ok(sum(t.count("const lkHead=") for t in src.values())==1 and not any("← Home" in t for t in src.values()),"one page header, no old “← Home”")
ok(not any(c in t for t in src.values() for c in "★☆⭐🌟"),"no star sign left: bookmarks use the bookmark icon")
BK=r"(?:Bukhari|Bukhārī|Muslim|Abu Dawud|Abū Dāwūd|Tirmidh[iī]|Nas[aā]ʾ[iī]|Ibn M[aā]jah)"
bad=[]
for f in("data/surah-intros.js","js/reader/surah-list.js"):
    for m in re.finditer(r"\(([^()]*)\)",rd(f)):
        g=m.group(1)
        if re.search(BK,g) and not re.search(BK+r" \d",g) and "not in this app" not in g: bad.append(g[:80])
ok(not bad,f"every cited hadith has its number, or says it is not in the app's data {bad[:3]}")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); c=b.new_context(viewport={"width":390,"height":844},service_workers="block"); c.route(lambda u:not u.startswith(U),lambda r:r.abort()); g=c.new_page(); errs=[]; g.on("pageerror",lambda e:errs.append(str(e)))
    g.add_init_script("localStorage.getItem('last-read')||localStorage.setItem('last-read',JSON.stringify({s:67,a:2,t:Date.now()}));localStorage.setItem('rel-seen','\"99\"');localStorage.setItem('nt-ask','1')")
    g.goto(U+"#quran"); g.wait_for_timeout(900)
    ok(g.locator("#list>li").count()==114 and g.get_attribute("#qCont a","href")=="#surah-67-2","list of 114, Continue reading at the last place")
    g.fill("#q","mulk"); ok(g.locator("#list>li").count()==1 and not g.is_visible("#qTop"),"a search shows only the results"); g.fill("#q","")
    m=lambda k:(g.locator("#list .lkdots").first.click(),g.click(f"#csSheet [data-smk={k}]"),g.wait_for_timeout(200))
    m("star"); ok(g.evaluate("localStorage.getItem('stars')")=="[1]" and g.locator("#list .str").count()==1,"⋯ → Bookmark it"); g.click("[data-f=star]"); ok(g.locator("#list>li").count()==1,"the Bookmarked filter"); m("star"); ok(g.locator("#list>li a").count()==0 and "Bookmark it" in g.inner_text("#list"),"taken off again"); g.click("[data-f=all]")
    m("col"); g.click("#ccNewB"); g.fill("#colRen","Night"); g.press("#colRen","Enter"); ok('"s":1' in g.evaluate("localStorage.getItem('collections')"),"⋯ → Add to a collection puts the whole sūrah in"); g.locator("#csSheet [data-csx]").first.click()
    m("hifz"); ok("1:1-7" in g.evaluate("localStorage.getItem('hifz-rev')"),"⋯ → Add to my hifz"); m("hifz"); g.wait_for_timeout(400); ok(g.evaluate("location.hash")=="#hifz-plan","then the row opens the plan"); g.click("#toolView a.back"); g.wait_for_timeout(300); ok(g.evaluate("location.hash")=="#quran","the round back button")
    m("save"); ok(g.is_visible("#qdSheet"),"⋯ → Save audio"); g.locator("#qdSheet [data-csx]").first.click()
    g.click("#qSet"); ok("Reader settings" in g.inner_text("#csSheet"),"the gear opens the reader settings"); g.locator("#csSheet [data-csx]").first.click()
    g.click("[data-h=juz]"); ok(g.locator("#list>li").count()==30,"Juz"); g.click("[data-h=famous]")
    ok(g.locator("#list .famd a.reflink").count()>=12,"famous āyāt: the hadith numbers are links"); g.click("#list .famd a[href='#hadith-tirmidhi-3505']"); g.wait_for_timeout(500); ok(g.evaluate("location.hash")=="#hadith-tirmidhi-3505","and open the hadith")
    g.goto(U+"#surah-67"); g.wait_for_timeout(700); L=g.evaluate("[...document.querySelectorAll('#intro a.reflink')].map(a=>a.getAttribute('href'))"); ok({"#hadith-tirmidhi-2891","#hadith-abudawud-1400","#hadith-tirmidhi-3404"}<=set(L),f"al-Mulk: its hadith are links {L[:4]}")
    g.goto(U+"#bookmarks"); g.wait_for_timeout(500); ok(g.locator(".bmnone .ibm").count()==1,"empty bookmarks: the bookmark icon, no star")
    W=[]
    for v in("ayah","full","mus"):   # the app opened straight on a link (shared link, reload), in each reader view: nothing may be used before it exists
        for h in("surah-1-1","surah-2-255","page-3","home","quran","bookmarks","hadith","hadith-search","quran-search","dua","dua-s-morning","dua-s-ramguide","dua-s-pillars","namaz","namaz-att","namaz-pray","planner","khatm","hifz-plan","zakat","qibla","tasbih","hijri","ramadan-calendar","mosque-finder","storage","sources","learn")[:3 if v!="ayah" else None]:
            c2=b.new_context(viewport={"width":390,"height":844},service_workers="block"); c2.route(lambda u:not u.startswith(U),lambda r:r.abort()); q=c2.new_page(); E=[]; q.on("pageerror",lambda e:E.append(str(e))); q.add_init_script(f"localStorage.setItem('view','\"{v}\"');localStorage.setItem('rel-seen','\"99\"')")
            q.goto(U+"#"+h); q.wait_for_timeout(700)
            if E: W.append((v,h,E[0][:80]))
            c2.close()
    ok(not W,f"every page opened directly by its link starts without an error {W[:3]}")
    ok(not errs,f"no page errors {errs[:2]}"); b.close()
