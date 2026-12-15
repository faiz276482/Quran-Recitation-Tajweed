from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
def card(pg,b,n):
    pg.goto(f"http://localhost:8099/#hadith-{b}-{n}"); pg.wait_for_timeout(3500)
    return pg.locator(f"article.hd:has(button[data-hbm='{b}|{n}'])").first
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    for bk,n,extra in [("abudawud",27,"#139"),("tirmidhi",2,"#65"),("ibnmajah",1,"#32"),("nasai",36,"#32")]:
        c=card(pg,bk,n); c.locator(".hdgrd summary").click(); t=c.locator(".hdgrd").inner_text()
        ok("issues #32" in t and extra in t,f"{bk} {n} caution")
    c=card(pg,"abudawud",27); ok("may be wrong" not in c.inner_text(),"abudawud no nasai-only warning")
    c=card(pg,"muslim",4601); t=c.inner_text(); ok(">br>" not in t and "Mu'adh Was" in t.replace("’","'"),"muslim 4601 token gone")
    c=card(pg,"bukhari",1); ok("#32" not in c.inner_text(),"bukhari clean")
    print("errors",errs)
