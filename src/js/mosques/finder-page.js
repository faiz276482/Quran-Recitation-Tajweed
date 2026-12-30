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
const mfNxHTML=(nx,more="")=>nx?`<p class="mfnx">Next jamāʿat: <b>${nx.l} ${mfClock(nx.m)}</b>${nx.tom?" tomorrow":""} · ${mfIn(nx.in)}${more}</p>`:"";
function mfJamHTML(r){const sun=mfSun(r,mfNow(r.tz).day),nx=mfNext(r),old=Math.floor((Date.now()-r.at)/864e5);
  const cells=MF_P.filter(([k])=>k==="maghrib"?typeof r.t.maghrib==="number":r.t[k]).map(([k,l])=>{const m=mfAt(r,k,sun);return `<span class="mfj${nx&&nx.k===k?" on":""}"><small>${l}</small><b>${m!=null?mfClock(m):r.t.maghrib?`sunset + ${r.t.maghrib} min`:"at sunset"}</b></span>`}).join("");
  return `${mfNxHTML(nx)}<div class="mfjs">${cells}</div>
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
  $("mfsP").onchange=e=>{const c=e.target,M=t=>{ldSay($("mfsM"),t)};loc="";M("");up();if(!c.checked)return;if(!navigator.geolocation){c.checked=false;M("This browser can’t give your location.");return}M("Finding your location…");
    navigator.geolocation.getCurrentPosition(p=>{if(!c.isConnected||!c.checked)return;loc=`https://www.google.com/maps?q=${p.coords.latitude.toFixed(5)},${p.coords.longitude.toFixed(5)}`;M(`✓ Your location will be in the form (accurate to about ${Math.round(p.coords.accuracy)} m).`);up()},
      ()=>{if(!c.isConnected)return;c.checked=false;M("Couldn’t get your location. You can paste a Google Maps link in the form.")},{enableHighAccuracy:true,timeout:20000,maximumAge:0})}}
/* go to one masjid's card: widen the distance and the page if it is not on screen yet */
function mfShow(id){const P=nzPlace(),m=mfFind(id);if(!m||!P)return;const d=mfDist(P.lat,P.lon,m.la,m.lo),pin=()=>{const c=document.querySelector(`[data-mf="${CSS.escape(id)}"]`);if(c)flashAt(c,"mfhit","center");return c};
  if(pin())return;const km=MF_KM.find(k=>k>=d);if(!km){window.open(mfGm(m),"_blank","noopener");return}
  if(km>mfKm()){store.set("mf-km",km);pressed(document.querySelectorAll("[data-mfkm]"),y=>+y.dataset.mfkm===km)}
  MF.n=1e4;mfDraw();pin()}
function mfCard(m,P){const mine=mfIsHome(m),r=mfJam()[m.id],d=mfDist(P.lat,P.lon,m.la,m.lo),id=escH(m.id);
  return `<article class="panel mfc" data-mf="${id}"><div class="mfh"><div><b class="mfn" dir="auto">${escH(mfNm(m))}</b>${m.n2?`<div class="small" dir="auto">${escH(m.n2)}</div>`:""}</div><b class="mfd">${mfKmT(d)}</b></div>
   <p class="small mfa"><span>${mfDir(P.lat,P.lon,m.la,m.lo)}</span>${m.ad?` · <bdi>${escH(m.ad)}</bdi>`:""}</p>${m.eid||m.un||mine?`<p class="mftg">${mine?'<span class="my">🕌 My masjid</span>':""}${m.eid?"<span>ʿĪdgāh</span>":""}${m.un?`<span class="un">Location not confirmed</span>`:""}</p>`:""}${jtHTML(m,!!r)}${r?mfJamHTML(r):""}
   <div class="mfb"><button type="button" class="lksec" data-${jtU()?"jts":"mfe"}="${id}">${jtU()?jtRec(m)?"Jamāʿat times":"＋ Jamāʿat times":r?"Edit times":"＋ Jamāʿat times"}</button><a class="play lkgo" href="https://www.google.com/maps/dir/?api=1&amp;destination=${m.la},${m.lo}" target="_blank" rel="noopener noreferrer">${icn("nav",17)} Go there</a><button type="button" class="lkic mfmo" data-mfm="${id}" aria-label="More for ${escH(mfNm(m))}">${icn("more")}</button></div></article>`}
