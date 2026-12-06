"""Split build/index.html into site/: index.html + css/ + js/ + data/surahs/N.json.
Quran data is copied programmatically (JSON round-trip), never retyped."""
import re, json, subprocess, os, shutil, sys
import os as _os, tempfile as _tf
ROOT=_os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
TMP=_os.path.join(_tf.gettempdir(),"tajweed-build"); _os.makedirs(TMP,exist_ok=True)

SRC = sys.argv[1] if len(sys.argv) > 1 else _os.path.join(ROOT,"src","index.html")
OUT = _os.path.join(ROOT,"site")
s = open(SRC).read()
i = s.index('<script>\n{'); j = s.index('</script>', i)
js = s[i+len('<script>'):j]
NAMES = ['TEXTS','SEGS','IPK','ENGTR','TZ','TR']
spans = {}
for n in NAMES:
    k = js.index('\nconst '+n+'=')
    e = k+1+re.search(r'\n(?:const |let |var |function |for\(|/\*)', js[k+1:]).start()
    lit = js[k+len('\nconst '+n+'='):e].rstrip()
    assert lit.endswith(';'), n
    spans[n] = (k, e, lit[:-1])
# evaluate literals in node -> JSON

with open(TMP+'/eval.js','w') as f:
    for n in NAMES: f.write(f'const {n}={spans[n][2]};\n')
    f.write('require("fs").writeFileSync("'+TMP.replace("\\","/")+'/all.json",JSON.stringify({'+','.join(f'{n}:{n}' for n in NAMES)+'}));\n')
subprocess.run(['node','--max-old-space-size=4096',TMP+'/eval.js'],check=True)
D = json.load(open(TMP+'/all.json'))
if os.path.isdir(OUT): shutil.rmtree(OUT)
os.makedirs(OUT+'/data/surahs'); os.makedirs(OUT+'/css'); os.makedirs(OUT+'/js')
# recorded duʿāʾ (Hamad ad-Durayhim, Hisn al-Muslim) — copied as files
pass  # duʿāʾ audio is not bundled: natural voice or device voice reads the text
for n in range(1,115):
    k = str(n)
    d = {"texts": D['TEXTS'][k]}
    for key,src in [("segs",'SEGS'),("ipk",'IPK'),("engtr",'ENGTR'),("tz",'TZ')]:
        if k in D[src]: d[key] = D[src][k]
    for lang in ('en','ur'):
        if k in D['TR'].get(lang,{}): d[lang] = D['TR'][lang][k]
    json.dump(d, open(f'{OUT}/data/surahs/{n}.json','w'), ensure_ascii=False, separators=(',',':'))
# famous āyāt Arabic, copied from the text data
fam = re.search(r'const FAMOUS=\[(.*?)\];\n', js, re.S).group(1)
FAMAR = {}
for s_, a, b in re.findall(r'\["[^"]*",(\d+),(\d+),(\d+),', fam):
    s_, a, b = int(s_), int(a), int(b); hi = b if b-a+1 <= 6 else a
    for x in range(a, hi+1): FAMAR[f"{s_}:{x}"] = D['TEXTS'][str(s_)][x-1]['ar']
# rebuild JS: data objects hold only Al-Fātiḥah; the rest loads on demand
out = js
for n in reversed(NAMES):
    k, e, _ = spans[n]
    if n == 'TR': small = {"en": {"1": D['TR']['en']['1']}, "ur": {"1": D['TR']['ur']['1']}}
    else: small = {"1": D[n]['1']}
    out = out[:k] + '\nconst '+n+'='+json.dumps(small, ensure_ascii=False, separators=(',',':'))+';' + out[e:]
