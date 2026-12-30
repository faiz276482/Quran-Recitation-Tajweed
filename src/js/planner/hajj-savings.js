/* 🕋 Ḥajj savings (#planner-hajj, its form #planner-hajj/set; owner, 2026-12-31). Only a note: the app holds no money, sends nothing, and never guesses a price.
   planner.hj = {y: Hijri year of the Ḥajj, c: cost, cur: currency sign, l: [[day, amount (minus = taken out)], …], t: id of the reminder task or 0}. */
function hjGet(x,D){if(!x||!Number.isInteger(x.y)||!(x.c>0))return null;return {y:x.y,c:Math.min(1e12,+x.c),cur:String(x.cur||"").slice(0,5),l:(Array.isArray(x.l)?x.l:[]).filter(r=>Array.isArray(r)&&D(r[0])&&Number.isFinite(r[1])).slice(-600).map(r=>[r[0],r[1]]),t:Number.isInteger(x.t)?x.t:0}}
/* an amount as people type it: 4,00,000 · 400.000 · 1 200,50 · Urdu and Arabic digits. Cents are left out */
function hjNum(s){s=String(s).replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/[.,٫]\d{1,2}\s*$/,"").replace(/\D/g,"");return Math.min(1e12,+s||0)}
const hjFmt=(n,cur)=>(n<0?"−":"")+cur+(cur.length>1?" ":"")+Math.abs(Math.round(n)).toLocaleString(cur==="₹"?"en-IN":undefined);
const hjSum=G=>G.l.reduce((a,r)=>a+r[1],0),hjDay=()=>nzPlace()?dpToday():khDay();
/* when that Ḥajj begins (8 Dhū l-Ḥijjah, worked out in advance) and the whole months until then */
const hjWhen=y=>{const g=hjToG(y,12,8);return g?khDate(g):""},hjMon=ds=>new Date(ds+"T12:00:00").toLocaleDateString([],{month:"long",year:"numeric"});
function hjPlan(G,today=hjDay()){const at=hjWhen(G.y),got=hjSum(G),need=Math.max(0,G.c-got),days=at?khNum(at)-khNum(today):0,m=Math.max(1,Math.floor(days/30.44));return {at,got,need,days,m,per:Math.ceil(need/m),pct:Math.max(0,Math.min(100,Math.floor(got*100/G.c)))}}
const hjBar=p=>`<span class="hjsb" role="img" aria-label="${p} percent"><i style="width:${p}%"></i></span>`;
function hjRow(X){const G=X.hj;if(!G)return lkRow({h:"#planner-hajj",e:"🕋",t:"Ḥajj savings",s:"Set a goal",at:"data-norb"});const p=hjPlan(G);
  return lkRow({h:"#planner-hajj",e:"🕋",t:`Ḥajj savings, for ${G.y}`,s:`${hjFmt(p.got,G.cur)} of ${hjFmt(G.c,G.cur)}`,at:"data-norb"}).replace("</small>","</small>"+hjBar(p.pct))}
