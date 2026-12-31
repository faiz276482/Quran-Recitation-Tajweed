/* 🗓️ Deen & Duniya planner, the screens (#planner): Day, Month, task form, leftovers, calendar, settings. The working part is planner.js. */
const DP={day:"",tab:"day",mon:"",yr:0,wk:"",all:0,F:null};
const dpTag=k=>`<span class="dpk${k==="d"?" dpkd":""}">${k==="d"?"Deen":"Duniya"}</span>`,dpSay=(ds,o)=>dpD(ds).toLocaleDateString([],o||{weekday:"long",day:"numeric",month:"long"}),dpDur=n=>n>=60?Math.floor(n/60)+" h"+(n%60?" "+n%60+" min":""):n+" min";
const dpHj=H=>H.y?`${H.d} ${HJ_MON[H.m-1]} ${H.y} AH`:"";
function dpRep(t){const s=dpD(t.s);return t.r==="once"?"":t.r==="week"?t.w.length===7?"every day":t.w.slice().sort().join()==="1,2,3,4,5"?"Mon to Fri":t.w.slice().sort().map(d=>DP_WD[d].slice(0,3)).join(", "):t.r==="month"?`day ${s.getDate()} of each month`:t.r==="year"?"every "+s.toLocaleDateString([],{day:"numeric",month:"long"}):(h=>`every ${h.d} ${HJ_MON[h.m-1]}`)(hjOf(s))}
function renderPlanner(){const v=$("toolView");if(!DP.day||DP.day<dpToday()&&DP.seen!==dpToday())DP.day=nzPlace()?dpToday():khDay();DP.seen=nzPlace()?dpToday():"";
  v.innerHTML=`${lkHead("Deen & Duniya",{x:nzPlace()?`<button type="button" class="lkic" data-dp="set" aria-label="Planner settings">${icn("gear")}</button>`:""})}<div id="dpBody"></div>`;
  if(!nzPlace()){const B=$("dpBody");nzNeedPlace(B,()=>{if(location.hash==="#planner")renderPlanner()});B.insertAdjacentHTML("afterbegin",`<p class="small" style="margin:0 0 8px">The planner puts your day around the five prayers, so it needs their times first.</p>`);return}
  $("dpBody").innerHTML=ldPage("Loading prayer times…");
  nzLoad().then(a=>{NZ.a=a;if(location.hash!=="#planner"||!$("dpBody"))return;dpDraw();const s=jtSync();if(s)s.then(()=>dpDraw()).catch(()=>{});
    const X=dpGet();if(X.ask!==dpToday()&&dpLeft(X).length){X.ask=dpToday();dpSave(X);dpLeftOpen()}})
   .catch(()=>{const B=$("dpBody");if(!B)return;B.innerHTML=`<p>Couldn’t load prayer times. Check your connection. <button type="button" data-dp="retry">Retry</button></p>`})}
function dpDraw(){const B=$("dpBody");if(!B||!NZ.a||!nzPlace())return;const k=DP.tab,on=t=>`data-dp="${t}" aria-pressed="${k===t}"`;
  B.innerHTML=`<div class="lkhx"><div class="vt" role="group" aria-label="View"><button type="button" ${on("day")}>Day</button><button type="button" ${on("month")}>Month</button><button type="button" ${on("year")}>Year</button></div>${k==="year"?dpYearHTML():k==="month"?dpMonthHTML():dpDayHTML()}`;
  B.querySelectorAll(".dpev").forEach(refLinks)}

/* — Day — */
function dpLine(X,x,ds){const t=x.t,c=x.first?"":", continued",nt=!x.first?x.last?"Until "+mfClock(mfHM(t.z)):"Goes on after the prayer":([t.a?mfClock(mfHM(t.a))+(t.z?" to "+mfClock(mfHM(t.z)):""):"",dpRep(t)].filter(Boolean).join(" · ")||"Any time in this part")+(t.r2>=0?" · 🔔":"");
  return `<div class="dpi${x.done?" ok":""}"><button type="button" class="dpx" data-dpt="${t.i}" data-dpd="${x.ds}" aria-pressed="${x.done}" aria-label="Done: ${escH(t.n)}"><i>${x.done?"✓":""}</i></button><span class="dpn"><b>${escH(t.n)}${t.zi&&t.zi.length?" + "+escH(t.zi.join(", ")):""}${c}</b><small>${nt}</small></span>${dpTag(t.k)}<button type="button" class="dpm" data-dpo="${t.i}" data-dpd="${x.ds}" aria-label="More for ${escH(t.n)}">${icn("more")}</button></div>`}
/* the khatm and hifz parts of today: they tick themselves when the reading is marked there */
function dpAuto(X,p,ds){if(ds!==dpToday())return "";const o=[],row=(n,s,done,href)=>o.push(`<a class="dpi dpa${done?" ok":""}" href="${href}"><span class="dpx" aria-hidden="true"><i>${done?"✓":""}</i></span><span class="dpn"><b>${escH(n)}</b><small>${s}</small></span>${dpTag("d")}<span class="dpm" aria-hidden="true">→</span></a>`);
  const K=khOn();if(K&&X.kh===p){const r=khPlan(K);if(!r.wait&&!r.over)row(r.ok?"Khatm: today’s part":"Khatm: "+khRange(K.g+1,r.tg),"From your khatm plan",r.ok,r.ok?"#khatm":khLink(Math.min(6236,K.g+1)))}
  if(X.hz===p){const V=rvGet();if(Object.keys(V.p).length){const r=rvToday(V),n=r.now.length;if(n||r.done.length)row(n?`Revise ${r.now.slice(0,2).map(rvName).join(", ")}${n>2?` and ${n-2} more`:""}`:"Hifz revision","From your hifz plan",!n,"#hifz-plan")}}
  return o.join("")}
