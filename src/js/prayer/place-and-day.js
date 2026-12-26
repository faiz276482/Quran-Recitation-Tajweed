/* the place the times are for: a city the user searched for (nz-place), otherwise the phone's own location and time zone */
function nzPlace(){const C=store.get("nz-place"),L=nzLoc();
  if(C&&typeof C.lat==="number"&&typeof C.lon==="number"&&C.tz)return {lat:C.lat,lon:C.lon,tz:C.tz,name:C.name||"Selected city",city:true};
  return L?{lat:L[0],lon:L[1],tz:nzTZ(),name:"Your location",city:false}:null}
/* noon of the place's calendar day (+off days) — adhan-js reads the year / month / day of the Date it is given */
function nzDay(off){const P=nzPlace(),n=new Date();let y=0,m=0,d=0;
  if(P&&P.city){try{for(const p of new Intl.DateTimeFormat("en-CA",{timeZone:P.tz,year:"numeric",month:"numeric",day:"numeric"}).formatToParts(n)){if(p.type==="year")y=+p.value;else if(p.type==="month")m=+p.value;else if(p.type==="day")d=+p.value}}catch(e){}}
  if(!y){y=n.getFullYear();m=n.getMonth()+1;d=n.getDate()}return new Date(y,m-1,d+(off||0),12)}
function nzT(d){const P=nzPlace();return d.toLocaleTimeString([], P&&P.city?{hour:"numeric",minute:"2-digit",timeZone:P.tz}:{hour:"numeric",minute:"2-digit"})}
/* the night runs from sunset to Fajr (or, if chosen, to sunrise): thirds and midnight are measured over it */
function nzNight(off){const S=nzSet(),t=nzTimes(nzDay(off)),n=nzTimes(nzDay(off+1)),end=S.night==="sunrise"?n.sunrise:n.fajr,len=end-t.maghrib;
  return {start:t.maghrib,end,third1:new Date(+t.maghrib+len/3),mid:new Date(+t.maghrib+len/2),third3:new Date(+t.maghrib+len*2/3)}}
function nzPlaceHTML(){const P=nzPlace();
  return `<div class="panel nzplace"><div class="nzpl"><span>📍 <b>${escH(P?P.name:"No place yet")}</b>${P&&P.city?` <span class="small">· ${escH(P.tz)}</span>`:""}</span><span class="nzplb"><button class="bm" id="nzCityB" type="button">🔎 Other city</button>${P&&P.city?`<button class="bm" id="nzMine" type="button">📍 My location</button>`:""}</span></div>
   <div class="nzcs hide" id="nzCS">${nzCityHTML()}</div></div>`}
/* search a city: the form, and what makes it work (root = the element that holds it, done = after a city is chosen) */
function nzCityHTML(){return `<form id="nzCF" class="row" style="gap:8px;margin-top:8px"><input id="nzCQ" type="search" placeholder="Type a city, e.g. Makkah" autocomplete="off" enterkeyhint="search" aria-label="City name"><button class="play" style="min-width:0" type="submit">Search</button></form><div id="nzCR" class="nzcr" aria-live="polite"></div>
   <p class="small" style="margin:6px 0 0">The city name you type is sent to the free Open-Meteo search to find its coordinates and time zone; your own location is not sent for this search. The times are worked out on your phone. (The home-screen weather does send your place’s coordinates, rounded to about 1 km, to Open-Meteo — hide it under ⚙ on the home screen.)</p>`}
function nzPlaceBind(redraw){const B=$("nzCityB");if(!B)return;
  B.onclick=()=>{const c=$("nzCS");c.classList.toggle("hide");if(!c.classList.contains("hide"))$("nzCQ").focus()};
  const M=$("nzMine");if(M)M.onclick=()=>{store.set("nz-place",null);redraw()};
  nzCityBind($("nzCS"),redraw)}
function nzCityBind(root,done){const f=s=>root.querySelector(s);
  f("#nzCF").onsubmit=async e=>{e.preventDefault();const q=f("#nzCQ").value.trim(),R=f("#nzCR");if(q.length<2){R.textContent="Type at least two letters.";return}
    ldSay(R,"Searching…");
    try{const r=await fetch("https://geocoding-api.open-meteo.com/v1/search?count=8&language=en&format=json&name="+encodeURIComponent(q));if(!r.ok)throw 0;
      const L=((await r.json()).results||[]).filter(x=>x.timezone);if(!L.length){R.textContent="No city found — try another spelling.";return}
      R.innerHTML=L.map((x,i)=>`<button type="button" class="nzcb" data-i="${i}"><b>${escH(x.name)}</b> <span class="small">${escH([x.admin1,x.country].filter((v,k,a)=>v&&v!==x.name&&a.indexOf(v)===k).join(", "))}</span></button>`).join("");
      R.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{const x=L[+b.dataset.i];store.set("nz-place",{name:[x.name,x.country].filter(Boolean).join(", "),lat:x.latitude,lon:x.longitude,tz:x.timezone});done()})}
    catch(err){R.textContent=navigator.onLine===false?"You are offline. Turn on the internet to search for another city.":"Couldn’t search — check your internet connection and try again."}}}
