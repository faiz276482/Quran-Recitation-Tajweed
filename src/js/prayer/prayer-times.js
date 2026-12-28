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
const NZ_TABS=[["times","Times"],["pray","How to pray"],["after","After"],["att","Attendance"]];
/* NZ.tab = the tab, or pray/<step> = the swipe cards of the prayer at that step */
/* after/<key> = that duʿāʾ of the After list as a card, on this page (js/guides/guide-page.js) */
function renderNamaz(){const v=$("namazView"),af=/^after\/(.+)$/.exec(NZ.tab||""),afK=af&&decodeURIComponent(af[1]),tab=af?"after":NZ.tab||"times",AF=DSEC.find(x=>x.id==="after"),st=tab.startsWith("pray/"),P=nzPlace();clearInterval(NZ.timer);
  if(st&&!/^pray\/\d/.test(tab)){const S=secsOf(nzPrayHTML()),o=tab.slice(5);if(gdCards()&&bkChapter(nzBook(S),o))return;NZ.tab="pray";renderNamaz();const d=v.querySelector(`[data-sec="${o.split("/")[0].replace(/\W/g,"")}"]`);if(d){d.open=true;setTimeout(()=>scrollTo(0,d.getBoundingClientRect().top+scrollY-12),60)}return}
  if(afK&&vwCards("du-view")&&AF.items.includes(afK)){$("duaView").innerHTML="";v.innerHTML=lkHead("After the prayer",{b:"#namaz-after",bt:"After",x:duBtns("after")})+dSecHTML(AF,true);dSecWire(v,AF,afK,true);refLinks(v);scrollTo(0,0);return}
  v.innerHTML=st?`${lkHead("The prayer, step by step",{b:"#namaz-pray",bt:"How to pray"})}<div id="nzBody"></div>`
   :`${lkHead("Namaz",{s:tab==="times"&&P?`${P.name.split(",")[0]} · ${nzHijri(nzDay(0))}`:"",...gdBack("#namaz"),x:(tab==="pray"?gdShareB("namaz"):"")+`<button type="button" class="lkic" id="nzSetB" aria-label="Prayer time settings">${icn("gear")}</button>`})}
  <div class="lkhx"><div class="vt" role="group" aria-label="Namaz">${NZ_TABS.map(([k,l])=>`<button data-nztab="${k}" aria-pressed="${k===tab}">${l}</button>`).join("")}</div></div>
  <div id="nzBody"></div>`;
  if(st){nzSteps(tab.slice(5));return}
  $("nzSetB").onclick=()=>nzLoad().then(a=>{NZ.a=a;nzSettings()}).catch(()=>audNote("Couldn’t load the prayer-time calculator. Check your internet."));
  v.querySelectorAll("[data-nztab]").forEach(b=>b.onclick=()=>{NZ.tab=b.dataset.nztab;history.replaceState(null,"",NZ.tab==="times"?"#namaz":"#namaz-"+NZ.tab);renderNamaz()});
  if(tab==="times")renderNamazTimes();else if(tab==="att")renderAtt();else{const H=tab==="pray"&&nzPrayHTML(),S=H&&gdCards()&&secsOf(H);$("nzBody").innerHTML=H?`<div class="lkhx">${gdSwitch()}</div>`+(S?secTiles(nzBook(S),S):H):"";if(!H){$("duaView").innerHTML="";$("nzBody").innerHTML=dSecHTML(AF);dSecWire($("nzBody"),AF,afK)}refLinks($("nzBody"))}}
