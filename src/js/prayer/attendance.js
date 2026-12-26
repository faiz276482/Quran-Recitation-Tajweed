/* — Prayer attendance (Namaz → Attendance) and the home widgets: date / Hijri / weather and today's prayers. Shown only once a place is set. — */
const ATT={days:14,fail:0},ATT_K=["fajr","dhuhr","asr","maghrib","isha"],ATT_L=["F","D","A","M","I"];
function attKey(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function attGet(){return store.get("nz-att")||{}}
function attRow(key){const r=attGet()[key]||[];return ATT_K.map((_,i)=>r[i]===3?3:r[i]===2?2:r[i]?1:0)}   /* 1 = prayed on time, 2 = qaḍāʾ (prayed late); both count as prayed, so a streak is kept. 3 = excused (P: period / after childbirth, al-Bukhārī 306, 321, Abū Dāwūd 311): left out of the % and never breaks a streak */
function attPr(x){return x===1||x===2}
function attEx(r){return r.filter(x=>x===3).length}
function attSetMany(key,idx,v){const A=attGet(),r=attRow(key);idx.forEach(i=>{r[i]=v});if(r.some(Boolean))A[key]=r;else delete A[key];store.set("nz-att",A)}
function attToggle(key,i,v){const A=attGet(),r=attRow(key);r[i]=v==null?(r[i]?0:1):v;if(r.some(Boolean))A[key]=r;else delete A[key];
  const ks=Object.keys(A).sort();while(ks.length>800)delete A[ks.shift()];store.set("nz-att",A);try{navigator.vibrate&&r[i]&&navigator.vibrate(r[i]===2?[20,60,20]:30)}catch(e){}}
function attTimes(){if(!nzPlace()||!NZ.a)return null;try{return nzTimes(nzDay(0))}catch(e){return null}}
function attInit(){if(!nzPlace())return Promise.resolve(null);if(NZ.a)return Promise.resolve(NZ.a);
  if(ATT.fail&&Date.now()-ATT.fail<6e4)return Promise.resolve(null);
  return nzLoad().then(a=>{NZ.a=a;return a}).catch(()=>{ATT.fail=Date.now();return null})}
function attSun(){const t=attTimes();if(!t)return "";let mid="";try{mid=` · Midnight ${nzT(nzNight(new Date()<t.fajr?-1:0).mid)}`}catch(e){}return `<span class="pwsr">Sunrise ${nzT(t.sunrise)}${mid}</span>`}
function attName(i,day){return i===1&&day.getDay()===5?"Jumuʿah":NZ_NAMES.filter(x=>x[0]!=="sunrise")[i][1]}
function attCircles(){const day=nzDay(0),r=attRow(attKey(day)),t=attTimes(),now=new Date();let cur="";try{cur=t?t.currentPrayer():""}catch(e){}
  return ATT_K.map((k,i)=>{const open=!t||now>=t[k],dn=r[i],st=dn===3?"exc":dn===2?"qada":dn?"done":open?"open":"lock",nm=attName(i,day),late=open&&attPassed(i);
    return `<button type="button" class="pwc ${st}${cur===k&&!dn?" cur":""}" data-att="${i}" aria-pressed="${!!dn}" aria-label="${escH(nm)}${t?" "+nzT(t[k]):""}: ${dn===3?"excused (period / after childbirth) — tap to remove":dn===2?"prayed late (qaḍāʾ) — tap to undo, double-tap for on time":dn?"prayed — tap to undo":late?"time has passed: tap for qaḍāʾ, double-tap for prayed on time":open?"tap to mark as prayed":"not yet time"}. Long-press for P (period / after childbirth)"><span class="pwr">${dn===3?"P":dn===2?"Q":dn?"✓":""}</span><b>${escH(nm)}</b><small>${t?nzT(t[k]):"&nbsp;"}</small></button>`}).join("")}
function attMsg(btn,i){const t=attTimes(),m=btn.closest("[data-attbox]")&&btn.closest("[data-attbox]").querySelector(".pwm");if(m&&t)m.textContent=`${attName(i,nzDay(0))} time starts at ${nzT(t[ATT_K[i]])}.`}
function attRefresh(){if($("pwBox")&&$("pwBox").firstChild)drawPray();if($("attBody"))attDraw();dpDraw()}
/* has this prayer's time ended? (Fajr→sunrise, Dhuhr→ʿAṣr, ʿAṣr→Maghrib, Maghrib→ʿIshāʾ, ʿIshāʾ→Islamic midnight, Muslim 612). Any earlier day counts as ended. */
function attPassed(i,dayKey){if(dayKey)return true;const t=attTimes();if(!t)return false;let end;
  try{end=[t.sunrise,t.asr,t.maghrib,t.isha,nzNight(0).mid][i]}catch(e){return false}return !!end&&new Date()>=end}
/* today: prayers marked, prayers due (marked, or its time has started) and the %: Fajr started+unmarked 0 %, marked 100 %, Dhuhr started+unmarked 50 %, marked 100 % … */
function attStarted(i){const t=attTimes();return !!t&&new Date()>=t[ATT_K[i]]}
function attToday(r){const n=r.filter(attPr).length,ex=attEx(r),due=r.filter((x,i)=>x!==3&&(x||attStarted(i))).length;return {n,ex,due,pct:due?Math.min(100,Math.round(n*100/due)):100}}
function attSumTxt(n,ex,pct,q){if(ex===5)return "All five excused (P)";return `${n}/${5-ex} prayers completed (${pct}%)${q?` · ${q} qaḍāʾ`:""}${ex?` · ${ex} excused (P)`:""}`}
function attSay(b,msg){document.querySelectorAll(".pwm").forEach(m=>m.textContent=msg)}
const ATT_TAP={};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-att]");if(!b)return;if(Date.now()-ATT_LP.t<700){e.preventDefault();return}const i=+b.dataset.att,dk=b.dataset.attd,key=dk||attKey(nzDay(0));
  if(attRow(key)[i]===3){attToggle(key,i,0);attRefresh();attSay(b,attName(i,dk?new Date(dk+"T12:00:00"):nzDay(0))+": P mark removed.");return}
  if(b.classList.contains("lock")){attMsg(b,i);return}
  if(!attPassed(i,dk)){attToggle(key,i);attRefresh();return}                    /* the time is still running: one tap = prayed on time */
  const id=key+"/"+i,nm=attName(i,dk?new Date(dk+"T12:00:00"):nzDay(0));
  if(ATT_TAP[id]){clearTimeout(ATT_TAP[id]);delete ATT_TAP[id];attToggle(key,i,1);attRefresh();attSay(b,nm+" marked as prayed on time.");return}   /* double tap = on time */
  ATT_TAP[id]=setTimeout(()=>{delete ATT_TAP[id];const was=attRow(key)[i];attToggle(key,i,was?0:2);attRefresh();attSay(b,was?nm+" mark removed.":nm+" marked as qaḍāʾ (prayed late). Double-tap to mark it as prayed on time.")},280)});