/* “Your place” from anywhere: the phone's location or a city (Home, ⚙ Home screen) */
function placeSheet(done){const el=csOpen("Your place",`<button type="button" class="lkgo" data-plme style="width:100%">${icn("nav",18)} Use my location</button><p class="small" data-plm role="status"></p>${nzCityHTML()}`),ok=()=>{el.remove();done()};
  nzCityBind(el,ok);el.querySelector("[data-plme]").onclick=async()=>{if(await askLocation({say:t=>ldSay(el.querySelector("[data-plm]"),t),here:true})){store.set("wx-cache",null);ok()}}}
function nzNeedPlace(box,redraw){box.innerHTML=nzPlaceHTML()+`<div class="panel"><p style="margin:0 0 8px">Prayer times need a place: use your location (prayer times are worked out on your phone) or search for a city above.</p><button class="play" id="nzLocB" style="min-width:0">📍 Use my location</button><p class="small" id="nzLocMsg"></p></div>`;
  nzPlaceBind(redraw);
  $("nzLocB").onclick=async()=>{if(await askLocation({say:t=>{ldSay($("nzLocMsg"),t)},age:6*3600e3}))redraw()}}
function renderNamazTimes(){$("nzBody").innerHTML=ldPage("Loading prayer times…");
  if(!nzPlace()){nzNeedPlace($("nzBody"),renderNamazTimes);return}
  nzLoad().then(a=>{if((NZ.tab||"times")!=="times")return;NZ.a=a;nzDraw();clearInterval(NZ.timer);NZ.timer=setInterval(()=>{if(location.hash!=="#namaz"||(NZ.tab||"times")!=="times"){clearInterval(NZ.timer);return}nzTick()},1000)})
    .catch(e=>{$("nzBody").innerHTML=`<p>Couldn’t load prayer times — check your connection. <button id="nzRetry">Retry</button></p>`;$("nzRetry").onclick=renderNamazTimes})}