/* ⋯ on a card: the links that are needed less often */
function mfMenu(id){const m=mfFind(id),P=nzPlace();if(!m||!P)return;
  const q=[m.n||"masjid",m.ad||(P.city?P.name:tzCity(P.tz)),"jamaat iqamah time"].filter(Boolean).join(" "),row=(h,e,t,s)=>lkRow({h,e,t,s,at:'target="_blank" rel="noopener noreferrer"'});
  const mine=mfIsHome(m),el=csOpen(mfNm(m),`<div class="lkbox mfl">${lkRow({e:"🕌",t:mine?"Remove as my masjid":"Make this my masjid",s:mine?"The planner will stop using its jamāʿat times":"Shown first here; the planner plans around its jamāʿat times",at:"data-mfhome"})}${row(googleURL(q),"🔎","Search its times online","Some masjids post their jamāʿat times")}${row(mfGm(m),"🗺️","Check on Google Maps","Photos and the exact spot")}${row(mfRep(m),"🐞","Report a mistake","Wrong name or place, closed, or not a masjid. No account needed.")}${row(mfRepGh(m),"🐙","Report on GitHub","The same report, filled in. Public, and needs a GitHub account.")}</div>`);
  el.querySelector("[data-mfhome]").onclick=()=>{mfSetHome(mine?null:m);el.remove();mfDraw();audNote(mine?"Removed as your masjid.":"✓ This is now your masjid.")}}
function mfSame(r,m){return r.n===m.n&&mfDist(r.la,r.lo,m.la,m.lo)<.05}
function mfFind(id){const r=mfJam()[id],h=mfHome();return (MF.L||[]).find(m=>m.id===id)||(r?{id,n:r.n,la:r.la,lo:r.lo}:h&&h.id===id?h:null)}
function mfDraw(){const B=$("mfList"),P=nzPlace();if(!B||!P)return;const J=mfJam(),km=mfKm(),all=(MF.L||[]).map(m=>[mfDist(P.lat,P.lon,m.la,m.lo),m]).filter(x=>x[0]<=km).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  const h=mfHome(),home=h&&((MF.L||[]).find(m=>m.id===h.id)||(MF.L||[]).find(m=>mfSame(h,m))||mfFind(h.id)||h),other=m=>!home||!mfIsHome(m,h)&&m.id!==home.id;
  const mine=Object.keys(J).map(mfFind).filter(other).sort((a,b)=>mfDist(P.lat,P.lon,a.la,a.lo)-mfDist(P.lat,P.lon,b.la,b.lo)),rest=all.filter(m=>other(m)&&!J[m.id]&&!Object.values(J).some(r=>mfSame(r,m)));
  $("mfMine").innerHTML=(home?`<h2 class="hjh">My masjid</h2>${mfCard(home,P)}`:"")+(mine.length?`<h2 class="hjh">Masjids with your jamāʿat times</h2>${mine.map(m=>mfCard(m,P)).join("")}`:"");
  if(!MF.L)return;   /* still loading, or the “Try again” message: leave it */
  const gm=`https://www.google.com/maps/search/masjid/@${P.lat.toFixed(4)},${P.lon.toFixed(4)},14z`;
  B.innerHTML=`<h2 class="hjh" id="mfCnt">${all.length?`${all.length} masjid${all.length===1?"":"s"} within ${km} km`:`No masjid in the list within ${km} km`}</h2>${all.length?jtLine():""}
   ${home||!all.length?"":`<p class="small">🕌 To choose your own masjid, tap ⋯ on its card.</p>`}
   ${all.length?"":`<p>Try a wider distance above, or search Google Maps below.</p>`}${rest.slice(0,MF.n).map(m=>mfCard(m,P)).join("")}
   ${rest.length>MF.n?`<button type="button" class="play" id="mfMore" style="width:100%">Show ${Math.min(MF_PAGE,rest.length-MF.n)} more</button>`:""}
   <div class="lkbox mfmi">${lkRow({e:"➕",t:"A masjid is missing",s:"Tell us its name and place; no account is needed",at:"data-mfnew"})}${lkRow({h:gm,e:"🗺️",t:"Search Google Maps",at:'target="_blank" rel="noopener noreferrer"'})}</div>
   <p class="small">The list comes from open map data, so some masjids are missing and a pin can be slightly off. Masjid data: <a href="https://overturemaps.org" target="_blank" rel="noopener noreferrer">Overture Maps Foundation</a> (Meta, Microsoft, Foursquare and others). Distances are in a straight line.</p>`;
  /* cards are built only when they come near the screen; the button stays for keyboards and old browsers */
  if(MF.io){MF.io.disconnect();MF.io=null}const b=$("mfMore");if(!b)return;
  const more=()=>{b.insertAdjacentHTML("beforebegin",rest.slice(MF.n,MF.n+MF_PAGE).map(m=>mfCard(m,P)).join(""));MF.n+=MF_PAGE;const n=rest.length-MF.n;if(n>0){b.textContent=`Show ${Math.min(MF_PAGE,n)} more`;if(MF.io){MF.io.unobserve(b);MF.io.observe(b)}}else{b.remove();if(MF.io){MF.io.disconnect();MF.io=null}}};
  b.onclick=more;if("IntersectionObserver" in window){MF.io=new IntersectionObserver(E=>{if(E.some(e=>e.isIntersecting))more()},{rootMargin:"700px 0px"});MF.io.observe(b)}}
