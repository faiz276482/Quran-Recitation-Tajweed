from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); ctx=b.new_context(viewport={"width":390,"height":844}); pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.set_default_timeout(20000)
    ctx.add_init_script("const _mm=window.matchMedia.bind(window);window.matchMedia=q=>/standalone/.test(q)?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:_mm(q);")
    pg.goto("http://localhost:8099/#home"); pg.wait_for_timeout(4000)
    pg.reload(); pg.wait_for_timeout(12000)   # SW controls the page after reload; offQuran runs ~7 s after load
    keys=pg.evaluate("caches.open('data-v1').then(c=>c.keys()).then(k=>k.map(r=>new URL(r.url).pathname))")
    pat=[k for k in keys if "/hadith-" in k]
    print(len(keys),sorted(pat))
    ok("/data/hadith-ar/tirmidhi.json" in pat,"hadith-ar cached")
    ok("/data/hadith-ai-ur/bukhari.json" in pat,"hadith-ai-ur cached")
    ok("/data/hadith-extra/nasai.json" in pat,"hadith-extra cached")
    t=pg.evaluate("document.getElementById('offS')&&document.getElementById('offS').textContent");print(t)
    ok(t and "Hadith:" in t and "of" in t,"status line counts hadith files incl. patches")
    print("errors",errs)
