"""Duʿāʾ: a section is a list, a duʿāʾ opens as swipe cards, counts of the morning adhkār are kept for that half of the day."""
import re
from playwright.sync_api import sync_playwright
U="http://localhost:8099/"
def ok(c,m): print(("PASS " if c else "FAIL ")+m)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":390,"height":844}); er=[]; pg.on("pageerror",lambda e:er.append(str(e)))
    pg.goto(U+"#dua-s-morning"); pg.wait_for_selector(".dsec li"); n=pg.locator(".dsec>li").count()
    ok(n>15 and pg.locator(".dsec.rail").count()==0,"a section opens as a list")
    pg.fill("#dSQ","istighf"); v=pg.evaluate("[...document.querySelectorAll('.dsec>li')].filter(x=>x.offsetHeight).length"); ok(0<v<n,f"the search box filters the section ({v} of {n})"); pg.fill("#dSQ","")
    pg.click(".dsec>li:nth-child(5) summary b"); pg.wait_for_selector(".dsec.rail"); pg.wait_for_timeout(500)
    k5=pg.evaluate("document.querySelector('.dsec>li:nth-child(5) details').dataset.dk")
    c=lambda: pg.evaluate("(()=>{const o=document.querySelector('.dsec.rail'),m=o.scrollLeft+o.clientWidth/2;return [...o.children].findIndex(l=>l.offsetLeft-o.offsetLeft<=m&&l.offsetLeft-o.offsetLeft+l.clientWidth>=m)+1})()")
    ok(c()==5 and k5 in pg.evaluate("location.hash"),"the tapped duʿāʾ is the card on the screen")
    ok(pg.evaluate("[...document.querySelectorAll('.dsec.rail .dbody')].filter(x=>x.innerHTML).length") in(4,5,6,7),"this card and up to three on each side are filled in, not all")
    pg.evaluate("(()=>{const o=document.querySelector('.dsec.rail'),l=o.children[5];o.scrollTo(l.offsetLeft-o.offsetLeft-24,0)})()"); pg.wait_for_timeout(700)
    ok(c()==6 and k5 not in pg.evaluate("location.hash"),"swiping moves to the next card and the address follows")
    ok(pg.evaluate("document.querySelectorAll('.dsec.rail>li')[6].querySelector('.dbody').innerHTML.length")>200,"the next neighbour is filled in")
    ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),"the page itself does not scroll sideways")
    a=pg.evaluate("(()=>{const x=document.querySelectorAll('.dsec.rail>li')[4].querySelector('.nzref a.reflink');return [x.getAttribute('href'),x.offsetHeight]})()"); ok(a[0].startswith("#hadith-") and a[1]<40,"the reference is a plain link to the hadith")
    pg.evaluate("document.querySelectorAll('.dsec.rail>li')[4].querySelector('[data-nzc]').click()"); pg.wait_for_timeout(100)
    pg.reload(); pg.wait_for_selector(".dsec.rail"); pg.click("#duaView .lkhd .lkic"); pg.wait_for_function("!document.querySelector('.dsec.rail')")
    ok(pg.locator(".dsec>li:nth-child(5).ok").count()==1 and pg.locator(".dsec>li.ok").count()==1,"a duʿāʾ said is ticked in the list, also after a reload")
    if pg.evaluate("new Date().getHours()>=4&&new Date().getHours()<14"):
        pg.goto(U+"#dua"); pg.wait_for_selector(".dunow"); ok(f"1 of {n} done" in pg.inner_text(".dunow"),"the green card shows how many are done")
    pg.evaluate("(()=>{const x=JSON.parse(localStorage['dua-cnt']);x.p='2020-01-01a';localStorage['dua-cnt']=JSON.stringify(x)})()"); pg.goto(U+"#dua-s-morning"); pg.reload(); pg.wait_for_selector(".dsec li")
    ok(pg.locator(".dsec>li.ok").count()==0,"the counts start again in the next half of the day")
    # play all moves through the cards
    pg.evaluate("window.speechSynthesis.speak=u=>setTimeout(()=>u.onend&&u.onend({}),150);HTMLMediaElement.prototype.play=function(){setTimeout(()=>{this.onplaying&&this.onplaying();this.dispatchEvent(new Event('playing'));setTimeout(()=>{this.onended&&this.onended();this.dispatchEvent(new Event('ended'))},150)},30);return Promise.resolve()}")
    pg.click("#dPlayAll"); pg.wait_for_selector(".dsec.rail"); pg.wait_for_timeout(1200)
    ok(pg.locator(".dsec.rail>li.now").count()==1 and "Stop" in pg.inner_text("#dPlayAll"),"Play all opens the cards and starts")
    pg.click("#dPlayAll"); pg.wait_for_timeout(700); ok("Play all" in pg.inner_text("#dPlayAll"),"tapping again stops")
    print("errors",er); b.close()
