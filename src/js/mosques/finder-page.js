/* — jamāʿat times — record: {n,la,lo,tz,at,t:{fajr:"05:45",dhuhr,asr,isha,jumuah (HH:MM on the masjid's clock), maghrib: minutes after sunset}} */
function mfNow(tz){const n=new Date();try{const p={};new Intl.DateTimeFormat("en-GB",{timeZone:tz||undefined,hour:"2-digit",minute:"2-digit",hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric"}).formatToParts(n).forEach(x=>p[x.type]=+x.value);
    return {m:p.hour*60+p.minute,day:new Date(p.year,p.month-1,p.day,12)}}catch(e){return {m:n.getHours()*60+n.getMinutes(),day:new Date(n.getFullYear(),n.getMonth(),n.getDate(),12)}}}
function mfMin(d,tz){try{const p={};new Intl.DateTimeFormat("en-GB",{timeZone:tz||undefined,hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(d).forEach(x=>p[x.type]=+x.value);return p.hour*60+p.minute}catch(e){return d.getHours()*60+d.getMinutes()}}
function mfClock(m){m=((m%1440)+1440)%1440;return new Date(2000,0,1,Math.floor(m/60),m%60).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})}
function mfSun(r,day){if(!NZ.a)return null;try{const a=NZ.a,t=new a.PrayerTimes(new a.Coordinates(r.la,r.lo),day,nzParams(a).p),o={};["fajr","sunrise","dhuhr","asr","maghrib","isha"].forEach(k=>o[k]=mfMin(t[k],r.tz));return o}catch(e){return null}}
function mfHM(s){const m=/^(\d\d):(\d\d)$/.exec(s||"");return m?+m[1]*60+ +m[2]:null}
/* minutes of the day of one prayer's jamāʿat (null = not noted, or Maghrib while the sunset is not worked out yet) */
function mfAt(r,k,sun){if(k!=="maghrib")return mfHM(r.t[k]);return typeof r.t.maghrib==="number"&&sun?sun.maghrib+r.t.maghrib:null}
function mfNext(r){const N=mfNow(r.tz),sun=mfSun(r,N.day),pick=(day,after)=>{const fri=day.getDay()===5;let b=null;
    MF_P.forEach(([k,l])=>{if((k==="dhuhr"&&fri&&(r.t.jumuah||r.t.jumuah2))||(MF_J(k)&&!fri))return;const m=mfAt(r,k,sun);if(m!=null&&m>=after&&(!b||m<b.m))b={k,l,m}});return b};
  const a=pick(N.day,N.m);if(a)return Object.assign(a,{in:a.m-N.m});
  const t=pick(new Date(N.day.getFullYear(),N.day.getMonth(),N.day.getDate()+1,12),0);return t?Object.assign(t,{in:t.m+1440-N.m,tom:1}):null}
function mfIn(n){return n<1?"now":"in "+(n>=60?Math.floor(n/60)+" h"+(n%60?" "+n%60+" min":""):n+" min")}
function mfJamHTML(r){const sun=mfSun(r,mfNow(r.tz).day),nx=mfNext(r),old=Math.floor((Date.now()-r.at)/864e5);
  const cells=MF_P.filter(([k])=>k==="maghrib"?typeof r.t.maghrib==="number":r.t[k]).map(([k,l])=>{const m=mfAt(r,k,sun);return `<span class="mfj${nx&&nx.k===k?" on":""}"><small>${l}</small><b>${m!=null?mfClock(m):r.t.maghrib?`sunset + ${r.t.maghrib} min`:"at sunset"}</b></span>`}).join("");
  return `${nx?`<p class="mfnx">Next jamāʿat: <b>${nx.l} ${mfClock(nx.m)}</b>${nx.tom?" tomorrow":""} · ${mfIn(nx.in)}</p>`:""}<div class="mfjs">${cells}</div>
   <p class="small mfat${old>=30?" old":""}">${old>=30?"⚠ ":""}Noted by you ${old<1?"today":old===1?"yesterday":old+" days ago"}${old>=30?" — masjids change their times through the year, so check them again":""}</p>`}
function mfNm(m){return m.n||"Masjid (no name on the map)"}
/* links: the same spot on Google Maps, and the owner's Google Form (“Mosque Finder reports”, no account needed) with the masjid's public details filled in.
   MF_FORM = the form's own field codes; `miss` must equal the form's option text letter for letter. The user's own place is sent only if they tick the box in mfNew. */
const MF_FORM={u:"https://docs.google.com/forms/d/e/1FAIpQLScJMTmCuHEmnfbip17fxQzUFBFt8CNQiV9Whe8QjjxGv8RphQ/viewform?",kind:"entry.1864940709",name:"entry.1406174989",loc:"entry.1351359684",miss:"A masjid is missing, please add it | مسجد فہرست میں نہیں ہے، شامل کریں"};
function mfGm(m){return `https://www.google.com/maps/search/${encodeURIComponent(m.n||"masjid").replace(/'/g,"%27")}/@${m.la},${m.lo},18z`}
function mfFormURL(o){const q=new URLSearchParams({usp:"pp_url"});for(const k in o)if(o[k])q.set(MF_FORM[k],o[k]);return MF_FORM.u+q}
function mfRep(m){return escH(mfFormURL({name:mfNm(m),loc:`https://www.google.com/maps?q=${m.la},${m.lo} (ID ${m.id})`}))}
/* the same report as a prefilled GitHub issue: public, needs an account, so never with the user's own location */
function mfIssue(t,b){return "https://github.com/faiz276482/Quran-Recitation-Tajweed/issues/new?"+new URLSearchParams({title:"Mosque Finder: "+t,body:b})}
function mfRepGh(m){return escH(mfIssue(mfNm(m),`**Masjid:** ${mfNm(m)}\n**Address in the list:** ${m.ad||"none"}\n**Pin:** https://www.google.com/maps?q=${m.la},${m.lo}\n**ID:** ${m.id}\n\n**What is wrong?** (keep one line, delete the others)\n- Wrong name. The right name is: \n- Wrong location. The right place is: \n- Closed or does not exist\n- Not a masjid\n\n**How do you know?** (for example: I pray there)\n`))}
function mfNewGh(q){return mfIssue("add "+(q||"a masjid"),`**Name of the masjid:** ${q}\n**Address:** \n**Pin:** (paste its Google Maps link)\n\n**How do you know?** (for example: I pray there)\n`)}
/* names as people type them: “Ahl-e-Hadith”, “Ahle Hadees”, “Ahle Hadis” are one; the word masjid itself does not count */
function mfWords(s){return s.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/ahl[\s-]*[ie]?[\s-]*(ul[\s-]*)?had+(ee|i|ea)(s|th|t)h?/g,"ahlhadis").replace(/ja+m[ie]?a?h?\b|jum+a?h?\b/g,"jama").replace(/ee/g,"i").replace(/oo/g,"u").split(/[^\p{L}\p{N}]+/u).filter(w=>w.length>1&&!/^(masjid|mosque|masjeed|the|al|e)$/.test(w))}
function mfLike(q,L,P){const w=mfWords(q);if(!w.length)return [];
  return L.map(m=>{const t=mfWords(m.n+" "+m.n2+" "+m.ad),n=w.filter(x=>t.some(y=>y.startsWith(x))).length;return {m,n,d:mfDist(P.lat,P.lon,m.la,m.lo)}}).filter(x=>x.n&&x.n>=w.length/2&&x.d<=25).sort((a,b)=>b.n-a.n||a.d-b.d).slice(0,6)}
function mfNew(){const P=nzPlace(),L=MF.L||[];if(!P)return;let loc="";
  const el=csOpen("Suggest a missing masjid",`<label class="mfs"><b>Name of the masjid</b><input id="mfsN" type="text" autocomplete="off" maxlength="90" placeholder="Start typing the name"></label>
   <div id="mfsL" aria-live="polite"></div>
   <label class="mfsk"><input id="mfsP" type="checkbox"> <span>I am at this masjid now: add my exact location to the report<small>Read once, not tracked. Google receives it when the form opens.</small></span></label><p class="small" id="mfsM" role="status"></p>
   <p><a class="play mfsg" id="mfsG" target="_blank" rel="noopener noreferrer">Not listed: open the form</a></p><p class="small" style="margin:0">Opens a Google Form in English and Urdu. No account is needed. Each report is checked before a masjid is added for everyone. Or <a id="mfsH" target="_blank" rel="noopener noreferrer">suggest it on GitHub</a> (public, needs a GitHub account; your location is not included).</p>`);
  const N=$("mfsN"),up=()=>{const q=N.value.trim(),R=mfLike(q,L,P);$("mfsG").href=mfFormURL({kind:MF_FORM.miss,name:q,loc});$("mfsH").href=mfNewGh(q);
    $("mfsL").innerHTML=R.length?`<p class="small" style="margin:8px 0 4px">Already in the list. Is it one of these?</p>${R.map(({m,d})=>`<button type="button" class="mfso" data-mfgo="${escH(m.id)}"><b dir="auto">${escH(mfNm(m))}</b><small dir="auto">${mfKmT(d)}${m.ad?" · "+escH(m.ad):""}</small></button>`).join("")}`:mfWords(q).length?`<p class="small" style="margin:8px 0 4px">No masjid with this name in the list near here.</p>`:""};
  N.oninput=up;up();
  $("mfsL").onclick=e=>{const b=e.target.closest("[data-mfgo]");if(!b)return;el.remove();mfShow(b.dataset.mfgo)};
  $("mfsP").onchange=e=>{const c=e.target,M=t=>{const x=$("mfsM");if(x)x.textContent=t};loc="";M("");up();if(!c.checked)return;if(!navigator.geolocation){c.checked=false;M("This browser can’t give your location.");return}M("Finding your location…");
    navigator.geolocation.getCurrentPosition(p=>{if(!c.isConnected||!c.checked)return;loc=`https://www.google.com/maps?q=${p.coords.latitude.toFixed(5)},${p.coords.longitude.toFixed(5)}`;M(`✓ Your location will be in the form (accurate to about ${Math.round(p.coords.accuracy)} m).`);up()},
      ()=>{if(!c.isConnected)return;c.checked=false;M("Couldn’t get your location. You can paste a Google Maps link in the form.")},{enableHighAccuracy:true,timeout:20000,maximumAge:0})}}
/* go to one masjid's card: widen the distance and the page if it is not on screen yet */
function mfShow(id){const P=nzPlace(),m=mfFind(id);if(!m||!P)return;const d=mfDist(P.lat,P.lon,m.la,m.lo),pin=()=>{const c=document.querySelector(`[data-mf="${CSS.escape(id)}"]`);if(c){c.scrollIntoView({block:"center"});c.classList.add("mfhit");setTimeout(()=>c.classList.remove("mfhit"),2500)}return c};
  if(pin())return;const km=MF_KM.find(k=>k>=d);if(!km){window.open(mfGm(m),"_blank","noopener");return}
  if(km>mfKm()){store.set("mf-km",km);document.querySelectorAll("[data-mfkm]").forEach(y=>y.setAttribute("aria-pressed",String(+y.dataset.mfkm===km)))}
  MF.n=1e4;mfDraw();pin()}
function mfCard(m,P){const r=mfJam()[m.id],d=mfDist(P.lat,P.lon,m.la,m.lo),id=escH(m.id);
  return `<article class="panel mfc" data-mf="${id}"><div class="mfh"><div><b class="mfn" dir="auto">${escH(mfNm(m))}</b>${m.n2?`<div class="small" dir="auto">${escH(m.n2)}</div>`:""}</div><b class="mfd">${mfKmT(d)}</b></div>
   <p class="small mfa"><span>${mfDir(P.lat,P.lon,m.la,m.lo)}</span>${m.ad?` · <bdi>${escH(m.ad)}</bdi>`:""}</p>${m.eid||m.un?`<p class="mftg">${m.eid?"<span>ʿĪdgāh</span>":""}${m.un?`<span class="un">Location not confirmed</span>`:""}</p>`:""}${jtHTML(m,!!r)}${r?mfJamHTML(r):""}
   <div class="mfb"><a class="play" href="https://www.google.com/maps/dir/?api=1&amp;destination=${m.la},${m.lo}" target="_blank" rel="noopener noreferrer">↗ Directions</a><button type="button" data-${jtU()?"jts":"mfe"}="${id}">${jtU()?jtRec(m)?"🕌 Jamāʿat times":"＋ Jamāʿat times":r?"✎ Edit times":"＋ Jamāʿat times"}</button><button type="button" class="mfmo" data-mfm="${id}" aria-label="More for ${escH(mfNm(m))}">⋯</button></div></article>`}
/* ⋯ on a card: the links that are needed less often */
function mfMenu(id){const m=mfFind(id),P=nzPlace();if(!m||!P)return;
  const q=encodeURIComponent([m.n||"masjid",m.ad||(P.city?P.name:tzCity(P.tz)),"jamaat iqamah time"].filter(Boolean).join(" ")),row=(h,ic,t,s)=>`<a class="mfso" href="${h}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">${ic}</span><span><b>${t}</b><small>${s}</small></span></a>`;
  csOpen(mfNm(m),`<div class="mfl">${row("https://www.google.com/search?q="+q,"🔎","Search its times online","Some masjids post their jamāʿat times")}${row(mfGm(m),"🗺️","Check on Google Maps","Photos and the exact spot")}${row(mfRep(m),"⚑","Report a mistake","Wrong name or place, closed, or not a masjid. No account needed.")}${row(mfRepGh(m),"🐙","Report on GitHub","The same report, filled in. Public, and needs a GitHub account.")}</div>`)}
function mfSame(r,m){return r.n===m.n&&mfDist(r.la,r.lo,m.la,m.lo)<.05}
function mfFind(id){const r=mfJam()[id];return (MF.L||[]).find(m=>m.id===id)||(r?{id,n:r.n,la:r.la,lo:r.lo}:null)}
function mfDraw(){const B=$("mfList"),P=nzPlace();if(!B||!P)return;const J=mfJam(),km=mfKm(),all=(MF.L||[]).map(m=>[mfDist(P.lat,P.lon,m.la,m.lo),m]).filter(x=>x[0]<=km).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  const mine=Object.keys(J).map(mfFind).sort((a,b)=>mfDist(P.lat,P.lon,a.la,a.lo)-mfDist(P.lat,P.lon,b.la,b.lo)),rest=all.filter(m=>!J[m.id]&&!Object.values(J).some(r=>mfSame(r,m)));
  $("mfMine").innerHTML=mine.length?`<h2 class="hjh">Masjids with your jamāʿat times</h2>${mine.map(m=>mfCard(m,P)).join("")}`:"";
  if(!MF.L)return;   /* still loading, or the “Try again” message: leave it */
  const gm=`https://www.google.com/maps/search/masjid/@${P.lat.toFixed(4)},${P.lon.toFixed(4)},14z`;
  B.innerHTML=`<h2 class="hjh" id="mfCnt">${all.length?`${all.length} masjid${all.length===1?"":"s"} within ${km} km`:`No masjid in the list within ${km} km`}</h2>${all.length?jtLine():""}
   ${all.length?"":`<p>Try a wider distance above, or search Google Maps below.</p>`}${rest.slice(0,MF.n).map(m=>mfCard(m,P)).join("")}
   ${rest.length>MF.n?`<button type="button" class="play" id="mfMore" style="width:100%">Show ${Math.min(MF_PAGE,rest.length-MF.n)} more</button>`:""}
   <div class="panel small mfmi"><b>Is a masjid missing?</b><p style="margin:4px 0 10px">The list comes from open map data, so some masjids are missing and a pin can be slightly off. Tell us and, once checked, it is added for everyone. No account is needed.</p><button type="button" class="mfsg" data-mfnew>＋ Suggest a missing masjid</button><div class="mfl2"><a href="${gm}" target="_blank" rel="noopener noreferrer">Search Google Maps</a></div></div>
   <p class="small">Masjid data: <a href="https://overturemaps.org" target="_blank" rel="noopener noreferrer">Overture Maps Foundation</a> (Meta, Microsoft, Foursquare and others). Distances are in a straight line.</p>`;
  /* cards are built only when they come near the screen; the button stays for keyboards and old browsers */
  if(MF.io){MF.io.disconnect();MF.io=null}const b=$("mfMore");if(!b)return;
  const more=()=>{b.insertAdjacentHTML("beforebegin",rest.slice(MF.n,MF.n+MF_PAGE).map(m=>mfCard(m,P)).join(""));MF.n+=MF_PAGE;const n=rest.length-MF.n;if(n>0){b.textContent=`Show ${Math.min(MF_PAGE,n)} more`;if(MF.io){MF.io.unobserve(b);MF.io.observe(b)}}else{b.remove();if(MF.io){MF.io.disconnect();MF.io=null}}};
  b.onclick=more;if("IntersectionObserver" in window){MF.io=new IntersectionObserver(E=>{if(E.some(e=>e.isIntersecting))more()},{rootMargin:"700px 0px"});MF.io.observe(b)}}
/* always loads the widest distance once (owner, 2026-12-23): 1 / 3 / 5 / 10 km only filter what is already here, like jtSync, which always asks for 10 km */
async function mfLoad(){const P=nzPlace(),tok=++MF.tok,B=$("mfList");if(!P||!B)return;MF.n=MF_PAGE;MF.L=null;mfDraw();B.innerHTML=`<p class="small" role="status"><span class="spin"></span> Looking for masjids near ${escH(P.city?P.name:"you")}…</p>`;
  try{const L=await mfFetch(P,Math.max(...MF_KM));if(tok!==MF.tok||!mfOn())return;MF.L=L;mfDraw();jtSync()}
  catch(e){if(tok!==MF.tok||!mfOn())return;
    B.innerHTML=`<div class="panel"><p style="margin:0 0 8px">${navigator.onLine===false?`You are offline, and the masjids ${P.city?"in "+escH(P.name):"around you"} are not saved on this phone yet. Turn on the internet and they will load by themselves, then stay saved for offline use.`:"Couldn’t load the masjid list. Check your internet connection and try again."}</p><button type="button" class="play" id="mfRetry">Try again</button></div>`;$("mfRetry").onclick=mfLoad}}
addEventListener("online",()=>{if(mfOn()&&$("mfRetry"))mfLoad()});   /* back online: load the missing area without a tap */
function mfLocate(quiet){const say=t=>{const m=$("mfMsg");if(m)m.textContent=t};if(!navigator.geolocation){say("This browser can’t give your location. Search for your city above.");if(quiet)mfLoad();return}
  const done=busyStart("Finding your location…");
  navigator.geolocation.getCurrentPosition(p=>{done();store.set("qibla-loc",[p.coords.latitude,p.coords.longitude,Date.now()]);store.set("nz-place",null);if(mfOn())renderMosques(true)},
    e=>{done();if(!mfOn())return;const why=e.code===1?"Location permission was denied. Allow location for this site in your browser settings, or search for your city above.":"Couldn’t get your location. Check that location is on and try again.";
      if(nzPlace()){say(quiet?"Couldn’t update your location, so this uses your last known one.":why);if(quiet)mfLoad()}else say(why)},{enableHighAccuracy:true,timeout:20000,maximumAge:6e4})}
function renderMosques(fresh){const v=$("toolView"),P=nzPlace(),km=mfKm(),L=store.get("qibla-loc");
  v.innerHTML=`<a class="back" href="#home">← Home</a><h1 style="margin:8px 0 4px">${(document.querySelector('a.mt[href="#mosque-finder"] .mfi')||{}).outerHTML||""} Mosque Finder</h1><p class="small" style="margin:0 0 10px">Masjids near you, nearest first, with ${jtU()?"jamāʿat times shared by worshippers":"the jamāʿat times you note for them"}.</p>
   ${nzPlaceHTML()}<p class="small" id="mfMsg" role="status"></p>
   ${P?`<div class="mfr"><div class="vt" role="group" aria-label="Distance">${MF_KM.map(x=>`<button type="button" data-mfkm="${x}" aria-pressed="${x===km}">${x} km</button>`).join("")}</div>${P.city?"":`<button type="button" class="bm" id="mfLoc">📍 Update</button>`}</div>`
     :`<div class="panel"><p style="margin:0 0 8px">Use your location, or search for a city above.</p><button type="button" class="play" id="mfLoc">📍 Find masjids near me</button></div>`}
   <div id="mfMine"></div><div id="mfList"></div>
   <details class="panel small"><summary><b>About jamāʿat times and your privacy</b></summary>${jtU()?`<p>Each masjid sets its own jamāʿat times. Worshippers add them here, and a time is confirmed when ${JT_NEED} people agree, from at least 2 networks and on at least 2 different days. Replacing a confirmed time takes at least ${JT_REPL} people. As soon as one person gives a different time, it is marked “Contested”. A second Jumuʿah is confirmed only when ${JT_REPL} people agree. One that is not there can be reported as false: ${JT_NEED} reports remove an unconfirmed one, ${JT_REPL} a confirmed one. The app never guesses a time. We cannot check every time ourselves, so mistakes are possible: go by the masjid’s board when it matters.</p>${jtPolicy()}<p><b>Seeing times.</b> The app asks the service for a square of about 25 km around the place you look at, at most once an hour by itself; ↻ Refresh works twice an hour. Notes “only for me” stay on this phone and go into your Backup.</p>${jtId().k?`<button type="button" class="bm" data-jtforget>🗑 Delete my votes from the service</button><p class="small" id="jtF" role="status"></p>`:""}`:`<p>Each masjid sets its own jamāʿat times, and this app has no list of them. It never guesses: it shows only the times you note from the masjid’s board. They stay on this phone and go into your Backup.</p>`}
   <p style="margin-bottom:0">Your location is not sent to any map service. The app loads its own list for your area and works out the distances on your phone; the areas you open are kept for offline use. “Directions”, the Google links and the ⚑ report form open Google. Your location goes into a report only if you tick the box for it.</p></details>`;
  nzPlaceBind(()=>{if(mfOn())renderMosques(true)});
  const b=$("mfLoc");if(b)b.onclick=()=>mfLocate(false);
  v.querySelectorAll("[data-mfkm]").forEach(x=>x.onclick=()=>{store.set("mf-km",+x.dataset.mfkm);v.querySelectorAll("[data-mfkm]").forEach(y=>y.setAttribute("aria-pressed",String(y===x)));if(MF.L){MF.n=MF_PAGE;mfDraw()}else mfLoad()});
  if(!P){MF.tok++;MF.L=null;return}
  nzLoad().then(a=>{NZ.a=a;if(mfOn())mfDraw()}).catch(()=>{});
  clearInterval(MF.tm);MF.tm=setInterval(()=>{if(!mfOn()){clearInterval(MF.tm);return}if(!document.hidden&&MF.L&&!$("csSheet")){jtSync();if(jtU()||Object.keys(mfJam()).length)mfDraw()}},3e4);
  if(!fresh&&!P.city&&(!L||Date.now()-(L[2]||0)>6e5)){MF.L=null;mfDraw();mfLocate(true)}else mfLoad()}
