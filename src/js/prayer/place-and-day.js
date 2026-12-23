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
   <div class="nzcs hide" id="nzCS"><form id="nzCF" class="row" style="gap:8px;margin-top:8px"><input id="nzCQ" type="search" placeholder="Type a city, e.g. Makkah" autocomplete="off" enterkeyhint="search" aria-label="City name"><button class="play" style="min-width:0" type="submit">Search</button></form><div id="nzCR" class="nzcr" aria-live="polite"></div>
   <p class="small" style="margin:6px 0 0">The city name you type is sent to the free Open-Meteo search to find its coordinates and time zone; your own location is not sent for this search. The times are worked out on your phone. (The home-screen weather does send your place’s coordinates, rounded to about 1 km, to Open-Meteo — hide it under ⚙ on the home screen.)</p></div></div>`}
function nzPlaceBind(redraw){const B=$("nzCityB");if(!B)return;
  B.onclick=()=>{const c=$("nzCS");c.classList.toggle("hide");if(!c.classList.contains("hide"))$("nzCQ").focus()};
  const M=$("nzMine");if(M)M.onclick=()=>{store.set("nz-place",null);redraw()};
  $("nzCF").onsubmit=async e=>{e.preventDefault();const q=$("nzCQ").value.trim(),R=$("nzCR");if(q.length<2){R.textContent="Type at least two letters.";return}
    R.innerHTML=`<span class="spin"></span> Searching…`;
    try{const r=await fetch("https://geocoding-api.open-meteo.com/v1/search?count=8&language=en&format=json&name="+encodeURIComponent(q));if(!r.ok)throw 0;
      const L=((await r.json()).results||[]).filter(x=>x.timezone);if(!L.length){R.textContent="No city found — try another spelling.";return}
      R.innerHTML=L.map((x,i)=>`<button type="button" class="nzcb" data-i="${i}"><b>${escH(x.name)}</b> <span class="small">${escH([x.admin1,x.country].filter((v,k,a)=>v&&v!==x.name&&a.indexOf(v)===k).join(", "))}</span></button>`).join("");
      R.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{const x=L[+b.dataset.i];store.set("nz-place",{name:[x.name,x.country].filter(Boolean).join(", "),lat:x.latitude,lon:x.longitude,tz:x.timezone});redraw()})}
    catch(err){R.textContent=navigator.onLine===false?"You are offline. Turn on the internet to search for another city.":"Couldn’t search — check your internet connection and try again."}}}
function nzNeedPlace(box,redraw){box.innerHTML=nzPlaceHTML()+`<div class="panel"><p style="margin:0 0 8px">Prayer times need a place: use your location (prayer times are worked out on your phone) or search for a city above.</p><button class="play" id="nzLocB" style="min-width:0">📍 Use my location</button><p class="small" id="nzLocMsg"></p></div>`;
  nzPlaceBind(redraw);
  $("nzLocB").onclick=()=>{const done=busyStart("Finding your location…");$("nzLocMsg").textContent="Finding your location…";
    navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>{done();store.set("qibla-loc",[p.coords.latitude,p.coords.longitude,Date.now()]);redraw()},
      e=>{done();$("nzLocMsg").textContent=e.code===1?"Location permission was denied — allow location for this site in your browser settings and try again.":"Couldn’t get your location — check that location is on and try again."},{timeout:20000,maximumAge:6*3600e3}):($("nzLocMsg").textContent="This browser can’t give your location.")}}
function renderNamazTimes(){$("nzBody").innerHTML=`<p class="small"><span class="spin"></span> Loading prayer times…</p>`;
  if(!nzPlace()){nzNeedPlace($("nzBody"),renderNamazTimes);return}
  nzLoad().then(a=>{if(NZ.tab&&NZ.tab!=="times")return;NZ.a=a;nzDraw();clearInterval(NZ.timer);NZ.timer=setInterval(()=>{if(location.hash!=="#namaz"||NZ.tab!=="times"){clearInterval(NZ.timer);return}nzTick()},1000)})
    .catch(e=>{$("nzBody").innerHTML=`<p>Couldn’t load prayer times — check your connection. <button id="nzRetry">Retry</button></p>`;$("nzRetry").onclick=renderNamazTimes})}
function nzTimes(d){const a=NZ.a,{p}=nzParams(a),P=nzPlace();return new a.PrayerTimes(new a.Coordinates(P.lat,P.lon),d,p)}
function nzDraw(){const a=NZ.a,P=nzPlace(),day=nzDay(0),now=new Date(),t=nzTimes(day),S=nzSet(),tz=P.tz,{m}=nzParams(a),auto=!S.method||S.method==="auto";NZ.day=day.toDateString();
  const ni=nzNight(now<t.fajr?-1:0),L=store.get("qibla-loc");
  const rows=NZ_NAMES.map(([k,en,ar])=>`<tr data-nzk="${k}"${k==="sunrise"?' class="nzsun"':""}><td><b>${en}</b> <span class="small" lang="ar">${ar}</span>${k==="sunrise"?`<br><span class="small">end of Fajr time</span>`:""}</td><td class="nzt">${nzT(t[k])}</td></tr>`).join("");
  const EV=[["Sunset",t.maghrib,"Maghrib begins and the fasting person breaks the fast (al-Bukhārī 1954)."],
   ["First third of the night",ni.third1,"The end of ʿIshāʾ’s best time: on the second day Jibrīl prayed it “when a third of the night had gone” (at-Tirmidhī 149 — ḥasan ṣaḥīḥ per al-Albānī, isnād ḥasan per Zubair ʿAlī Zaʾī; Abū Dāwūd 393). Scholars differ on whether the best time lasts until midnight."],
   ["Midnight",ni.mid,"The time of ʿIshāʾ lasts until midnight (Muslim 612)."],
   ["Last third of the night",ni.third3,"Allah descends to the lowest heaven and answers duʿāʾ — the best time for Tahajjud (al-Bukhārī 1145; Muslim 758)."]];
  const evRows=EV.map(([en,tm,note])=>`<tr class="nzev"><td><b>${en}</b><br><span class="small">${note}</span></td><td class="nzt">${nzT(tm)}</td></tr>`).join("");
  const isFri=day.getDay()===5;
  $("nzBody").innerHTML=`${nzPlaceHTML()}<div class="panel nzhead"><div><b>${day.toLocaleDateString([], {weekday:"long",day:"numeric",month:"long"})}</b><br><span class="small">${nzHijri(day)}</span></div><div class="nznext" id="nzNext"></div></div>
  ${isFri?`<p class="small nzfri">🕌 Today is Jumuʿah — the Friday prayer replaces Dhuhr. Go early, do ghusl, and recite Sūrat al-Kahf (<a href="#surah-18">open</a>).</p>`:""}
  <table class="nztab">${rows}</table>
  <div id="nzEv"><h2 class="hjh">Other times</h2><table class="nztab">${evRows}</table>
   <p class="small" style="margin:4px 2px 0">The night is counted from sunset to ${S.night==="sunrise"?"sunrise":"Fajr"} (scholars differ — change it under ⚙ below). Times are for the night that began at sunset (${nzT(ni.start)}).</p>
   <div class="panel small"><b>Why there is no “Imsāk” time</b><p style="margin:4px 0 0">Eating and drinking are allowed until Fajr (al-Baqarah 2:187; al-Bukhārī 1919). Stopping ten minutes before Fajr is not correct (IslamQA 12602), and Ibn ʿUthaymīn called a quarter-hour “imsāk” in timetables a kind of bidʿah with no basis in the Sunnah (scholars’ ruling, quoted there). So the app gives Fajr only.</p></div></div>
  <div class="panel small" id="nzFb" style="margin-top:10px"><b>Times when voluntary prayer is not allowed</b><ul style="margin:4px 0 0;padding-left:18px">
   <li>After Fajr prayer until the sun has fully risen (about ${nzT(new Date(t.sunrise.getTime()+15*6e4))}); a few minutes before Dhuhr while the sun is at its height (around ${nzT(new Date(t.dhuhr.getTime()-10*6e4))}); and after ʿAṣr prayer until sunset ${nzT(t.maghrib)}.</li></ul>
   <p style="margin:8px 0 0"><b>A missed obligatory prayer is different:</b> if you forgot a farḍ prayer or slept through it, pray it as soon as you remember — even in these times. The Prophet ﷺ said: “If anyone forgets a prayer, he should pray it when he remembers it; there is no expiation for it except that” (al-Bukhārī 597; Muslim 684; Abū Dāwūd 442 — ṣaḥīḥ per al-Albānī and Zubair ʿAlī Zaʾī). The hadith has no exception for these times (scholars’ ruling).</p></div>
  <details class="panel small nzset"${NZ.setOpen?" open":""}><summary><b>⚙ Time zone &amp; method</b> · ${escH(tz||"device time")} · ${escH(m)}${auto?" (auto)":""}</summary>
   <p style="margin:8px 0 4px">${P.city?`Times are for <b>${escH(P.name)}</b>, time zone <b>${escH(tz)}</b>.`:`Your phone’s time zone is <b>${escH(tz||"unknown")}</b>.`} The method is picked from it — the one the Muslims and Ahl-e-Hadees masājid of that region normally use — and changes by itself when you travel or pick another city.</p>
   <label>Calculation method<select id="nzMeth"><option value="auto"${auto?" selected":""}>Auto — follow the time zone (${escH(NZ_METHODS[nzAutoMethod(tz)]||nzAutoMethod(tz))})</option>${Object.entries(NZ_METHODS).map(([k,v])=>`<option value="${k}"${!auto&&S.method===k?" selected":""}>${escH(v)}</option>`).join("")}</select></label>
   <p style="margin:8px 0 4px"><b>ʿAṣr:</b> standard time — when an object’s shadow equals its length (plus the noon shadow). This is the time the Ahl-e-Hadees, and the Shāfiʿī, Ḥanbalī and Mālikī schools follow, based on the hadith of Jibrīl leading the Prophet ﷺ in prayer (Abū Dāwūd, at-Tirmidhī — ḥasan ṣaḥīḥ).</p>
   <label style="margin-top:8px">Night (for midnight and the thirds) ends at<select id="nzNight"><option value="fajr"${S.night!=="sunrise"?" selected":""}>Fajr (default)</option><option value="sunrise"${S.night==="sunrise"?" selected":""}>Sunrise</option></select></label>
   <p style="margin:8px 0 4px"><b>Match your masjid</b> — add or remove minutes:</p>
   <div class="nzadj">${NZ_NAMES.map(([k,en])=>`<label>${en}<input type="number" step="1" min="-30" max="30" data-nzadj="${k}" value="${+(S.adj||{})[k]||0}"></label>`).join("")}</div>
   <label style="margin-top:8px">Hijri date adjustment<select id="nzHj">${[-2,-1,0,1,2].map(x=>`<option value="${x}"${(+S.hijri||0)===x?" selected":""}>${x>0?"+":""}${x} day${Math.abs(x)===1?"":"s"}${x===0?" (Umm al-Qurā)":""}</option>`).join("")}</select></label>${hjGoogleHTML()}
   <p style="margin:8px 0 0">${P.city?`Coordinates: ${P.lat.toFixed(3)}, ${P.lon.toFixed(3)}`:`Location: ${L?`${L[0].toFixed(3)}, ${L[1].toFixed(3)}`:"—"} <button class="bm" id="nzRelo">📍 Update</button>`}</p>
   <p style="margin:6px 0 0">Times are calculated on your phone with adhan-js. Calculated times can differ from your masjid’s by a few minutes — use the adjustments above to match it.</p></details>
  <details class="panel small" id="nzMD"><summary><b>📅 This month’s timetable</b></summary><div id="nzMonth"></div></details>`;
  nzTick();refLinks($("nzEv"));refLinks($("nzFb"));nzPlaceBind(renderNamazTimes);document.querySelector(".nzset").addEventListener("toggle",e=>{NZ.setOpen=e.target.open});
  $("nzMeth").onchange=e=>{const S=nzSet();S.method=e.target.value;store.set("nz-set",S);nzDraw()};
  $("nzNight").onchange=e=>{const S=nzSet();S.night=e.target.value;store.set("nz-set",S);nzDraw()};
  $("nzHj").onchange=e=>{const S=nzSet();S.hijri=+e.target.value;store.set("nz-set",S);nzDraw()};
  document.querySelectorAll("[data-nzadj]").forEach(i=>i.onchange=()=>{const S=nzSet();S.adj=S.adj||{};S.adj[i.dataset.nzadj]=Math.max(-30,Math.min(30,+i.value||0));store.set("nz-set",S);nzDraw()});
  const rl=$("nzRelo");if(rl)rl.onclick=()=>{const done=busyStart("Finding your location…");navigator.geolocation&&navigator.geolocation.getCurrentPosition(p=>{done();store.set("qibla-loc",[p.coords.latitude,p.coords.longitude,Date.now()]);nzDraw()},()=>done(),{timeout:20000,maximumAge:0})};
  $("nzMD").addEventListener("toggle",e=>{if(e.target.open)nzMonth()},{once:true})}
function nzMonth(){const now=nzDay(0),y=now.getFullYear(),mo=now.getMonth(),n=new Date(y,mo+1,0).getDate();let h=`<table class="nzmon"><tr><th>Day</th>${NZ_NAMES.map(x=>`<th>${x[1]}</th>`).join("")}</tr>`;
  for(let d=1;d<=n;d++){const dt=new Date(y,mo,d,12),t=nzTimes(dt);h+=`<tr${d===now.getDate()?' class="nzme"':""}><td>${d} ${dt.toLocaleDateString([], {weekday:"short"})}</td>${NZ_NAMES.map(x=>`<td>${nzT(t[x[0]]).replace(/\s?[AP]M$/i,"")}</td>`).join("")}</tr>`}
  $("nzMonth").innerHTML=h+"</table>"}
function nzTick(){if(!NZ.a||!$("nzNext"))return;const now=new Date();if(nzDay(0).toDateString()!==NZ.day){nzDraw();return}
  const t=nzTimes(nzDay(0)),order=["fajr","dhuhr","asr","maghrib","isha"];let nk=order.find(k=>t[k]>now),nt=nk?t[nk]:nzTimes(nzDay(1)).fajr;nk=nk||"fajr";
  const cur=t.currentPrayer();document.querySelectorAll(".nztab tr").forEach(r=>{r.classList.toggle("nzcur",r.dataset.nzk===cur&&cur!=="sunrise");r.classList.toggle("nznx",r.dataset.nzk===nk)});
  const s=Math.max(0,Math.round((nt-now)/1000)),hh=Math.floor(s/3600),mm=Math.floor(s%3600/60),ss=s%60;
  $("nzNext").innerHTML=`<span class="small">Next: <b>${NZ_NAMES.find(x=>x[0]===nk)[1]}</b> at ${nzT(nt)}</span><br><b class="nzcd">${hh?hh+"h ":""}${String(mm).padStart(hh?2:1,"0")}m ${String(ss).padStart(2,"0")}s</b>`}
