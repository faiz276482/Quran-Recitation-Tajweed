"""Pre-render one real URL per section (e.g. /dua/morning/) for search engines and AI crawlers.
Each page = the built index.html with its own title/description/canonical, a route that opens the right
section, and the section's text in plain HTML (removed as soon as the app starts). Run after split.py + bump_version.py."""
import json,re,os,html,subprocess,sys
import os as _os
from source import ROOT, TMP

import source
OUT=_os.path.join(ROOT,'site'); U='https://quran-recitation-tajweed.netlify.app'
s=source.read(); base=open(OUT+'/index.html').read()
esc=lambda t:html.escape(str(t),quote=True)
def strip(t): return re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',str(t))).strip()
BR=re.compile(r'\[\[([^|\]]+)\|[^\]]*\]\]')   # [[words|where]] in guide texts: the words alone
def trplain(t): return re.sub(r'\{[a-z]+:([^}]*)\}',r'\1',t or '')
D=json.loads(re.search(r'<script type="application/json" id="nz-adhkar">(.*?)</script>',s,re.S).group(1))
subprocess.run([sys.executable,_os.path.join(ROOT,'scripts','extract.py')],check=True,capture_output=True)
X=json.load(open(TMP+'/sec.json')); DSEC=X['DSEC']; DQ=X['DQ']
dec=json.JSONDecoder()
def jconst(key):
    a=s.index(key)+len(key);return dec.raw_decode(s,a)[0]
G={'prayers':jconst('const PRAYERS='),'hajjguide':jconst('const HAJJ='),'ramguide':jconst('const RAMADAN='),'give':jconst(',GIVE='),'bidah':jconst('const BIDAH='),'shirk':jconst('const SHIRK=')}
G.update({x['id']:x for n in ('FAMILY','FAITH','SEERAH','MEDICINE') for x in jconst(f'const {n}=')})
G['pillars']=dict(t="Pillars of Islam",intro="Islam is built on five pillars (al-Bukhārī 8, Muslim 16): the Shahādah, the prayer, zakāh, fasting Ramaḍān and Ḥajj — what each is, its key rulings and its evidence.",secs=jconst('const PIL='),top=["pe_jibril"])
SURAHS=json.loads(re.search(r'<script type="application/json" id="surahs">(.*?)</script>',s,re.S).group(1))
def card(k):
    if k.startswith('q:'):
        q=DQ.get(k[2:]);
        return f'<article><h3>{esc(q.get("title") or q.get("t"))}</h3><p>{esc(q.get("ref",""))}</p></article>' if q else ''
    v=D.get(k)
    if not isinstance(v,dict): return ''
    g='; '.join(v.get('grades') or [])
    return (f'<article><h3>{esc(v.get("title") or v.get("ref",""))}</h3><p lang="ar" dir="rtl">{esc(v["ar"])}</p>'
            +(f'<p><i>{esc(trplain(v.get("tr")))}</i></p>' if v.get('tr') else '')
            +f'<p>{esc(v.get("en",""))}</p>'+(f'<p lang="ur" dir="rtl">{esc(v["ur"])}</p>' if v.get('ur') else '')
            +f'<p><small>{esc(v.get("ref",""))}{(" — "+esc(g)) if g else ""}</small></p></article>')
def guide_html(Gd):
    h=''.join(card(k) for k in Gd.get('top',[]))
    for x in Gd['secs']:
        h+=f'<section><h2>{esc(x["t"])}</h2>'+(f'<p>{esc(x["what"])}</p>' if x.get('what') else '')
        h+=''.join(f"<p>{esc(BR.sub(r'\1',re.sub(r' ?\{\{.+?\}\}','',t)))}</p>" for t in x.get('story',[]))
        if x.get('orgs'): h+='<ul>'+''.join(f'<li><a href="{esc(u)}">{esc(n)}</a> — {esc(d)}</li>' for n,d,u in x['orgs'])+'</ul>'
        if x.get('steps'): h+='<ol>'+''.join(f'<li>{esc(t)}</li>' for t in x['steps'])+'</ol>'
        if x.get('pts'): h+='<ul>'+''.join('<li>'+(f'<b>{esc(x["titles"][i])}</b> — ' if x.get('titles') else '')+f'{esc(BR.sub(r'\1',t))}</li>' for i,t in enumerate(x['pts']))+'</ul>'
        h+=''.join(card(k) for k in x.get('ev',[]))+'</section>'
    return h
