/* 🧠 Hifz revision plan (#hifz-plan; owner, 2026-12-25). A part = any āyāt the user knows by heart: a single āyah, up to where he
   stopped, or a whole section (rukūʿ); never more than one section, so a part stays short (owner, 2026-12-25).
   hifz-rev = {p: {"<sūrah>:<first āyah>-<last>": {i: days until the next time, l: last day revised, b: i before today's result}}, max: parts a day,
     w: {"<sūrah>:<āyah>": {d: day, x: [words]}} = words the recitation checker found wrong (cleared when that āyah is recited right),
     h: {"<sūrah>:<āyah>": [day, right, all]} = āyāt recited today}.
   The result of a part: ≥ 95 % good (the gap doubles, up to 60 days), ≥ 80 % the gap stays, less = tomorrow. It comes from the checker once every
   āyah of the part was recited today, or from the three buttons. The gaps are only a way to plan; the page says so. */
const RV_MAX=60;
function rvGet(){const x=store.get("hifz-rev")||{},p={};for(const k in x.p||{})if(/^\d+:\d+-\d+$/.test(k))p[k]=x.p[k];return {p,max:x.max||5,w:x.w||{},h:x.h||{}}}
const rvK=k=>k.split(/[:-]/).map(Number),rvSec=(s,a)=>sectionsOf(s).find(([p,q])=>a>=p&&a<=q),rvAy=(a,b)=>a===b?"āyah "+a:`āyāt ${a}–${b}`;
const rvParts=(X,s)=>Object.keys(X.p).map(k=>[...rvK(k),k]).filter(x=>x[0]===s).sort((x,y)=>x[1]-y[1]),rvKnown=(X,s)=>rvParts(X,s).reduce((t,x)=>t+x[2]-x[1]+1,0);
/* add āyāt a–b: cut at the section ends, joined with what is known beside them. A part that grew is due today: its new āyāt were never revised */
function rvPut(X,s,a,b){for(const [p,q] of sectionsOf(s)){let lo=Math.max(a,p),hi=Math.min(b,q);if(lo>hi)continue;const N=rvParts(X,s).filter(x=>x[1]>=p&&x[2]<=q&&x[1]<=hi+1&&x[2]>=lo-1);
  if(N.some(x=>x[1]<=lo&&x[2]>=hi))continue;N.forEach(x=>{lo=Math.min(lo,x[1]);hi=Math.max(hi,x[2]);delete X.p[x[3]]});X.p[`${s}:${lo}-${hi}`]={i:1,l:"",b:1}}}
function rvTake(X,s,a,b){for(const [,p,q,k] of rvParts(X,s)){if(p>b||q<a)continue;const o=X.p[k];delete X.p[k];if(p<a)X.p[`${s}:${p}-${a-1}`]=Object.assign({},o);if(q>b)X.p[`${s}:${b+1}-${q}`]=Object.assign({},o)}}
/* 🌱 what to learn next: up to five āyāt after and before each stretch the user knows, inside one section; the sūrah nearest to its end first */
function rvGrow(X){const out=[];for(const s of new Set(Object.keys(X.p).map(k=>rvK(k)[0]))){const n=SURAHS[s-1][4],R=[];rvParts(X,s).forEach(([,a,b])=>{const z=R[R.length-1];if(z&&a<=z[1]+1)z[1]=Math.max(z[1],b);else R.push([a,b])});
  let last="";R.forEach(([a,b],i)=>{const lo=i?R[i-1][1]:0,hi=i<R.length-1?R[i+1][0]:n+1,g={s,a,b,n,left:n-rvKnown(X,s)};
    if(a-1>lo){const r=[Math.max(lo+1,rvSec(s,a-1)[0],a-5),a-1];if(r.join()!==last)g.pre=r}
    if(b+1<hi){g.post=[b+1,Math.min(hi-1,rvSec(s,b+1)[1],b+5)];last=g.post.join()}
    if(g.pre||g.post)out.push(g)})}return out.sort((x,y)=>x.left-y.left||x.s-y.s||x.a-y.a)}
