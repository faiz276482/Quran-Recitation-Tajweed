/* 📖 Continue reading + khatm plan (owner, 2026-12-25). Functions only, so any part can call them at start-up.
   last-read = {s, a, t}: the last place in the reader, saved after 5 seconds on that surah (a quick look never replaces it).
   khatm = {k: "date" | "ram" | "pages" | "juz", end: "YYYY-MM-DD" (date, ram), per: n (pages, juz), five: 0/1, st: first day, g0: where it began,
     g: last āyah read (1–6236 = its number in the whole Quran, 0 = none), log: {day: g at the end of that day}, u: undo, fin: 1, done: [{st, end}]}.
   Only “✓ Read up to here” moves g: turning pages never does. Pages = the 604-page Madani muṣḥaf (QM.page). A missed day is shared over the days left. */

/* — the last place — */
var LR={s:0,t:0,tm:0};
function lrNow(){const v=$("surahView");if(!v||v.classList.contains("hide")||!AY||!/^#surah-/.test(location.hash))return null;let i=cur;
  if(view==="mus"){const P=musPages()[MUS.pg];if(!P)return null;i=fullOn&&fullIdx>=0?fullIdx:P[1]}
  else if(view==="full"){const e=fullOn&&fullIdx>=0?null:[...document.querySelectorAll("#fullList .fa")].find(x=>x.getBoundingClientRect().bottom>120);i=e?+e.id.slice(2):fullIdx>=0?fullIdx:cur}
  return {s:SUR,a:Math.min(AY.length,i+1)}}
function lrSave(){clearTimeout(LR.tm);const p=lrNow();if(!p){LR.s=0;return}
  if(LR.s!==p.s){LR.s=p.s;LR.t=Date.now()}
  const w=5000-(Date.now()-LR.t);if(w>0){LR.tm=setTimeout(lrSave,w+20);return}
  if(RB.length&&RB[RB.length-1].look)return;   /* an āyah opened from a reference link: the reader goes back to that page */
  const L=store.get("last-read");if(!L||L.s!==p.s||L.a!==p.a)store.set("last-read",{s:p.s,a:p.a,t:Date.now()})}
function lrSoon(){clearTimeout(LR.tm);LR.tm=setTimeout(lrSave,700)}
for(const e of ["scroll","click","hashchange"])addEventListener(e,lrSoon,{passive:true});
document.addEventListener("visibilitychange",()=>{if(document.hidden)lrSave()});

/* — counting — */
function khGet(){const K=store.get("khatm");return K&&typeof K==="object"&&K.k?K:null}
function khOn(){const K=khGet();return K&&!K.fin?K:null}
function khDate(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
const khDay=(off=0)=>{const d=new Date();return khDate(new Date(d.getFullYear(),d.getMonth(),d.getDate()+off,12))};
const khNum=s=>Math.round(Date.parse(s+"T12:00:00Z")/864e5),khSay=(s,o)=>new Date(s+"T12:00:00").toLocaleDateString([],o||{day:"numeric",month:"short",year:"numeric"});
function khEnd(p){return p<1?0:p>=604?6236:QM.page[p]-1}   /* the last āyah of page p */
/* pages read when g is the last āyah read; a page in progress counts by its āyāt */
function khPg(g){if(g<=0)return 0;let p=1;while(p<604&&khEnd(p)<g)p++;const a=khEnd(p-1);return p-1+(g-a)/(khEnd(p)-a)}
function khAt(x){const p=Math.floor(x+1e-9);if(p>=604)return 6236;const a=khEnd(p);return a+Math.floor((x-p)*(khEnd(p+1)-a)+1e-6)}
function khPage(g){let p=1;while(p<604&&khEnd(p)<g)p++;return p}
const khF=x=>String(x>=10?Math.round(x):Math.round(x*10)/10);
function khJuzEnd(j){return j>=30?6236:QM.juz[j]-1}
function khName(g){const [s,a]=sa(g);return SURAHS[s-1][1]+" "+s+":"+a}
const khLink=g=>{const [s,a]=sa(g);return "#surah-"+s+"-"+a};
/* the plan on day d (today): base = āyah reached before that day, tg = āyah to reach on it, wait = days until it starts, over = the finish date has passed */
function khPlan(K,d=khDay()){const days=Object.keys(K.log||{}).filter(x=>x<d).sort(),base=days.length?K.log[days[days.length-1]]:K.g0,B=khPg(base),r={base,B,g:K.g,wait:Math.max(0,khNum(K.st)-khNum(d)),over:0,left:0,end:K.end};
  const from=r.wait?K.st:d;let T;
  if(K.end){r.left=khNum(K.end)-khNum(from)+1;if(r.left<1){r.over=1;r.left=1}
    T=Math.min(604,Math.ceil(B+(604-B)/r.left-1e-6));r.tg=khEnd(T);
    const all=khNum(K.end)-khNum(K.st)+1,B0=khPg(K.g0);r.off=r.wait?0:B-(B0+(604-B0)*Math.min(all,khNum(d)-khNum(K.st))/all)}
  else if(K.k==="juz"){let j=1;while(j<30&&khJuzEnd(j)<=base)j++;r.juz=[j,Math.min(30,j+K.per-1)];r.tg=khJuzEnd(r.juz[1]);r.left=Math.ceil((31-j)/K.per)}
  else{r.tg=khEnd(Math.min(604,Math.ceil(B+K.per-1e-6)));r.left=Math.ceil((604-B)/K.per-1e-6)}
  if(!K.end){const e=new Date(from+"T12:00:00");e.setDate(e.getDate()+r.left-1);r.end=khDate(e)}
  r.goal=khPg(r.tg)-B;r.read=Math.max(0,khPg(K.g)-B);r.ok=K.g>=r.tg;return r}
/* today's part divided over the five prayers: whole pages, or āyāt when it is less than five pages */
function khFive(r){const n=["Fajr","Dhuhr","ʿAṣr","Maghrib","ʿIshāʾ"];let last=r.base;
  return n.map((t,k)=>{const x=r.B+r.goal*(k+1)/5,g=k===4?r.tg:Math.max(last,r.goal>=5?khEnd(Math.min(604,Math.round(x))):khAt(x)),o={t,from:last+1,to:g,none:g<=last};last=g;return o})}
const khRange=(a,b)=>{const p=khPage(a),q=khPage(b);return p===q?"page "+p:"pages "+p+"–"+q};

/* — “✓ Read up to here” — */
function khBtn(g,label,cls="",title=""){const K=khOn();return K?`<button type="button" class="khb ${cls}" data-khg="${g}" aria-pressed="${g<=K.g}"${title?` title="${title}" aria-label="${title}"`:""}>${label}</button>`:""}
function khSave(K){store.set("khatm",K);khPaint();try{ntArm()}catch(e){}}
function khPaint(){const K=khOn();document.querySelectorAll("[data-khg]").forEach(b=>K?b.setAttribute("aria-pressed",String(+b.dataset.khg<=K.g)):b.remove());khHome();if(location.hash==="#khatm")renderKhatm()}
function khMark(g){const K=khOn();if(!K||g===K.g)return;const n=khPg(g)-khPg(K.g),r=khPlan(K);
  const go=()=>{const d=khDay();K.u={g:K.g,d,l:K.log[d]??null};K.g=g;K.log[d]=g;
    if(g>=6236){K.fin=1;K.done=(K.done||[]).concat({st:K.st,end:d})}khSave(K);const q=khPlan(K);
    if(q.ok)khNoteOff();
    audNote(K.fin?"✓ Khatm complete, alḥamdu lillāh.":`✓ Saved: read up to ${khName(g)}. ${q.wait?"":q.ok?"Today’s part is done.":`Today: ${khF(q.read)} of ${khF(q.goal)} pages.`}`)};
  if(n<0)colAsk("Go back?",`Your khatm is marked up to <b>${escH(khName(K.g))}</b>. Set it back to <b>${escH(khName(g))}</b>?`,"Set it back",go);
  else if(n>(r.over?20:Math.max(20,2*r.goal)))colAsk("Count all of it as read?",`This marks everything from <b>${escH(khName(K.g+1))}</b> to <b>${escH(khName(g))}</b> as read: about ${Math.round(n)} pages.`,"Yes, I read it",go);
  else go()}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-khg]");if(b)khMark(+b.dataset.khg)});
function khUndo(){const K=khGet();if(!K||!K.u)return;if(K.fin){delete K.fin;K.done.pop()}K.g=K.u.g;if(K.u.l==null)delete K.log[K.u.d];else K.log[K.u.d]=K.u.l;delete K.u;khSave(K)}
/* today's reminder is not needed once today's part is read */
function khNoteOff(){if(!ntOK())return;const t="kh"+ntDayNum(0);ntMark(t);navigator.serviceWorker.ready.then(r=>r.getNotifications({tag:t,includeTriggered:true})).then(l=>l.forEach(n=>n.close())).catch(()=>{})}
/* reminder text for day off (0 today, 1 tomorrow); nothing without a plan, before it starts or when that day's part is read */
function khNote(off){const K=khOn();if(!K)return null;const r=khPlan(K,khDay(off));if(r.wait||r.ok)return null;
  return {title:"📖 Khatm — today’s reading",body:r.over?"The finish date has passed. Open the app to choose a new one.":`Read ${khRange(K.g+1,r.tg)}, up to ${khName(r.tg)}.`,url:"#khatm"}}

/* — home card — */
const khBar=x=>`<div class="pwbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(x*100)}"><i style="width:${(Math.min(1,x)*100).toFixed(1)}%"></i></div>`;
function khHome(){const box=$("khBox");if(!box)return;const L=store.get("last-read"),K=khGet();let h="";
  if(L&&SURAHS[L.s-1]&&L.a<=SURAHS[L.s-1][4]){const g=gid(L.s,L.a);h+=`<a class="khgo" href="#surah-${L.s}-${L.a}"><span><b>▶ Continue reading</b><small>${escH(SURAHS[L.s-1][1])} ${L.s}:${L.a} · page ${khPage(g)}</small></span><span aria-hidden="true">→</span></a>`}
  if(K&&!K.fin){const r=khPlan(K);
    h+=`<a class="khgo" href="${khLink(Math.min(6236,K.g+1))}"><span><b>📖 Khatm: from ${escH(khName(Math.min(6236,K.g+1)))}</b><small>${r.wait?`Starts ${khSay(K.st)} · in ${r.wait} day${r.wait===1?"":"s"}`:r.over?"The finish date has passed: choose a new one":r.ok?"✓ Today’s part is done":`Today: ${khF(r.read)} of ${khF(r.goal)} pages · up to ${escH(khName(r.tg))}`}</small></span><span aria-hidden="true">→</span></a>
     ${khBar(khPg(K.g)/604)}<div class="pwf"><span>${khF(khPg(K.g))} of 604 pages · ${Math.floor(khPg(K.g)/6.04)}%</span><a class="pwhist" href="#khatm">Plan</a></div>`}
  else h+=`<a class="khgo" href="#khatm"><span><b>📖 ${K?"Khatm complete, alḥamdu lillāh":"Start a khatm plan"}</b><small>${K?"Start the next one":"Finish the whole Quran by a date you choose"}</small></span><span aria-hidden="true">→</span></a>`;
  const V=rvGet(),t=Object.keys(V.p).length?rvToday(V).now.length:-1;if(t>=0)h+=`<a class="khgo" href="#hifz-plan"><span><b>🧠 Hifz: ${t?`revise ${t} part${t===1?"":"s"} today`:"✓ nothing more today"}</b></span><span aria-hidden="true">→</span></a>`;
  box.innerHTML=`<div class="pwcard khcard">${h}</div>`}

/* — the plan page (#khatm) — */
const KH_MAX=604/3;   /* pages a day: the whole Quran in no less than three days (Abū Dāwūd 1394) */
function khNeed(left){return Math.ceil(left/KH_MAX-1e-9)}
function khWhy(){return `<details class="panel khwhy"><summary><b>In how many days?</b> The evidence</summary><ul class="small">
  <li><b>One month</b>, then <b>seven days</b> “and do not finish it in less”: what the Prophet ﷺ told ʿAbdullāh ibn ʿAmr (al-Bukhārī 5054).</li>
  <li><b>Three days</b> is allowed in another narration (Abū Dāwūd 1391: al-Albānī ḥasan ṣaḥīḥ, Zubair ʿAlī Zaʾī ṣaḥīḥ).</li>
  <li><b>Not in less than three days:</b> whoever does so does not understand it (Abū Dāwūd 1394: al-Albānī ṣaḥīḥ, Zubair ʿAlī Zaʾī isnād ṣaḥīḥ). So this page does not offer less.</li>
  <li><b>Ramaḍān:</b> Jibrīl went over the Quran with the Prophet ﷺ every night of Ramaḍān (al-Bukhārī 3220).</li>
  <li><b>A little every day:</b> the deeds most loved by Allah are the most constant, even if few (al-Bukhārī 6465).</li></ul></details>`}
let KHF=null;   /* the form while it is open: {k, end, per:{pages, juz}, five, pg, edit} */
function renderKhatm(){const v=$("toolView"),K=khGet();
  v.innerHTML=`<a class="back" href="#home">← Home</a><h1 style="margin:8px 0 4px">📖 Khatm plan</h1><p class="small" style="margin:0 0 8px">Finish the whole Quran, a part each day. Pages are those of the 604-page Madani muṣḥaf.</p><div id="khBody"></div>${khWhy()}`;
  if(!K||K.fin||KHF)khForm(K);else khShow(K);refLinks(v.querySelector(".khwhy"))}
function khForm(K){const on=K&&!K.fin,B=$("khBody"),F=KHF=KHF||{k:on?K.k:"date",end:on&&K.end&&K.end>khDay()?K.end:khDay(29),per:{pages:on&&K.k==="pages"?K.per:4,juz:on&&K.k==="juz"?K.per:1},five:on?K.five:0,pg:0};
  const g0=on?K.g:khEnd(Math.min(603,F.pg||0)),left=604-khPg(g0),min=khNeed(left);
  if(F.k==="ram"&&!nzPlace()){nzNeedPlace(B,()=>{if(location.hash==="#khatm")renderKhatm()});B.insertAdjacentHTML("afterbegin",`<p class="small">The Ramaḍān dates depend on your place. <button type="button" class="bm" id="khNoRam">Choose another plan</button></p>`);$("khNoRam").onclick=()=>{F.k="date";renderKhatm()};return}
  const R=F.k==="ram"?khRam():null;let st=khDay(),end=F.k==="date"?F.end:R?R.end:"",per=F.per[F.k]||0,bad="",sum="";
  if(R)st=R.st;
  if(F.k==="ram"&&!R)bad="Couldn’t work out the Ramaḍān dates in this browser. Pick a finish date instead.";
  else if(end){const n=khNum(end)-khNum(st)+1;if(!(n>=min))bad=n<1?"Choose a day from today on.":`That is less than ${min} day${min===1?"":"s"} for what is left. Choose a later day (see the evidence below).`;else{const x=left/n;sum=`${n} day${n===1?"":"s"}, about <b>${khF(x)} pages a day</b>.`+(x>604/7+.01?" This is faster than seven days for the whole Quran: read the evidence below.":"")}}
  else{const mx=F.k==="juz"?10:201;if(!(per>=1&&per<=mx))bad=`Choose from 1 to ${mx}.`;else{const T=khPlan({k:F.k,per,st,g0,g:g0,log:{}});sum=`You finish on <b>${khSay(T.end)}</b> (${T.left} day${T.left===1?"":"s"}).`+(per>(F.k==="juz"?4:86)?" This is faster than seven days for the whole Quran: read the evidence below.":"")}}
  if(R&&!bad)sum=`${khSay(st)} to ${khSay(end)}: `+sum+" It ends on the 29th, because the month may have 29 days. If the moon is seen on another day where you live, change the plan.";
  B.innerHTML=`<div class="panel khform"><b>${on?"Change the plan":"New plan"}</b>
   <div class="khk" role="group" aria-label="Kind of plan">${[["date","📅 Finish by a date"],["pages","📄 Pages a day"],["juz","🔖 Juz a day"],["ram","🌙 Ramaḍān"]].map(([k,l])=>`<button type="button" data-khk="${k}" aria-pressed="${F.k===k}">${l}</button>`).join("")}</div>
   ${F.k==="date"?`<label>Finish on <input type="date" id="khDate" value="${escH(F.end)}" min="${khDay(min-1)}"></label>`:F.k==="ram"?"":`<label>${F.k==="juz"?"Juz":"Pages"} a day <input type="number" id="khPer" inputmode="numeric" min="1" max="${F.k==="juz"?10:201}" value="${per||""}"></label>`}
   ${on?`<p class="small">You keep your place: ${K.g?"read up to "+escH(khName(K.g)):"nothing read yet"}.</p>`:`<label>Already read up to page <input type="number" id="khFrom" inputmode="numeric" min="0" max="603" value="${F.pg||0}"></label>`}
   <label><input type="checkbox" id="khFive"${F.five?" checked":""}> Split each day over the five prayers</label><p class="small" style="margin:0 0 6px">Only a way to divide the day. The app does not say it is a sunnah.</p>
   <p id="khSum" class="${bad?"khbad":""}" aria-live="polite">${bad||sum}</p>
   <div class="row2"><button type="button" class="play" id="khStart"${bad?" disabled":""}>${on?"Save":"Start"}</button>${on?`<button type="button" id="khCancel">Cancel</button>`:""}</div></div>`;
  B.querySelectorAll("[data-khk]").forEach(b=>b.onclick=()=>{F.k=b.dataset.khk;renderKhatm()});
  const inp=(id,f)=>{const e=$(id);if(e)e.onchange=()=>{f(e);renderKhatm()}};
  inp("khDate",e=>F.end=e.value||khDay(29));inp("khPer",e=>F.per[F.k]=Math.floor(+e.value)||0);inp("khFrom",e=>F.pg=Math.max(0,Math.min(603,Math.floor(+e.value)||0)));inp("khFive",e=>F.five=e.checked?1:0);
  if(on)$("khCancel").onclick=()=>{KHF=null;renderKhatm()};
  $("khStart").onclick=()=>{const N={k:F.k,five:F.five,st,g0,g:g0,log:on?K.log:{},done:K&&K.done||[]};if(end)N.end=end;else N.per=per;KHF=null;khSave(N);scrollTo(0,0)}}
/* this Ramaḍān from today, or the next one when fewer days are left than the Quran needs */
function khRam(){const R=ramInfo();if(!R)return null;const d=R.days.map(khDate),t=khDay(),e=d[28]||d[d.length-1],K=khOn();let st=d[0]>t?d[0]:t;
  if(khNum(e)-khNum(st)+1>=khNeed(604-khPg(K?K.g:0)))return {st,end:e};
  const n=hjToG(R.y+1,9,1);if(!n)return null;st=khDate(n);const z=new Date(n);z.setDate(z.getDate()+28);return {st,end:khDate(z)}}
function khShow(K){const r=khPlan(K),next=Math.min(6236,K.g+1),C=ntCfg(),n1=x=>khF(Math.abs(x))+" page"+(khF(Math.abs(x))==="1"?"":"s");
  const day=`<div class="small">${K.end||!r.wait?`Finish: ${khSay(r.end)}`:""}${r.wait||r.over?"":` · ${r.left} day${r.left===1?"":"s"} left`}</div>`;
  const hist=Object.keys(K.log).sort().slice(-7).reverse().map(d=>{const q=khPlan({...K,g:K.log[d]},d);return `<li><span>${khSay(d,{weekday:"short",day:"numeric",month:"short"})}</span><span>${khF(q.read)} pages · to ${escH(khName(K.log[d]||1))}</span></li>`}).join("");
  $("khBody").innerHTML=`<div class="panel khnow"><div class="khbig">${khF(khPg(K.g))} <small>of 604 pages · ${Math.floor(khPg(K.g)/6.04)}%</small></div>${khBar(khPg(K.g)/604)}${day}
    ${K.end&&!r.wait&&!r.over&&Math.abs(r.off)>=1?`<p class="small" style="margin:6px 0 0">${r.off<0?`You are ${n1(r.off)} behind the first plan. They are shared over the days left.`:`You are ${n1(r.off)} ahead of the first plan.`}</p>`:""}</div>
   <div class="panel" id="khToday"><b>${r.wait?`Starts ${khSay(K.st)}, in ${r.wait} day${r.wait===1?"":"s"}`:r.over?"The finish date has passed":r.ok?"✓ Today’s part is done":"Today"}</b>
    ${r.over?`<p style="margin:6px 0">${khF(604-khPg(K.g))} pages are left. Choose a new date and carry on from your place.</p><button type="button" class="play" data-khe>Choose a new date</button>`
     :`<p style="margin:6px 0">${r.wait?`About ${khF(r.goal)} pages a day. You can also begin now.`:r.ok?`You reached ${escH(khName(K.g))}. You can read on; it counts for tomorrow.`:`${r.juz?`Juz ${r.juz[0]===r.juz[1]?r.juz[0]:r.juz.join("–")}, `:""}${(t=>r.juz?t:t[0].toUpperCase()+t.slice(1))(khRange(K.g+1,r.tg))}, up to <b>${escH(khName(r.tg))}</b> · ${khF(r.read)} of ${khF(r.goal)} pages read`}</p>
      ${K.five&&!r.wait?`<ul class="khfive">${khFive(r).map(x=>x.none?"":`<li class="${K.g>=x.to?"ok":""}"><span>${K.g>=x.to?"✓":"○"} ${x.t}</span><a href="${khLink(x.from)}">${escH(khName(x.from))} → ${escH(khName(x.to))}</a></li>`).join("")}</ul>`:""}
      <a class="khopen" href="${khLink(next)}">▶ Read from ${escH(khName(next))}</a>`}</div>
   <div class="panel"><b>✓ Mark what you read</b><p class="small" style="margin:4px 0 8px">In the reader tap “✓ Read up to here”: at the end of a page or a section, or on any āyah (in the Muṣḥaf, tap the āyah first). If you read from a printed Madani muṣḥaf, write the last full page here:</p>
    <div class="row2"><input type="number" id="khTo" inputmode="numeric" min="1" max="604" placeholder="Page 1–604" aria-label="Last full page read"><button type="button" id="khToB">Save</button></div>${K.u?`<button type="button" class="bm" id="khUn" style="margin-top:6px">↶ Undo the last mark</button>`:""}</div>
   ${ntSupported()?`<div class="panel"><label><input type="checkbox" id="khNt"${C.on&&ntOK()&&C.khOn?" checked":""}> 🔔 Remind me every day at <input type="time" id="khNtT" value="${C.kh}"></label><p class="small" style="margin:4px 0 0" id="khNtM">A web app cannot wake itself at an exact time once it is closed: it may come later, or when you open the app.</p></div>`:""}
   ${hist?`<div class="panel"><b>Last days</b><ul class="khhist">${hist}</ul></div>`:""}
   ${K.done&&K.done.length?`<p class="small">Completed with this app: ${K.done.length}</p>`:""}
   <div class="row2 khend"><button type="button" data-khe>✎ Change the plan</button><button type="button" id="khDel">Stop the plan</button></div>`;
  $("khBody").querySelectorAll("[data-khe]").forEach(b=>b.onclick=()=>{KHF=null;khForm(K);scrollTo(0,0)});
  $("khToB").onclick=()=>{const p=Math.floor(+$("khTo").value);if(p>=1&&p<=604)khMark(khEnd(p));else audNote("Write a page from 1 to 604.")};
  if($("khUn"))$("khUn").onclick=khUndo;
  $("khDel").onclick=()=>colAsk("Stop the plan?","Your place in this khatm and its days are deleted. Bookmarks stay.","Stop the plan",()=>{store.set("khatm",null);khPaint()});
  if($("khNt")){$("khNt").onchange=async e=>{const on=e.target.checked;if(on&&!(ntCfg().on&&ntOK())&&!await ntEnable()){e.target.checked=false;$("khNtM").textContent="Notifications are blocked: allow them for this app in your browser or phone settings.";return}
      const c=ntCfg();c.khOn=on?1:0;store.set("nt-cfg",c);ntArm()};
    $("khNtT").onchange=e=>{const c=ntCfg();c.kh=e.target.value||c.kh;store.set("nt-cfg",c);ntArm()}}}