const hjA=(n,u)=>`<a href="${u}" target="_blank" rel="noopener">${n} ↗</a>`,hjF=(n,t)=>hjA(t,"https://urdufatwa.com/view/1/"+n);
/* hadith: this app's data (gradings checked there). Scholars: pages opened on 2026-12-31 */
const HJ_EV=()=>lkFold({e:"ℹ️",t:"Saving for Ḥajj: the evidence",s:"Hadith and scholars",cls:"dpev",at:'id="hjEv"'},`<ul class="small">
  <li><b>Its reward:</b> “the reward of Hajj Mabrur (the one accepted by Allah) is nothing except Paradise” (al-Bukhārī 1773).</li>
  <li><b>Once in a lifetime:</b> Allah has made Ḥajj obligatory, not every year (Muslim 1337); it is due from whoever is able to go (Āl ʿImrān 3:97).</li>
  <li><b>Do not put it off:</b> “Whoever intends to perform Hajj, let him hasten to do so, for he may fall sick, lose his mount, or be faced with some need” (Ibn Mājah 2883; Abū Dāwūd 1732: both ḥasan per al-Albānī and Zubair ʿAlī Zaʾī).</li>
  <li><b>Take what you need with you:</b> people came for Ḥajj without provisions and then begged, so Allah revealed “take provisions” (al-Baqarah 2:197; al-Bukhārī 1523).</li>
  <li><b>Debts first:</b> “The believer’s soul is suspended by his debt until it is settled for him” (at-Tirmidhī 1078: ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī); even a martyr is forgiven everything except debt (Muslim 1886). If nothing is left after paying what you owe, Ḥajj is not due from you yet: pay first (${hjF(1261,"Fatāwā Arkān-e-Islām p. 407")}; ${DP_IQ(41957)}).
   <b>Scholars differ</b> on going when the lender agrees to wait: allowed (${hjF(4877,"Aḥkām o Masāʾil 2/443")}); his leave does not remove the debt (${DP_IQ(41957)}).</li>
  <li><b>No loan for it:</b> such a Ḥajj counts, but it is better not to borrow, for you may fall ill or die before you repay (${hjF(8901,"Fatāwā Islāmiyyah 2/261")}). A loan with interest is a grave sin (al-Baqarah 2:278–279; ${DP_IQ(65494)}).</li>
  <li><b>Zakāh on these savings:</b> due when they reach the niṣāb and a Hijri year has passed (Abū Dāwūd 1573: ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī), whether saved for a purpose or not (${DP_IQ(50801)}). Money kept for a house is the same: every year until it is spent (${hjA("Muḥaddis Fatwā committee","https://forum.mohaddis.com/threads/33209/")}).</li>
  <li><b>Saving is not a duty:</b> whoever is not able yet does not have to earn or save for Ḥajj (${DP_IQ(239927)}). It is a good intention, not a debt.</li></ul>`);
function renderHajj(){const v=$("toolView"),X=dpGet(),G=X.hj;if(!G||location.hash==="#planner-hajj/set"){hjForm(v,G);return}
  const p=hjPlan(G),one=n=>`${n} month${n===1?"":"s"}`,L=G.l.map((r,i)=>({r,i})).sort((a,b)=>a.r[0]<b.r[0]?1:a.r[0]>b.r[0]?-1:b.i-a.i);
  v.innerHTML=`${lkHead("Ḥajj savings",{b:"#planner",bt:"Deen & Duniya",s:`For Ḥajj ${G.y}${p.at?", about "+hjMon(p.at):""}`})}
   <div class="lkbox hjsc"><span class="small">Saved so far</span><p class="hjsn"><b>${escH(hjFmt(p.got,G.cur))}</b><span>of ${escH(hjFmt(G.c,G.cur))}</span></p>${hjBar(p.pct)}
    <p>${!p.need?"<b>You have reached your goal.</b> If you are able to go now, do not put it off.":p.days<=0?"The days of this Ḥajj have come. Choose the next year in “Change the goal”.":`<b>${escH(hjFmt(p.per,G.cur))} a month</b> gets you there: ${one(p.m)} left.`}</p></div>
   <button type="button" class="play khline" data-hj="add">＋ I saved some</button>
   <div class="lkbox">${lkRow({e:"🪙",t:"Zakāh is due on it too",s:"At the niṣāb, after a Hijri year. Put it with your savings date.",at:'data-hj="zk"'})}${lkRow({e:"🤝",t:"Debts come first",s:"If the money is not enough for both, pay the debt first",at:'data-hj="ev"'})}</div>
   ${L.length?`<p class="lklab">What you put aside</p><div class="lkbox">${L.map(({r,i})=>lkRow({e:r[1]<0?"↩️":"💵",t:hjFmt(r[1],G.cur),s:khSay(r[0],{day:"numeric",month:"long",year:"numeric"})+(r[1]<0?" · taken out":""),at:`data-hje="${i}"`})).join("")}</div>`:""}
   ${HJ_EV()}
   <div class="lkbox">${lkRow({h:"#planner-hajj/set",e:"📝",t:"Change the goal",s:"Year, amount, reminder",at:"data-norb"})}${lkRow({h:"#dua-s-hajjguide",e:"🕋",t:"Ḥajj guide",s:"What to do, day by day"})}${lkRow({e:"🗑️",t:"Delete this goal",at:'data-hj="del"'})}</div>
   <p class="small">Only a note on this phone, and in your Backup. The app holds no money and sends nothing.</p>`;refLinks(v)}
