# Counting: buzz, the next card by itself, one setting; whole sūrahs on the card; Namaz → After = After Salah (owner, 2026-12-27)
import os
from playwright.sync_api import sync_playwright
U="http://localhost:8099/";EXE=os.environ.get("CHROME_EXE") or None;bad=0
def ok(c,t):
    global bad;bad+=not c;print("PASS" if c else "FAIL",t)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);c=b.new_context(viewport={"width":390,"height":844},service_workers="block");g=c.new_page();errs=[];g.on("pageerror",lambda e:errs.append(str(e)))
    g.add_init_script("window.__v=[];navigator.vibrate=x=>{window.__v.push(x);return true}")
    def go(h,w=700):g.goto("about:blank");g.goto(U+h);g.wait_for_timeout(w)
    H=lambda:g.evaluate("decodeURIComponent(location.hash)");V=lambda:g.evaluate("window.__v.splice(0)");tap=lambda:g.evaluate("document.querySelector('.rlcnt').click()")
    # cards
    go("#dua-s-after");g.click(".dsec>li:nth-child(1) summary b");g.wait_for_timeout(600);tap();ok(V()==[40],"a tap: short buzz");tap();g.wait_for_timeout(900);ok(H().endswith("/astaghfirullah"),"2 of 3: the card stays");V();tap();ok(V()==[500],"3 of 3: long buzz");g.wait_for_timeout(1600);ok(H().endswith("/after1"),"then the next card by itself "+H())
    tap();g.evaluate("document.querySelector('.rlbar [data-nzr]').click()");g.wait_for_timeout(1300);ok(H().endswith("/after1"),"reset at once: the card stays")
    # the sūrahs on the card
    go("#dua-s-after/q:quls1",1800);T=g.evaluate("(()=>{const d=document.querySelector('[data-dk=\"q:quls1\"] .dbody');return {ar:d.querySelectorAll('.nzay').length,one:d.querySelectorAll('.nzar').length,tr:d.querySelectorAll('.nztl').length,ur:d.querySelectorAll('.nzur').length,h:[...d.querySelectorAll('.dqs')].map(x=>x.firstChild.textContent.trim()),b:d.querySelectorAll('.bism').length,all:d.textContent}})()")
    ok((T["ar"],T["one"],T["tr"],T["ur"],T["b"])==(15,3,3,3,3) and T["h"]==["Al-Ikhlas","Al-Falaq","An-Nas"],f"three sūrahs one after the other, each as one block (Arabic, transliteration, meaning): {T['ar']} āyāt {T['h']}");ok("He is Allah" in T["all"] and "lord of daybreak" in T["all"].lower() or "Lord of daybreak" in T["all"] or "daybreak" in T["all"],"with the meaning")
    d=g.evaluate("(async()=>{const o={};for(const s of [112,113,114])o[s]=(await (await fetch('/data/surahs/'+s+'.json')).json()).texts.map(x=>x.ar);return o})()");got=g.evaluate("[...document.querySelectorAll('[data-dk=\"q:quls1\"] .nzay')].map(p=>{const q=p.cloneNode(true);q.querySelectorAll('.small').forEach(x=>x.remove());return q.textContent.trim()})")
    exp=[x for s in("112","113","114") for x in (d[s] or [])];ok(len(exp)==15 and got==exp,f"the Arabic is the Quran data, letter for letter ({len(exp)} compared)")
    # the list opens the next one
    go("#dua-s-after");g.click("[data-gdv=list]");g.wait_for_timeout(300);g.click("[data-dk=after1] summary b");g.wait_for_timeout(300);g.click("[data-dk=after1] [data-nzc]");g.wait_for_timeout(1300);ok(g.evaluate("[...document.querySelectorAll('.dsec details[open]')].map(d=>d.dataset.dk).join()")=="after2" and g.locator("#dli-after1.ok").count()==1,"list: ticked, the next one opens")
    # one setting for all
    go("#namaz-after");g.click("#nzSetB");g.wait_for_selector("[data-cntnext]");g.click("[data-cntnext]");g.click("#csSheet .csdone");g.click("[data-dk=after2] summary b");g.wait_for_timeout(300);g.click("[data-dk=after2] [data-nzc]");g.wait_for_timeout(1300);ok(g.locator("[data-dk=after2][open]").count()==1,"switched off on the Namaz page: the list stays")
    g.evaluate("localStorage.setItem('du-view','\"cards\"')");go("#dua-s-morning/me_sayyid");a=H();tap();g.wait_for_timeout(1500);ok(H()==a,"and the cards of the morning adhkār stay too");go("#dua-s-morning");g.click("[data-dset]");ok(not g.is_checked("[data-cntnext]"),"the same switch on the duʿāʾ page is off");g.click("[data-cntnext]")
    go("#dua-s-evening/me_sayyid");a=H();g.evaluate("document.querySelector('.rlbar [data-nzr]').click()");tap();g.wait_for_timeout(1500);ok(H()!=a,"switched on again: it goes on")
    # vibration off in the Tasbīḥ
    g.evaluate("localStorage.setItem('tsb','{\"vib\":false}')");go("#dua-s-after/after1");tap();ok(V()==[],"Vibrate off: no buzz on the cards");g.evaluate("localStorage.removeItem('tsb')")
    # Namaz → After is the same list
    go("#dua-s-after");A=g.evaluate("[...document.querySelectorAll('.dsec>li')].map(l=>l.id+l.querySelector('summary').textContent)");X=g.inner_text(".duinfo");go("#namaz-after");B=g.evaluate("[...document.querySelectorAll('.dsec>li')].map(l=>l.id+l.querySelector('summary').textContent)");ok(A==B and len(A)==19 and X==g.inner_text(".duinfo"),"Namaz → After = After Salah, 19 duʿāʾ and what stands under them")
    ok(g.locator("#dPlayAll").count()==1 and g.locator(".dsec").count()==1,"only one such list in the page");g.fill("#dSQ","kurs");ok(g.locator(".dsec>li:not(.hide)").count()==1,"its search works");g.fill("#dSQ","")
    g.click(".dsec>li:nth-child(2) summary b");g.wait_for_timeout(700);ok(H()=="#namaz-after/after1" and g.locator("#namazView .rail").count()==1 and g.locator("#rbPill").count()==0,"a card opens inside Namaz, one back button");tap();g.wait_for_timeout(1600);ok(H()=="#namaz-after/after2","it counts and goes on there "+H());g.reload();g.wait_for_timeout(900);ok(H()=="#namaz-after/after2" and g.locator("#namazView .rail").count()==1,"also after a reload")
    g.click("#namazView .back");g.wait_for_timeout(600);ok(H()=="#namaz-after" and g.locator("#nzBody .dsec").count()==1,"and back to the list");g.evaluate("HTMLMediaElement.prototype.play=function(){return new Promise(()=>{})};0");g.click("#dPlayAll");g.wait_for_timeout(1200);ok(H().startswith("#namaz-after/") and g.locator("#namazView li.now").count()==1,"Play all plays there too");g.click("#dPlayAll")
    g.evaluate("location.hash='#dua-s-after'");g.wait_for_timeout(600);ok(g.locator(".dsec").count()==1 and g.locator("#duaView .dsec").count()==1,"the duʿāʾ page: its own list, only one in the page")
    # a section counted to the end starts again (without a reload)
    g.evaluate("location.hash='#dua-s-after/astaghfirullah'");g.wait_for_timeout(700)
    for i in range(19):
        g.evaluate("(()=>{const x=()=>document.querySelector('.rlcnt');for(let i=0;i<110&&!x().classList.contains('done');i++)x().click()})()");g.wait_for_timeout(1500 if i<18 else 300)
    ok(H().endswith("/witr_after") and g.locator(".rlcnt.done").count()==1,"nineteen cards, one after the other, without touching Next");g.evaluate("location.hash='#namaz-after'");g.wait_for_timeout(500);ok(g.locator(".dsec li.ok").count()==19,"all ticked on the Namaz page")
    g.evaluate("location.hash='#dua-s-after/after1'");g.wait_for_timeout(700);ok(g.inner_text(".rlcnt .rlb").replace(" ","")=="0/1","after the next prayer it starts again at 0")
    ok(not errs,"no page errors "+str(errs[:2]));b.close()
raise SystemExit(1 if bad else 0)
