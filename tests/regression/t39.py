from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#namaz-after"); pg.wait_for_timeout(2500)
    for k in ["af_ajirni","af_jannah3"]:
        c=pg.locator(f"[data-nzc='{k}']"); print(k,"counter max:",c.get_attribute("data-max") if c.count() else "none","| link:",pg.locator(f"a.nzcl[href^='#tasbih/{k}/']").get_attribute("href") if pg.locator(f"a.nzcl[href^='#tasbih/{k}/']").count() else "none")
    t=pg.inner_text("#nzBody"); i=t.index("I ask You for Paradise."); print(t[i-10:i+520].replace("\n"," | "))
    pg.goto("http://localhost:8099/#dua-s-after"); pg.wait_for_timeout(1500); tt=pg.inner_text("body"); print("in After Salah section:","Ask Allah for Paradise" in tt,"/","seven times" in tt)
    print("errors:",errs); b.close()
