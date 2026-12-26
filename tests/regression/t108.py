from playwright.sync_api import sync_playwright
import os
EXE=os.environ.get("CHROME_EXE") or None
U="http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
# Bookmark a whole duʿāʾ section (stored as "s:<id>" in dua-fav) and reach it from ★ Saved and Home → Bookmarks.
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(U+"#dua-s-salah"); pg.wait_for_selector(".dsfav"); bt=pg.locator("#duaView .lkhd .dsfav")
    ok(bt.get_attribute("aria-label")=="Bookmark this section" and bt.get_attribute("aria-pressed")=="false","section page has a Bookmark this section button")
    bt.click(); pg.wait_for_timeout(200)
    ok(bt.get_attribute("aria-pressed")=="true" and pg.evaluate("JSON.parse(localStorage.getItem('dua-fav')).includes('s:salah')"),"tap saves s:salah")
    pg.goto(U+"#dua-s-morning"); pg.wait_for_selector(".dsfav"); pg.click("#duaView .lkhd .dsfav")
    pg.click("details[data-dk] .dfav >> nth=0"); pg.wait_for_timeout(200)          # one single duʿāʾ too
    pg.goto(U+"#dua-s-prayers"); pg.wait_for_selector("#duaView .lkhd .dsfav"); ok(pg.locator("#duaView .lkhd .dsfav").count()==1,"guide page (How to pray) also has the button")
    pg.goto(U+"#dua"); pg.wait_for_selector(".dgrid")
    ok(pg.locator('a.dcard[href="#dua-s-salah"] .dstar').count()==1 and pg.locator('a.dcard[href="#dua-s-sleep"] .dstar').count()==0,"saved section card shows ★ in the grid")
    pg.click("[data-dtab='2']"); pg.wait_for_timeout(300)
    rows=pg.evaluate("[...document.querySelectorAll('#dBody .dlist a')].map(a=>[a.getAttribute('href'),a.innerText.replace(/\\n/g,' ')])")
    print(rows)
    ok(len(rows)==3 and rows[0][0]=="#dua-s-salah" and rows[1][0]=="#dua-s-morning" and "Whole section" in rows[0][1],"Saved lists the two sections first, then the duʿāʾ")
    ok("3" in pg.inner_text("[data-dtab='2']"),"Saved tab count includes sections")
    pg.click('#dBody a[href="#dua-s-salah"]'); pg.wait_for_timeout(500)
    ok(pg.evaluate("location.hash")=="#dua-s-salah" and pg.locator("#duaView .lkhd .dsfav.on").count()==1,"tapping it opens the Salah section")
    pg.goto(U+"#bookmarks"); pg.wait_for_timeout(800)
    t=pg.inner_text("#bmList"); ok("Whole section" in t and pg.locator('#bmList a[href="#dua-s-morning"]').count()==1,"Home → Bookmarks lists the sections")
    pg.click('#bmList [data-bmo="d"][data-k="s:morning"]'); pg.click('#csSheet [data-bma=del]'); pg.wait_for_timeout(300)
    ok(pg.locator('#bmList a[href="#dua-s-morning"]').count()==0 and not pg.evaluate("JSON.parse(localStorage.getItem('dua-fav')).includes('s:morning')"),"✕ in Bookmarks removes it")
    pg.goto(U+"#dua-s-salah"); pg.wait_for_selector(".dsfav"); pg.click("#duaView .lkhd .dsfav"); pg.wait_for_timeout(200)
    ok(pg.locator("#duaView .lkhd .dsfav").get_attribute("aria-pressed")=="false" and not pg.evaluate("JSON.parse(localStorage.getItem('dua-fav')).includes('s:salah')"),"tap again un-bookmarks")
    pg.evaluate("localStorage.setItem('dua-fav',JSON.stringify(['s:gone']))"); pg.goto(U+"#dua"); pg.wait_for_selector("[data-dtab='2']")
    ok(pg.inner_text("[data-dtab='2']").strip()=="","an unknown section key is ignored")
    print("errors",errs); ok(not errs,"no page errors"); b.close()