function rvAdd(d,n){const x=new Date(d+"T12:00:00");x.setDate(x.getDate()+n);return khDate(x)}
const rvDue=q=>q.l?rvAdd(q.l,q.i):"0000";
function rvName(k){const [s,a,b]=rvK(k),n=SURAHS[s-1][1];return a===1&&b===SURAHS[s-1][4]?n:`${n} ${s}:${a}${b>a?"–"+b:""}`}
const rvPages=k=>{const [s,a,b]=rvK(k);return khPg(gid(s,b))-khPg(gid(s,a)-1)};
/* today's list: what was revised today, then what is due, the longest waiting first, up to `max` */
function rvToday(X,d=khDay()){const K=Object.keys(X.p),done=K.filter(k=>X.p[k].l===d),due=K.filter(k=>X.p[k].l!==d&&rvDue(X.p[k])<=d).sort((a,b)=>rvDue(X.p[a])<rvDue(X.p[b])?-1:rvDue(X.p[a])>rvDue(X.p[b])?1:(([a1,a2],[b1,b2])=>a1-b1||a2-b2)(rvK(a),rvK(b)));
  const room=Math.max(0,X.max-done.length);return {done,now:due.slice(0,room),more:Math.max(0,due.length-room)}}
/* q: 2 good, 1 some mistakes, 0 weak. A second result on the same day replaces the first */
function rvGrade(X,k,q,d=khDay()){const p=X.p[k];if(!p)return;if(p.l!==d)p.b=p.i;const i=p.b||1;p.i=q===2?Math.min(RV_MAX,i*2):q===1?Math.max(1,i):1;p.l=d}
/* from the checker: words W of one āyah; part = only its beginning was recited */
function rvHear(s,a,W,part){if(!W||!W.length)return;const X=rvGet(),d=khDay(),key=s+":"+a,bad=W.filter(w=>!w.ok).map(w=>w.word);
  if(bad.length)X.w[key]={d,x:bad.slice(0,12)};else if(!part)delete X.w[key];
  const old=Object.keys(X.w);if(old.length>300)old.sort((p,q)=>X.w[p].d<X.w[q].d?-1:1).slice(0,old.length-300).forEach(k=>delete X.w[k]);
  for(const k in X.h)if(X.h[k][0]!==d)delete X.h[k];
  if(!part){X.h[key]=[d,W.length-bad.length,W.length];const H=rvParts(X,s).find(x=>a>=x[1]&&a<=x[2]);
    if(H){const [,p,q,k]=H;let ok=0,n=0,all=true;for(let i=p;i<=q;i++){const r=X.h[s+":"+i];if(!r){all=false;break}ok+=r[1];n+=r[2]}
      if(all){const pc=ok/n;rvGrade(X,k,pc>=.95?2:pc>=.8?1:0,d);audNote(`🧠 ${rvName(k)}: revised, ${Math.round(pc*100)}% right. Next time in ${X.p[k].i} day${X.p[k].i===1?"":"s"}.`)}}}
  rvSave(X)}
function rvSave(X){store.set("hifz-rev",X);if(location.hash==="#hifz-plan")renderRev();try{khHome();ntArm()}catch(e){}}
/* open a part in Full surah → hifz practice (learn: just read and listen there); “← Back to Hifz plan” returns */
async function rvOpen(s,a,learn){const to="#surah-"+s+"-"+a;RB.push({from:"#hifz-plan",to,y:scrollY,open:[],label:"Hifz plan"});store.set("view","full");view="full";location.hash=to;
  for(let n=0;(SUR!==s||location.hash!==to||$("surahView").classList.contains("hide"))&&n<100;n++)await new Promise(z=>setTimeout(z,50));if(SUR!==s)return;
  await new Promise(z=>setTimeout(z,120));setView("full");fullEnsure(a-1);if(learn){show(a-1);const f=$("fullList").querySelectorAll(".fa")[a-1];if(f)f.scrollIntoView({block:"center"});return}hzEnter();HZ.next=a-1;$("hzFrom").value=a;hzVis(false);hzState("Ready — start from āyah "+a)}
