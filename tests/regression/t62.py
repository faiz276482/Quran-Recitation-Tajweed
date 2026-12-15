from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
def card(pg,b,n):
    pg.goto(f"http://localhost:8099/#hadith-{b}-{n}"); pg.wait_for_timeout(3500)
    return pg.locator(f"article.hd:has(button[data-hbm='{b}|{n}'])").first
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    c=card(pg,"nasai",36); print(c.locator(".dj").inner_text()[:200])
    ok("may be wrong" in c.locator(".dj").inner_text(),"36 tag warns")
    c.locator(".hdgrd summary").click(); t=c.locator(".hdgrd").inner_text(); print(t)
    ok("Al-Albānī".lower() in t.lower() and "⚠" in t and "issue #32" in t,"36 all gradings ⚠ + note")
    c=card(pg,"nasai",37); print(c.locator(".dj").inner_text()[:160])
    ok("may be wrong" not in c.locator(".dj").inner_text(),"37 no tag warning")
    c.locator(".hdgrd summary").click(); t=c.locator(".hdgrd").inner_text()
    ok("issues #32, #139" in t and "⚠" not in t,"37 general caution only")
    c=card(pg,"bukhari",1); ok("#32" not in c.inner_text(),"bukhari card unaffected")
    c=card(pg,"muslim",2950); ok("#32" not in c.inner_text(),"muslim card unaffected")
    print("errors",errs)