function dpDayHTML(){const X=dpGet(),ds=DP.day,td=dpToday(),D=dpDay(X,ds),T=D.T,r=attRow(ds),now=Date.now(),left=ds===td?dpLeft(X).length:0;
  const group=(p,lb)=>{const f=p===0||p===6?0:dpFree(D,p),tasks=dpAuto(X,p,ds)+D.L[p].map(x=>dpLine(X,x,ds)).join("");return `<div class="dpg"><span>${lb}</span><b>${f>=5?dpDur(f)+" free":""}</b></div>${tasks?`<div class="lkbox">${tasks}</div>`:""}`};
  const add=p=>`<button type="button" class="dpad" data-dpn="${p}">＋ Add here</button>`;
  const bars=[1,3,4,5,6].map((p,i)=>{const k=ATT_K[i],nm=attName(i,T.d),open=ds<td||ds===td&&now>=+T.t[k],v=r[i];
    return `<section class="dps"><div class="dpp">${ds>td?`<span class="dpc" aria-hidden="true"><i></i></span>`:`<button type="button" class="dpc${open||v?"":" lock"}" data-att="${i}"${ds<td?` data-attd="${ds}"`:""} aria-pressed="${!!v}" aria-label="${escH(nm)}: ${v===3?"excused (P)":v===2?"prayed late (qaḍāʾ)":v?"prayed":open?"tap to mark as prayed":"not yet time"}"><i class="${v?"on":""}">${v===3?"P":v===2?"Q":v?"✓":open?"":"🔒"}</i></button>`}<b>${escH(nm)}</b><span class="dph"><b>${nzT(T.t[k])}</b>${T.j[p]!=null?`<small>Jamāʿat ${mfClock(T.j[p])}</small>`:""}</span></div>
     <div class="dpl">${group(p,DP_P[p][1].replace("Dhuhr",p===3?nm:"Dhuhr"))}${p===1?add(1)+group(2,`After sunrise, ${nzT(T.t.sunrise)}`)+add(2):add(p)}</div></section>`}).join("");
  const pre=dpAuto(X,0,ds)+D.L[0].map(x=>dpLine(X,x,ds)).join("");
  return `<div class="dpnav"><button type="button" class="lkic dpr dpbk" data-dp="prev" aria-label="Previous day"></button><div><b>${escH(dpSay(ds))}</b><small>${dpHj(D.H)}</small>${ds===td?"":`<button type="button" class="bm" data-dp="today">Go to today</button>`}</div><button type="button" class="lkic dpr dpfw" data-dp="next" aria-label="Next day"></button></div></div>
   <p class="dpay dpev">“…prayer has been decreed upon the believers a decree of specified times.” an-Nisāʾ 4:103</p>
   ${(h=>`<p class="small dpmj">🕌 ${h?`My masjid: <b>${escH(mfNm(h))}</b>${dpMasjid()&&Object.keys(dpMasjid()).length?"":" · no confirmed jamāʿat times yet"} · <a class="seclink" href="#mosque-finder">Open</a>`:`<a class="seclink" href="#mosque-finder">Choose your masjid</a> to plan around its jamāʿat times`}</p>`)(mfHome())}
   ${left?lkRow({e:"🕘",t:`${left} task${left===1?"":"s"} left from before`,s:"Today, done, or let go?",cls:"lkc",at:'data-dp="left"'}):""}
   ${(f=>f?`<div class="dpnote dpfa"><span class="dpn"><b>🌙 Sunnah fast tomorrow: ${f.n}</b><small>${DP_FAST[f.k].why} <button type="button" class="bm" data-dpfw="${f.k}">Hadith</button></small></span><span class="dpfb"><button type="button" class="dpb" data-dpfa="${f.k}">＋ Plan it</button><button type="button" class="bm" data-dpfn="${f.k}">Not now</button></span></div>`:"")(ds===td?dpFastFor(X,dpAdd(td,1),1):null)}
   ${D.fast?`<div class="dpnote"><button type="button" class="dpx" data-dpf="${ds}" aria-pressed="${D.fastOn}" aria-label="Fasted: ${escH(D.fast)}"${ds>td?" disabled":""}><i>${D.fastOn?"✓":""}</i></button><span class="dpn"><b>Fast: ${escH(D.fast)}</b><small>${nzT(T.t.fajr)} to ${nzT(T.t.maghrib)}</small></span></div>`:""}
   <div data-attbox="1"><p class="small pwm" aria-live="polite"></p>${pre?`<div class="dpl dppre">${group(0,"Before Fajr")}</div>`:""}${bars}</div>
   ${dpWkRow("lkc")}
   ${dpWhy()}`}
function dpWhy(){return lkFold({e:"ℹ️",t:"Why around the prayers?",s:"The evidence",cls:"dpev"},`<ul class="small">
   <li>Prayer has fixed times (an-Nisāʾ 4:103), and the deed dearest to Allah is the prayer at its time (al-Bukhārī 527).</li>
   <li><b>Balance:</b> Salmān told Abū d-Dardāʾ that his Lord, his own self and his family each have a right over him, and to give each its right. The Prophet ﷺ said: “Salmān has spoken the truth” (al-Bukhārī 1968).</li>
   <li><b>A little every day:</b> the deeds most loved by Allah are the most constant, even if few (al-Bukhārī 6465).</li></ul>
   <p class="small">Sorting tasks into parts of the day is only a way to plan. The app does not say it is a sunnah.</p>`)}

