"""Namaz: times with settings and reminders in sheets, the prayer as 20 swipe cards, what is said after it (Sunnah and suggestions kept apart), attendance.
Holds what t39–t45 and t59 checked on the old one-page layout."""
from playwright.sync_api import sync_playwright
U="http://localhost:8099/"
def ok(c,m): print(("PASS " if c else "FAIL ")+m)
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={"width":390,"height":844},timezone_id="Asia/Kolkata"); c.add_init_script("Object.defineProperty(Notification,'permission',{get:()=>'granted'})"); pg=c.new_page(); er=[]; pg.on("pageerror",lambda e:er.append(str(e)))
    pg.goto(U+"#home"); pg.evaluate("localStorage.setItem('nz-place',JSON.stringify({name:'Delhi, India',lat:28.61,lon:77.21,tz:'Asia/Kolkata'}))")
    pg.goto(U+"#namaz"); pg.reload(); pg.wait_for_selector(".nztab li"); B=lambda: pg.inner_text("#nzBody")
    ok(pg.locator(".nztab [data-nzk]").count()==6 and "Next prayer" in B() and "Delhi" in pg.inner_text(".lkhd:visible"),"six times, the next prayer and the place")
    ok(all(x in B() for x in ("First third of the night","Midnight","Last third of the night","Tahajjud")),"the times of the night")
    pg.click("#nzWhy>summary"); w=pg.inner_text("#nzWhy"); ok(all(x in w for x in ("Imsāk","12602","al-Bukhārī 597","shadow equals its length","has no exception for these times")),"why: imsāk, forbidden times, a forgotten prayer, ʿAṣr"); ok(pg.locator("#nzWhy a.reflink").count()>=4,"…with links")
    t0=pg.inner_text(".nztab [data-nzk=fajr] .nzt"); pg.click("#nzSetB"); pg.wait_for_selector("#csSheet #nzMeth"); pg.click("[data-nza='1'][data-k=fajr]"); pg.click("[data-nza='1'][data-k=fajr]")
    ok(pg.input_value("[data-nzadj=fajr]")=="2" and pg.inner_text(".nztab [data-nzk=fajr] .nzt")!=t0,"Match your masjid moves the time at once"); mid=pg.inner_text(".nzev li:nth-child(3) .nzt")
    pg.click("#csSheet [data-csg=nzn] [data-v=sunrise]"); pg.wait_for_timeout(200); ok(pg.inner_text(".nzev li:nth-child(3) .nzt")!=mid,"the night can end at sunrise"); pg.select_option("#nzMeth","Egyptian"); ok(pg.evaluate("JSON.parse(localStorage['nz-set']).method")=="Egyptian","the method is saved")
    pg.click("#csSheet .csdone"); pg.click("#nzMD"); ok(pg.locator("#csSheet .nzmon tr").count()>=29,"the month’s timetable"); pg.click("#csSheet .csdone")
    pg.click("[data-ntopen]"); pg.wait_for_selector("#ntCard"); ok(pg.locator("#ntCard [data-ntp]").count()==11 and pg.evaluate("[...document.querySelectorAll('#ntCard [data-ntp]:checked')].map(x=>x.dataset.ntp)+''")=="plOn","reminders: eleven kinds, all off (the planner’s only speaks for tasks that ask for it)")
    if pg.locator("#ntOn").count(): pg.click("#ntOn"); pg.wait_for_timeout(500); pg.check("[data-ntp=fajr]"); ok(pg.evaluate("JSON.parse(localStorage['nt-cfg']).pr.fajr")==1,"a reminder can be switched on")
    pg.click("#csSheet .csdone"); ok("On" in pg.inner_text("[data-ntopen]"),"the row says On")
    # how to pray
    pg.click("[data-nztab=pray]"); ok(pg.evaluate("location.hash")=="#namaz-pray" and pg.locator("#nzBody .gdt").count()==7,"How to pray: seven parts"); pg.click("[data-gdv=list]"); ok(pg.locator("details.nzsec").count()==7,"How to pray: seven parts in the list too"); pg.click("[data-gdv=cards]"); pg.click("#nzBody .qcont"); pg.wait_for_selector(".rail")
    ok(pg.locator(".rail>li").count()==20 and "Step 1 of 20" in pg.inner_text(".rail>li"),"twenty steps as cards")
    pg.goto(U+"#namaz-pray/19"); pg.wait_for_timeout(700); L=pg.locator(".rail>li").nth(18); L.locator("details.nzmore").evaluate_all("x=>x.forEach(d=>d.open=true)"); t=L.inner_text()
    ok(pg.evaluate("(()=>{const o=document.querySelector('.rail'),l=o.children[18];return Math.abs(l.getBoundingClientRect().left+l.offsetWidth/2-innerWidth/2)<12})()"),"a link to a step opens that card")
    ok("Final sitting" in t and any("More duʿāʾ for this position (13)" in x for x in L.locator(".nzmore summary").all_inner_texts()),"the final sitting has its 13 more duʿāʾ")
    for n in ("say it three times for the reward of at-Tirmidhī 2572","at-Tirmidhī 593","suggestion, not a reported Sunnah","Saying it in the last sitting too is a suggestion","after Fajr and after Maghrib (Abū Dāwūd 5079","especially in the last ten nights","Innā lillāhi"): ok(n in t,"final sitting: "+n)
    ok("al-Bukhārī 835" not in t,"al-Bukhārī 835 is not cited there"); pg.goto(U+"#namaz-pray/16"); pg.wait_for_timeout(600); ok("al-Bukhārī 6265" in pg.locator(".rail>li").nth(15).inner_text(),"the wording Ibn Masʿūd used is noted at the tashahhud"); pg.locator(".rail>li").nth(15).locator("a[href='#namaz-pray/19']").click(); pg.wait_for_timeout(700); ok(pg.evaluate("location.hash")=="#namaz-pray/19","“step 19” is a link to its card")
    # after
    pg.goto(U+"#namaz-after"); pg.wait_for_selector("#nzBody .dsec"); ok(pg.locator("#nzBody .dsec>li").count()==19 and "Forgiveness for the living and the dead" in B(),"all duʿāʾ of the After page are listed"); ok(pg.locator("#nzBody .dwhen",has_text="a suggestion of this app").count()==4 and "a suggestion" in pg.inner_text("#dli-af_jannah3"),"suggestions are marked")
    pg.locator("#nzBody .lkf>summary").click(); t=B(); ok(all(x in t for x in ("33 + 33 + 33","Muslim 597","an-Nasāʾī (as-Sunan al-Kubrā)","ʿUqbah","Meaning:","is a suggestion of this app, not a reported Sunnah","Muslim 2732")),"the evidence and the meanings are there")
    ok(pg.locator("#nzBody a[href^='#surah-2-155']").count()>=1 and pg.locator("#nzBody a[href='#dua-dif_musibah']").count()==1 and pg.locator("#nzBody a[href='#dua-s-ummah']").count()==1,"…and their links")
    for k,n in (("af_ajirni","Sunnah: after Fajr and after Maghrib (Abū Dāwūd 5079); after the other prayers it is a suggestion"),("rm_qadr","Sunnah: Laylat al-Qadr (at-Tirmidhī 3513)"),("sb_jannah","After the prayer it is a suggestion"),("af_jannah3","at-Tirmidhī 2572"),("af_tahlil10","at-Tirmidhī 3534"),("after5","told Muʿādh")):
        pg.goto(U+"#dua-s-after/"+k); pg.wait_for_timeout(500); ok(n in pg.inner_text("#dli-"+k),k+": its card says what the Sunnah is")
    pg.goto(U+"#dua-s-after/af_ajirni"); pg.wait_for_timeout(400); ok(pg.get_attribute("#dli-af_ajirni [data-nzc]","data-max")=="7" and pg.locator("#dli-af_ajirni a.nzcl").count()==1,"seven times, with the Tasbīḥ link")
    # attendance
    pg.goto(U+"#namaz-att"); pg.wait_for_selector(".atr"); n=pg.locator(".atr").count(); pg.click("#attMore"); ok(pg.locator(".atr").count()==n+30,"30 more days"); ok("al-Bukhārī 306" in pg.locator("#attBody .lkf").last.evaluate("e=>e.textContent"),"how marking works, with P")
    ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),"nothing scrolls sideways"); print("errors",er); b.close()
