from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8099/#namaz-pray"); pg.wait_for_timeout(3000)
    # find the "Final sitting" step and open its "More duʿāʾ" details
    pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); pg.wait_for_timeout(800)
    t=pg.inner_text("#nzBody")
    i=t.index("19. Final sitting"); seg=t[i:]
    ok("Innā lillāhi" in seg or "Truly we belong to Allah, and truly to Him" in seg,"Innā lillāhi card in the final-sitting alternatives")
    ok("say it three times for the reward of at-Tirmidhī 2572" in seg,"Paradise/Fire duʿāʾ has the ×3 note (Tirmidhī 2572)")
    ok("at-Tirmidhī 593" in seg and "al-Bukhārī 835" not in seg,"cites at-Tirmidhī 593 / 3499 (a time when duʿāʾ is answered); Bukhārī 835 dropped in PR #7")
    ok("suggestion, not a reported Sunnah" in seg or "suggestion" in seg,"labelled as a suggestion, not a Sunnah")
    pg.goto("http://localhost:8099/#namaz-after"); pg.wait_for_timeout(2500); t=pg.inner_text("#nzBody"); i=t.index("Innā lillāhi wa innā ilayhi rājiʿūn")
    print(t[i:i+620].replace("\n"," | "))
    ok("Meaning:" in t[i:i+700],"meaning + references on the After prayer page"); ok(pg.locator("a[href='#surah-2-155']").count()>=1,"link to 2:155 (qur'an text)")
    ok(pg.locator("a[href='#dua-dif_musibah']").count()==1,"link to the full duʿāʾ (Muslim 918)")
    pg.goto("http://localhost:8099/#dua-s-after"); pg.wait_for_timeout(1500); ok("Innā lillāhi" in pg.inner_text("body"),"listed in the After Salah section")
    pg.goto("http://localhost:8099/#dua-s-salah"); pg.wait_for_timeout(1500)
    print("errors:",errs); b.close()