function rvNote(off){const X=rvGet(),r=rvToday(X,khDay(off));if(!r.now.length)return null;return {title:"🧠 Hifz — revise today",body:`${r.now.length} part${r.now.length===1?"":"s"}: ${r.now.slice(0,3).map(rvName).join(" · ")}${r.now.length>3?" …":""}`,url:"#hifz-plan"}}
function renderRev(){const X=rvGet(),K=Object.keys(X.p),T=rvToday(X),d=khDay(),v=$("toolView"),C=ntCfg(),W=Object.keys(X.w).sort((a,b)=>X.w[a].d<X.w[b].d?1:-1);
  const li=(k,ok)=>{const [s,a,b]=rvK(k),p=X.p[k];return `<li class="rvr${ok?" ok":""}"><div class="rvn"><b>${ok?"✓ ":""}${escH(rvName(k))}</b><small>${b-a+1} ${b>a?"āyāt":"āyah"}${ok?` · next in ${p.i} day${p.i===1?"":"s"}`:p.l?` · last ${khSay(p.l,{day:"numeric",month:"short"})}`:" · new"}</small></div><button type="button" class="pri" data-rvo="${s}:${a}">${icn("mic",18)} Recite</button>
    <div class="rvb"><small>Or say how it went</small>${[["2","Good"],["1","So-so"],["0","Weak"]].map(([q,t])=>`<button type="button" data-rvg="${q}" data-k="${k}">${t}</button>`).join("")}</div></li>`};
  const by={};K.forEach(k=>{const s=rvK(k)[0];(by[s]=by[s]||[]).push(k)});
  v.innerHTML=`${lkHead("Hifz revision",{b:"#quran",bt:"Quran",s:"What to revise today"})}
   ${K.length?`<div><p class="lklab">${T.now.length?`Revise today: ${T.now.length} part${T.now.length===1?"":"s"}`:"✓ Nothing more for today"}</p>
     <ul class="rvl">${T.now.map(k=>li(k)).join("")}${T.done.map(k=>li(k,1)).join("")}</ul>${T.more?`<p class="small">${T.more} more waiting; they come on the next days.</p>`:""}
     <p class="small" style="margin:6px 0 0">🎙 Recite opens the part with its text hidden. When every āyah was checked, the result is saved by itself. If you revised with someone else, tap how it went.</p></div>`:`<div class="lknone"><span aria-hidden="true">🧠</span><h2>Tell me what you know</h2><p>A whole sūrah, up to where you stopped, or only one āyah. Each day the app shows what to revise; what you know well comes back later, what is weak comes back sooner.</p></div>`}
   ${rvGrowHTML(X)}
   <button type="button" class="lkgo khopen rvadd" data-rva>＋ Add what I know by heart</button>
   ${W.length?`<details class="panel" open><summary><b>✗ Words to practise</b> <span class="small">(${W.length} ${W.length===1?"āyah":"āyāt"})</span></summary><ul class="rvw">${W.slice(0,30).map(k=>{const [s,a]=k.split(":").map(Number);return `<li><span lang="ar" dir="rtl" class="arw">${X.w[k].x.map(escH).join(" · ")}</span><span><small>${escH(SURAHS[s-1][1])} ${k}</small><button type="button" data-rvo="${k}">🎙 Recite</button><button type="button" data-rvx="${k}" aria-label="Remove from the list">✕</button></span></li>`}).join("")}</ul><p class="small">Found by the recitation checker. It can be wrong: ask a teacher when in doubt. A word leaves the list when you recite its āyah right.</p></details>`:""}
   ${K.length?`<div class="lkbox">${lkFold({e:"📖",t:"My hifz",s:`${Object.keys(by).reduce((t,s)=>t+rvKnown(X,+s),0)} āyāt, ${khF(K.reduce((t,k)=>t+rvPages(k),0))} pages`,cls:"rvmy"},`<ul class="rvm">${Object.keys(by).sort((a,b)=>a-b).map(s=>{const n=SURAHS[s-1][4],w=rvKnown(X,+s),L=by[s],nx=L.map(k=>rvDue(X.p[k])).sort()[0];return `<li><span>${escH(SURAHS[s-1][1])}<small>${w<n?`${w} of ${n} āyāt · `:"✓ whole sūrah · "}${nx<=d?"due":"next "+khSay(nx,{day:"numeric",month:"short"})}</small></span><button type="button" data-rve="${s}">✎ Edit</button></li>`}).join("")}</ul>`)}${ntSupported()?`<label class="lkfld"><span>🔔 Remind me every day<small id="rvNtM">It can come late when the app is closed.</small></span><input type="checkbox" id="rvNt"${C.on&&ntOK()&&C.rvOn?" checked":""}></label><label class="lkfld"><span>At</span><input type="time" id="rvNtT" value="${C.rv}"></label>`:""}<label class="lkfld"><span>Parts a day, at most</span><input type="number" id="rvMax" inputmode="numeric" min="1" max="50" value="${X.max}"></label></div>`:""}
   ${lkFold({e:"ℹ️",t:"Why revise?",s:"The evidence",cls:"khwhy"},`<ul class="small"><li>The one who knows the Quran by heart is like the owner of tied camels: he keeps them if he looks after them, and they run away if he lets them go (al-Bukhārī 5031).</li><li>“Keep on reciting”: it slips away faster than camels (al-Bukhārī 5032, 5033).</li><li>The most beloved deeds are the most constant, even if few (al-Bukhārī 6465).</li><li>The number of days between two revisions is this app’s own way to plan. It is not from a hadith.</li></ul>`)}`;
  refLinks(v.querySelector(".khwhy"));if($("rvGrow"))refLinks($("rvGrow"));
  if($("rvMax"))$("rvMax").onchange=e=>{const Y=rvGet();Y.max=Math.max(1,Math.min(50,Math.floor(+e.target.value)||5));rvSave(Y)};
  if($("rvNt")){$("rvNt").onchange=async e=>{const on=e.target.checked;if(on&&!(ntCfg().on&&ntOK())&&!await ntEnable()){e.target.checked=false;$("rvNtM").textContent="Notifications are blocked: allow them for this app in your browser or phone settings.";return}const c=ntCfg();c.rvOn=on?1:0;store.set("nt-cfg",c);ntArm()};
    $("rvNtT").onchange=e=>{const c=ntCfg();c.rv=e.target.value||c.rv;store.set("nt-cfg",c);ntArm()}}}
