/* Namaz: prayer times computed on the phone with adhan-js (MIT). The calculation method follows your time zone (changeable);
   ʿAṣr always uses the standard (Ahl al-Ḥadīth / Shāfiʿī / Ḥanbalī / Mālikī) time — shadow equal to the object. */
const ADHAN_URLS=["https://cdn.jsdelivr.net/npm/adhan@4.4.6/lib/bundles/adhan.umd.min.js","https://unpkg.com/adhan@4.4.6/lib/bundles/adhan.umd.min.js"];
const NZ_METHODS={Karachi:"University of Islamic Sciences, Karachi — Fajr 18°, ʿIshāʾ 18°",UmmAlQura:"Umm al-Qurā, Makkah — Fajr 18.5°, ʿIshāʾ 90 min after Maghrib",
  MuslimWorldLeague:"Muslim World League — Fajr 18°, ʿIshāʾ 17°",Egyptian:"Egyptian General Authority — Fajr 19.5°, ʿIshāʾ 17.5°",Dubai:"Dubai — Fajr 18.2°, ʿIshāʾ 18.2°",
  Kuwait:"Kuwait — Fajr 18°, ʿIshāʾ 17.5°",Qatar:"Qatar — Fajr 18°, ʿIshāʾ 90 min after Maghrib",Singapore:"Singapore / Malaysia / Indonesia — Fajr 20°, ʿIshāʾ 18°",
  Turkey:"Diyanet, Turkey",MoonsightingCommittee:"Moonsighting Committee (UK / N. America) — adjusts by season",NorthAmerica:"ISNA, North America — Fajr 15°, ʿIshāʾ 15°"};
function nzTZ(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){return ""}}
/* which method the Muslims of a region — including its Ahl-e-Hadees masājid — normally use */
function nzAutoMethod(tz){
  if(/^Asia\/(Kolkata|Calcutta|Karachi|Dhaka|Kathmandu|Katmandu|Colombo|Kabul|Thimphu)$/.test(tz))return "Karachi";
  if(/^Asia\/(Riyadh|Aden|Muscat|Bahrain)$/.test(tz))return "UmmAlQura";
  if(tz==="Asia/Dubai")return "Dubai";if(tz==="Asia/Kuwait")return "Kuwait";if(tz==="Asia/Qatar")return "Qatar";
  if(/^Asia\/(Singapore|Kuala_Lumpur|Kuching|Jakarta|Makassar|Jayapura|Pontianak|Brunei)$/.test(tz))return "Singapore";
  if(/^(Africa\/Cairo|Africa\/Khartoum|Asia\/(Amman|Damascus|Beirut|Baghdad))$/.test(tz))return "Egyptian";
  if(tz==="Europe/Istanbul")return "Turkey";if(/^Europe\/London$/.test(tz))return "MoonsightingCommittee";
  if(/^America\//.test(tz))return "NorthAmerica";return "MuslimWorldLeague"}
const NZ={lib:null,timer:0,day:null};
function nzLoad(){if(window.adhan)return Promise.resolve(window.adhan);if(NZ.lib)return NZ.lib;
  NZ.lib=new Promise((res,rej)=>{let k=0;const go=()=>{if(k>=ADHAN_URLS.length){NZ.lib=null;return rej(new Error("couldn’t load the prayer-time calculator"))}
    const done=busyStart("Loading prayer times…"),sc=document.createElement("script");sc.src=ADHAN_URLS[k++];sc.onload=()=>{done();res(window.adhan)};sc.onerror=()=>{done();sc.remove();go()};document.head.appendChild(sc)};go()});return NZ.lib}
function nzSet(){return store.get("nz-set")||{}}
function nzParams(a){const S=nzSet(),m=S.method&&S.method!=="auto"?S.method:nzAutoMethod(nzPlace()?nzPlace().tz:nzTZ()),p=(a.CalculationMethod[m]||a.CalculationMethod.MuslimWorldLeague)();
  p.madhab=a.Madhab.Shafi;const adj=S.adj||{};["fajr","sunrise","dhuhr","asr","maghrib","isha"].forEach(k=>{p.adjustments[k]=+adj[k]||0});
  try{p.highLatitudeRule=a.HighLatitudeRule.recommended(new a.Coordinates(nzPlace().lat,nzPlace().lon))}catch(e){}return {p,m}}
function nzLoc(){const L=store.get("qibla-loc");return L?[L[0],L[1]]:null}
const NZ_NAMES=[["fajr","Fajr","الفجر"],["sunrise","Sunrise","الشروق"],["dhuhr","Dhuhr","الظهر"],["asr","ʿAṣr","العصر"],["maghrib","Maghrib","المغرب"],["isha","ʿIshāʾ","العشاء"]];
function nzHijri(d){const S=nzSet(),x=new Date(d.getTime()+(+S.hijri||0)*864e5);
  try{return new Intl.DateTimeFormat("en-u-ca-islamic-umalqura",{day:"numeric",month:"long",year:"numeric"}).format(x).replace(/ AH$/,"")+" AH"}catch(e){return ""}}
function renderNamaz(){const v=$("namazView");clearInterval(NZ.timer);
  v.innerHTML=`<a class="back" href="#home">← Home</a><h1 style="margin:8px 0 2px">Namaz</h1>
  <div class="vt" role="group" aria-label="Namaz" style="margin:6px 0 10px"><button data-nztab="times" aria-pressed="true">🕐 Times</button><button data-nztab="pray" aria-pressed="false"><span class="ico-in"><svg class="ico-sujud" viewBox="0 0 64 40" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 37.5h58" stroke-width="2" opacity=".4"/><path d="M17 27 L37 13" stroke-width="8"/><path d="M37 13 L44 32" stroke-width="7.5"/><path d="M44 32 H59" stroke-width="6"/><path d="M19 27 L25 33.5 L14 34" stroke-width="4.5"/></g><circle cx="10.5" cy="30.5" r="5.5" fill="currentColor"/></svg></span> How to pray</button><button data-nztab="after" aria-pressed="false">📿 After prayer</button><button data-nztab="att" aria-pressed="false">✅ Attendance</button></div>
  <a class="givebn nzmore" href="#dua-s-prayers"><span class="gvcup" aria-hidden="true">🕌</span><span><b>More prayers</b><small>12 daily Sunnah, Witr, Tahajjud, Tarāwīḥ, Ḍuḥā, Jumuʿah, ʿĪd, Janāzah, Eclipse, Rain, Istikhārah…</small></span><span aria-hidden="true">→</span></a>
  ${ntCardHTML()}
  <div id="nzBody"><p class="small"><span class="spin"></span> Loading prayer times…</p></div>`;
  ntBind();
  v.querySelectorAll("[data-nztab]").forEach(b=>b.onclick=()=>nzTab(b.dataset.nztab));
  nzTab(NZ.tab||"times")}