function nzTimes(d){const a=NZ.a,{p}=nzParams(a),P=nzPlace();return new a.PrayerTimes(new a.Coordinates(P.lat,P.lon),d,p)}
/* one prayer or one time of the night */
const nzTr=(at,t,s,tm)=>`<li ${at}><span><b>${t}</b>${s?`<small>${s}</small>`:""}</span><b class="nzt">${tm}</b></li>`;
function nzDraw(){const day=nzDay(0),now=new Date(),t=nzTimes(day),S=nzSet();NZ.day=day.toDateString();if((NZ.tab||"times")!=="times")return;
  const ni=nzNight(now<t.fajr?-1:0),C=ntSupported()&&ntCfg().on&&ntOK();
  const EV=[["Sunset",t.maghrib,"Maghrib begins and the fasting person breaks the fast (al-Bukhārī 1954)."],
   ["First third of the night",ni.third1,"The end of ʿIshāʾ’s best time: on the second day Jibrīl prayed it “when a third of the night had gone” (at-Tirmidhī 149 — ḥasan ṣaḥīḥ per al-Albānī, isnād ḥasan per Zubair ʿAlī Zaʾī; Abū Dāwūd 393). Scholars differ on whether the best time lasts until midnight."],
   ["Midnight",ni.mid,"The time of ʿIshāʾ lasts until midnight (Muslim 612)."],
   ["Last third of the night",ni.third3,"Allah descends to the lowest heaven and answers duʿāʾ — the best time for Tahajjud (al-Bukhārī 1145; Muslim 758)."]];
  $("nzBody").innerHTML=`<div class="qcont nznow" id="nzNext"></div>
  ${day.getDay()===5?`<p class="lkbox nzfri">🕌 Today is Jumuʿah: the Friday prayer replaces Dhuhr. Go early, do ghusl, and recite Sūrat al-Kahf (<a href="#surah-18">open</a>).</p>`:""}
  <ul class="lkbox nztab">${NZ_NAMES.map(([k,en])=>nzTr(`data-nzk="${k}"`,k==="dhuhr"&&day.getDay()===5?"Jumuʿah":en,k==="sunrise"?"Fajr ends":"",nzT(t[k]))).join("")}</ul>
  <p class="lklab">The night</p>
  <div id="nzEv"><ul class="lkbox nztab nzev">${EV.map(([en,tm,note])=>nzTr("",en,note,nzT(tm))).join("")}</ul></div>
  <div class="lkbox nzmenu">${lkRow({e:"🔔",t:"Reminders",s:C?"On":"Off",at:'data-ntopen'})}
   ${lkRow({e:"📍",t:"Change place",s:nzPlace().name,at:'id="nzCityB"'})}
   ${lkRow({h:"#dua-s-prayers",e:"🕌",t:"More prayers",s:"12 daily Sunnah, Witr, Tahajjud, Tarāwīḥ, Ḍuḥā, Jumuʿah, ʿĪd, Janāzah, Eclipse, Rain, Istikhārah"})}
   ${lkRow({e:"📅",t:"This month’s timetable",at:'id="nzMD"'})}</div>
  ${lkFold({e:"ℹ️",t:"Why these times",s:"Imsāk, when not to pray, how they are worked out",at:'id="nzWhy"'},`<h3>There is no “Imsāk” time</h3><p>Eating and drinking are allowed until Fajr (al-Baqarah 2:187; al-Bukhārī 1919). Stopping ten minutes before Fajr is not correct (IslamQA 12602), and Ibn ʿUthaymīn called a quarter-hour “imsāk” in timetables a kind of bidʿah with no basis in the Sunnah (scholars’ ruling, quoted there). So the app gives Fajr only.</p>
   <h3>Times when voluntary prayer is not allowed</h3><ul><li>After Fajr prayer until the sun has fully risen (about ${nzT(new Date(t.sunrise.getTime()+15*6e4))}); a few minutes before Dhuhr while the sun is at its height (around ${nzT(new Date(t.dhuhr.getTime()-10*6e4))}); and after ʿAṣr prayer until sunset ${nzT(t.maghrib)}.</li></ul><p><b>A missed obligatory prayer is different:</b> if you forgot a farḍ prayer or slept through it, pray it as soon as you remember — even in these times. The Prophet ﷺ said: “If anyone forgets a prayer, he should pray it when he remembers it; there is no expiation for it except that” (al-Bukhārī 597; Muslim 684; Abū Dāwūd 442 — ṣaḥīḥ per al-Albānī and Zubair ʿAlī Zaʾī). The hadith has no exception for these times (scholars’ ruling).</p>
   <h3>The night</h3><p>It is counted from sunset to ${S.night==="sunrise"?"sunrise":"Fajr"} (scholars differ; change it under ⚙). These times are for the night that began at sunset (${nzT(ni.start)}).</p>
   <h3>How they are worked out</h3><p>On your phone, with adhan-js. They can differ from your masjid’s by a few minutes: match it under ⚙.</p><p><b>ʿAṣr:</b> standard time — when an object’s shadow equals its length (plus the noon shadow). This is the time the Ahl-e-Hadees, and the Shāfiʿī, Ḥanbalī and Mālikī schools follow, based on the hadith of Jibrīl leading the Prophet ﷺ in prayer (Abū Dāwūd, at-Tirmidhī — ḥasan ṣaḥīḥ).</p>`)}`;
  nzTick();refLinks($("nzEv"));refLinks($("nzWhy"));
  $("nzCityB").onclick=()=>placeSheet(renderNamaz);$("nzMD").onclick=()=>{csOpen("This month",`<div id="nzMonth"></div>`);nzMonth()}}
