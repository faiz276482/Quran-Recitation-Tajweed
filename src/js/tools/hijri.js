/* placeholder pages for the sections still being built */
const SOON={  dhikr:["📿","Dhikr",["Morning and evening adhkār with their repeat counts","A tasbīḥ counter"]],
  pillars:["🏛️","Pillars of Islam",["The five pillars — what each one is, with its evidence from the Quran and Sunnah"]],
  hajj:["🕋","Hajj & Umrah",["Step-by-step guide to ʿUmrah and Ḥajj, with the duas and evidence"]],
  ramadan:["🌙","Ramaḍān & ʿĪd",["Ramaḍān: fasting, suḥūr and iftār, Tarāwīḥ, Laylat al-Qadr, iʿtikāf and Zakāt al-Fiṭr","ʿĪd al-Fiṭr and ʿĪd al-Aḍḥā (Bakrīd): the Sunnah of the day, the prayer and the qurbānī — with evidence from the Qurʾān and authentic Sunnah"]],
  bidah:["🛡️","Bidʿah — how to stay safe",["What bidʿah is, why it is rejected, and common innovations to avoid — with the evidence","How to check a practice before you follow it: Qurʾān, authentic Sunnah and the understanding of the Ṣaḥābah"]]};
function renderSoon(k){const x=SOON[k];if(!x){location.hash="#home";return}
  $("soonView").innerHTML=`<a class="back" href="#home">← Home</a><div class="panel" style="margin-top:8px;text-align:center"><div style="font-size:44px">${x[0]}</div><h1 style="margin:4px 0">${escH(x[1])}</h1><p><b>Coming soon, in shāʾ Allāh.</b></p><p class="small" style="margin:0 0 6px">Planned for this section:</p><ul class="small" style="text-align:left;margin:0 auto;max-width:420px">${x[2].map(t=>`<li>${escH(t)}</li>`).join("")}</ul><p class="small">Like the rest of the app, it will only use authentic sources, listed on the Sources page.</p></div>`}
