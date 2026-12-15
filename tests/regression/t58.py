from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    def nums(): return [float(x.split()[1]) for x in pg.locator("article.hd .hdref").all_inner_texts() if x.startswith("Bukhari")]
    pg.goto("http://localhost:8099/#hadith-bukhari-299"); pg.wait_for_selector(".hd",timeout=90000); pg.wait_for_timeout(2500)
    ns=nums(); print(len(ns),ns[:3],ns[-3:])
    ok(299.0 in ns and 300.0 in ns,"299 and 300 now shown")
    ok(ns==sorted(ns),"cards in number order")
    ok(pg.locator(".hdmiss").count()==0,"no 'isn't in this dataset' note for 299")
    c=pg.locator("article.hd",has_text="Bukhari 299 ").first
    t=c.inner_text(); print(t[:70].replace("\n"," | "))
    ok("book 0" not in t,"no 'book 0, hadith 0' label")
    ok(c.locator(".hdtr[data-tl=en]").count()==1 and "single pot" in c.locator(".hdtr[data-tl=en]").inner_text(),"Arabic+English shown for 299")
    ok("class=\"hdar\"" in c.inner_html() or c.locator(".hdar").count()==1,"Arabic present")
    # empty one
    pg.goto("http://localhost:8099/#hadith-bukhari-5710"); pg.wait_for_selector(".hd",timeout=90000); pg.wait_for_timeout(2500)
    ns=nums(); ok(5710.0 in ns,"5710 (empty in dataset) shown with note")
    c=pg.locator("article.hd",has_text="Bukhari 5710 ").first; print(c.locator(".hdnoar").first.inner_text())
    # gap-range orphan (521)
    pg.goto("http://localhost:8099/#hadith-bukhari-521"); pg.wait_for_selector(".hd",timeout=90000); pg.wait_for_timeout(2500)
    ok(521.0 in nums(),"521 (between chapters) shown")
    # normal chapter unchanged
    pg.goto("http://localhost:8099/#hadith-bukhari-1"); pg.wait_for_selector(".hd",timeout=90000); pg.wait_for_timeout(1500)
    ns=nums(); ok(ns[:2]==[1.0,2.0],"chapter 1 normal")
    print("errors",errs)
