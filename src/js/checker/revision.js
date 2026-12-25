/* 🧠 Hifz revision plan (#hifz-plan; owner, 2026-12-25). A part = one section (rukūʿ) the user knows by heart.
   hifz-rev = {p: {"<sūrah>|<section>": {i: days until the next time, l: last day revised, b: i before today's result}}, max: parts a day,
     w: {"<sūrah>:<āyah>": {d: day, x: [words]}} = words the recitation checker found wrong (cleared when that āyah is recited right),
     h: {"<sūrah>:<āyah>": [day, right, all]} = āyāt recited today}.
   The result of a part: ≥ 95 % good (the gap doubles, up to 60 days), ≥ 80 % the gap stays, less = tomorrow. It comes from the checker once every
   āyah of the part was recited today, or from the three buttons. The gaps are only a way to plan; the page says so. */
const RV_MAX=60;
function rvGet(){const x=store.get("hifz-rev")||{};return {p:x.p||{},max:x.max||5,w:x.w||{},h:x.h||{}}}
function rvAdd(d,n){const x=new Date(d+"T12:00:00");x.setDate(x.getDate()+n);return khDate(x)}
const rvDue=q=>q.l?rvAdd(q.l,q.i):"0000";
function rvName(k){const [s,c]=k.split("|").map(Number),S=sectionsOf(s),r=S[c];return S.length>1?`${SURAHS[s-1][1]} ${s}:${r[0]}–${r[1]}`:SURAHS[s-1][1]}
const rvPages=k=>{const [s,c]=k.split("|").map(Number),r=sectionsOf(s)[c];return khPg(gid(s,r[1]))-khPg(gid(s,r[0])-1)};
/* today's list: what was revised today, then what is due, the longest waiting first, up to `max` */
function rvToday(X,d=khDay()){const K=Object.keys(X.p),done=K.filter(k=>X.p[k].l===d),due=K.filter(k=>X.p[k].l!==d&&rvDue(X.p[k])<=d).sort((a,b)=>rvDue(X.p[a])<rvDue(X.p[b])?-1:rvDue(X.p[a])>rvDue(X.p[b])?1:(([a1,a2],[b1,b2])=>a1-b1||a2-b2)(a.split("|").map(Number),b.split("|").map(Number)));
  const room=Math.max(0,X.max-done.length);return {done,now:due.slice(0,room),more:Math.max(0,due.length-room)}}
/* q: 2 good, 1 some mistakes, 0 weak. A second result on the same day replaces the first */
function rvGrade(X,k,q,d=khDay()){const p=X.p[k];if(!p)return;if(p.l!==d)p.b=p.i;const i=p.b||1;p.i=q===2?Math.min(RV_MAX,i*2):q===1?Math.max(1,i):1;p.l=d}
/* from the checker: words W of one āyah; part = only its beginning was recited */
function rvHear(s,a,W,part){if(!W||!W.length)return;const X=rvGet(),d=khDay(),key=s+":"+a,bad=W.filter(w=>!w.ok).map(w=>w.word);
  if(bad.length)X.w[key]={d,x:bad.slice(0,12)};else if(!part)delete X.w[key];
  const old=Object.keys(X.w);if(old.length>300)old.sort((p,q)=>X.w[p].d<X.w[q].d?-1:1).slice(0,old.length-300).forEach(k=>delete X.w[k]);
  for(const k in X.h)if(X.h[k][0]!==d)delete X.h[k];
  if(!part){X.h[key]=[d,W.length-bad.length,W.length];const c=sectionsOf(s).findIndex(([p,q])=>a>=p&&a<=q),k=s+"|"+c;
    if(X.p[k]){const [p,q]=sectionsOf(s)[c];let ok=0,n=0,all=true;for(let i=p;i<=q;i++){const r=X.h[s+":"+i];if(!r){all=false;break}ok+=r[1];n+=r[2]}
      if(all){const pc=ok/n;rvGrade(X,k,pc>=.95?2:pc>=.8?1:0,d);audNote(`🧠 ${rvName(k)}: revised, ${Math.round(pc*100)}% right. Next time in ${X.p[k].i} day${X.p[k].i===1?"":"s"}.`)}}}
  rvSave(X)}
function rvSave(X){store.set("hifz-rev",X);if(location.hash==="#hifz-plan")renderRev();try{khHome();ntArm()}catch(e){}}
/* open a part in Full surah → hifz practice; “← Back to Hifz plan” returns */
async function rvOpen(s,a){const to="#surah-"+s+"-"+a;RB.push({from:"#hifz-plan",to,y:scrollY,open:[],label:"Hifz plan"});store.set("view","full");view="full";location.hash=to;
  for(let n=0;(SUR!==s||location.hash!==to||$("surahView").classList.contains("hide"))&&n<100;n++)await new Promise(z=>setTimeout(z,50));if(SUR!==s)return;
  await new Promise(z=>setTimeout(z,120));setView("full");fullEnsure(a-1);hzEnter();HZ.next=a-1;$("hzFrom").value=a;hzVis(false);hzState("Ready — start from āyah "+a)}