/* long-press (or right-click) a circle → P: excused for period / bleeding after childbirth (no prayer, and it is not made up: al-Bukhārī 306, 304, 321; Abū Dāwūd 311) */
const ATT_LP={t:0,tm:0,x:0,y:0};
function attPSheet(b){ATT_LP.t=Date.now();try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}
  const i=+b.dataset.att,dk=b.dataset.attd,key=dk||attKey(nzDay(0)),day=dk?new Date(dk+"T12:00:00"):nzDay(0),nm=attName(i,day),r=attRow(key),rest=ATT_K.map((_,j)=>j).filter(j=>j>=i),hasP=r.includes(3);
  const late=attPassed(i,dk),open=late||attStarted(i),R=(v,e,t)=>lkRow({e,t,at:`data-attp="${v}"`}),el=csOpen(`${nm}, ${day.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"})}`,
   `${open?`<div class="lkbox">${R("on","✅","Prayed on time")}${late?R("q","🔁","Made up later (Q)"):""}${R("no","⭕","Not prayed yet")}</div>`:""}<p class="lklab">Excused: period or bleeding after birth (P)</p>
   <div class="lkbox">${R("one","🌸","This prayer")}${i<4?R("rest","🌸","This and the rest of the day"):""}${R("day","🌸","The whole day")}${hasP?R("clr","✕","Remove the P marks of this day"):""}</div>
   <p class="small">A woman does not pray then, and those prayers are not made up later (al-Bukhārī 306, 304, 321; after childbirth: Abū Dāwūd 311). These days do not break your streak and are left out of the percent.</p>`);
  el.addEventListener("click",e=>{const o=e.target.closest("[data-attp]");if(!o)return;const v=o.dataset.attp,one={on:1,q:2,no:0}[v];
    if(one!==undefined)attSetMany(key,[i],one);
    else if(v==="clr")attSetMany(key,ATT_K.map((_,j)=>j).filter(j=>attRow(key)[j]===3),0);
    else attSetMany(key,v==="one"?[i]:v==="rest"?rest:[0,1,2,3,4],3);
    el.remove();attRefresh();attSay(b,v==="on"?nm+" marked as prayed on time.":v==="q"?nm+" marked as qaḍāʾ (prayed late).":v==="no"?nm+" mark removed.":v==="clr"?"P marks removed.":"Marked P (excused).")})}
