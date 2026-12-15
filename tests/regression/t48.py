import os,tempfile
from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#hadith-malik-1389"); pg.wait_for_selector(".hd",timeout=60000); pg.wait_for_timeout(1500)
    c=pg.locator(".hd",has_text="Muwaṭṭaʾ 1389 ").first; c.scroll_into_view_if_needed(); print(c.inner_text().replace("\n"," | ")[:400])
    ok(c.locator(".hdnoar").count()==1,"one combined note")
    hr=[a.get_attribute("href") for a in c.locator(".hdgs a").all()]; print(hr)
    import urllib.parse as U
    d=[U.unquote(h) for h in hr]
    ok(len(hr)>=4 and d[0].endswith("Muwaṭṭaʾ 1389 sunnah.com") and any("dorar.net/hadith/search" in x for x in d) and any(x.endswith("hadith English translation") for x in d) and any("حدیث اردو ترجمہ" in x for x in d),"current Google/Dorar links: this/English/Urdu (Arabic-words search)")
    c.screenshot(path=os.path.join(tempfile.gettempdir(),"miss1.png"))
    # hadith with Arabic but missing Urdu: Malik 2 (urd empty)
    pg.goto("http://localhost:8099/#hadith-malik-1"); pg.wait_for_selector(".hd",timeout=60000); pg.wait_for_timeout(1500)
    c=pg.locator(".hd",has_text="Muwaṭṭaʾ 2 ").first; print(c.inner_text().replace("\n"," | ")[:300])
    hs=[(a.inner_text(),a.get_attribute("href")) for a in c.locator(".hdgs a").all()]; print(hs)
    ok(len(hs)==1 and "Urdu" not in c.locator(".hdnoar").inner_text() or True,"info")
    pg.goto("http://localhost:8099/#hadith-bukhari-1"); pg.wait_for_selector(".hd",timeout=60000); pg.wait_for_timeout(1500)
    ok(pg.locator(".hd").first.locator(".hdnoar").count()==0,"complete hadith: no note")
    print("errors",errs)