/* — Month — */
function dpMonthHTML(){const X=dpGet(),td=dpToday(),M=DP.mon=DP.mon||DP.day.slice(0,7),[y,m]=M.split("-").map(Number),n=new Date(y,m,0).getDate(),f=new Date(y,m-1,1).getDay(),hs=[];let c="";
  for(let i=1;i<=n;i++){const ds=M+"-"+String(i).padStart(2,"0"),d=dpD(ds),H=hjOf(d),on=X.t.filter(t=>dpOn(t,ds,d,H)&&(X.d[ds]||{})[t.i]!==2),fast=dpFast(X,ds,d,H),dn=fast||on.some(t=>t.k==="d"),dw=on.some(t=>t.k==="w");
    const w=H.d>=13&&H.d<=15&&!(H.m===12&&H.d===13);if(H.y&&!hs.some(h=>h.m===H.m))hs.push(H);
    c+=`<button type="button" class="dpd${ds===td?" dptd":""}${w?" dpwh":""}" data-dpg="${ds}"${i===1?` style="grid-column:${f+1}"`:""} aria-label="${escH(dpSay(ds))}, ${dpHj(H)}${fast?", fast: "+escH(fast):""}${on.length?`, ${on.length} task${on.length===1?"":"s"}`:""}"><b>${i}</b><small>${H.d===1?HJ_MON[H.m-1].slice(0,6)+" 1":H.d||""}</small><span><i class="${dn?"dpde":""}"></i><i class="${dw?"dpdu":""}"></i></span></button>`}
  const E={mt:"🌙",wd:"🌕",yr:"⛰️",nt:"🔔",give:"💝",zakat:"🪙"},ic=k=>`<span class="lki" aria-hidden="true">${E[k]}</span>`,Q=(k,t,s)=>`<div class="dpq">${ic(k)}<span class="dpn"><b>${t}</b><small>${s}</small></span>${X.f[k]&&k!=="nt"?`<button type="button" class="dpr" data-dpcal="${k}" aria-label="Add to calendar: ${t}">📅</button>`:""}<button type="button" class="dpb${X.f[k]?" on":""}" data-dpq="${k}" aria-pressed="${!!X.f[k]}" aria-label="${t}">${X.f[k]?"✓ "+(k==="nt"?"On":"Added"):k==="nt"?"Turn on":"Add"}</button></div>`,
    N=(k,t,s)=>`<div class="dpq">${ic(k)}<span class="dpn"><b>${t}</b><small>${s}</small></span><button type="button" class="dpb" data-dpq="${k}" aria-label="Add: ${t}">Add</button></div>`;
  return `<div class="dpnav"><button type="button" class="lkic dpr dpbk" data-dp="mprev" aria-label="Previous month"></button><div><b>${escH(new Date(y,m-1,1).toLocaleDateString([],{month:"long",year:"numeric"}))}</b><small>${hs.map((h,i)=>HJ_MON[h.m-1]+(i===hs.length-1||hs[i+1].y!==h.y?" "+h.y:"")).join(" · ")} AH</small></div><button type="button" class="lkic dpr dpfw" data-dp="mnext" aria-label="Next month"></button></div></div>
   <div class="dpmo">${DP_WD.map(d=>`<span class="dpw">${d.slice(0,2)}</span>`).join("")}${c}</div>
   <p class="dpkey"><span><i class="dpde"></i>Deen</span><span><i class="dpdu"></i>Duniya</span><span><i class="dpwh"></i>White days, 13 to 15</span></p>
   <p class="lklab">Add with one tap</p><div class="lkbox">${Q("mt","Monday and Thursday fasts","Every week")}${Q("wd","White days fasts","13, 14 and 15 of each Hijri month")}${Q("yr","ʿArafah and ʿĀshūrāʾ fasts","9 Dhū l-Ḥijjah · 9 and 10 Muḥarram")}${X.f.mt||X.f.wd||X.f.yr?Q("nt","Remind me the evening before","After ʿIshāʾ"):""}${N("give","Charity","On the days you choose")}${(z=>`<div class="dpq">${ic("zakat")}<span class="dpn"><b>Zakat dates</b><small>${z?"Next: "+dpZkSay(z):"Savings, inheritance, gold: each has its own year"}</small></span><button type="button" class="dpb${z?" on":""}" data-dpq="zakat" aria-label="Zakat dates">${z?"Open":"Add"}</button></div>`)(dpZkAll(X).map(dpZkDue).filter(Boolean).map(d=>d.next).sort()[0])}</div>
   ${lkFold({e:"ℹ️",t:"These fasts: the evidence",cls:"dpev"},`<ul class="small">
    <li><b>Monday and Thursday:</b> the Prophet ﷺ tried to fast them (at-Tirmidhī 745: ṣaḥīḥ per al-Albānī, isnād ṣaḥīḥ per Zubair ʿAlī Zaʾī). Deeds are presented on them, and he loved to be fasting then (at-Tirmidhī 747: ṣaḥīḥ per al-Albānī, isnād ḥasan per Zubair ʿAlī Zaʾī).</li>
    <li><b>White days:</b> the 13th, 14th and 15th (at-Tirmidhī 761: ḥasan ṣaḥīḥ per al-Albānī, isnād ḥasan per Zubair ʿAlī Zaʾī; an-Nasāʾī 2420: ḥasan per al-Albānī, ṣaḥīḥ per Zubair ʿAlī Zaʾī).</li>
    <li><b>ʿArafah and ʿĀshūrāʾ:</b> ʿArafah is hoped to expiate the year before and the year after, ʿĀshūrāʾ the year before (Muslim 1162); the ninth of Muḥarram with it (Muslim 1134). ʿArafah is for those who are not on Ḥajj.</li>
    <li><b>Scholars:</b> ${dpFSch()}</li>
    <li><b>Left out by the app:</b> the two ʿĪds (al-Bukhārī 1990), the days of tashrīq, so also the 13th of Dhū l-Ḥijjah (Abū Dāwūd 2419: ṣaḥīḥ per al-Albānī, isnād ḥasan per Zubair ʿAlī Zaʾī), and Ramaḍān, whose fast is the obligatory one.</li></ul>
    <p class="small">Hijri dates are worked out in advance; match them to your local sighting in the <a class="seclink" href="#hijri">Hijri calendar</a>.</p>`)}`}