P=[]  # (path, hash, title, description, body_html, crumbs)
SITE="Quran Tajweed Reader"
def add(path,hsh,title,desc,body,crumbs): P.append((path,hsh,title,desc,body,crumbs))
# Duʿāʾ sections
add('/dua/','#dua',"Duʿāʾ & Dhikr with references — morning & evening adhkār, prayer, sleep, travel","Authentic duʿāʾ and dhikr from the Qurʾān and ṣaḥīḥ hadith, each with Arabic, transliteration, English, Urdu, audio and its reference and grading.",
    '<ul>'+''.join(f'<li><a href="/dua/{x["id"]}/">{esc(x["t"])}</a></li>' for x in DSEC if x['tab'] in (0,1) and x.get('items'))+'</ul>',[("Duʿāʾ & Dhikr","/dua/")])
for x in DSEC:
    if x['tab'] not in (0,1,3) or not x.get('items'): continue
    kind="feeling" if x['tab']==3 else "dua"
    path=f'/dua/{x["id"]}/' if x['tab']!=3 else f'/dua/feeling/{x["id"][3:]}/'
    t=x['t']
    title=(f"Duʿāʾ when feeling {t.lower()} — authentic duʿāʾ with references" if kind=="feeling" else
           f"{t} — authentic duʿāʾ & dhikr with Arabic, transliteration and references")
    if x['id']=='names': title="Names of Allah proven in the Qurʾān and authentic hadith — with meanings"
    if x['id']=='morning': title="Morning adhkār (Ṣubḥ) — authentic dhikr with Arabic, transliteration, English & Urdu"
    if x['id']=='evening': title="Evening adhkār (Masāʾ) — authentic dhikr with Arabic, transliteration, English & Urdu"
    desc=((x.get('about')+' ' if x.get('about') else '')+f"{len(x['items'])} authentic duʿāʾ with Arabic, transliteration, English and Urdu meaning, audio, and the hadith reference and grading of each.")[:300]
    body=(f'<p>{esc(x.get("about",""))}</p>' if x.get('about') else '')+''.join(card(k) for k in x['items'])
    if x.get('weak'): body+='<section><h2>Left out — weak or not proven</h2><ul>'+''.join(f'<li>{esc(w)}</li>' for w in x['weak'])+'</ul></section>'
    add(path,f'#dua-s-{x["id"]}',title,desc,body,[("Duʿāʾ & Dhikr","/dua/"),(t,path)])
# Guides
GP={'pillars':('/pillars-of-islam/',"Pillars of Islam — the five pillars explained with Qurʾān and hadith evidence"),
    'prayers':('/namaz/sunnah-prayers/',"Sunnah & special prayers — Witr, Tahajjud, Tarāwīḥ, Ḍuḥā, ʿĪd, Janāzah, Eclipse, Istisqāʾ, Istikhārah"),
    'hajjguide':('/hajj-umrah/',"Ḥajj & ʿUmrah step by step — iḥrām, ṭawāf, saʿy, fidyah, with hadith evidence"),
    'ramguide':('/ramadan-eid/',"Ramaḍān & ʿĪd guide — moon sighting, what breaks the fast, fidyah, Laylat al-Qadr, Zakāt al-Fiṭr, qurbānī"),
    'bidah':('/bidah/',"Bidʿah — what it is and how to stay safe, with evidence from the Qurʾān and Sunnah"),
    'shirk':('/shirk/',"Shirk — major and minor shirk, tawḥīd and how to repent, with evidence"),
    'purify':('/purification/',"Purification — wuḍūʾ, ghusl, tayammum and menstruation step by step, with evidence"),
    'iman':('/pillars-of-iman/',"Pillars of Īmān — Allah, angels, books, messengers, the Last Day and the decree, with evidence"),
    'tawbah':('/tawbah/',"Tawbah and major sins — how to repent, and what to stay away from, with evidence"),
    'seerah':('/seerah/',"Life of the Prophet ﷺ — the Sīrah in order, from the Qurʾān and authentic hadith"),
    'medicine':('/islamic-medicine/',"Islamic medicine — illness, treatment and healing in the Qurʾān and authentic Sunnah"),
    'virasat':('/inheritance/',"Inheritance in Islam (mīrāth) — who gets how much, with a calculator and evidence"),
    'janazah':('/janazah/',"Janāzah — washing, shroud, prayer, burial and grief, with evidence"),
    'nikah':('/nikah/',"Nikāḥ — choosing, consent, guardian, mahr, walīmah and living together, with evidence"),
    'newborn':('/new-baby/',"A new baby — taḥnīk, name, ʿaqīqah and the seventh day, with evidence"),
    'give':('/give/',"Give your ṣadaqah and zakāh — registered charities and the virtues of giving")}