/* always loads the widest distance once (owner, 2026-12-23): 1 / 3 / 5 / 10 km only filter what is already here, like jtSync, which always asks for 10 km */
async function mfLoad(){const P=nzPlace(),tok=++MF.tok,B=$("mfList");if(!P||!B)return;MF.n=MF_PAGE;MF.L=null;mfDraw();B.innerHTML=ldPage(`Looking for masjids near ${P.city?P.name:"you"}…`);
  try{const L=await mfFetch(P,Math.max(...MF_KM));if(tok!==MF.tok||!mfOn())return;MF.L=L;mfDraw();jtSync()}
  catch(e){if(tok!==MF.tok||!mfOn())return;
    B.innerHTML=`<div class="panel"><p style="margin:0 0 8px">${navigator.onLine===false?`You are offline, and the masjids ${P.city?"in "+escH(P.name):"around you"} are not saved on this phone yet. Turn on the internet and they will load by themselves, then stay saved for offline use.`:"Couldn’t load the masjid list. Check your internet connection and try again."}</p><button type="button" class="play" id="mfRetry">Try again</button></div>`;$("mfRetry").onclick=mfLoad}}
addEventListener("online",()=>{if(mfOn()&&$("mfRetry"))mfLoad()});   /* back online: load the missing area without a tap */
async function mfLocate(quiet){const say=t=>{const m=$("mfMsg");if(m)m.textContent=t};let why="",code;
  const L=await askLocation({say:(t,c)=>{if(c==null)return;why=t;code=c},age:6e4,fine:true,here:true});if(!mfOn())return;if(L){renderMosques(true);return}
  if(code!==2&&code!==3)why+=" You can also search for your city.";
  say(quiet&&nzPlace()&&code?"Couldn’t update your location, so this uses your last known one.":why);if(quiet&&(nzPlace()||!code))mfLoad()}