/* — 🌱 sunnah suggestions in the form: tapping one fills the task and shows its evidence; a fast is switched on by its own button — */
function dpSugHTML(F,p){if(F.i||F.only)return "";const X=dpGet(),td=dpToday(),day=F.s>td?F.s:dpAdd(td,1),f=dpFastFor(X,day),L=dpSunFor(X,p,F.s);if(!f&&!L.length)return "";
  const on=F.sg==="f"?f&&DP_FAST[f.k]:DP_SUN.find(a=>a.id===F.sg&&L.includes(a));
  return `<div class="dpfl">🌱 Sunnah at this time <small>(tap to use)</small></div><div class="dpsg">${L.map(a=>`<button type="button" data-fs="${a.id}" aria-pressed="${on===a}">${a.n}</button>`).join("")}${f?`<button type="button" data-fs="f" aria-pressed="${F.sg==="f"}">🌙 Fast ${day===dpAdd(td,1)?"tomorrow":escH(dpSay(day,{weekday:"long"}))}: ${f.n}</button>`:""}</div>
   ${on?dpEvHTML(on)+(F.sg==="f"?`<button type="button" class="khline" data-ffast="${f.k}">＋ Add: ${on.n}</button>`:F.u==="tahajjud"?`<p class="small">Tonight the last third starts at about ${mfClock(Math.round(dpThird(X,dpAdd(td,1))))}. To wake up, set your phone’s alarm: a web app cannot ring when it is closed.</p>`:""):""}`}
function dpSugPick(F,id){if(id==="f"||F.sg===id){if(F.sg===id&&F.u){F.u="";F.n="";F.k="w";F.r="once";F.w=[];F.r2=-1}F.sg=F.sg===id?"":id;return}
  const a=DP_SUN.find(a=>a.id===id),C=ntCfg();F.sg=F.u=id;F.n=a.n;F.k="d";F.r="week";F.w=a.wd?(a.p.includes(F.p)&&a.wd.includes(dpD(F.s).getDay())?a.wd:a.wd2).slice():[0,1,2,3,4,5,6];F.some=!!a.wd;F.r2=C.on&&ntOK()?0:-1}

/* — the form: a new task, or t to change; only = the one day that is changed out of a repeating task — */
function dpForm(o={}){DP.F={i:0,n:"",k:"w",p:1,a:"",z:"",r:"once",w:[],s:DP.day,e:"",x:[],r2:-1,only:"",u:"",c:"",sg:"",...o};DP.F.w=DP.F.w.slice();
  const el=csOpen(DP.F.i?"Change task":"New task",`<div id="dpF"></div>`);el.classList.add("ask","dpsh");el.addEventListener("click",e=>{if(e.target.closest("a[href^='#']"))el.remove()});dpFDraw();if(!DP.F.n)setTimeout(()=>{const n=$("dpN");if(n)n.focus()},60)}
function dpFDraw(){const F=DP.F,B=$("dpF");if(!B)return;const T=dpTimes(dpGet(),F.s),a=mfHM(F.a),z=mfHM(F.z),p=a!=null?dpPart(T,a):F.p,H=hjOf(dpD(F.s)),nm=q=>q===3?attName(1,T.d):DP_P[q][1].replace("After ","");
  const sp=q=>q===0?"Until "+mfClock(T.S[1]):q===6?"From "+mfClock(T.B[6]):mfClock(T.B[q])+" to "+mfClock(T.end(q));
  const e=z==null?null:z>a?z:1440,mid=a==null||z==null?[]:[1,3,4,5,6].filter(q=>T.S[q]>a&&T.S[q]<e).concat(z<a?[1].filter(q=>T.S[q]<z):[]),pr=a==null?0:dpPrays(T,a);
  B.innerHTML=`<label class="dpfl">What do you want to do?<input type="text" id="dpN" maxlength="120" value="${escH(F.n)}" placeholder="Go to office, read a book…" autocomplete="off" enterkeyhint="done"></label>
   ${dpSugHTML(F,p)}
   <div class="dpfl">Is it for</div><div class="dp2">${[["d","Deen"],["w","Duniya"]].map(([k,l])=>`<button type="button" data-fk="${k}" aria-pressed="${F.k===k}">${l}</button>`).join("")}</div>
   <div class="dpfl">Which part of the day?</div><div class="dp2 dpps">${DP_P.map(([,l],q)=>`<button type="button" data-fp="${q}" aria-pressed="${q===p}"><b>${q===3?"After "+escH(nm(3)):l}</b><small>${sp(q)}</small></button>`).join("")}</div>
   <div class="dpfl">Clock time <small>(only if you need one)</small></div><div class="dpft"><input type="time" id="dpA" value="${F.a}" aria-label="From"><span>to</span><input type="time" id="dpZ" value="${F.z}" aria-label="To"${F.a?"":" disabled"}>${F.a?`<button type="button" class="dpr" data-f="noclock" aria-label="Remove the clock time">✕</button>`:""}</div>
   ${pr?`<div class="dpnote dpwarn"><span>${mfClock(a)} is the time to pray ${escH(nm(pr))}${T.j[pr]!=null?` (jamāʿat ${mfClock(T.j[pr])})`:""}.</span><button type="button" class="dpb" data-f="after">Put it after ${escH(nm(pr))}</button></div>`:""}
   ${mid.length?`<div class="dpnote"><span><b>${mid.map(q=>escH(nm(q))).join(", ").replace(/, ([^,]*)$/," and $1")} come${mid.length===1?"s":""} in this time.</b> The task stops for ${mid.length===1?"the prayer":"each prayer"} and goes on after it.</span></div>`:""}
   ${F.only?"":`<div class="dpfl">Repeat</div><div class="dprp">${[["once","Once"],["day","Daily"],["week","Weekly"],["month","Monthly"],["year","Yearly"]].map(([k,l])=>`<button type="button" data-fr="${k}" aria-pressed="${k===(F.r==="week"&&F.w.length===7&&!F.some?"day":F.r==="hyear"?"year":F.r)}">${l}</button>`).join("")}</div>
   ${F.r==="week"&&(F.w.length<7||F.some)?`<div class="dpwd">${DP_WD.map((d,q)=>`<button type="button" data-fw="${q}" aria-pressed="${F.w.includes(q)}" aria-label="${d}">${d.slice(0,2)}</button>`).join("")}</div>`:""}
   <label class="csr"><span>${F.r==="once"?"Day":"First day"}</span><input type="date" id="dpS" value="${F.s}"></label>
   ${F.r==="year"||F.r==="hyear"?`<label class="csr"><span>By the Hijri date: ${H.y?H.d+" "+HJ_MON[H.m-1]:""}</span><input type="checkbox" id="dpH"${F.r==="hyear"?" checked":""}></label>`:""}`}
   <label class="csr"><span>🔔 Remind me</span><select id="dpR">${(F.a?[[-1,"No"],[0,"At the time"],[5,"5 min before"],[10,"10 min before"],[30,"30 min before"],[60,"1 hour before"]]:[[-1,"No"],[0,p===2?"20 min after sunrise":p===0?"1 hour before Fajr":"After the prayer"]]).map(([v,l])=>`<option value="${v}"${v===(F.a||F.r2<0?F.r2:0)?" selected":""}>${l}</option>`).join("")}</select></label>
   ${F.r2>=0?`<p class="small" style="margin:0 0 6px">A web app cannot wake itself at an exact time once it is closed, so it may come late. For one that is always on time, also add the task to your calendar.</p>`:""}
   <p class="small khbad" id="dpFM" role="alert"></p>
   <div class="dpsv"><button type="button" class="play" data-f="save">Save task</button><button type="button" data-f="gcal">Save + 📅 Google Calendar</button></div>`;B.querySelectorAll(".dpev").forEach(refLinks)}
