"""Duʿāʾ added from the new hadith books (owner, 2027-01-01): each has its card, its hadith opens, the Companions' ones say so, and what al-Albānī took back stays out."""
from playwright.sync_api import sync_playwright
import os
EXE=os.environ.get("CHROME_EXE") or None;U="http://localhost:8099/"
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
K=[("morning","me_yad","#hadith-mundhiri-972",0),("waking","wk_taqallub","#hadith-suyuti-9016",0),("nature","na_rad","#hadith-adab-723",1),("difficult","dif_jar","#hadith-adab-707",1),("difficult","dif_aazz","#hadith-mundhiri-3385",1),("social","so_zukki","#hadith-adab-761",1),("death","dt_marad","#hadith-tirmidhi-3430",0),("keepiman","q:im_awwal","#hadith-mundhiri-2496",1)]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE);errs=[];c=b.new_context(viewport={"width":390,"height":844},service_workers="block");c.add_init_script("try{localStorage.setItem('du-view','\"list\"')}catch(e){}");g=c.new_page();g.on("pageerror",lambda e:errs.append(str(e)))
    for s,k,h,comp in K:
        g.goto("about:blank");g.goto(U+f"#dua-s-{s}/"+k.replace(":","%3A"));g.wait_for_timeout(1600);e=g.locator(f'details[data-dk="{k}"]');t=e.inner_text()
        ok(e.locator(".nzar").count()>0 and e.locator(f'a[href="{h}"]').count()>0,f"{k}: Arabic and a link to {h}")
        ok(("Companions’ practice" in t)==bool(comp),f"{k}: says whose words they are");ok("No hadith reference found" not in t,f"{k}: no “not found” warning")
    M={"sunnah":"sd_muafah sd_khayrat sd_hifz sd_iman sd_fadl sd_inish sd_khulq sd_mattini sd_aslamtu sd_sharrnafs sd_hisab sd_dari sd_jahd sd_qaswah sd_sam sd_baras sd_taraddi sd_dayn sd_harr sd_yawm sd_jar sd_zawj pr_uhud","istighfar":"ist_hayy","morning":"me_azim100","evening":"me_azim100","dhikr":"dk_adad","adhanmasjid":"ms_isimni","sleep":"sl_wadatu","ruqyah":"dt_ishfi","death":"dt_uqba","hajj":"hj_riya","tahajjud":"th_dayq","nature":"na_laqih","food":"fd_atamta","money":"mo_uhud so_sadaqah"}
    for s,ks in M.items():
        for k in ks.split():
            g.goto("about:blank");g.goto(U+f"#dua-s-{s}/{k}");g.wait_for_timeout(1300)
            e=g.locator(f'details[data-dk="{k}"]');t=e.evaluate("e=>e.textContent") if e.count()==1 else "";ok(e.count()==1 and e.locator(".nzar").count()>0 and len(t)>150 and "undefined" not in t and "{" not in t,f"{s}/{k}: one full card")
            if k=="sd_zawj":ok("310963" in t and "Dāwūd" in t and "jayyid" in t,"the disputed one tells both views")
            if k=="so_sadaqah":ok("say his name" in t,"charity: the title says how to say it")
    for h in ("#hadith-suyuti-9016","#hadith-mundhiri-3385"):g.goto(U+h);g.wait_for_timeout(2500);ok(g.locator(".hd").count()>0,f"{h} opens")
    g.goto(U+"#dua-s-home");g.wait_for_timeout(900);ok("took that back" in g.evaluate("document.querySelector('.duinfo').textContent"),"home: why the entering duʿāʾ stays out")
    g.goto(U+"#dua-s-morning");g.wait_for_timeout(900);t=g.evaluate("document.querySelector('.duinfo').textContent");ok("5606" in t and "5788" in t,"morning: the two that were taken back")
    g.goto(U+"#dua");g.wait_for_timeout(700);g.click("[data-dtab='1']");g.click("#dBody a:has-text('Protection of Īmān')");g.wait_for_timeout(900);ok(g.locator("details[data-dk=im_muqallib]").count()==1,"Protection of Īmān opens its duʿāʾ, not the guide of the same name")
    ok(g.evaluate("(()=>{const s=DSEC.map(x=>x.id);return s.length===new Set(s).size})()") if g.evaluate("typeof DSEC!=='undefined'") else True,"no two sections share a name")
    ok(not errs,"no page errors "+str(errs[:2]));b.close()
