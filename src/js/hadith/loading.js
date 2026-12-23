/* loading panel + slow-network help for hadith jumps; the page is re-aligned on the hadith while fonts / text settle */
const hLoading=msg=>`<div class="ldbar" aria-hidden="true"></div><div class="hdload" role="status" aria-live="polite"><span class="spin" aria-hidden="true"></span><b>${escH(msg)}</b><small>Fetching the hadith from the library — this can take a few seconds on a slow connection.</small></div><div class="hdskel" aria-hidden="true"><i></i><i></i><i></i></div>`;
function hAnchor(el,tok){let on=true;const evs=["touchstart","wheel","keydown","pointerdown"],off=()=>{on=false;evs.forEach(v=>removeEventListener(v,off))};
  evs.forEach(v=>addEventListener(v,off,{passive:true}));
  const go=()=>{if(on&&tok===hTok&&el.isConnected&&Math.abs(el.getBoundingClientRect().top)>1)el.scrollIntoView({block:"start"})};
  go();let ro;try{ro=new ResizeObserver(go);ro.observe($("hdBody"))}catch(e){}
  try{document.fonts.ready.then(go)}catch(e){}
  setTimeout(()=>{off();ro&&ro.disconnect()},3500)}
let H_KEEP=0;
const hId=n=>"hd-"+String(n).replace(/\./g,"_");
document.addEventListener("pointerdown",e=>{const a=e.target.closest&&e.target.closest("a[href^='#hadith-']");if(!a)return;
  const m=a.getAttribute("href").match(/^#hadith-([a-z]+)-(s?)([\d.]+)$/);if(!m||!HBOOKS[m[1]])return;
  const s=m[2]?HBOOKS[m[1]].secs.find(x=>x[0]===+m[3]):hSecOf(m[1],+m[3]);if(s)hSection(m[1],s[0]).catch(()=>{})},{passive:true});
function hLangBar(){return `<div class="vt" id="hdLang" role="group" aria-label="Translations shown" style="margin:6px 0 4px"><button data-htt="en" aria-pressed="${HTR.en}">English</button><button data-htt="ur" aria-pressed="${HTR.ur}" lang="ur">اردو</button></div><p class="small" style="margin:0 0 10px">Tap to show or hide a translation (Urdu where the book has one).</p>`}
const H_CREDIT=`<p class="small hdsrc">Hadith text and grades: open hadith-api dataset (public domain). Book and hadith numbers follow that dataset; a few may differ from printed editions. Ṣaḥīḥ Muslim is shown with ʿAbd al-Bāqī’s numbers (the ones scholars cite, e.g. Muslim 2137); the library’s own number is shown small beside it.</p>`;