document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest("[data-att]");clearTimeout(ATT_LP.tm);if(!b)return;ATT_LP.x=e.clientX;ATT_LP.y=e.clientY;ATT_LP.tm=setTimeout(()=>attPSheet(b),550)});
document.addEventListener("pointermove",e=>{if(Math.abs(e.clientX-ATT_LP.x)+Math.abs(e.clientY-ATT_LP.y)>10)clearTimeout(ATT_LP.tm)});
["pointerup","pointercancel"].forEach(t=>document.addEventListener(t,()=>clearTimeout(ATT_LP.tm)));
document.addEventListener("contextmenu",e=>{const b=e.target.closest&&e.target.closest("[data-att]");if(!b)return;e.preventDefault();clearTimeout(ATT_LP.tm);if(Date.now()-ATT_LP.t>700)attPSheet(b)});
/* today's prayers as a card. home = the green one with the next prayer and the link to the history */
function attCard(home){const rw=attRow(attKey(nzDay(0))),{n,ex,pct}=attToday(rw),q=rw.filter(x=>x===2).length;let top=`<b>Today’s prayers</b>${attSun()}`;
  if(home&&attTimes()){const N=nzNextP(),m=Math.max(1,Math.ceil((N.at-Date.now())/6e4)),h=Math.floor(m/60),i=ATT_K.indexOf(N.k);
    top=`<span><small>Next prayer</small> <b>${escH(attName(i,nzDay(0)))} ${nzT(N.at)}</b></span><b>in ${h?h+" h ":""}${m%60} min</b>`}
  return `<div class="pwcard${home?" pwg":""}" data-attbox="1"><div class="pwh">${top}</div><div class="pwrow">${attCircles()}</div><div class="pwbar"><i style="width:${pct}%"></i></div><div class="pwf"><span>${home?`<span>${attSumTxt(n,ex,pct,q).replace(" prayers completed","")}</span>`+attSun():attSumTxt(n,ex,pct,q)}</span>${home?`<a class="pwhist" href="#namaz-att">History</a>`:""}</div><p class="small pwm" aria-live="polite"></p></div>`}
function drawPray(){const pw=$("pwBox");if(!pw)return;if(!nzPlace()){pw.innerHTML="";return}if(!hmCfg().h.includes("s:prayers"))pw.innerHTML=attCard(true)}
function renderAtt(){$("nzBody").innerHTML=`<div id="attBody">${ldPage("Loading your prayers…")}</div>`;attInit().then(()=>attDraw())}
/* a day counts when each prayer is prayed or excused (P); a day that is all P neither counts nor breaks the streak */
function attStreaks(A){const ks=Object.keys(A).sort();if(!ks.length)return [0,0];const st=k=>{const r=A[k]||[];return ATT_K.every((_,i)=>r[i]===3)?2:ATT_K.every((_,i)=>r[i])?1:0},today=nzDay(0),first=new Date(ks[0]+"T12:00:00");
  let best=0,run=0;for(let d=new Date(first);d<=today;d.setDate(d.getDate()+1)){const v=st(attKey(d));if(v===1){run++;best=Math.max(best,run)}else if(!v)run=0}
  let cur=0;const d=new Date(today);if(!st(attKey(d)))d.setDate(d.getDate()-1);for(let v;(v=st(attKey(d)));d.setDate(d.getDate()-1))if(v===1)cur++;return [cur,best]}
