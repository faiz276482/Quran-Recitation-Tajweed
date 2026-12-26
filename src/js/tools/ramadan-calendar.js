/* — Ramaḍān calendar: suḥūr ends at Fajr, iftār at sunset (Maghrib), for the place chosen in Namaz — */
function renderRamCal(){$("toolView").innerHTML=`<div id="rcHd"></div><div id="rcBody">${ldPage("Loading the calendar…")}</div>`;rcHead("");rcLoad()}
function rcHead(s){$("rcHd").innerHTML=lkHead("Ramaḍān calendar",{b:"#dua-s-ramguide",bt:"Ramaḍān & ʿĪd",s,x:nzPlace()?nzPinB():""});nzPinBind(rcLoad)}
function rcLoad(){const B=$("rcBody");if(!nzPlace()){nzNeedPlace(B,rcLoad);return}
  nzLoad().then(a=>{NZ.a=a;if(location.hash==="#ramadan-calendar")rcDraw()}).catch(()=>{B.innerHTML=`<p>Couldn’t load the prayer-time calculator — check your connection. <button id="rcRetry">Retry</button></p>`;$("rcRetry").onclick=rcLoad})}
function rcDraw(){const B=$("rcBody"),P=nzPlace(),S=nzSet(),t0=nzDay(0),ram=ramInfo();
  if(!ram){B.innerHTML=`<p>Couldn’t work out the Ramaḍān dates in this browser.</p>`;return}
  const first=ram.days[0],dn=Math.round((first-t0)/864e5),all=!!S.ramAll,cell=d=>nzT(d).replace(/\s?[AP]M$/i,"");
  const rows=ram.days.map((d,i)=>{const t=nzTimes(d);return `<tr${d.toDateString()===t0.toDateString()?' class="nzme"':""}><td>${i+1}</td><td>${escH(d.toLocaleDateString([],{weekday:"short",day:"numeric",month:"short"}))}</td><td>${cell(t.fajr)}</td><td>${cell(t.maghrib)}</td>${all?`<td>${cell(t.dhuhr)}</td><td>${cell(t.asr)}</td><td>${cell(t.isha)}</td>`:""}</tr>`}).join("");
  const when=dn>0?`starts in ${dn} day${dn===1?"":"s"}`:`day ${1-dn} of ${ram.days.length}`;rcHead(`${P.name.split(",")[0]} · ${when}`);
  B.innerHTML=`<p class="small">Ramaḍān ${ram.y} AH. ${dn>0?"Expected first day: ":"First day: "}${escH(first.toLocaleDateString([],{weekday:"long",day:"numeric",month:"long",year:"numeric"}))}. The moon decides, so it can shift by a day.</p>
   <div class="lkbox rcbox"><table class="nzmon rcmon"><tr><th>Day</th><th>Date</th><th>Suḥūr ends</th><th>Iftār</th>${all?"<th>Dhuhr</th><th>ʿAṣr</th><th>ʿIshāʾ</th>":""}</tr>${rows}</table></div>
   <div class="lkpair"><button type="button" class="lksec" id="rcAll">${all?"Fewer columns":"All prayer times"}</button><button type="button" class="lksec" id="rcSh">${icn("share",18)} Share</button></div>
   <div id="rcNotes"><p class="small">Suḥūr ends when Fajr begins, and the fast is broken at sunset (al-Baqarah 2:187; al-Bukhārī 1954). There is no extra “Imsāk” time: see Namaz → Times.</p>
    <p class="small">Seek Laylat al-Qadr in the odd nights of the last ten days of Ramaḍān (al-Bukhārī 2017).</p></div>
   <p class="lklab">Moon sighting where you are</p>${hjAdjHTML("rcAdj")}
   ${lkFold({e:"ℹ️",t:"Why the date can differ",s:"The month begins by sighting",at:'id="rcWhy"'},HJ_NOTE)}
   <div data-owed="f"></div>`;
  refLinks($("rcNotes"));refLinks($("rcWhy"));owFill(B);
  $("rcSh").onclick=()=>shareIt({title:"Ramaḍān calendar",text:`Ramaḍān ${ram.y} AH, ${P.name}\n`+ram.days.map((d,i)=>{const t=nzTimes(d);return `${i+1}. ${d.toLocaleDateString([],{weekday:"short",day:"numeric",month:"short"})}: suḥūr ends ${cell(t.fajr)}, iftār ${cell(t.maghrib)}`}).join("\n"),url:location.origin+"/#ramadan-calendar"});
  $("rcAll").onclick=()=>{nzPut("ramAll",!all);rcDraw()};}
