from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#namaz-pray"); pg.wait_for_timeout(3000); pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); pg.wait_for_timeout(500)
    s=pg.locator(".nzmore summary").all_inner_texts(); print([x for x in s if "More" in x][-3:])
    ok(any(x.startswith("➕ More duʿāʾ for this position") and "(13)" in x for x in s),"heading is the original: 'More duʿāʾ for this position (13)'")
    ok("they do not replace" not in " ".join(s),"no custom heading")
    pg.goto("http://localhost:8099/#namaz-after"); pg.wait_for_timeout(2500); t=pg.inner_text("#nzBody")
    ok("More duʿāʾ you may add after the prayer" in t,"After page has the suggestions step")
    for n in ["after the prayer it is a suggestion","Sunnah: after Fajr and after Maghrib (Abū Dāwūd 5079); after the other prayers it is a suggestion","Sunnah: Laylat al-Qadr (at-Tirmidhī 3513)","at-Tirmidhī 2572","a suggestion of this app"]:
        ok(n.replace("after the prayer it is","After the prayer it is") in t or n in t,n[:70])
    pg.goto("http://localhost:8099/#dua-s-after"); pg.wait_for_timeout(1500); tt=pg.inner_text("body"); ok("Laylat al-Qadr" in tt,"After Salah section lists the Laylat al-Qadr dua")
    print("errors:",errs); b.close()