LOADER = r'''
/* per-surah data files: data/surahs/N.json, loaded when a surah is opened */
const DATAV=(document.querySelector('meta[name="app-version"]')||{}).content||"";
const LOADING={};
function loadSurah(n){n=+n;if(TEXTS[n])return Promise.resolve();if(LOADING[n])return LOADING[n];
  return LOADING[n]=fetch(`data/surahs/${n}.json?v=${DATAV}`).then(r=>{if(!r.ok)throw new Error("HTTP "+r.status);return r.json()}).then(d=>{
    if(d.segs)SEGS[n]=d.segs.map(enrichSegs);if(d.ipk)IPK[n]=d.ipk.map(enrichSegs);if(d.tz)TZ[n]=d.tz;
    if(d.en)TR.en[n]=d.en;if(d.ur)TR.ur[n]=d.ur;
    if(d.engtr){ENGTR[n]=d.engtr;d.engtr.forEach((t,i)=>{if(d.texts[i])d.texts[i].tr=t})}
    TEXTS[n]=d.texts}).catch(e=>{delete LOADING[n];throw e})}
function loadMsg(h){let el=$("loadMsg");if(!el){el=document.createElement("div");el.id="loadMsg";el.setAttribute("role","status");document.body.appendChild(el)}
  el.innerHTML=h||"";el.classList.toggle("hide",!h)}
function route(){const m=location.hash.match(/^#surah-(\d+)/),n=m?+m[1]:0;
  if(n>=1&&n<=114&&!TEXTS[n]){loadMsg(`Loading ${escH(SURAHS[n-1][1])}…`);
    loadSurah(n).then(()=>{loadMsg("");const m2=location.hash.match(/^#surah-(\d+)/);if(m2&&+m2[1]===n){route0();try{if(view==="full")setView("full")}catch(e){}}})
      .catch(()=>loadMsg(`Couldn’t load ${escH(SURAHS[n-1][1])} — check your connection. <button id="loadRetry">Retry</button>`));return}
  loadMsg("");route0()}
document.addEventListener("click",e=>{if(e.target.id==="loadRetry")route()});
'''
assert out.count('function route(){') == 1
out = out.replace('function route(){', LOADER + 'function route0(){')
# famous list reads FAMAR (no need to download those surahs)
a = 'const T=TEXTS[s]||[],k=b-a+1,ar=T.slice(a-1,k<=6?b:a).map((x,j)=>escH(x.ar)+" ﴿"+toAr(a+j)+"﴾").join(" ");'
assert out.count(a) == 1
out = out.replace(a, 'const k=b-a+1,ar=[...Array(k<=6?k:1)].map((_,j)=>escH(FAMAR[s+":"+(a+j)]||"")+" ﴿"+toAr(a+j)+"﴾").join(" ");')
out = out.replace('function renderFamous(){', 'const FAMAR='+json.dumps(FAMAR, ensure_ascii=False)+';\nfunction renderFamous(){', 1)
# bookmarks: fetch the surahs they point to, then redraw
a = 'function renderBookmarks(mode,L,C,qv){mode=mode||"quran";L=L||$("list");C=C||$("cnt");'
assert out.count(a) == 1
out = out.replace(a, a + '\n  if(mode!=="hadith"){const miss=[...new Set(BMS.map(b=>b.s))].filter(n=>!TEXTS[n]);if(miss.length)Promise.allSettled(miss.map(loadSurah)).then(()=>{if(location.hash==="#bookmarks")renderBmPage();else if(F.has("bm")&&HOME==="surah")renderBookmarks()})}')
open(OUT+'/js/app.js','w').write(out)
# CSS: all <style> blocks, in document order
html = s[:i] + '<script src="js/app.js?v=VER"></script>' + s[j+len('</script>'):]
css = []
def take(m): css.append(m.group(1)); return '' if len(css) > 1 else '<link rel="stylesheet" href="css/app.css?v=VER">'
html = re.sub(r'<style>(.*?)</style>', take, html, flags=re.S)
css.append('#loadMsg{position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:60;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 16px;font-weight:600;box-shadow:0 6px 20px #0002}#loadMsg button{margin-left:8px}')
open(OUT+'/css/app.css','w').write('\n'.join(css))
v = re.search(r'<meta name="app-version" content="([^"]*)">', html).group(1)
open(OUT+'/index.html','w').write(html.replace('?v=VER', '?v='+v))
open(OUT+'/_redirects','w').write("# Dorar hadith API relay: same-origin request, Netlify fetches dorar.net\n/api/dorar  https://dorar.net/dorar_api.json  200\n")
# PWA + SEO files (manifest, service worker, icons, robots, sitemap, llms.txt, headers)
ST=os.path.join(ROOT,'static')
for root,_,files in os.walk(ST):
    for f in files:
        src=os.path.join(root,f);dst=os.path.join(OUT,os.path.relpath(src,ST))
        os.makedirs(os.path.dirname(dst),exist_ok=True);shutil.copy(src,dst)
print("styles:", len(css)-1, "| famous lines:", len(FAMAR))