function dpFSave(cal){const F=DP.F,say=t=>{$("dpFM").textContent=t;$("dpFM").scrollIntoView({block:"nearest"})};F.n=F.n.trim();
  if(!F.n){say("Write what you want to do.");$("dpN").focus();return null}
  if(F.r==="week"&&!F.w.length){say("Choose at least one day.");return null}
  if(F.z===F.a)F.z="";
  const X=dpGet(),t={i:F.i,n:F.n,k:F.k,p:F.a?dpPart(dpTimes(X,F.s),mfHM(F.a)):F.p,a:F.a,z:F.z,r:F.r,w:F.r==="week"?F.w:[],s:F.s,e:F.e,x:F.x,r2:F.a?F.r2:Math.min(F.r2,0),u:F.u,c:F.only?"":F.c},was=X.t.find(q=>q.i===F.i);
  if(F.only){const o=X.t.find(q=>q.i===F.i);if(o)o.x.push(F.only);t.i=0;t.r="once";t.w=[];t.s=F.only;t.e="";t.x=[]}
  if(t.r==="week"){let g=0;while(!t.w.includes(dpD(t.s).getDay())&&g++<7)t.s=dpAdd(t.s,1)}   /* the first day is a real one */
  const at=X.t.findIndex(q=>q.i===t.i);if(t.i&&at>=0)X.t[at]=t;else{t.i=X.n++;X.t.push(t)}
  dpSave(X);$("csSheet").remove();const only=F.only;DP.F=null;if(t.r==="once")DP.day=t.s;dpDraw();
  if(was&&cal&&dpInCal(was.c))dpCalTell(was,only||dpNext(was),only?"only":"again");else if(was&&(only||["n","a","z","p","r","s"].some(k=>was[k]!==t[k])||was.w.join()!==t.w.join()))dpCalTell(was,only||dpNext(was),only?"only":"edit");return t}
/* a reminder needs the phone's permission once */
async function dpAllow(){if(ntCfg().on&&ntOK()||!ntSupported())return true;const ok=await ntEnable();if(!ok)audNote("Notifications are blocked: allow them for this app in your browser or phone settings.");return ok}
document.addEventListener("input",e=>{if(e.target.id==="dpN"&&DP.F)DP.F.n=e.target.value});
document.addEventListener("change",async e=>{const F=DP.F,g=e.target,id=g.id;if(id==="dpMj"){mfSetHome((DP.ml||[]).find(m=>m.id===g.value)||null);dpSave(dpGet());dpDraw();return}
  if(id==="dpSg"){const X=dpGet();X.sg=g.checked?1:0;dpSave(X);dpDraw();return}
  if(id==="dpKh"||id==="dpHz"){const X=dpGet();X[id==="dpKh"?"kh":"hz"]=+g.value;dpSave(X);dpDraw();return}
  if(!F||!$("dpF"))return;
  if(id==="dpA"){F.a=g.value;if(!F.a)F.z=""}else if(id==="dpZ")F.z=g.value;else if(id==="dpS")F.s=g.value||F.s;else if(id==="dpH")F.r=g.checked?"hyear":"year";else if(id==="dpR"){F.r2=+g.value;if(F.r2>=0&&!await dpAllow())F.r2=-1}else return;if(DP.F)dpFDraw()});