function renderMosques(fresh){const v=$("toolView"),P=nzPlace(),km=mfKm(),L=store.get("qibla-loc");
  v.innerHTML=`${lkHead("Mosque Finder",{s:P?"Near "+P.name.split(",")[0].replace(/^Your/,"your"):"Masjids near you, nearest first",x:P?nzPinB():""})}
   ${P?`<div class="lkhx"><div class="vt" role="group" aria-label="Distance">${MF_KM.map(x=>`<button type="button" data-mfkm="${x}" aria-pressed="${x===km}">${x} km</button>`).join("")}</div></div>`
     :`<div class="lkbox lknone"><span aria-hidden="true">🕌</span><b>Masjids near you</b><p>Use your location, or search for a city.</p><button type="button" class="lkgo lkfull" id="mfLoc">${icn("nav",18)} Find masjids near me</button><button type="button" class="lksec lkfull" id="nzCityB">Search a city</button></div>`}
   <div class="lkbox mfsj"><p><b>🤲 Add a missing masjid or a correct jamāʿat time as a ṣadaqah jāriyah</b> (Muslim 1631), in shāʾ Allāh.</p><p>When someone prays there, or on time, because of what you added, you get a reward like theirs: “One who guides to something good has a reward similar to that of its doer” (Muslim 1893).</p></div>
   <p class="small" id="mfMsg" role="status"></p>
   <div id="mfMine"></div><div id="mfList"></div>
   ${lkFold({e:"ℹ️",t:"Jamāʿat times and your privacy",s:"How times are confirmed, and what is stored"},`${jtU()?`<p>Each masjid sets its own jamāʿat times. Worshippers add them here, and a time is confirmed when ${JT_NEED} people agree, from at least 2 networks and on at least 2 different days. Replacing a confirmed time takes at least ${JT_REPL} people. As soon as one person gives a different time, it is marked “Contested”. A second Jumuʿah is confirmed only when ${JT_REPL} people agree. One that is not there can be reported as false: ${JT_NEED} reports remove an unconfirmed one, ${JT_REPL} a confirmed one. The app never guesses a time. We cannot check every time ourselves, so mistakes are possible: go by the masjid’s board when it matters.</p>${jtPolicy()}<p><b>Seeing times.</b> The app asks the service for a square of about 25 km around the place you look at, at most once an hour by itself; ↻ Refresh works twice an hour. Notes “only for me” stay on this phone and go into your Backup.</p>${jtId().k?`<button type="button" class="bm" data-jtforget>🗑 Delete my votes from the service</button><p class="small" id="jtF" role="status"></p>`:""}`:`<p>Each masjid sets its own jamāʿat times, and this app has no list of them. It never guesses: it shows only the times you note from the masjid’s board. They stay on this phone and go into your Backup.</p>`}
   <p>Your location is not sent to any map service. The app loads its own list for your area and works out the distances on your phone; the areas you open are kept for offline use. “Go there”, the Google links and the report form open Google. Your location goes into a report only if you tick the box for it.</p>`)}`;
  refLinks(v.querySelector(".mfsj"));nzPinBind(()=>{if(mfOn())renderMosques(true)});
  const b=$("mfLoc");if(b)b.onclick=()=>mfLocate(false);
  v.querySelectorAll("[data-mfkm]").forEach(x=>x.onclick=()=>{store.set("mf-km",+x.dataset.mfkm);pressed(v.querySelectorAll("[data-mfkm]"),y=>y===x);if(MF.L){MF.n=MF_PAGE;mfDraw()}else mfLoad()});
  if(!P){MF.tok++;MF.L=null;return}
  nzLoad().then(a=>{NZ.a=a;if(mfOn())mfDraw()}).catch(()=>{});
  clearInterval(MF.tm);MF.tm=setInterval(()=>{if(!mfOn()){clearInterval(MF.tm);return}if(!document.hidden&&MF.L&&!$("csSheet")){jtSync();if(jtU()||Object.keys(mfJam()).length)mfDraw()}},3e4);
  if(!fresh&&!P.city&&(!L||Date.now()-(L[2]||0)>6e5)){MF.L=null;mfDraw();mfLocate(true)}else mfLoad()}