/* the encouraging card: go on from where you stopped, and join a lone āyah to its neighbours */
function rvGrowHTML(X){const G=rvGrow(X);if(!G.length)return "";
  const row=(g,r,t)=>r?`<div class="rvgr"><span>${t}<b>${rvAy(...r)}</b></span><span class="qdb"><button type="button" data-rvl="${g.s}:${r[0]}">📖 Learn</button><button type="button" data-rvk="${g.s}:${r[0]}-${r[1]}">✓ I know it</button></span></div>`:"",
    li=g=>`<li class="rvr"><div class="rvn"><b>${escH(SURAHS[g.s-1][1])}</b><small>${g.a===1?`You reached āyah ${g.b} of ${g.n}`:`You know ${rvAy(g.a,g.b)}`}${g.left<=20?` · only ${g.left} left in the sūrah`:""}</small></div>${row(g,g.post,g.a===1?"Carry on: ":"After it: ")}${row(g,g.pre,"Before it: ")}</li>`;
  return `<div class="panel rvgrow" id="rvGrow"><b>🌱 Grow your hifz</b><p class="small" style="margin:4px 0 0">Every āyah counts: the one who knows the Quran is told to recite and rise one degree for every āyah, until the last one he knows (Ibn Mājah 3780, ṣaḥīḥ).</p>
   <ul class="rvl">${G.slice(0,3).map(li).join("")}</ul>${G.length>3?`<details><summary>${G.length-3} more</summary><ul class="rvl">${G.slice(3).map(li).join("")}</ul></details>`:""}</div>`}
/* say it warmly when a section or a sūrah is complete */
function rvAdded(X,s,a,b){const n=SURAHS[s-1][1],q=rvSec(s,b),all=rvKnown(X,s)===SURAHS[s-1][4];
  audNote(all?`🧠 Māshāʾ Allāh, you know all of ${n}. Keep it with revision.`:X.p[`${s}:${q[0]}-${q[1]}`]&&q[1]>q[0]?`🧠 Māshāʾ Allāh, a whole section of ${n} (${rvAy(...q)}).`:`🧠 ${n}, ${rvAy(a,b)} added. It comes up for revision today.`)}