/* — left from before — */
function dpLeftOpen(){const X=dpGet(),L=dpLeft(X),v={};if(!L.length)return;const k=o=>o.t.i+"/"+o.ds;L.forEach(o=>v[k(o)]="m");
  const el=csOpen("Left from before",`<p style="margin:0 0 8px">${L.length===1?"One task was":L.length+" tasks were"} not ticked. What shall we do with ${L.length===1?"it":"them"}?</p>${L.map(o=>`<div class="dplf"><b>${escH(o.t.n)}</b><small>${o.t.k==="d"?"Deen":"Duniya"} · ${escH(dpSay(o.ds,{weekday:"short",day:"numeric",month:"short"}))}</small><div class="dp3" data-lk="${k(o)}">${[["m","Move to today"],["d","I did it"],["x","Let it go"]].map(([c,l])=>`<button type="button" data-lv="${c}" aria-pressed="${c==="m"}">${l}</button>`).join("")}</div></div>`).join("")}<div class="dpsv"><button type="button" class="play" data-lok>Done</button></div>`);
  el.classList.add("ask","dpsh");el.addEventListener("click",e=>{const b=e.target.closest("[data-lv]");if(b){v[b.parentNode.dataset.lk]=b.dataset.lv;pressed(b.parentNode.querySelectorAll("button"),x=>x===b);return}
    if(!e.target.closest("[data-lok]"))return;const Y=dpGet();for(const o of L){const t=Y.t.find(q=>q.i===o.t.i),c=v[k(o)];if(!t)continue;if(c==="m")dpMove(Y,t,o.ds);else dpMark(Y,o.ds,t.i,c==="d"?1:2)}dpSave(Y);el.remove();dpDraw()})}

/* — ⋯ of a task — */
function dpMenu(id,ds){const t=dpGet().t.find(t=>t.i===id);if(!t)return;const rep=t.r!=="once",B=(k,l)=>{const [,e,s]=l.match(/^(\S+) (.*)$/);return lkRow({e,t:s,at:`data-m="${k}"`})};
  const el=csOpen(t.n,`<p class="small" style="margin:0 0 8px">${escH(dpSay(ds))}${rep?" · "+dpRep(t):""}</p><div class="lkbox">${t.zk?B("edit","📝 Change")+B("zall","🪙 All zakat dates"):rep?B("edit","📝 Change on all days")+B("only","🕘 Change only this day")+B("skip","⏭️ Skip this day"):B("edit","📝 Change")+B("tom","➡️ Move to the next day")}${t.u?B("ev","🌱 Hadith and scholars"):""}${B("cal","🗓️ Add to calendar")}${B("del","🗑️ Delete")}</div>`);
  el.addEventListener("click",e=>{const b=e.target.closest("[data-m]");if(!b)return;const X=dpGet(),q=X.t.find(x=>x.i===id),m=b.dataset.m;el.remove();if(!q)return;
    if(m==="edit")q.zk?dpZkForm(q):dpForm(q);else if(m==="zall")dpZkList();else if(m==="del"&&q.zk)dpZkDel(q);else if(m==="only")dpForm({...q,s:ds,only:ds});else if(m==="cal")dpCal(q,ds);else if(m==="ev")dpEv(DP_SUN.find(a=>a.id===q.u));
    else if(m==="skip"||m==="tom"){const was={...q};if(m==="skip")q.x.push(ds);else{dpMark(X,ds,id,0);q.s=dpAdd(ds,1)}dpSave(X);dpDraw();audNote(m==="skip"?"Skipped on this day.":"Moved to "+dpSay(q.s)+".");dpCalTell(was,ds,m)}
    else colAsk("Delete the task?",rep?`<b>${escH(q.n)}</b> is removed from ${escH(dpSay(ds))} on. Earlier days stay as they are.`:`<b>${escH(q.n)}</b> is removed.`,"Delete",()=>{const Y=dpGet(),i=Y.t.findIndex(x=>x.i===id);if(i<0)return;const was={...Y.t[i]};if(rep&&ds>was.s){Y.t[i].e=dpAdd(ds,-1);Y.t[i].c=""}else Y.t.splice(i,1);dpSave(Y);dpDraw();dpCalTell(was,ds,"del")})})}
/* the app cannot see or change a calendar: after a change here, say what to do there. t = the task as it was (or {n, r, c, s} for a fast), ds = the day it is about, how = del | skip | only | tom | edit | again (changed and sent once more) */
function dpCalTell(t,ds,how){const k=dpInCal(t.c);if(!k||ds<dpToday()&&t.r==="once")return;const g=k===2,rep=t.r!=="once"&&t.r!=="hyear",one=how==="skip"||how==="only",again=how==="again",del=how==="del"||one||again;
  const pick=!rep||!g?"":one?", and choose “This event”":how==="del"&&ds>t.s?", and choose “This and following events”":", and choose “All events”";
  const el=csOpen("Also in your calendar?",`<p style="margin:0 0 8px"><b>${escH(t.n)}</b> ${again?"goes to your calendar once more, so the old one may be there too.":`is ${how==="del"?"removed":how==="skip"?"skipped":"changed"} only in this app.`} ${again?"":g?"You opened Google Calendar for it: if you saved it there, it is still there as it was, and Google goes on reminding you.":"It was in the calendar file you saved: if you put that file in your calendar, it is still there as it was."}</p>
   <p style="margin:0 0 10px">In your calendar, tap ${again?"the old one":"it"} and ${del?"delete":"change"} it${pick}.${how==="only"?" Then add the changed one: ⋯ → Add to calendar.":""}</p>
   ${g?`<a class="khopen" href="https://calendar.google.com/calendar/r/day/${ds.split("-").map(Number).join("/")}" target="_blank" rel="noopener noreferrer">📅 Open Google Calendar on ${escH(dpSay(ds,{weekday:"short",day:"numeric",month:"short"}))}</a>`:""}
   ${how!=="del"&&!again?`<button type="button" class="khline" data-nocal>It is not in my calendar</button>`:""}`);el.classList.add("ask","dpsh");const n=$("audNote");if(n)n.remove();   /* a note would lie over this text */
  const b=el.querySelector("[data-nocal]");if(b)b.onclick=()=>{const X=dpGet(),q=X.t.find(q=>q.i===t.i);if(q){q.c="";dpSave(X)}el.remove()}}

