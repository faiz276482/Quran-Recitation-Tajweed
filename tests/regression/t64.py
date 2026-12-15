from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
def card(pg,b,n):
    pg.goto(f"http://localhost:8099/#hadith-{b}-{n}"); pg.wait_for_timeout(3500)
    return pg.locator(f"article.hd:has(button[data-hbm='{b}|{n}'])").first
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    c=card(pg,"bukhari",1984); t=c.inner_text(); ok("Narrated Muhammad bin `Abbad" in t and "bin `Abbas" not in t and "issue #155" in t,"bukhari 1984")
    c=card(pg,"bukhari",2056); t=c.inner_text(); ok("`Abbad bin Tamim" in t and "issue #155" in t,"bukhari 2056")
    c=card(pg,"muslim",355); t=c.inner_text(); ok("Abdullah (b. Mas'ud)" in t and "Abdullah b. Mas'ud)" in t and "b. Umar" not in t,"muslim 355")
    c=card(pg,"bukhari",1985); ok("issue #155" not in c.inner_text(),"1985 untouched")
    print("errors",errs)