/* the goal: a new one, or G to change */
function hjForm(v,G){const td=hjDay(),H=hjOf(dpD(td)),Y=[];for(let y=H.y||1448;Y.length<15&&y<1600;y++){const w=hjWhen(y);if(w>td)Y.push([y,w])}
  const X=dpGet(),was=G&&X.t.find(t=>t.i===G.t&&!(t.e&&t.e<td)),F={y:G?G.y:(Y[2]||Y[0]||[H.y||1448])[0],r:was?(was.r==="week"?2:1):0},cur=G?G.cur:(store.get("zk2")||store.get("zk")||{}).cur||"₹";F.later=!Y.slice(0,3).some(q=>q[0]===F.y);
  const fld=(id,l,val,s,at="")=>`<label class="hjsl">${l}<input type="text" id="${id}" value="${escH(val)}" autocomplete="off" ${at}>${s?`<small>${s}</small>`:""}</label>`,N='inputmode="numeric" maxlength="20"';
  v.innerHTML=`${lkHead(G?"Change the goal":"New goal: Ḥajj",{b:G?"#planner-hajj":"#planner",bt:G?"Ḥajj savings":"Deen & Duniya",s:"You can change it at any time"})}
   <div class="hjsf"><b>For which Ḥajj?</b><div class="hjsch" id="hjY">${Y.slice(0,3).map(([y,w])=>`<button type="button" data-hy="${y}">${y} · ${hjMon(w)}</button>`).join("")}<button type="button" data-hy="0">Later</button></div>
    <select id="hjS" data-plain aria-label="Year of the Ḥajj">${Y.slice(3).map(([y,w])=>`<option value="${y}"${y===F.y?" selected":""}>${y} · ${hjMon(w)}</option>`).join("")}</select>
    ${fld("hjC","How much will it cost?",G?G.c.toLocaleString(cur==="₹"?"en-IN":undefined):"","Ask your Ḥajj committee or agent. The app does not guess a price.",N)}
    ${G?"":fld("hjA","Already put aside","","Leave it empty if you start now.",N)}${fld("hjU","Currency",cur,"",'maxlength="5"')}
    <b>Remind me to save</b><div class="hjsch" id="hjR">${["No","Monthly","Weekly"].map((t,i)=>`<button type="button" data-hr="${i}">${t}</button>`).join("")}</div>
    <p class="hjsp" id="hjP" aria-live="polite"></p><p class="small khbad" id="hjM" role="alert"></p><button type="button" class="play khline" id="hjOK">Save the goal</button></div>`;
  const read=()=>({c:hjNum($("hjC").value),a:$("hjA")?hjNum($("hjA").value):0,u:$("hjU").value.trim()||"₹"}),
    paint=()=>{pressed(v.querySelectorAll("[data-hy]"),b=>+b.dataset.hy===(F.later?0:F.y));pressed(v.querySelectorAll("[data-hr]"),b=>+b.dataset.hr===F.r);$("hjS").hidden=!F.later;const q=read(),p=q.c&&hjPlan({y:F.y,c:q.c,l:G?G.l:[[td,q.a]]},td),P=$("hjP");P.hidden=!p;
      if(p)P.innerHTML=p.need?`<b>About ${escH(hjFmt(p.per,q.u))} a month</b><br>for ${p.m} month${p.m===1?"":"s"}, until Ḥajj ${F.y}.`:"<b>You already have it.</b>"};
  v.querySelector(".hjsf").addEventListener("input",()=>{$("hjM").textContent="";paint()});$("hjS").onchange=()=>{F.y=+$("hjS").value;paint()};
  v.querySelector(".hjsf").addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;const D=b.dataset;
    if("hy" in D){F.later=D.hy==="0";F.y=F.later?+$("hjS").value:+D.hy;paint();return}
    if("hr" in D){F.r=+D.hr;paint();if(F.r)await dpAllow();return}
    const q=read();if(!q.c){$("hjM").textContent="Write how much it will cost.";$("hjC").focus();return}
    const Z=dpGet(),old=Z.hj,o=old&&Z.t.find(t=>t.i===old.t),kind=o&&!(o.e&&o.e<td)?(o.r==="week"?2:1):0,g={y:F.y,c:q.c,cur:q.u,l:old?old.l:q.a?[[td,q.a]]:[],t:old?old.t:0};let gone=null;
    if(kind!==F.r){if(kind){gone={...o};Z.t=Z.t.filter(t=>t!==o)}g.t=0;
      if(F.r){const d=dpD(td),s=F.r===1?khDate(new Date(d.getFullYear(),d.getMonth()+1,1,12)):dpAdd(td,7);g.t=Z.n++;Z.t.push({i:g.t,n:"Save for Ḥajj",k:"d",p:5,a:"",z:"",r:F.r===1?"month":"week",w:F.r===1?[]:[dpD(s).getDay()],s,e:hjWhen(F.y)||"",x:[],r2:ntCfg().on&&ntOK()?0:-1,u:"",c:""})}}
    else if(o&&kind)o.e=hjWhen(F.y)||"";
    Z.hj=g;dpSave(Z);audNote("✓ Saved.");if(location.hash==="#planner-hajj")renderHajj();else location.replace("#planner-hajj");scrollTo(0,0);if(gone)dpCalTell(gone,gone.s>td?gone.s:td,"del")});paint()}