/* choose what is known by heart: a sūrah, its sections, or any āyāt of it */
function rvPick(open=0){const el=csOpen("What do you know by heart?",`<input type="search" class="search" id="rvQ" placeholder="Sūrah name, meaning or number" autocomplete="off" aria-label="Search a sūrah"><div class="owa rvq"><button type="button" data-rj="30">＋ Juz 30</button><button type="button" data-rj="29">＋ Juz 29</button><button type="button" data-rq="2:255-255">＋ Āyat al-Kursī</button></div><div id="rvL"></div>`),nz=t=>fold(String(t));let cur1=open;
  const put=(s,a,b,say)=>{const Y=rvGet();rvPut(Y,s,a,b);rvSave(Y);if(say)rvAdded(Y,s,a,b);draw()},take=(s,a,b)=>{const Y=rvGet();rvTake(Y,s,a,b);rvSave(Y);draw()};
  const one=(x,X)=>{const [s,,,,n]=x,S=sectionsOf(s),P=rvParts(X,s);return `<div class="lkbox sacard"><b>Any āyāt of it</b><div class="lkpair"><label class="lkfld">From āyah<input type="number" id="rvA" inputmode="numeric" min="1" max="${n}" value="1"></label><label class="lkfld">To āyah<input type="number" id="rvB" inputmode="numeric" min="1" max="${n}" placeholder="${n}"></label></div><p class="small" id="rvM">Stopped in the middle? Write 1 and the āyah where you stopped. Only one āyah? Write it in both.</p><button type="button" class="lkgo lkfull" data-rr>＋ Add</button>
     ${P.length?`<div class="rvch">${P.map(([,a,b])=>`<button type="button" data-rt="${a}-${b}" aria-label="Remove ${rvAy(a,b)}">${rvAy(a,b)} ✕</button>`).join("")}</div>`:""}</div>`
     +(S.length>1?`<p class="lklab">Its sections</p><div class="lkbox cset">${S.map(([a,b],c)=>`<label class="csr"><span>Āyāt ${a} to ${b}<small>Section ${c+1}</small></span><input type="checkbox" class="lksw" data-rc="${a}-${b}"${X.p[`${s}:${a}-${b}`]?" checked":""}></label>`).join("")}</div>`:"")};
  const draw=()=>{const q=nz(el.querySelector("#rvQ").value),X=rvGet(),L=el.querySelector("#rvL"),h=SURAHS.filter(x=>cur1?x[0]===cur1:!q||nz(x[1]+" "+x[3]).includes(q)||String(x[0])===q).map(x=>{const n=rvKnown(X,x[0]),all=n===x[4];
      const row=`<div class="rvpr"><button type="button" class="lkr" data-rs="${x[0]}"><span class="lki">${cur1?"‹":x[0]}</span><span><b>${escH(x[1])}</b><small>${n&&!all?`${n} of ${x[4]} āyāt`:x[4]+" āyāt"}${cur1?" · tap for all sūrahs":""}</small></span></button><button type="button" class="${all?"lksec":"lkgo"}" data-ra="${x[0]}" aria-pressed="${all}">${all?"✓ Added":"＋ All"}</button></div>`;return cur1?`<div class="lkbox">${row}</div>`+one(x,X):row}).join("");L.innerHTML=h?cur1?h:`<div class="lkbox">${h}</div>`:`<p class="small">No sūrah matches.</p>`};
  el.querySelector("#rvQ").addEventListener("input",()=>{cur1=0;draw()});draw();
  el.addEventListener("change",e=>{if(!e.target.dataset.rc)return;const [a,b]=e.target.dataset.rc.split("-").map(Number);(e.target.checked?put:take)(cur1,a,b)});
  el.addEventListener("click",e=>{const b=e.target.closest("[data-rs],[data-ra],[data-rj],[data-rq],[data-rr],[data-rt]");if(!b)return;
    if(b.dataset.rs){cur1=cur1?0:+b.dataset.rs;draw();return}
    if(b.dataset.rj){const Y=rvGet();for(const [s,a,z] of juzParts(+b.dataset.rj))rvPut(Y,s,a,z);rvSave(Y);draw();return}
    if(b.dataset.rq){put(...rvK(b.dataset.rq),1);return}
    if(b.dataset.rt){const [p,q]=b.dataset.rt.split("-").map(Number);take(cur1,p,q);return}
    if(b.hasAttribute("data-rr")){const n=SURAHS[cur1-1][4],a=Math.floor(+$("rvA").value),v=$("rvB").value,z=v?Math.floor(+v):n;if(!(a>=1&&z>=a&&z<=n)){$("rvM").textContent=`Write āyāt between 1 and ${n}, the smaller number first.`;return}put(cur1,a,z,1);return}
    const s=+b.dataset.ra,n=SURAHS[s-1][4];if(b.getAttribute("aria-pressed")==="true")colAsk("Remove from your hifz?",`${escH(SURAHS[s-1][1])} and its revision dates are removed.`,"Remove",()=>take(s,1,n),{id:"dlAsk"});else put(s,1,n,1)})}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-rvo],[data-rvg],[data-rva],[data-rve],[data-rvx],[data-rvl],[data-rvk]");if(!b)return;
  if(b.dataset.rvo){const [s,a]=b.dataset.rvo.split(":").map(Number);rvOpen(s,a);return}
  if(b.dataset.rvg){const k=b.dataset.k,X=rvGet();rvGrade(X,k,+b.dataset.rvg);rvSave(X);audNote(`🧠 ${rvName(k)}: next time in ${X.p[k].i} day${X.p[k].i===1?"":"s"}.`);return}
  if(b.dataset.rvl){const [s,a]=rvK(b.dataset.rvl);rvOpen(s,a,1);return}
  if(b.dataset.rvk){const [s,a,z]=rvK(b.dataset.rvk),X=rvGet();rvPut(X,s,a,z);rvSave(X);rvAdded(X,s,a,z);return}
  if(b.hasAttribute("data-rva")){rvPick();return}if(b.dataset.rve){rvPick(+b.dataset.rve);return}
  const X=rvGet();delete X.w[b.dataset.rvx];rvSave(X)});
