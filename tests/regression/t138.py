"""Zakat: the sums (gold apart, one metal with cash, everything together, debts, below the niṣāb), livestock tables, crops, honey, treasure, and the evidence links."""
import json
from playwright.sync_api import sync_playwright
U="http://localhost:8099/"
def ok(c,m): print(("PASS " if c else "FAIL ")+m)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":390,"height":844}); er=[]; pg.on("pageerror",lambda e:er.append(str(e)))
    def at(**k):
        pg.goto(U+"#home"); pg.evaluate("z=>localStorage.setItem('zk2',z)",json.dumps(dict(dict(cur="₹",gp=10000,sp=100,gold=[{"g":"","k":"24"}],silver=[{"g":"","p":"999"}]),**k))); pg.goto(U+"#zakat"); pg.wait_for_selector("#zkBody")
        return pg.inner_text("#zkRes .zkdue") if pg.locator("#zkRes .zkdue").count() else ""
    ok("Add the price of gold and silver" in at(gp="",sp=""),"no prices: it says what is missing")
    ok("25,000" in at(gold=[{"g":100,"k":"24"}]),"100 g of 24K at 10,000 = 25,000")
    ok("No zakat due" in at(gold=[{"g":90,"k":"22"}]),"90 g of 22K is 82.5 g pure: below the niṣāb")
    ok("No zakat due" in at(gold=[{"g":80,"k":"24"}],cashHome=1000),"gold below its niṣāb is not joined with cash (Shaykh Dil Muhammad)")
    ok("20,025" in at(gold=[{"g":80,"k":"24"}],cashHome=1000,mix="join"),"…but it is when “everything together” is chosen")
    ok("20,025" not in at(gold=[{"g":80,"k":"24"}],cashHome=100000,mix="own") and "2,500" in pg.inner_text("#zkRes .zkdue"),"cash alone reaches the silver niṣāb: 2.5% of the cash only")
    ok("22,500" in at(gold=[{"g":80,"k":"24"}],cashHome=100000,mix="apart"),"cash may complete the gold (Ibn ʿUthaymīn)")
    ok("2,250" in at(cashHome=100000,dRent=10000),"debts due are taken off"); ok("2,500" in at(cashHome=100000,dRent=10000,debt="keep"),"…not when the other view is chosen")
    # typing
    at(); pg.evaluate("document.querySelectorAll('.shd[open]').forEach(d=>d.open=false)"); pg.click("[data-zs=cash]>summary"); pg.fill("[data-k=bank]","200000"); ok("5,000" in pg.inner_text("#zkRes .zkdue") and "200,000" in pg.inner_text("[data-zs=cash]>summary"),"typing shows the result and the amount on the row")
    pg.evaluate("document.querySelectorAll('.shd[open]').forEach(d=>d.open=false)"); pg.click("[data-zs=gold]>summary"); pg.click("[data-gadd]"); ok(pg.locator("#zkGold .zkg").count()==2,"another piece of gold"); pg.locator("#zkGold [data-gold=k]").last.select_option("other"); pg.fill("[data-gold=ko]","23"); pg.locator("#zkGold [data-gold=g]").last.fill("120"); ok("115 g" in pg.inner_text("#zkGoldT"),"23K typed: 115 g pure of 120"); pg.locator("[data-gdel]").first.click(); ok(pg.locator("#zkGold .zkg").count()==1,"a piece can be removed")
    pg.evaluate("document.querySelectorAll('.shd[open]').forEach(d=>d.open=false)"); pg.click("[data-zs=mix]>summary"); ok(pg.locator("[data-zs=mix] input[name=mix]").count()==3 and "Ibn Bāz" in pg.inner_text("[data-zs=mix]") and "Ibn ʿUthaymīn" in pg.inner_text("[data-zs=mix]"),"three views with who held them"); pg.click("[data-zs=mix] label:nth-child(3)"); ok(pg.is_visible("#zkNb"),"niṣāb by silver or gold")
    pg.reload(); pg.wait_for_selector("#zkBody"); ok("200,000" in pg.inner_text("[data-zs=cash]>summary"),"kept after a reload"); pg.click("[data-zclr]"); ok("Add" in pg.inner_text("[data-zs=cash]>summary"),"Clear amounts")
    # animals
    pg.click("[data-zt=live]")
    for k,L in (("camels",((4,"nothing"),(5,"1 sheep"),(24,"4 sheep"),(25,"1 bint makhāḍ"),(36,"1 bint labūn"),(46,"1 ḥiqqah"),(61,"1 jadhaʿah"),(76,"2 bint labūn"),(91,"2 ḥiqqah"),(130,"2 bint labūn + 1 ḥiqqah"),(150,"3 ḥiqqah"))),("cattle",((29,"nothing"),(30,"1 tabīʿ"),(40,"1 musinnah"),(70,"1 tabīʿ (or tabīʿah) + 1 musinnah"))),("sheep",((39,"nothing"),(40,"1 sheep or goat"),(121,"2"),(201,"3"),(400,"4")))):
        r=[]
        for n,w in L: pg.fill(f"[data-k={k}]",str(n)); r.append(w in pg.locator("#zkLive .zkline").nth(("camels","cattle","sheep").index(k)).inner_text())
        ok(all(r),k+": the table, "+", ".join(str(n) for n,_ in L)); 
    pg.click("[data-zan='1'][data-a=sheep]"); ok(pg.input_value("[data-k=sheep]")=="401","＋ adds one"); pg.uncheck("[data-c=grazing]"); ok("no livestock" in pg.inner_text("#zkLive").lower(),"fed animals: nothing")
    # crops
    pg.click("[data-zt=crops]"); pg.fill("[data-k=crop]","611"); ok("No zakat due" in pg.inner_text("#zkCrop"),"611 kg: below"); pg.fill("[data-k=crop]","1000"); ok("100 kg" in pg.inner_text("#zkCrop"),"rain: a tenth"); pg.click(".zkopt label:nth-child(2)"); ok("50 kg" in pg.inner_text("#zkCrop"),"paid water: half of it"); pg.click(".zkopt label:nth-child(3)"); ok("75 kg" in pg.inner_text("#zkCrop"),"half and half")
    pg.fill("[data-k=honey]","30"); pg.fill("[data-k=rikaz]","1000"); ok("3 kg" in pg.inner_text("#zkHoney") and "200" in pg.inner_text("#zkRikaz"),"honey a tenth, treasure a fifth")
    # rules
    pg.click("[data-zt=ref]"); pg.click("[data-gdv=list]"); ok(pg.locator(".zkref>div").count()==15 and pg.locator("#zkBody a[href*='youtu.be']").count()>40 and pg.locator("#zkBody a.reflink").count()>30,"fifteen rules, with links to the Shaykh’s words and the hadith")
    ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),"nothing scrolls sideways"); print("errors",er); b.close()