/* ⚙ of the Namaz page: how the times are worked out */
function nzSettings(){const P=nzPlace(),S=nzSet(),tz=P?P.tz:nzTZ(),auto=!S.method||S.method==="auto",
  el=csOpen("Prayer time settings",`<div class="lkbox">${lkRow({e:"📍",t:"Place",s:P?P.name+" · "+(tz||"device time"):"Not set yet",at:"data-nzpl"})}</div>
   <p class="lklab">How the times are worked out</p><label class="lkfld">Calculation method<select id="nzMeth"><option value="auto"${auto?" selected":""}>Auto — follow the time zone (${escH(NZ_METHODS[nzAutoMethod(tz)]||nzAutoMethod(tz))})</option>${Object.entries(NZ_METHODS).map(([k,v])=>`<option value="${k}"${!auto&&S.method===k?" selected":""}>${escH(v)}</option>`).join("")}</select></label>
   <p class="small">“Auto” is the method the Muslims and the Ahl-e-Hadees masājid of your time zone normally use. It changes by itself when you travel or pick another city.</p>
   ${csRow("The night ends at",csGrp("nzn",[["fajr","Fajr"],["sunrise","Sunrise"]],S.night==="sunrise"?"sunrise":"fajr"))}<p class="small">Used for midnight and the thirds of the night.</p>
   <p class="lklab">Match your masjid</p><ul class="lkbox nzadj">${NZ_NAMES.map(([k,en])=>`<li><span><b>${en}</b><small>Minutes earlier or later</small></span><span class="owc"><button type="button" data-nza="-1" data-k="${k}" aria-label="${en}: one minute earlier">−</button><input type="number" step="1" min="-30" max="30" data-nzadj="${k}" value="${+(S.adj||{})[k]||0}" aria-label="${en}: minutes"><button type="button" data-nza="1" data-k="${k}" aria-label="${en}: one minute later">＋</button></span></li>`).join("")}</ul>
   <label class="lkfld">Move the Hijri date<select id="nzHj">${hjOpts()}</select></label>${hjGoogleHTML()}`);
  const redo=()=>{if($("nzBody"))renderNamaz()},put=(k,v)=>{nzPut("adj",{...nzSet().adj,[k]:Math.max(-30,Math.min(30,+v||0))});redo()};
  csBind(el,{own:{nzn:v=>{nzPut("night",v);redo()}}});
  el.querySelector("[data-nzpl]").onclick=()=>placeSheet(redo);
  $("nzMeth").onchange=e=>{nzPut("method",e.target.value);redo()};$("nzHj").onchange=e=>{nzPut("hijri",+e.target.value);redo()};
  el.querySelectorAll("[data-nzadj]").forEach(i=>i.onchange=()=>put(i.dataset.nzadj,i.value));
  el.querySelectorAll("[data-nza]").forEach(b=>b.onclick=()=>{const i=el.querySelector(`[data-nzadj="${b.dataset.k}"]`);i.value=Math.max(-30,Math.min(30,(+i.value||0)+ +b.dataset.nza));put(b.dataset.k,i.value)})}
function nzMonth(){const now=nzDay(0),y=now.getFullYear(),mo=now.getMonth(),n=new Date(y,mo+1,0).getDate();let h=`<table class="nzmon"><tr><th>Day</th>${NZ_NAMES.map(x=>`<th>${x[1]}</th>`).join("")}</tr>`;
  for(let d=1;d<=n;d++){const dt=new Date(y,mo,d,12),t=nzTimes(dt);h+=`<tr${d===now.getDate()?' class="nzme"':""}><td>${d} ${dt.toLocaleDateString([], {weekday:"short"})}</td>${NZ_NAMES.map(x=>`<td>${nzT(t[x[0]]).replace(/\s?[AP]M$/i,"")}</td>`).join("")}</tr>`}
  $("nzMonth").innerHTML=h+"</table>"}
/* the next prayer: {k: its key, at: its time} */
function nzNextP(){const now=new Date(),t=nzTimes(nzDay(0)),k=ATT_K.find(k=>t[k]>now);return k?{k,at:t[k]}:{k:"fajr",at:nzTimes(nzDay(1)).fajr}}
function nzTick(){if(!NZ.a||!$("nzNext"))return;const now=new Date();if(nzDay(0).toDateString()!==NZ.day){nzDraw();return}
  const t=nzTimes(nzDay(0)),{k:nk,at:nt}=nzNextP();
  const cur=t.currentPrayer();document.querySelectorAll(".nztab [data-nzk]").forEach(r=>{r.classList.toggle("nzcur",r.dataset.nzk===cur&&cur!=="sunrise");r.classList.toggle("nznx",r.dataset.nzk===nk)});
  const s=Math.max(0,Math.round((nt-now)/1000)),hh=Math.floor(s/3600),mm=Math.floor(s%3600/60),ss=s%60,nm=nk==="dhuhr"&&nzDay(0).getDay()===5?"Jumuʿah":NZ_NAMES.find(x=>x[0]===nk)[1];
  $("nzNext").innerHTML=`<span><small>Next prayer</small><b>${nm}</b><small>${nzT(nt)}</small></span><b class="nzcd">${hh?hh+"h ":""}${String(mm).padStart(hh?2:1,"0")}m ${String(ss).padStart(2,"0")}s</b>`}
