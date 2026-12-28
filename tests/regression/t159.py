"""Namaz and Zakat among All Islamic guides (owner, 2026-12-28): the rows open How to pray and the Zakat rules directly; opened from there the ← goes back
there, from Home it goes Home; both have the share button of a guide, only on that tab, with their own address and a picture; the Cards / List switch under
the tabs does not touch the line above it; the Zakat tile on Home still opens the calculator."""
from playwright.sync_api import sync_playwright
import os
EXE=os.environ.get("CHROME_EXE") or None;U=os.environ.get("T_URL") or "http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
P=(("#namaz-pray","namazView","How to pray",'[data-nztab="times"]','[data-nztab="pray"]'),("#zakat-rules","zakatView","Rules",'[data-zt="crops"]','[data-zt="ref"]'))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);er=[]
    for scheme in ("light","dark"):
        c=b.new_context(viewport={"width":390,"height":844},color_scheme=scheme,service_workers="block");g=c.new_page();g.on("pageerror",lambda e:er.append(str(e)[:300]));g.goto(U+"#home");g.wait_for_timeout(1500)
        H=lambda:g.evaluate("location.hash")
        def go(h):g.evaluate("h=>{location.hash=h}",h);g.wait_for_timeout(500)
        def tap(s):g.click(s);g.wait_for_timeout(500)
        for h,v,tab,other,own in P:
            go("#dua-s-guides");tap(f'#duaView .lkset a[href="{h}"]');back=lambda:g.get_attribute(f"#{v} .back","href");sh=f"#{v} [data-gdshare]"
            ok(H()==h and g.inner_text(f"#{v} .vt [aria-pressed=true] >> nth=0")==tab and g.locator("#rbPill").count()==0,f"{scheme}: {h} opens directly from All Islamic guides");g.screenshot(path=f"/tmp/t159{h[1:]}-{scheme}.png")
            y=g.evaluate("v=>{const A=[...document.querySelectorAll('#'+v+' .lkhx')].map(e=>e.getBoundingClientRect()),s=document.querySelector('#'+v+' .gdvt').getBoundingClientRect();return [A.length,s.top-A[0].bottom]}",v);ok(y[0]==2 and 8<=y[1]<=24,f"the Cards / List switch keeps its distance from the line above ({y[1]:.0f} px)")
            ok(g.evaluate("document.documentElement.scrollWidth<=innerWidth"),"nothing wider than the phone")
            tap(f"#{v} .gdt >> nth=0");ok(back()==h,"a chapter: ← to the page");tap(f"#{v} .back");ok(back()=="#dua-s-guides","…and from the page to All Islamic guides")
            tap(sh);g.wait_for_timeout(2000);t=g.inner_text(".shw pre");ok("/"+h in t and "•" not in t and g.locator("#shPic img").count()==1,"share: its own address and a picture");tap("[data-csx]")
            tap(f"#{v} {other}");ok(g.locator(sh).count()==0,"no share button on another tab");tap(f"#{v} {own}");ok(g.locator(sh).count()==1,"back again on its own")
            tap(f"#{v} .back");ok(H()=="#dua-s-guides","← opens All Islamic guides")
            go("#home");tap(f'#hmGrid a[href="{h.split("-")[0]}"]');ok(back()=="#home","opened from Home: ← to Home")
            if v=="zakatView":ok(g.inner_text("#zakatView .vt [aria-pressed=true] >> nth=0")=="Wealth","the Zakat tile opens the calculator, not the rules")
        go("#dua-s-guides");tap("[data-gdshare=guides]");t=g.inner_text(".shw pre");ok("🕌 Namaz" in t and "🪙 Zakat" in t,"sharing All Islamic guides names them too");c.close()
    er and print(er);ok(not er,"no page errors");b.close()