/* one amount: new, or entry i to change */
function hjAdd(i){const G=dpGet().hj;if(!G)return;const r=G.l[i],F={out:!!r&&r[1]<0},el=csOpen(r?"Change this amount":"I saved some",`<div class="dp2"><button type="button" data-ho="0">I put aside</button><button type="button" data-ho="1">I took out</button></div>
   <label class="dpfl">How much? (${escH(G.cur)})<input type="text" id="hjN" inputmode="numeric" maxlength="20" autocomplete="off" value="${r?Math.abs(r[1]).toLocaleString(G.cur==="₹"?"en-IN":undefined):""}"></label>
   <label class="csr"><span>Day</span><input type="date" id="hjD" value="${r?r[0]:hjDay()}" max="${hjDay()}"></label><p class="small khbad" id="hjE" role="alert"></p>
   <div class="dpsv"><button type="button" class="play" data-hok>Save</button>${r?`<button type="button" data-hdel>🗑 Delete</button>`:""}</div>`);el.classList.add("ask","dpsh");
  const paint=()=>pressed(el.querySelectorAll("[data-ho]"),b=>(b.dataset.ho==="1")===F.out);paint();if(!r)setTimeout(()=>{const n=$("hjN");if(n)n.focus()},60);
  el.addEventListener("click",e=>{const b=e.target.closest("[data-ho],[data-hok],[data-hdel]");if(!b)return;if("ho" in b.dataset){F.out=b.dataset.ho==="1";paint();return}
    const X=dpGet(),l=X.hj.l;if("hdel" in b.dataset)l.splice(i,1);else{const n=hjNum($("hjN").value),d=$("hjD").value;if(!n){$("hjE").textContent="Write the amount.";$("hjN").focus();return}if(!d||d>hjDay()){$("hjE").textContent="Choose today or an earlier day.";return}
      const rest=l.reduce((a,q,j)=>a+(j===i?0:q[1]),0);if(F.out&&n>rest){$("hjE").textContent="That is more than you have saved.";return}
      if(r)l[i]=[d,F.out?-n:n];else l.push([d,F.out?-n:n])}
    dpSave(X);el.remove();renderHajj();audNote("hdel" in b.dataset?"Deleted.":"✓ Saved.")})}
document.addEventListener("click",e=>{if(!/^#planner-hajj/.test(location.hash))return;const b=e.target.closest&&e.target.closest("[data-hj],[data-hje]");if(!b)return;if(b.dataset.hje){hjAdd(+b.dataset.hje);return}const k=b.dataset.hj;
  if(k==="add")hjAdd(-1);else if(k==="zk"){if(dpZkAll(dpGet()).length)dpZkList();else dpZkForm()}
  else if(k==="ev"){const d=$("hjEv");d.open=true;d.scrollIntoView({block:"start",behavior:"smooth"})}
  else if(k==="del")colAsk("Delete this goal?","The goal and the list of what you put aside are removed from this phone. Your money is not touched.","Delete",()=>{const X=dpGet(),t=X.hj&&X.t.find(t=>t.i===X.hj.t);if(t)X.t=X.t.filter(q=>q!==t);X.hj=null;dpSave(X);location.hash="#planner";if(t&&dpInCal(t.c))dpCalTell(t,dpToday(),"del")})});