function rvNote(off){const X=rvGet(),r=rvToday(X,khDay(off));if(!r.now.length)return null;return {title:"🧠 Hifz — revise today",body:`${r.now.length} part${r.now.length===1?"":"s"}: ${r.now.slice(0,3).map(rvName).join(" · ")}${r.now.length>3?" …":""}`,url:"#hifz-plan"}}
function renderRev(){const X=rvGet(),K=Object.keys(X.p),T=rvToday(X),d=khDay(),v=$("toolView"),C=ntCfg(),W=Object.keys(X.w).sort((a,b)=>X.w[a].d<X.w[b].d?1:-1);
  const li=(k,ok)=>{const [s,c]=k.split("|").map(Number),p=X.p[k];return `<li class="rvr${ok?" ok":""}"><div class="rvn"><b>${ok?"✓ ":""}${escH(rvName(k))}</b><small>${khF(rvPages(k))} page${khF(rvPages(k))==="1"?"":"s"}${ok?` · next in ${p.i} day${p.i===1?"":"s"}`:p.l?` · last ${khSay(p.l,{day:"numeric",month:"short"})}`:" · new"}</small></div><button type="button" class="pri" data-rvo="${s}:${sectionsOf(s)[c][0]}">🎙 Recite</button>
    <div class="rvb">${[["2","Good"],["1","Some mistakes"],["0","Weak"]].map(([q,t])=>`<button type="button" data-rvg="${k}:${q}">${t}</button>`).join("")}</div></li>`};
  const by={};K.forEach(k=>{const s=k.split("|")[0];(by[s]=by[s]||[]).push(k)});
  v.innerHTML=`<a class="back" href="#quran">← Quran</a><h1 style="margin:8px 0 4px">🧠 Hifz revision</h1><p class="small" style="margin:0 0 8px">Add what you know by heart. Each day the app shows what to revise; what you know well comes back later, what is weak comes back sooner.</p>
   ${K.length?`<div class="panel"><b>${T.now.length?`Revise today: ${T.now.length} part${T.now.length===1?"":"s"}`:"✓ Nothing more for today"}</b>
     <ul class="rvl">${T.now.map(k=>li(k)).join("")}${T.done.map(k=>li(k,1)).join("")}</ul>${T.more?`<p class="small">${T.more} more waiting; they come on the next days.</p>`:""}
     <p class="small" style="margin:6px 0 0">🎙 Recite opens the part with its text hidden. When every āyah was checked, the result is saved by itself. If you revised with someone else, tap how it went.</p></div>`:""}
   <button type="button" class="khopen rvadd" data-rva>＋ Add what I know by heart</button>
   ${W.length?`<details class="panel" open><summary><b>✗ Words to practise</b> <span class="small">(${W.length} ${W.length===1?"āyah":"āyāt"})</span></summary><ul class="rvw">${W.slice(0,30).map(k=>{const [s,a]=k.split(":").map(Number);return `<li><span lang="ar" dir="rtl" class="arw">${X.w[k].x.map(escH).join(" · ")}</span><span><small>${escH(SURAHS[s-1][1])} ${k}</small><button type="button" data-rvo="${k}">🎙 Recite</button><button type="button" data-rvx="${k}" aria-label="Remove from the list">✕</button></span></li>`}).join("")}</ul><p class="small">Found by the recitation checker. It can be wrong: ask a teacher when in doubt. A word leaves the list when you recite its āyah right.</p></details>`:""}
   ${K.length?`<div class="panel"><label>Parts a day, at most <input type="number" id="rvMax" inputmode="numeric" min="1" max="50" value="${X.max}"></label>${ntSupported()?`<label><input type="checkbox" id="rvNt"${C.on&&ntOK()&&C.rvOn?" checked":""}> 🔔 Remind me every day at <input type="time" id="rvNtT" value="${C.rv}"></label><p class="small" id="rvNtM" style="margin:0">A web app cannot wake itself at an exact time once it is closed: it may come later, or when you open the app.</p>`:""}</div>
   <details class="panel"><summary><b>My hifz</b> <span class="small">(${K.length} part${K.length===1?"":"s"}, ${khF(K.reduce((t,k)=>t+rvPages(k),0))} pages)</span></summary><ul class="rvm">${Object.keys(by).sort((a,b)=>a-b).map(s=>{const n=sectionsOf(+s).length,L=by[s],nx=L.map(k=>rvDue(X.p[k])).sort()[0];return `<li><span>${escH(SURAHS[s-1][1])}<small>${n>1?`${L.length} of ${n} sections · `:""}${nx<=d?"due":"next "+khSay(nx,{day:"numeric",month:"short"})}</small></span><button type="button" data-rve="${s}">✎ Edit</button></li>`}).join("")}</ul></details>`:""}
   <details class="panel khwhy"><summary><b>Why revise?</b> The evidence</summary><ul class="small"><li>The one who knows the Quran by heart is like the owner of tied camels: he keeps them if he looks after them, and they run away if he lets them go (al-Bukhārī 5031).</li><li>“Keep on reciting”: it slips away faster than camels (al-Bukhārī 5032, 5033).</li><li>The most beloved deeds are the most constant, even if few (al-Bukhārī 6465).</li><li>The number of days between two revisions is this app’s own way to plan. It is not from a hadith.</li></ul></details>`;
  refLinks(v.querySelector(".khwhy"));
  if($("rvMax"))$("rvMax").onchange=e=>{const Y=rvGet();Y.max=Math.max(1,Math.min(50,Math.floor(+e.target.value)||5));rvSave(Y)};
  if($("rvNt")){$("rvNt").onchange=async e=>{const on=e.target.checked;if(on&&!(ntCfg().on&&ntOK())&&!await ntEnable()){e.target.checked=false;$("rvNtM").textContent="Notifications are blocked: allow them for this app in your browser or phone settings.";return}const c=ntCfg();c.rvOn=on?1:0;store.set("nt-cfg",c);ntArm()};
    $("rvNtT").onchange=e=>{const c=ntCfg();c.rv=e.target.value||c.rv;store.set("nt-cfg",c);ntArm()}}}