function attDraw(){const B=$("attBody");if(!B||NZ.tab!=="att")return;const day=nzDay(0),A=attGet(),N=ATT.days,ks=Object.keys(A).sort();
  const sum=(n,f)=>{let t=0;for(let i=0;i<n;i++){const d=new Date(day);d.setDate(d.getDate()-i);t+=(A[attKey(d)]||[]).filter(f||attPr).length}return t},exs=x=>x===3;
  const span=ks.length?Math.min(30,Math.round((day-new Date(ks[0]+"T12:00:00"))/864e5)+1):1,[cs,bs]=attStreaks(A),rw0=attRow(attKey(day)),ex0=attEx(rw0),
    /* today counts the prayers whose time has started (or that are marked); earlier days count all five */
    due=(span-1)*5-(sum(span,exs)-ex0)+rw0.filter((x,i)=>x!==3&&(x||attStarted(i))).length,pct=due?Math.min(100,Math.round(sum(30)*100/due)):100;
  let rows="";for(let i=1;i<=N;i++){const d=new Date(day);d.setDate(d.getDate()-i);const k=attKey(d),r=attRow(k);
    rows+=`<div class="atr"><span class="atd"><b>${escH(d.toLocaleDateString([],{weekday:"short",day:"numeric",month:"short"}))}</b></span><span class="atdots">${r.map((x,j)=>`<button type="button" class="${x===3?"exc":x===2?"qada":x?"done":""}" data-att="${j}" data-attd="${k}" aria-pressed="${!!x}" aria-label="${escH(attName(j,d))} on ${escH(d.toLocaleDateString([],{day:"numeric",month:"long"}))}: ${x===3?"excused (P)":x===2?"prayed late (qaḍāʾ)":x?"prayed on time":"not marked"}">${x===3?"P":x===2?"Q":x?"✓":ATT_L[j]}</button>`).join("")}</span><span class="atn">${attEx(r)===5?"":`${r.filter(attPr).length}/${5-attEx(r)}`}${r.includes(2)?` · ${r.filter(x=>x===2).length} qaḍāʾ`:""}${r.includes(3)?`${attEx(r)===5?"":" · "}${attEx(r)} P`:""}</span></div>`}
  B.innerHTML=`${attCard()}
  <div class="atst"><div><b>${cs}</b><span>day${cs===1?"":"s"} in a row</span></div><div><b>${bs}</b><span>best</span></div><div><b>${pct}%</b><span>last ${span} day${span===1?"":"s"}</span></div></div>
  <p class="small atwk">${sum(7)} of ${35-sum(7,exs)} prayers marked in the last 7 days.</p>
  <p class="lklab">Days before</p><div class="lkbox">${rows}</div>${N<360?`<button type="button" class="lksec lkfull" id="attMore">Show 30 more days</button>`:""}
  <div data-owed="p"></div>
  ${lkFold({e:"ℹ️",t:"How marking works",s:"Tap, double tap, and P for excused days"},`<p>Tap a circle to mark a prayer. Once its time has passed, one tap marks it as <b>qaḍāʾ</b> (prayed late, shown as Q) and a <b>double tap</b> marks it as prayed on time. A qaḍāʾ prayer still counts for your streak, as a missed prayer is to be prayed when remembered (al-Bukhārī 597, Muslim 684). <b>Long-press</b> a circle for <b>P</b> (period or bleeding after childbirth): a woman does not pray then and does not make those prayers up (al-Bukhārī 306, 321; Abū Dāwūd 311), so P prayers are left out of the % and never break the streak. Tap a past day’s circle to fix it (F Fajr · D Dhuhr · A ʿAṣr · M Maghrib · I ʿIshāʾ).</p>
   <p>Prayer is prescribed for the believers at fixed times (an-Nisāʾ 4:103). This is only a private reminder for you: the marks stay on this phone (and in Backup), and are never sent anywhere.</p>`)}
  <button type="button" class="lksec lkfull" id="attClr">Clear my attendance history</button>`;
  refLinks(B);owFill(B);const m=$("attMore");if(m)m.onclick=()=>{ATT.days+=30;attDraw()};const c=$("attClr");if(c)c.onclick=()=>{colAsk("Clear all attendance marks?","Every prayer you marked on this phone is deleted. It cannot be undone.","Clear all",()=>{store.set("nz-att",null);attDraw()})}}