for gid,(path,title) in GP.items():
    Gd=G[gid];desc=strip(Gd.get('intro',''))[:300]
    add(path,f'#dua-s-{gid}',title,desc,f'<p>{esc(Gd.get("intro",""))}</p>'+guide_html(Gd),[(title.split(" — ")[0],path)])
# Namaz
steps=re.findall(r'\["(\d+\. [^"]+)","((?:[^"\\]|\\.)*)"',s[s.index('const NZ_STEPS=['):s.index('const NZ_RAKAH=')])
nzbody='<ol>'+''.join(f'<li><b>{esc(t[t.index(" ")+1:])}</b> — {esc(strip(d.encode().decode("unicode_escape") if "\\\\u" in d else d))}</li>' for t,d in steps)+'</ol>'
add('/namaz/','#namaz',"Prayer times & Namaz guide — how to pray step by step (Ṣifat Ṣalāt an-Nabī)","Prayer times for your location, the step-by-step method of the prayer following al-Albānī’s Ṣifat Ṣalāt an-Nabī, the duʿāʾ of each position, and the dhikr after prayer.",'<p><a href="/namaz/how-to-pray/">How to pray</a> · <a href="/namaz/after-prayer/">Dhikr after prayer</a> · <a href="/namaz/sunnah-prayers/">Sunnah & special prayers</a></p>',[("Namaz","/namaz/")])
add('/namaz/how-to-pray/','#namaz-pray',"How to pray Namaz step by step — every rakʿah, tashahhud, joining late (masbūq)","The prayer of the Prophet ﷺ step by step: wuḍūʾ, every position and its duʿāʾ, each rakʿah in order, the first and final tashahhud, a rakʿah map for every prayer, joining the jamāʿah late, and sujūd as-sahw — with hadith references.",nzbody,[("Namaz","/namaz/"),("How to pray","/namaz/how-to-pray/")])
add('/namaz/after-prayer/','#namaz-after',"Dhikr after the prayer — astaghfirullāh, tasbīḥ 33×3, Āyat al-Kursī, with references","The dhikr the Prophet ﷺ said after every obligatory prayer, with Arabic, transliteration, meaning and hadith references.",''.join(card(k) for k in ["astaghfirullah","after1","after2","after3","subhanallah","alhamdulillah","takbir","after4","after5","af_tahlil10"]),[("Namaz","/namaz/"),("After prayer","/namaz/after-prayer/")])
# Tools
add('/zakat-calculator/','#zakat',"Zakat calculator — niṣāb by gold or silver, 2.5% on savings, gold and trade goods","Free Zakat calculator: enter cash, gold, silver, trade goods and debts; it checks the niṣāb (87.48 g gold or 612.36 g silver) and calculates 2.5%, with the hadith evidence.","<p>Calculate your zakāh: cash and savings, gold (24K/22K/21K/18K), silver, trade goods, money owed to you and debts due now. Niṣāb by gold (87.48 g) or silver (612.36 g); 2.5% when wealth reaches the niṣāb for a lunar year (al-Bukhārī 1454; Abū Dāwūd 1573).</p>",[("Zakat calculator","/zakat-calculator/")])
add('/tasbih/','#tasbih',"Tasbīḥ counter — count your dhikr with a target and pick a dhikr","A simple tasbīḥ counter with a target, undo, reset, total count, a full-screen mode and dhikr to pick from the authentic lists.","<p>Count your dhikr on your phone: set a target, tap to count, and choose a dhikr from Dhikr for All Times, Praises of Allah or After Salah.</p>",[("Tasbīḥ","/tasbih/")])
add('/hijri-calendar/','#hijri',"Hijri calendar — convert Gregorian to Hijri dates and back","Today’s Hijri date and a converter between Gregorian and Hijri dates (Umm al-Qurā calendar), with a ±2-day adjustment for local moon sighting.","<p>See today’s Hijri date and convert any date from Gregorian to Hijri or from Hijri to Gregorian.</p>",[("Hijri calendar","/hijri-calendar/")])
add('/ramadan-calendar/','#ramadan-calendar',"Ramaḍān calendar — suḥūr and iftār times for every day","Suḥūr (Fajr) and iftār (sunset) times for each day of Ramaḍān for your location or any city, with the Hijri date adjustable for local moon sighting.","<p>Suḥūr ends at Fajr and the fast is broken at sunset. This calendar lists both for each day of Ramaḍān, for your place or any city you search.</p>",[("Ramaḍān calendar","/ramadan-calendar/")])
add('/qibla/','#qibla',"Qibla direction finder — compass to the Kaʿbah","Find the Qibla direction from your location with your phone’s compass.","<p>Find the direction of the Kaʿbah in Makkah from where you are, using your phone’s compass and location.</p>",[("Qibla","/qibla/")])
add('/mosque-finder/','#mosque-finder',"Mosque Finder — masjids near you with distance and jamāʿat times","Find masjids near your location or in any city, nearest first, with directions, and note each masjid’s jamāʿat times to see the next one.","<p>See the masjids around you or around any city, nearest first (open data from the Overture Maps Foundation). Note the jamāʿat times from the masjid’s board and see the next jamāʿat with a countdown.</p>",[("Mosque Finder","/mosque-finder/")])
# Hadith
add('/hadith/','#hadith',"Hadith library — Ṣaḥīḥ al-Bukhārī, Muslim, Abū Dāwūd, Tirmidhī, Nasāʾī, Ibn Mājah with gradings","Read the six books of hadith, Muwaṭṭaʾ Mālik and Forty-Hadith collections in Arabic, English and Urdu, with gradings from al-Albānī, Zubair ʿAlī Zaʾī and others.","<p>Ṣaḥīḥ al-Bukhārī, Ṣaḥīḥ Muslim, Sunan Abī Dāwūd, Jāmiʿ at-Tirmidhī, Sunan an-Nasāʾī, Sunan Ibn Mājah, Muwaṭṭaʾ Mālik and Forty-Hadith collections, in Arabic, English and Urdu, with gradings.</p>",[("Hadith","/hadith/")])
# Quran
add('/quran/','#quran',"Read the Quran with tajweed — all 114 sūrahs with transliteration, English & Urdu","All 114 sūrahs one āyah at a time with colour-coded tajweed, English tajweed transliteration, English and Urdu meaning, qari audio and a recite-from-memory check.",
    '<ol>'+''.join(f'<li><a href="/quran/{n}/">Surah {esc(en)} ({esc(ar)}) — {esc(m)}</a></li>' for n,en,ar,m,*_ in SURAHS)+'</ol>',[("Quran","/quran/")])