/* choose sūrahs (or their sections) known by heart */
function rvPick(open=0){const el=csOpen("What do you know by heart?",`<input type="text" id="rvQ" placeholder="Search a surah — name, meaning or number" autocomplete="off" aria-label="Search a surah"><div class="owa"><button type="button" data-rj="30">＋ Juz 30</button><button type="button" data-rj="29">＋ Juz 29</button></div><div id="rvL"></div>`),nz=t=>fold(String(t));let cur1=open;
  const set=(s,cs,on)=>{const Y=rvGet();cs.forEach(c=>{const k=s+"|"+c;if(on){if(!Y.p[k])Y.p[k]={i:1,l:"",b:1}}else delete Y.p[k]});rvSave(Y)};
  const draw=()=>{const q=nz(el.querySelector("#rvQ").value),P=rvGet().p;el.querySelector("#rvL").innerHTML=SURAHS.filter(x=>cur1?x[0]===cur1:!q||nz(x[1]+" "+x[3]).includes(q)||String(x[0])===q).map(x=>{const S=sectionsOf(x[0]),n=S.filter((_,c)=>P[x[0]+"|"+c]).length;
      return `<div class="csr"><span>${x[0]}. ${escH(x[1])}<small>${x[4]} āyāt${n&&n<S.length?` · ${n} of ${S.length} sections`:""}</small></span><span class="qdb">${S.length>1?`<button type="button" data-rs="${x[0]}">${cur1===x[0]?"← All sūrahs":"Sections"}</button>`:""}<button type="button" class="${n===S.length?"":"pri"}" data-ra="${x[0]}" aria-pressed="${n===S.length}">${n===S.length?"✓ Added":"＋ Add"}</button></span></div>`
       +(cur1===x[0]?S.map(([a,b],c)=>`<label class="csr"><span>Section ${c+1}<small>āyāt ${a}–${b}</small></span><input type="checkbox" data-rc="${c}"${P[x[0]+"|"+c]?" checked":""}></label>`).join(""):"")}).join("")||`<p class="small">No surah matches.</p>`};
  el.querySelector("#rvQ").addEventListener("input",()=>{cur1=0;draw()});draw();
  el.addEventListener("change",e=>{if(e.target.dataset.rc==null)return;set(cur1,[+e.target.dataset.rc],e.target.checked);draw()});
  el.addEventListener("click",e=>{const b=e.target.closest("[data-rs],[data-ra],[data-rj]");if(!b)return;
    if(b.dataset.rs){cur1=cur1?0:+b.dataset.rs;draw();return}
    if(b.dataset.rj){for(const [s,a,z] of juzParts(+b.dataset.rj))set(s,sectionsOf(s).map((r,c)=>r[0]>=a&&r[1]<=z?c:-1).filter(c=>c>=0),true);draw();return}
    const s=+b.dataset.ra,all=sectionsOf(s).map((_,c)=>c),has=b.getAttribute("aria-pressed")==="true";
    if(has)colAsk("Remove from your hifz?",`${escH(SURAHS[s-1][1])} and its revision dates are removed.`,"Remove",()=>{set(s,all,false);draw()},{id:"dlAsk"});else{set(s,all,true);draw()}})}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-rvo],[data-rvg],[data-rva],[data-rve],[data-rvx]");if(!b)return;
  if(b.dataset.rvo){const [s,a]=b.dataset.rvo.split(":").map(Number);rvOpen(s,a);return}
  if(b.dataset.rvg){const [k,q]=b.dataset.rvg.split(":"),X=rvGet();rvGrade(X,k,+q);rvSave(X);audNote(`🧠 ${rvName(k)}: next time in ${X.p[k].i} day${X.p[k].i===1?"":"s"}.`);return}
  if(b.hasAttribute("data-rva")){rvPick();return}if(b.dataset.rve){rvPick(+b.dataset.rve);return}
  const X=rvGet();delete X.w[b.dataset.rvx];rvSave(X)});