/* ===== Tools: Tasbīḥ counter, Hijri calendar, Ramaḍān calendar (views live in #toolView) ===== */
const TL_VIEWS=["home","surahView","learn","hadithView","sources","menuView","bmView","soonView","qiblaView","namazView","duaView","zakatView"];
function toolRoute(h){const TV=/^#tasbih(\/|$)/.test(h)||h==="#hijri"||h==="#ramadan-calendar"||h==="#storage"||h==="#quran-search"||h==="#mosque-finder"||h==="#khatm"||h==="#hifz-plan"||h==="#planner";$("toolView").classList.toggle("hide",!TV);
  if(!/^#tasbih(\/|$)/.test(h))document.body.classList.remove("tsbfull");
  if(!TV){$("toolView").innerHTML="";return false}   /* ids such as nzMine are shared with the Namaz page, so only one of the two keeps its content */
  $("namazView").innerHTML="";onlyView("");scrollTo(0,0);
  if(/^#tasbih(\/|$)/.test(h))renderTasbih(h);else if(h==="#hijri")renderHijri();else if(h==="#storage")renderStorage();else if(h==="#quran-search")renderQss();else if(h==="#mosque-finder")renderMosques();else if(h==="#khatm"){KHF=null;renderKhatm()}else if(h==="#hifz-plan")renderRev();else if(h==="#planner")renderPlanner();else renderRamCal();return true}
/* — Hijri dates: the browser's built-in Umm al-Qurā calendar (calculated), shifted by the user's ±2-day adjustment — */
const HJ_MON=["Muḥarram","Ṣafar","Rabīʿ al-Awwal","Rabīʿ ath-Thānī","Jumādā al-Ūlā","Jumādā al-Ākhirah","Rajab","Shaʿbān","Ramaḍān","Shawwāl","Dhū l-Qaʿdah","Dhū l-Ḥijjah"];
let HJ_F=null;try{HJ_F=new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn",{day:"numeric",month:"numeric",year:"numeric"})}catch(e){}
function hjAdj(){return +nzSet().hijri||0}
function hjOf(d){const r={y:0,m:0,d:0};if(!HJ_F)return r;
  for(const p of HJ_F.formatToParts(new Date(d.getTime()+hjAdj()*864e5))){if(p.type==="year")r.y=+p.value;else if(p.type==="month")r.m=+p.value;else if(p.type==="day")r.d=+p.value}return r}
function hjAr(d,o){try{return new Intl.DateTimeFormat("ar-u-ca-islamic-umalqura-nu-latn",o).format(d)}catch(e){return ""}}
function hjToG(y,m,d){if(!HJ_F||y<1300||y>1600)return null;
  const est=new Date(Date.UTC(622,6,19)+((y-1)*354.36707+(m-1)*29.530588+(d-1))*864e5);
  for(let i=-5;i<=5;i++){const g=new Date(est.getUTCFullYear(),est.getUTCMonth(),est.getUTCDate()+i,12),p=hjOf(g);if(p.y===y&&p.m===m&&p.d===d)return g}return null}
function hjCard(g){const H=hjOf(g);if(!H.y)return `<p class="small">This browser can’t work out Hijri dates.</p>`;
  const x=new Date(g.getTime()+hjAdj()*864e5);
  return `<div class="hjc"><div class="hjw"><b>${escH(g.toLocaleDateString("en",{weekday:"long"}))}</b> <span class="arw" lang="ar">${escH(hjAr(g,{weekday:"long"}))}</span></div>
   <div class="hjm arw" lang="ar">${escH(hjAr(x,{month:"long"}))}</div>
   <div class="hjd">${H.d} ${HJ_MON[H.m-1]} ${H.y} AH</div>
   <div class="small">${escH(g.toLocaleDateString([],{weekday:"long",day:"numeric",month:"long",year:"numeric"}))}</div></div>`}
const hjOpts=()=>[-2,-1,0,1,2].map(x=>`<option value="${x}"${hjAdj()===x?" selected":""}>${x>0?"+":""}${x} day${Math.abs(x)===1?"":"s"}${x===0?" (Umm al-Qurā)":""}</option>`).join("");
function hjAdjHTML(id){return `<label class="small" style="display:block;margin-top:8px">Hijri date adjustment<select id="${id}">${hjOpts()}</select></label>${hjGoogleHTML()}`}
/* "Check the local sighting": opens a Google search (city + the month that is starting) in a new tab; nothing is sent by the app. On coming back, the adjustment control is highlighted. */
function hjSearchURL(){const P=nzPlace(),city=P?(P.city?P.name.split(",")[0]:(tzCity(P.tz)||"")):(tzCity(nzTZ())||""),n=new Date(),H=hjOf(new Date(n.getFullYear(),n.getMonth(),n.getDate(),12));
  let m=H.m,y=H.y;if(H.d>=28){m=m%12+1;if(m===1)y++}
  const mn=(HJ_MON[m-1]||"").normalize("NFD").replace(/[\u0300-\u036f\u02bf\u02be]/g,"");
  return googleURL((city+" "+mn+" "+y+" moon sighting announcement").trim())}
function hjGoogleHTML(){return `<a class="bm" data-hjg href="${hjSearchURL()}" target="_blank" rel="noopener noreferrer" style="display:block;text-align:center;margin-top:10px;text-decoration:none">🔎 Search Google for the local moon-sighting news</a><p class="small" style="margin:4px 0 0">Opens Google in your browser with your city and the month; the app sends nothing. Then come back and set the adjustment above to match.</p>`}
const HJG={back:false};
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-hjg]"))HJG.back=true});
document.addEventListener("visibilitychange",()=>{if(document.hidden||!HJG.back)return;const el=$("hjAdj")||$("nzHj");if(!el)return;HJG.back=false;
  try{el.scrollIntoView({block:"center",behavior:"smooth"})}catch(x){}el.classList.add("hjflash");setTimeout(()=>el.classList.remove("hjflash"),3000)});
const HJ_NOTE=`<p class="small" style="margin:0">These dates come from the Umm al-Qurā calendar, worked out in advance. The months really begin by sighting the crescent: the Prophet ﷺ said to fast when you see it and break the fast when you see it, and to complete thirty days if the sky is cloudy (al-Bukhārī 1909). So a month can start a day earlier or later where you are — use the adjustment to match your local sighting.</p>`;
function renderHijri(){const v=$("toolView"),n=new Date(),today=new Date(n.getFullYear(),n.getMonth(),n.getDate(),12),H=hjOf(today),iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  v.innerHTML=`<a class="back" href="#home">← Home</a><h1 style="margin:8px 0 4px">📅 Hijri calendar</h1><p class="small" style="margin:0 0 10px">Today’s Hijri date, and any date turned from Gregorian to Hijri or back.</p>
  <h2 class="hjh">Today</h2><div class="panel">${hjCard(today)}</div>
  <h2 class="hjh">Convert a date</h2><div class="panel">
   <div class="vt" role="group" aria-label="Direction"><button data-hjm="g" aria-pressed="true">Gregorian → Hijri</button><button data-hjm="h" aria-pressed="false">Hijri → Gregorian</button></div>
   <div id="hjFg"><label class="small">Date<input id="hjG" type="date" value="${iso(today)}"></label></div>
   <div id="hjFh" class="hide"><div class="row" style="gap:8px;flex-wrap:wrap"><label class="small">Day<select id="hjHd">${Array.from({length:30},(_,i)=>`<option${i+1===H.d?" selected":""}>${i+1}</option>`).join("")}</select></label>
    <label class="small">Month<select id="hjHm">${HJ_MON.map((m,i)=>`<option value="${i+1}"${i+1===H.m?" selected":""}>${m}</option>`).join("")}</select></label>
    <label class="small">Year (AH)<input id="hjHy" type="number" inputmode="numeric" min="1300" max="1600" value="${H.y||1448}"></label></div></div>
   <button class="play" id="hjGo" style="margin-top:10px;width:100%">⇄ Convert</button><div id="hjRes" aria-live="polite" style="margin-top:10px"></div></div>
  <div class="panel">${HJ_NOTE}${hjAdjHTML("hjAdj")}</div>
  <a class="givebn nzmore" href="#ramadan-calendar"><span class="gvcup" aria-hidden="true">🌙</span><span><b>Ramaḍān calendar</b><small>Suḥūr and iftār times for each day</small></span><span aria-hidden="true">→</span></a>`;
  let mode="g";const run=()=>{const R=$("hjRes");
    if(mode==="g"){const s=$("hjG").value;if(!s){R.innerHTML=`<p class="small">Pick a date.</p>`;return}const [y,m,d]=s.split("-").map(Number);R.innerHTML=`<div class="panel">${hjCard(new Date(y,m-1,d,12))}</div>`}
    else{const y=+$("hjHy").value,m=+$("hjHm").value,d=+$("hjHd").value,g=hjToG(y,m,d);
      R.innerHTML=g?`<div class="panel">${hjCard(g)}</div>`:`<p class="small">${y<1300||y>1600?"This calendar covers 1300–1600 AH.":"That date doesn’t exist — "+HJ_MON[m-1]+" "+y+" has fewer than "+d+" days."}</p>`}};
  v.querySelectorAll("[data-hjm]").forEach(b=>b.onclick=()=>{mode=b.dataset.hjm;pressed(v.querySelectorAll("[data-hjm]"),x=>x===b);$("hjFg").classList.toggle("hide",mode!=="g");$("hjFh").classList.toggle("hide",mode!=="h");run()});
  $("hjGo").onclick=run;$("hjG").onchange=run;["hjHd","hjHm","hjHy"].forEach(i=>$(i).onchange=run);
  $("hjAdj").onchange=e=>{nzPut("hijri",+e.target.value);renderHijri()};run()}
/* — days until Ramaḍān (or which day of it): Umm al-Qurā calendar + the Hijri adjustment, for the user's place — */
function ramInfo(){if(!nzPlace())return null;   /* depends on the user's place (own location or a chosen city); with none set the plain design stays */
  const t0=nzDay(0);
  for(let i=-30;i<=420;i++){const d=new Date(t0.getFullYear(),t0.getMonth(),t0.getDate()+i,12),p=hjOf(d);
    if(p.m===9&&p.d===1){const days=[];for(let j=0;j<31;j++){const e=new Date(d.getFullYear(),d.getMonth(),d.getDate()+j,12);if(hjOf(e).m!==9)break;days.push(e)}
      if(i+days.length>0)return {y:p.y,days,dn:i,len:days.length,first:days[0]}}}return null}
/* — occasion for today's Hijri date at the user's place: Ramaḍān, ʿĪd al-Fiṭr, first ten days of Dhū l-Ḥijjah, ʿĪd al-Aḍḥā — */
function occasion(){if(!nzPlace())return null;const p=hjOf(nzDay(0));
  if(p.m===10&&p.d<=3)return {k:"fitr",d:p.d,y:p.y};
  if(p.m===12&&p.d<=9)return {k:"hijjah",d:p.d,y:p.y};
  if(p.m===12&&p.d>=10&&p.d<=13)return {k:"adha",d:p.d,y:p.y};
  return null}
function ramBanHTML(){const O=occasion();
  if(O){const bd=(n,h,sm,href)=>`<a class="ramban" href="${href}"><span class="rbn">${n}</span><span><b>${h}</b><small>${escH(sm)}</small></span><span aria-hidden="true">→</span></a>`;
    if(O.k==="fitr")return bd("🌙","ʿĪd Mubārak — ʿĪd al-Fiṭr "+O.y+" AH","Companions’ greeting: Taqabbala llāhu minnā wa minkum (Companions’ practice; Ibn Ḥajar, Fatḥ al-Bārī, ḥasan chain). Tap for the ʿĪd guide.","#dua-s-ramguide");
    if(O.k==="adha")return bd("🐑",O.d===10?"ʿĪd al-Aḍḥā Mubārak (Bakrīd) "+O.y+" AH":"ʿĪd al-Aḍḥā Mubārak — day "+(O.d-10)+" of the days of tashrīq",O.d===10?"Companions’ greeting: Taqabbala llāhu minnā wa minkum (Companions’ practice). Tap for qurbānī and ʿĪd.":"“The days of Tashrīq are days of eating and drinking” (Muslim 1141). Tap for qurbānī and ʿĪd.","#dua-s-ramguide");
    return bd(O.d,O.d===9?"Day of ʿArafah — 9 Dhū l-Ḥijjah "+O.y+" AH":"First ten days of Dhū l-Ḥijjah — day "+O.d,"“No good deeds done on other days are superior to those done on these days” (al-Bukhārī 969). Tap for qurbānī and ʿĪd.","#dua-s-ramguide")}
  const R=ramInfo();if(!R)return "";const dn=R.dn,big=dn>0?dn:1-dn,
    head=dn>1?`days until Ramaḍān ${R.y} AH`:dn===1?`day until Ramaḍān ${R.y} AH — it starts tomorrow`:`Ramaḍān Mubārak — day ${1-dn} of ${R.len} · ${R.y} AH`,
    sub=dn>0?`Expected ${R.first.toLocaleDateString([],{weekday:"long",day:"numeric",month:"long"})} · tap for suḥūr and iftār times`:"Tap for suḥūr and iftār times";
  return `<a class="ramban" href="#ramadan-calendar"><span class="rbn">${big}</span><span><b>${head}</b><small>${escH(sub)}</small></span><span aria-hidden="true">→</span></a>`}
function ramHome(){const box=$("ramBanBox");if(box)box.innerHTML=ramBanHTML();homeApply();try{homeWidgets()}catch(e){}setTimeout(ntAsk,2500)}