for n,en,ar,mean,ayat,place,blurb in SURAHS:
    d=json.load(open(f'{OUT}/data/surahs/{n}.json'))
    body=f'<p>{esc(blurb)} {ayat} āyāt, revealed in {esc(place)}.</p><ol>'
    for i,t in enumerate(d['texts']):
        e=(d.get('en') or [None]*999)[i] if d.get('en') and i<len(d['en']) else t.get('en','')
        u=d['ur'][i] if d.get('ur') and i<len(d['ur']) else ''
        body+=f'<li><p lang="ar" dir="rtl">{esc(t["ar"])}</p>'+(f'<p><i>{esc(trplain(t.get("tr")))}</i></p>' if t.get('tr') else '')+f'<p>{esc(e)}</p>'+(f'<p lang="ur" dir="rtl">{esc(u)}</p>' if u else '')+'</li>'
    body+='</ol>'
    add(f'/quran/{n}/',f'#surah-{n}',f"Surah {en} ({ar}) — {mean}: tajweed, transliteration, English & Urdu",f"Read Surah {en} ({ar}, “{mean}”), {ayat} āyāt, revealed in {place}, with colour-coded tajweed, transliteration, English and Urdu translation and qari audio. {blurb}"[:300],body,[("Quran","/quran/"),(f"Surah {en}",f"/quran/{n}/")])