/* — 📅 — t = a task, "mt" / "wd" = the fasts, null = everything — */
function dpCal(t,ds){const X=dpGet(),task=t&&typeof t==="object",moves=task&&!t.a&&t.r!=="once",g=task?dpGTask(X,t,ds):t==="mt"?(d=>{while(![1,4].includes(dpD(d).getDay()))d=dpAdd(d,1);return dpGFast(d)})(dpToday()):"",only=task?t.i:t?"f":0,had=task?t.c:t?X.c[t]:"";
  const el=csOpen("Add to calendar",`<p style="margin:0 0 10px"><b>${task?escH(t.n):t==="mt"?"Monday and Thursday fasts":t?DP_FAST[t].n:"Everything in the planner"}</b></p>
   ${dpInCal(had)===2?`<p class="small">You already opened Google Calendar for this. If you saved it there, adding it again makes a second one.</p>`:""}
   ${g?`<a class="khopen" data-gc href="${escH(g)}" target="_blank" rel="noopener noreferrer">📅 Google Calendar</a><p class="small">Opens Google Calendar with it filled in; check it there and tap Save. Google then sees this ${task?"task":"entry"}, and reminds you as your calendar is set.${moves?" Google keeps one clock time on every day, but the prayer moves through the year: for the right time on each day use the file.":task&&t.r==="hyear"?" It is added once: calendars do not repeat by the Hijri date.":t==="mt"?" It does not know the ʿĪds and the days of tashrīq: do not fast on them.":""}</p>`:""}
   <button type="button" class="khline" data-ics>⤓ Calendar file, next 30 days</button><p class="small">For any calendar app, each day with its own prayer-based time. iPhone: open the file. Google: open calendar.google.com on a computer → Settings → Import. Nothing is sent by this app. Later changes here do not change your calendar; the app reminds you to change it there too.</p>`);
  const mark=fn=>{const Y=dpGet();fn(Y);dpSave(Y)},gc=el.querySelector("[data-gc]");if(gc)gc.addEventListener("click",()=>mark(Y=>{const q=task&&Y.t.find(q=>q.i===t.i);if(q)q.c="g";else if(!task)Y.c[t]="g"}));
  el.querySelector("[data-ics]").onclick=()=>{const r=dpICS(dpGet(),30,only);if(!r.n){audNote("Nothing is planned in the next 30 days.");return}saveFile(new Blob([r.s],{type:"text/calendar"}),"deen-duniya.ics");
    mark(Y=>{const td=dpToday();for(const q of Y.t)if(r.i.includes(q.i)&&q.c!=="g")q.c=td;if(!task)for(const k in DP_FAST)if(Y.f[k]&&Y.c[k]!=="g")Y.c[k]=td});audNote(`Saved: ${r.n} calendar entr${r.n===1?"y":"ies"}.`)}}

/* — ⚙ — */
function dpSet(){const X=dpGet(),h=mfHome(),C=ntCfg(),P=(id,cur)=>`<select id="${id}">${DP_P.map(([,l],p)=>`<option value="${p}"${p===cur?" selected":""}>${l}</option>`).join("")}<option value="-1"${cur<0?" selected":""}>Do not show</option></select>`;
  csOpen("Planner settings",`${csBox("",csRow("My masjid",`<select id="dpMj"><option value="">No masjid</option>${h?`<option value="${escH(h.id)}" selected>${escH(mfNm(h))}</option>`:""}</select>`))}<p class="small" id="dpMs">Looking for masjids with times near you…</p>
   ${csBox("",csRow("Khatm reading",P("dpKh",X.kh)),csRow("Hifz revision",P("dpHz",X.hz)))}<p class="small">They show for today, when you have a <a class="seclink" href="#khatm" data-csx>khatm plan</a> or a <a class="seclink" href="#hifz-plan" data-csx>hifz plan</a>.</p>
   ${csBox("",`<label class="csr"><span>🌱 Suggest sunnah acts</span><input type="checkbox" id="dpSg"${X.sg?" checked":""}></label>`)}
   ${lkRow({e:"🗓️",t:"Put everything in my calendar",cls:"lkc",at:'data-dp="calall"'})}${lkRow({e:"🔔",t:"Reminders",s:"On this phone: "+(C.on&&ntOK()?"on":"off"),cls:"lkc",at:"data-ntopen"})}
   <p class="small">Set a reminder in each task. The planner stays on this phone and goes into your Backup.</p>`).classList.add("dpsh");dpMasjids()}
/* the masjids within 10 km that have times: noted by the user or confirmed by worshippers */
async function dpMasjids(){const P=nzPlace(),h=mfHome(),J=mfJam(),say=t=>{const e=$("dpMs");if(e)e.textContent=t};let L=[];
  try{await jtSync()}catch(e){}
  try{L=(await mfFetch(P,10)).filter(m=>jtRec(m)&&MF_P.some(([k])=>jtOne(jtRec(m),k).c)&&mfDist(P.lat,P.lon,m.la,m.lo)<=10)}catch(e){}
  for(const id in J)if(!L.some(m=>m.id===id))L.push({id,n:J[id].n,la:J[id].la,lo:J[id].lo});if(h&&!L.some(m=>m.id===h.id))L.push(h);
  L.sort((a,b)=>mfDist(P.lat,P.lon,a.la,a.lo)-mfDist(P.lat,P.lon,b.la,b.lo));DP.ml=L.map(m=>({id:m.id,n:mfNm(m),la:m.la,lo:m.lo}));const s=$("dpMj");if(!s)return;
  s.innerHTML=`<option value="">No masjid</option>`+DP.ml.map(m=>`<option value="${escH(m.id)}"${h&&h.id===m.id?" selected":""}>${escH(m.n)}</option>`).join("");
  say(L.length?"Your day then starts after the jamāʿat. Only confirmed times, or your own notes, are used.":"No masjid near you has confirmed times yet. Add them in Mosque Finder.")}

