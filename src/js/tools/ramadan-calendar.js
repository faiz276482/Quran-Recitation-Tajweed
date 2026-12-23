/* — Ramaḍān calendar: suḥūr ends at Fajr, iftār at sunset (Maghrib), for the place chosen in Namaz — */
function renderRamCal(){$("toolView").innerHTML=`<a class="back" href="#dua-s-ramguide">← Ramaḍān &amp; ʿĪd</a><h1 style="margin:8px 0 4px">📅 Ramaḍān calendar</h1><div id="rcBody"><p class="small"><span class="spin"></span> Loading…</p></div>`;rcLoad()}
function rcLoad(){const B=$("rcBody");if(!nzPlace()){nzNeedPlace(B,rcLoad);return}
  nzLoad().then(a=>{NZ.a=a;if(location.hash==="#ramadan-calendar")rcDraw()}).catch(()=>{B.innerHTML=`<p>Couldn’t load the prayer-time calculator — check your connection. <button id="rcRetry">Retry</button></p>`;$("rcRetry").onclick=rcLoad})}
function rcDraw(){const B=$("rcBody"),P=nzPlace(),S=nzSet(),t0=nzDay(0),ram=ramInfo();
  const H=hjOf(t0),head=`${nzPlaceHTML()}`;
  if(!ram){B.innerHTML=head+`<p class="small">Couldn’t work out the Ramaḍān dates in this browser.</p>`;nzPlaceBind(rcDraw);return}
  const first=ram.days[0],dn=Math.round((first-t0)/864e5),all=!!S.ramAll,cell=d=>nzT(d).replace(/\s?[AP]M$/i,"");
  const rows=ram.days.map((d,i)=>{const t=nzTimes(d);return `<tr${d.toDateString()===t0.toDateString()?' class="nzme"':""}><td>${i+1}</td><td>${escH(d.toLocaleDateString([],{weekday:"short",day:"numeric",month:"short"}))}</td><td>${cell(t.fajr)}</td><td>${cell(t.maghrib)}</td>${all?`<td>${cell(t.dhuhr)}</td><td>${cell(t.asr)}</td><td>${cell(t.isha)}</td>`:""}</tr>`}).join("");
  B.innerHTML=head+`<div class="panel hjnow"><div class="small">Today · ${H.d} ${HJ_MON[H.m-1]} ${H.y} AH</div>
    <div class="rchd">${dn>0?`Ramaḍān ${ram.y} AH starts in <b>${dn} day${dn===1?"":"s"}</b>`:`Ramaḍān ${ram.y} AH — <b>day ${1-dn}</b> of ${ram.days.length}`}</div>
    <div class="small">${dn>0?"Expected first day: ":"First day: "}${escH(first.toLocaleDateString([],{weekday:"long",day:"numeric",month:"long",year:"numeric"}))}</div></div>
   <div class="row" style="justify-content:flex-end;margin:6px 0"><button class="bm" id="rcAll" type="button">${all?"Fewer columns":"All prayer times"}</button></div>
   <table class="nzmon rcmon"><tr><th>Day</th><th>Date</th><th>Suḥūr ends (Fajr)</th><th>Iftār (sunset)</th>${all?"<th>Dhuhr</th><th>ʿAṣr</th><th>ʿIshāʾ</th>":""}</tr>${rows}</table>
   <div class="panel" id="rcNotes"><p class="small" style="margin:0 0 8px">Suḥūr ends when Fajr begins, and the fast is broken at sunset (al-Baqarah 2:187; al-Bukhārī 1954). There is no extra “Imsāk” time — see Namaz → Times.</p>
    <p class="small" style="margin:0 0 8px">Seek Laylat al-Qadr in the odd nights of the last ten days of Ramaḍān (al-Bukhārī 2017).</p>${HJ_NOTE}${hjAdjHTML("rcAdj")}</div>`;
  nzPlaceBind(rcDraw);refLinks($("rcNotes"));
  $("rcAll").onclick=()=>{const S=nzSet();S.ramAll=!all;store.set("nz-set",S);rcDraw()};
  $("rcAdj").onchange=e=>{const S=nzSet();S.hijri=+e.target.value;store.set("nz-set",S);rcDraw()}}