# nav footer for crawling
NAV='<nav><h2>Sections</h2><ul>'+''.join(f'<li><a href="{p[0]}">{esc(p[2].split(" — ")[0])}</a></li>' for p in P if not p[0].startswith('/quran/') or p[0]=='/quran/')+'</ul></nav>'
HEADKEEP=re.search(r'(<link rel="manifest".*?<meta name="application-name"[^>]*>)',base,re.S).group(1)
def page(path,hsh,title,desc,body,crumbs):
    full=f"{title} | {SITE}"
    bc={"@context":"https://schema.org","@graph":[{"@type":"WebPage","name":title,"description":desc,"url":U+path,"isPartOf":{"@type":"WebSite","name":SITE,"url":U+"/"},"inLanguage":"en"},
        {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":U+"/"}]+[{"@type":"ListItem","position":i+2,"name":n,"item":U+p} for i,(n,p) in enumerate(crumbs)]}]}
    M={"t":full,"d":desc,"u":U+path,"r":hsh}
    h=f'''<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<base href="/">
<title>{esc(full)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{U}{path}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="article"><meta property="og:site_name" content="{SITE}">
<meta property="og:title" content="{esc(full)}"><meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{U}{path}"><meta property="og:image" content="{U}/icons/icon-512.png">
<meta name="twitter:card" content="summary"><meta name="twitter:title" content="{esc(full)}"><meta name="twitter:description" content="{esc(desc)}">
<meta name="theme-color" content="#0e6146">
<script>document.write('<style>#prerender{{display:none}}html,body{{background:#111;margin:0}}</style>')</script>
{HEADKEEP}
<script type="application/ld+json">{json.dumps(bc,ensure_ascii=False)}</script>
</head><body>
<main id="prerender" style="max-width:760px;margin:0 auto;padding:16px;font-family:sans-serif;line-height:1.5"><p><a href="/">{SITE}</a>{''.join(f' › <a href="{p}">{esc(n)}</a>' for n,p in crumbs)}</p><h1>{esc(title)}</h1>{body}{NAV}</main>
<script>/* open the app in place at this section */(async()=>{{const M={json.dumps(M,ensure_ascii=False)};
if(!location.hash)history.replaceState(null,"",location.pathname+M.r);
try{{let h=await(await fetch("/index.html",{{cache:"no-cache"}})).text();const e=s=>s.replace(/[&"<>]/g,c=>({{"&":"&amp;",'"':"&quot;","<":"&lt;",">":"&gt;"}})[c]);
h=h.replace("<head>",\'<head><base href="/">\').replace(/<title>[\\s\\S]*?<\\/title>/,"<title>"+e(M.t)+"</title>")
 .replace(/(<meta name="description" content=")[^"]*/,"$1"+e(M.d)).replace(/(<link rel="canonical" href=")[^"]*/,"$1"+M.u);
document.open();document.write(h);document.close()}}catch(_){{}}}})()</script>
</body></html>'''
    os.makedirs(OUT+path,exist_ok=True);open(OUT+path+'index.html','w').write(h)
for p in P: page(*p)
sm='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+f'  <url><loc>{U}/</loc><priority>1.0</priority></url>\n'+''.join(f'  <url><loc>{U}{p[0]}</loc><priority>{"0.8" if p[0].count("/")<=2 else "0.6"}</priority></url>\n' for p in P)+'</urlset>\n'
open(OUT+'/sitemap.xml','w').write(sm)
print('pages',len(P))
