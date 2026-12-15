from playwright.sync_api import sync_playwright
import os,tempfile
EXE=os.environ.get("CHROME_EXE") or None   # None = Playwright's own Chromium
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
# (book, n, needles that must be in the card text, needles that must NOT be)
CASES=[
 ("nasai","3858",["archive.org","sunnah.com differs","Da'if"],["Graders differ"]),
 ("nasai","3903",["Checked against al-Albānī","Graders differ"],[]),
 ("nasai","278",["Checked against al-Albānī","Graders differ"],[]),
 ("nasai","651",["Checked against al-Albānī","Graders differ"],[]),
 ("nasai","2398",["Checked against al-Albānī","Graders differ"],[]),
 ("nasai","3915",["Scholars differ","Graders differ","Shādh"],[]),
 ("ibnmajah","694",["Tamām al-Minnah"],[]),
 ("ibnmajah","2698",["Ṣaḥīḥ at-Targhīb"],[]),
 ("ibnmajah","2430",["Irwāʾ"],[]),
 ("ibnmajah","2611",["Silsilah"],[]),
 ("ibnmajah","1271",["Checked against al-Albānī"],[]),
 ("ibnmajah","1580",["Checked against al-Albānī"],[]),
 ("ibnmajah","2503",["Graders differ"],["Checked against al-Albānī"]),
 ("ibnmajah","2928",["Graders differ"],["Checked against al-Albānī"]),
 ("tirmidhi","2860",["Silsilah"],[]),
 ("tirmidhi","3601",["Targhīb"],[]),
 ("tirmidhi","3679",["Tarājuʿāt"],[]),
 ("tirmidhi","28",["sunnah.com"],["Graders differ"]),   # Dorar-read, one grade + warning
 ("nasai","99",["sunnah.com"],["Graders differ"]),
 ("nasai","836",["al-Albānī"],["Graders differ"]),   # Shamela-read
 ("ibnmajah","1008",["al-Albānī"],["Graders differ"]),
]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE); pg=b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    for bk,n,need,no in CASES:
        pg.goto(f"http://localhost:8099/#hadith-{bk}-{n}"); pg.wait_for_selector("article.hd",timeout=90000); pg.wait_for_timeout(2500)
        c=pg.locator(f"article.hd:has([data-hbm='{bk}|{n}'])").first
        t=c.text_content() or ""
        miss=[x for x in need if x not in t]; bad=[x for x in no if x in t]
        ok(c.count()==1 and not miss and not bad,f"{bk} {n}: needs {need} missing={miss} unwanted={bad}")
    print("errors",errs); ok(not errs,"no pageerrors")