document.addEventListener("click",async e=>{const q=s=>e.target.closest&&e.target.closest(s);let b;
  if(b=q("#dpF [data-f],#dpF [data-fk],#dpF [data-fp],#dpF [data-fr],#dpF [data-fw],#dpF [data-fs],#dpF [data-ffast]")){const F=DP.F,D=b.dataset;if(!F)return;
    if(D.fs)dpSugPick(F,D.fs);else if(D.ffast){const X=dpGet();X.f[D.ffast]=1;dpSave(X);F.sg="";dpDraw();audNote("✓ Added: "+DP_FAST[D.ffast].n+".")}else if(D.fk)F.k=D.fk;else if(D.fp){F.p=+D.fp;F.a=F.z=""}else if(D.fr){F.some=D.fr==="week";if(D.fr==="day"){F.r="week";F.w=[0,1,2,3,4,5,6]}else{if(D.fr==="week"&&(F.r!=="week"||F.w.length===7))F.w=[dpD(F.s).getDay()];F.r=D.fr}}
    else if(D.fw){const w=+D.fw;F.w=F.w.includes(w)?F.w.filter(x=>x!==w):[...F.w,w];F.some=true}else if(D.f==="noclock")F.a=F.z="";
    else if(D.f==="after"){F.p=dpPrays(dpTimes(dpGet(),F.s),mfHM(F.a));F.a=F.z=""}
    else{const t=dpFSave(D.f==="gcal");if(!t)return;if(D.f==="gcal"){const X=dpGet(),q=X.t.find(q=>q.i===t.i);if(q){q.c="g";dpSave(X)}window.open(dpGTask(X,t,dpNext(t)),"_blank","noopener")}else if(!$("csSheet"))audNote("✓ Saved.");return}
    dpFDraw();return}
  if(b=q("[data-dphs]")){HSS.text=b.dataset.dphs;HSS.res=null;const s=$("csSheet"),to="#hadith-search";if(s)s.remove();RB.push({from:location.hash,to,y:scrollY,open:[],label:"Deen & Duniya"});location.hash=to;return}
  if(!$("dpBody")&&!q("[data-dp=calall]"))return;
  if(b=q("[data-dpfa]")){const X=dpGet();X.f[b.dataset.dpfa]=1;dpSave(X);dpDraw();audNote("✓ Added: "+DP_FAST[b.dataset.dpfa].n+".");return}
  if(b=q("[data-dpfn]")){const X=dpGet(),k=b.dataset.dpfn;X.no[k]=dpAdd(dpToday(),{mt:28,wd:20,yr:3}[k]);dpSave(X);dpDraw();return}
  if(b=q("[data-dpfw]")){dpEv(DP_FAST[b.dataset.dpfw]);return}
  if(b=q("[data-dpt]")){const X=dpGet(),ds=b.dataset.dpd,i=+b.dataset.dpt,on=(X.d[ds]||{})[i]===1;dpMark(X,ds,i,on?0:1);dpSave(X);const t=X.t.find(t=>t.i===i);if(t&&!on)dpNoteOff(t,ds);dpDraw();return}
  if(b=q("[data-dpo]")){dpMenu(+b.dataset.dpo,b.dataset.dpd);return}
  if(b=q("[data-dpn]")){dpForm({p:+b.dataset.dpn});return}
  if(b=q("[data-dpf]")){const X=dpGet(),ds=b.dataset.dpf;dpMark(X,ds,"f",(X.d[ds]||{}).f?0:1);dpSave(X);dpDraw();return}
  if(b=q("[data-dpg]")){DP.day=b.dataset.dpg;DP.tab="day";dpDraw();scrollTo(0,0);return}
  if(b=q("[data-dpcal]")){dpCal(b.dataset.dpcal);return}
  if(b=q("[data-dpq]")){const k=b.dataset.dpq,X=dpGet();
    if(k==="give"){dpForm({n:"Give charity",k:"d",r:"week",w:[5],s:DP.day<dpToday()?dpToday():DP.day});return}
    if(k==="zakat"){if(dpZkAll(X).length)dpZkList();else dpZkForm();return}
    if(k==="nt"&&!X.f.nt&&!await dpAllow())return;const Y=dpGet();const c=Y.f[k]&&Y.c[k];Y.f[k]=Y.f[k]?0:1;if(c)delete Y.c[k];if(!Y.f.mt&&!Y.f.wd&&!Y.f.yr)Y.f.nt=0;dpSave(Y);dpDraw();if(c){let ds=dpToday();for(let i=0;i<400&&!dpFast({f:{[k]:1}},ds);i++)ds=dpAdd(ds,1);dpCalTell({n:DP_FAST[k].n,r:"week",s:ds,c},ds,"del")}return}
  if(!(b=q("[data-dp]")))return;const k=b.dataset.dp;
  if(k==="retry"){renderPlanner();return}if(k==="set"){dpSet();return}if(k==="left"){dpLeftOpen();return}if(k==="calall"){dpCal(null);return}
  if(k==="day"||k==="month"||k==="year"){DP.tab=k;DP.mon="";DP.yr=DP.all=0}else if(k==="prev"||k==="next")DP.day=dpAdd(DP.day,k==="prev"?-1:1);else if(k==="today")DP.day=dpToday();
  else if(k==="mprev"||k==="mnext"){const [y,m]=DP.mon.split("-").map(Number);DP.mon=khDate(new Date(y,m-1+(k==="mnext"?1:-1),1,12)).slice(0,7)}dpDraw()});
