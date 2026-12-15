from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#namaz-pray"); pg.wait_for_timeout(3000); pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); pg.wait_for_timeout(500)
    t=pg.inner_text("#nzBody"); i=t.index("19. Final sitting"); print(t[i:i+520].replace("\n"," | ")); print([s for s in pg.locator(".nzmore summary").all_inner_texts() if "tashahhud" in s])
    print("errors:",errs); b.close()
