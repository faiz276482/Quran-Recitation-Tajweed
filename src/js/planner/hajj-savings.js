/* 🕋 Ḥajj savings (#planner-hajj, its form #planner-hajj/set) and 🕌 ʿUmrah savings (#planner-umrah, /set): one code for both (owner, 2026-12-31). Only a note: the app holds no money, sends nothing, and never guesses a price.
   planner.hj = {y: Hijri year of the Ḥajj, c: cost for ONE person, p: how many are going (left out when only one), cur: currency sign, l: [[day, amount (minus = taken out)], …], t: id of the reminder task or 0}; planner.um = the same with m: "YYYY-MM" (ʿUmrah has no season) in place of y. dpGet adds k = "hj" | "um". */
const HK={hj:{r:"#planner-hajj",n:"Ḥajj",e:"🕋"},um:{r:"#planner-umrah",n:"ʿUmrah",e:"🕌"}},hjK=()=>/^#planner-umrah/.test(location.hash)?"um":"hj";
function hjGet(x,D,k){if(!x||!(x.c>0)||!(k==="um"?/^\d{4}-(0[1-9]|1[0-2])$/.test(x.m):Number.isInteger(x.y)))return null;return {k,...(k==="um"?{m:x.m}:{y:x.y}),c:Math.min(1e12,+x.c),p:Number.isInteger(x.p)&&x.p>1?Math.min(50,x.p):1,cur:String(x.cur||"").slice(0,5),l:(Array.isArray(x.l)?x.l:[]).filter(r=>Array.isArray(r)&&D(r[0])&&Number.isFinite(r[1])).slice(-600).map(r=>[r[0],r[1]]),t:Number.isInteger(x.t)?x.t:0}}
/* an amount as people type it: 4,00,000 · 400.000 · 1 200,50 · Urdu and Arabic digits. Cents are left out */
function hjNum(s){s=String(s).replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/[.,٫]\d{1,2}\s*$/,"").replace(/\D/g,"");return Math.min(1e12,+s||0)}
const hjFmt=(n,cur)=>(n<0?"−":"")+cur+(cur.length>1?" ":"")+Math.abs(Math.round(n)).toLocaleString(cur==="₹"?"en-IN":undefined);
/* the whole amount: the cost of one, times those who are going */
const hjTot=G=>G.c*(G.p||1),hjSum=G=>G.l.reduce((a,r)=>a+r[1],0),hjDay=()=>nzPlace()?dpToday():khDay();
/* when that Ḥajj begins (8 Dhū l-Ḥijjah, worked out in advance) and the whole months until then */
const hjWhen=y=>{const g=hjToG(y,12,8);return g?khDate(g):""},hjMon=ds=>new Date(ds+"T12:00:00").toLocaleDateString([],{month:"long",year:"numeric"});
/* the day to be ready by; its name */
const hjAt=G=>G.k==="um"?G.m+"-01":hjWhen(G.y),hjName=G=>G.k==="um"?`ʿUmrah in ${hjMon(G.m+"-01")}`:`Ḥajj ${G.y}`;
function hjPlan(G,today=hjDay()){const at=hjAt(G),got=hjSum(G),need=Math.max(0,hjTot(G)-got),days=at?khNum(at)-khNum(today):0,m=Math.max(1,Math.floor(days/30.44));return {at,got,need,days,m,per:Math.ceil(need/m),pct:Math.max(0,Math.min(100,Math.floor(got*100/hjTot(G))))}}
const hjBar=p=>`<span class="hjsb" role="img" aria-label="${p} percent"><i style="width:${p}%"></i></span>`;
function hjRow(X,k="hj"){const G=X[k],K=HK[k];if(!G)return lkRow({h:K.r,e:K.e,t:K.n+" savings",s:"Set a goal",at:"data-norb"});const p=hjPlan(G);
  return lkRow({h:K.r,e:K.e,t:`${K.n} savings, for ${k==="um"?hjMon(G.m+"-01"):G.y}`,s:`${hjFmt(p.got,G.cur)} of ${hjFmt(hjTot(G),G.cur)}${G.p>1?` · ${G.p} people`:""}`,at:"data-norb"}).replace("</small>","</small>"+hjBar(p.pct))}
/* the two planners, from the Ḥajj & ʿUmrah guide */
function hjLinks(){const X=dpGet();return `<div class="lkbox">${hjRow(X)}${hjRow(X,"um")}</div>`.replaceAll(" data-norb","")}   /* no data-norb: the back pill returns to the guide */
const HJ_DEBTROW=lkRow({e:"🤝",t:"Debts come first",s:"If the money is not enough for both, pay the debt first",at:'data-hj="ev"'});
const hjA=(n,u)=>`<a href="${u}" target="_blank" rel="noopener">${n} ↗</a>`,hjF=(n,t)=>hjA(t,"https://urdufatwa.com/view/1/"+n);
/* hadith: this app's data (gradings checked there). Scholars: pages opened on 2026-12-31. The debt and zakāh points are the same for both */
const HJ_DEBT=`<li><b>Debts first:</b> “The believer’s soul is suspended by his debt until it is settled for him” (at-Tirmidhī 1078: ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī); even a martyr is forgiven everything except debt (Muslim 1886). If nothing is left after paying what you owe, Ḥajj is not due from you yet: pay first (${hjF(1261,"Fatāwā Arkān-e-Islām p. 407")}; ${DP_IQ(41957)}).
   <b>Scholars differ</b> on going when the lender agrees to wait: allowed (${hjF(4877,"Aḥkām o Masāʾil 2/443")}); his leave does not remove the debt (${DP_IQ(41957)}).</li>`,HJ_ZK=`<li><b>Zakāh on these savings:</b> due when they reach the niṣāb and a Hijri year has passed (Abū Dāwūd 1573: ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī), whether saved for a purpose or not (${DP_IQ(50801)}). Money kept for a house is the same: every year until it is spent (${hjA("Muḥaddis Fatwā committee","https://forum.mohaddis.com/threads/33209/")}).</li>`,HJ_EV={hj:()=>`<li><b>Its reward:</b> “the reward of Hajj Mabrur (the one accepted by Allah) is nothing except Paradise” (al-Bukhārī 1773).</li>
  <li><b>Once in a lifetime:</b> Allah has made Ḥajj obligatory, not every year (Muslim 1337); it is due from whoever is able to go (Āl ʿImrān 3:97).</li>
  <li><b>Do not put it off:</b> “Whoever intends to perform Hajj, let him hasten to do so, for he may fall sick, lose his mount, or be faced with some need” (Ibn Mājah 2883; Abū Dāwūd 1732: both ḥasan per al-Albānī and Zubair ʿAlī Zaʾī).</li>
  <li><b>Take what you need with you:</b> people came for Ḥajj without provisions and then begged, so Allah revealed “take provisions” (al-Baqarah 2:197; al-Bukhārī 1523).</li>
  ${HJ_DEBT}
  <li><b>No loan for it:</b> such a Ḥajj counts, but it is better not to borrow, for you may fall ill or die before you repay (${hjF(8901,"Fatāwā Islāmiyyah 2/261")}). A loan with interest is a grave sin (al-Baqarah 2:278–279; ${DP_IQ(65494)}).</li>
  ${HJ_ZK}
  <li><b>Saving is not a duty:</b> whoever is not able yet does not have to earn or save for Ḥajj (${DP_IQ(239927)}). It is a good intention, not a debt.</li>`,
 um:()=>`<li><b>Its reward:</b> “(The performance of) ʿUmrah is an expiation for the sins committed (between it and the previous one)” (al-Bukhārī 1773).</li>
  <li><b>Ḥajj and ʿUmrah, one after the other:</b> “they remove poverty and sin as the bellows removes impurity from iron and gold and silver” (an-Nasāʾī 2631: ḥasan ṣaḥīḥ per al-Albānī, its chain ṣaḥīḥ per Zubair ʿAlī Zaʾī).</li>
  <li><b>In Ramaḍān:</b> “ʿUmrah in Ramaḍān is equal to Ḥajj (in reward)” (al-Bukhārī 1782). It does not take the place of the Ḥajj that is obligatory (${DP_IQ(104926)}).</li>
  <li><b>Before Ḥajj:</b> allowed. Ibn ʿUmar, raḍiya llāhu ʿanhumā, said: “There is no harm in it”, and that the Prophet ﷺ performed ʿUmrah before Ḥajj (al-Bukhārī 1774; ${DP_IQ(109330)}). But if you are already able to go for Ḥajj, do not put Ḥajj off for it: “Whoever intends to perform Hajj, let him hasten to do so” (Ibn Mājah 2883: ḥasan per al-Albānī and Zubair ʿAlī Zaʾī).</li>
  <li><b>Is it obligatory? Scholars differ.</b> Yes, once, for whoever is able: ash-Shāfiʿī, Aḥmad and al-Bukhārī; Hafiz Thanāʾullāh Madanī brings their proofs (${hjF(25550,"his Fatāwā 3/341")}), such as “Upon them is a Jihad in which there is no fighting: Al-Hajj and Al-ʿUmrah” (Ibn Mājah 2901: ṣaḥīḥ per al-Albānī and Zubair ʿAlī Zaʾī). No: Abū Ḥanīfah and Mālik, and another answer on Muḥaddis Fatwā (${hjF(18112,"no. 18112")}). The hadith “No. But if you perform Umrah it is more virtuous” is weak (at-Tirmidhī 931: ḍaʿīf per al-Albānī and Zubair ʿAlī Zaʾī).</li>
  ${HJ_DEBT.replace("Ḥajj is not due from you yet: pay first","neither Ḥajj nor ʿUmrah is due from you yet: pay first").replace("</li>",` A voluntary ʿUmrah while in debt is not allowed, said Ibn ʿUthaymīn (${DP_IQ(114534)}).</li>`)}
  ${HJ_ZK}`},
 hjEv=k=>lkFold({e:"ℹ️",t:`Saving for ${HK[k].n}: the evidence`,s:"Hadith and scholars",cls:"dpev",at:'id="hjEv"'},`<ul class="small">${HJ_EV[k]()}</ul>`);
function renderHajj(){const v=$("toolView"),X=dpGet(),k=hjK(),K=HK[k],um=k==="um",G=X[k];if(!G||location.hash===K.r+"/set"){hjForm(v,G,k);return}
  const p=hjPlan(G),one=n=>`${n} month${n===1?"":"s"}`,L=G.l.map((r,i)=>({r,i})).sort((a,b)=>a.r[0]<b.r[0]?1:a.r[0]>b.r[0]?-1:b.i-a.i);
  v.innerHTML=`${lkHead(K.n+" savings",{b:"#planner",bt:"Deen & Duniya",s:um?`For ${hjMon(p.at)}`:`For Ḥajj ${G.y}${p.at?", about "+hjMon(p.at):""}`})}
   <div class="lkbox hjsc"><span class="small">Saved so far</span><p class="hjsn"><b>${escH(hjFmt(p.got,G.cur))}</b><span>of ${escH(hjFmt(hjTot(G),G.cur))}</span></p>${hjBar(p.pct)}${G.p>1?`<p class="small">For ${G.p} people, ${escH(hjFmt(G.c,G.cur))} each</p>`:""}
    <p>${!p.need?"<b>You have reached your goal.</b>"+(um?"":" If you are able to go now, do not put it off."):p.days<=0?um?"The month you chose has come. Choose another in “Change the goal”.":"The days of this Ḥajj have come. Choose the next year in “Change the goal”.":`<b>${escH(hjFmt(p.per,G.cur))} a month</b> gets you there: ${one(p.m)} left.`}</p></div>
   <button type="button" class="play khline" data-hj="add">＋ I saved some</button>
   <div class="lkbox">${lkRow({e:"🪙",t:"Zakāh is due on it too",s:"At the niṣāb, after a Hijri year. Put it with your savings date.",at:'data-hj="zk"'})}${HJ_DEBTROW}</div>
   ${L.length?`<p class="lklab">What you put aside</p><div class="lkbox">${L.map(({r,i})=>lkRow({e:r[1]<0?"↩️":"💵",t:hjFmt(r[1],G.cur),s:khSay(r[0],{day:"numeric",month:"long",year:"numeric"})+(r[1]<0?" · taken out":""),at:`data-hje="${i}"`})).join("")}</div>`:""}
   ${hjEv(k)}
   <div class="lkbox">${lkRow({h:K.r+"/set",e:"📝",t:"Change the goal",s:um?"Month, amount, reminder":"Year, amount, reminder",at:"data-norb"})}${lkRow({h:um?"#dua-s-hajjguide/umrah":"#dua-s-hajjguide",e:"🕋",t:um?"ʿUmrah guide":"Ḥajj guide",s:um?"What to do, step by step":"What to do, day by day"})}${lkRow({e:"🗑️",t:"Delete this goal",at:'data-hj="del"'})}</div>
   <p class="small">Only a note on this phone, and in your Backup. The app holds no money and sends nothing.</p>`;refLinks(v)}
/* the goal: a new one, or G to change */
function hjForm(v,G,k){const K=HK[k],um=k==="um",td=hjDay(),H=hjOf(dpD(td)),Y=[],Z0=[];   /* Y = buttons, Z0 = the list under Later: [value, words] */
  if(um){const d=dpD(td),M=n=>khDate(new Date(d.getFullYear(),d.getMonth()+n,1,12)).slice(0,7);for(let y=H.y||1448;H.y&&Y.length<2&&y<1600;y++){const g=hjToG(y,9,1),m=g&&khDate(g).slice(0,7);if(m&&m>=M(2))Y.push([m,`Ramaḍān ${y} · ${hjMon(m+"-01")}`])}
    if(!Y.some(q=>q[0]===M(12)))Y.push([M(12),"In a year · "+hjMon(M(12)+"-01")]);for(let n=1;n<=120;n++)Z0.push([M(n),hjMon(M(n)+"-01")])}
  else{for(let y=H.y||1448;Y.length+Z0.length<15&&y<1600;y++){const w=hjWhen(y);if(w>td)(Y.length<3?Y:Z0).push([String(y),y+" · "+hjMon(w)])}}
  const X=dpGet(),was=G&&X.t.find(t=>t.i===G.t&&!(t.e&&t.e<td)),F={v:G?String(um?G.m:G.y):(Y[2]||Y[0]||[um?td.slice(0,7):String(H.y||1448)])[0],r:was?(was.r==="week"?2:1):0},cur=G?G.cur:(store.get("zk2")||store.get("zk")||{}).cur||"₹";F.later=!Y.some(q=>q[0]===F.v);F.fam=!!G&&G.p>1;const goal=()=>um?{k,m:F.v}:{k,y:+F.v};
  const fld=(id,l,val,s,at="")=>`<label class="hjsl">${l}<input type="text" id="${id}" value="${escH(val)}" autocomplete="off" ${at}>${s?`<small>${s}</small>`:""}</label>`,N='inputmode="numeric" maxlength="20"';
  v.innerHTML=`${lkHead(G?"Change the goal":"New goal: "+K.n,{b:G?K.r:"#planner",bt:G?K.n+" savings":"Deen & Duniya",s:"You can change it at any time"})}
   <div class="lkbox">${lkRow({h:um?"#dua-s-hajjguide/umrah":"#dua-s-hajjguide",e:"📖",t:um?"ʿUmrah guide":"Ḥajj guide",s:"What to do, step by step"})}${HJ_DEBTROW}</div>
   <div class="hjsf"><b>${um?"When would you like to go?":"For which Ḥajj?"}</b><div class="hjsch" id="hjY">${Y.map(([y,w])=>`<button type="button" data-hy="${y}">${w}</button>`).join("")}<button type="button" data-hy="0">${um?"Another month":"Later"}</button></div>
    <div id="hjW"><select id="hjS" aria-label="${um?"Month of the ʿUmrah":"Year of the Ḥajj"}">${Z0.map(([y,w])=>`<option value="${y}"${y===F.v?" selected":""}>${w}</option>`).join("")}</select></div>
    <b>Who is going?</b><div class="hjsch" id="hjWho"><button type="button" data-hw="0">Only me</button><button type="button" data-hw="1">With family</button></div>
    <div id="hjQW">${fld("hjQ","How many people, with you?",G&&G.p>1?G.p:2,"",'inputmode="numeric" maxlength="2"')}</div>
    ${fld("hjC",'<span id="hjCL">How much will it cost?</span>',G?G.c.toLocaleString(cur==="₹"?"en-IN":undefined):"",um?"Ask a travel agent you trust. The app does not guess a price.":"Ask your Ḥajj committee or agent. The app does not guess a price.",N)}
    ${G?"":fld("hjA","Already put aside","","Leave it empty if you start now.",N)}${fld("hjU","Currency",cur,"",'maxlength="5"')}
    <b>Remind me to save</b><div class="hjsch" id="hjR">${["No","Monthly","Weekly"].map((t,i)=>`<button type="button" data-hr="${i}">${t}</button>`).join("")}</div>
    <p class="hjsp" id="hjP" aria-live="polite"></p><p class="small khbad" id="hjM" role="alert"></p><button type="button" class="play khline" id="hjOK">Save the goal</button></div>${hjEv(k)}`;
  const read=()=>({p:F.fam?Math.min(50,hjNum($("hjQ").value)):1,c:hjNum($("hjC").value),a:$("hjA")?hjNum($("hjA").value):0,u:$("hjU").value.trim()||"₹"}),
    paint=()=>{pressed(v.querySelectorAll("[data-hy]"),b=>b.dataset.hy===(F.later?"0":F.v));pressed(v.querySelectorAll("[data-hr]"),b=>+b.dataset.hr===F.r);$("hjW").hidden=!F.later;pressed(v.querySelectorAll("[data-hw]"),b=>(b.dataset.hw==="1")===F.fam);$("hjQW").hidden=!F.fam;$("hjCL").textContent=F.fam?"How much will it cost for each person?":"How much will it cost?";const q=read(),p=q.c&&q.p&&hjPlan({...goal(),c:q.c,p:q.p,l:G?G.l:[[td,q.a]]},td),P=$("hjP");P.hidden=!p;
      if(p)P.innerHTML=p.need?`<b>About ${escH(hjFmt(p.per,q.u))} a month</b><br>for ${p.m} month${p.m===1?"":"s"}, until ${um?hjMon(F.v+"-01"):"Ḥajj "+F.v}.${q.p>1?`<br>${escH(hjFmt(q.c*q.p,q.u))} in all, for ${q.p} people.`:""}`:"<b>You already have it.</b>"};
  v.querySelector(".hjsf").addEventListener("input",()=>{$("hjM").textContent="";paint()});$("hjS").onchange=()=>{F.v=$("hjS").value;paint()};
  v.querySelector(".hjsf").addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;const D=b.dataset;
    if("hy" in D){F.later=D.hy==="0";F.v=F.later?$("hjS").value:D.hy;paint();return}
    if("hw" in D){F.fam=D.hw==="1";paint();return}
    if("hr" in D){F.r=+D.hr;paint();if(F.r)await dpAllow();return}
    const q=read();if(F.fam&&q.p<2){$("hjM").textContent="Write how many people: 2 or more.";$("hjQ").focus();return}if(!q.c){$("hjM").textContent="Write how much it will cost.";$("hjC").focus();return}
    const Z=dpGet(),old=Z[k],o=old&&Z.t.find(t=>t.i===old.t),kind=o&&!(o.e&&o.e<td)?(o.r==="week"?2:1):0,g={...goal(),c:q.c,...(q.p>1?{p:q.p}:{}),cur:q.u,l:old?old.l:q.a?[[td,q.a]]:[],t:old?old.t:0};let gone=null;
    if(kind!==F.r){if(kind){gone={...o};Z.t=Z.t.filter(t=>t!==o)}g.t=0;
      if(F.r){const d=dpD(td),s=F.r===1?khDate(new Date(d.getFullYear(),d.getMonth()+1,1,12)):dpAdd(td,7);g.t=Z.n++;Z.t.push({i:g.t,n:"Save for "+K.n,k:"d",p:5,a:"",z:"",r:F.r===1?"month":"week",w:F.r===1?[]:[dpD(s).getDay()],s,e:hjAt(g)||"",x:[],r2:ntCfg().on&&ntOK()?0:-1,u:"",c:""})}}
    else if(o&&kind)o.e=hjAt(g)||"";
    Z[k]=g;dpSave(Z);audNote("✓ Saved.");if(location.hash===K.r)renderHajj();else location.replace(K.r);scrollTo(0,0);if(gone)dpCalTell(gone,gone.s>td?gone.s:td,"del")});paint();selWatch(v.querySelector(".hjsf"));refLinks(v)}
/* one amount: new, or entry i to change */
function hjAdd(i){const k=hjK(),G=dpGet()[k];if(!G)return;const r=G.l[i],F={out:!!r&&r[1]<0},el=csOpen(r?"Change this amount":"I saved some",`<div class="dp2"><button type="button" data-ho="0">I put aside</button><button type="button" data-ho="1">I took out</button></div>
   <label class="dpfl">How much? (${escH(G.cur)})<input type="text" id="hjN" inputmode="numeric" maxlength="20" autocomplete="off" value="${r?Math.abs(r[1]).toLocaleString(G.cur==="₹"?"en-IN":undefined):""}"></label>
   <label class="csr"><span>Day</span><input type="date" id="hjD" value="${r?r[0]:hjDay()}" max="${hjDay()}"></label><p class="small khbad" id="hjE" role="alert"></p>
   <div class="dpsv"><button type="button" class="play" data-hok>Save</button>${r?`<button type="button" data-hdel>🗑 Delete</button>`:""}</div>`);el.classList.add("ask","dpsh");
  const paint=()=>pressed(el.querySelectorAll("[data-ho]"),b=>(b.dataset.ho==="1")===F.out);paint();if(!r)setTimeout(()=>{const n=$("hjN");if(n)n.focus()},60);
  el.addEventListener("click",e=>{const b=e.target.closest("[data-ho],[data-hok],[data-hdel]");if(!b)return;if("ho" in b.dataset){F.out=b.dataset.ho==="1";paint();return}
    const X=dpGet(),l=X[k].l;if("hdel" in b.dataset)l.splice(i,1);else{const n=hjNum($("hjN").value),d=$("hjD").value;if(!n){$("hjE").textContent="Write the amount.";$("hjN").focus();return}if(!d||d>hjDay()){$("hjE").textContent="Choose today or an earlier day.";return}
      const rest=l.reduce((a,q,j)=>a+(j===i?0:q[1]),0);if(F.out&&n>rest){$("hjE").textContent="That is more than you have saved.";return}
      if(r)l[i]=[d,F.out?-n:n];else l.push([d,F.out?-n:n])}
    dpSave(X);el.remove();renderHajj();audNote("hdel" in b.dataset?"Deleted.":"✓ Saved.")})}
document.addEventListener("click",e=>{if(!/^#planner-(hajj|umrah)/.test(location.hash))return;const b=e.target.closest&&e.target.closest("[data-hj],[data-hje]");if(!b)return;if(b.dataset.hje){hjAdd(+b.dataset.hje);return}const k=b.dataset.hj;
  if(k==="add")hjAdd(-1);else if(k==="zk"){if(dpZkAll(dpGet()).length)dpZkList();else dpZkForm()}
  else if(k==="ev"){const d=$("hjEv");d.open=true;d.scrollIntoView({block:"start",behavior:"smooth"})}
  else if(k==="del")colAsk("Delete this goal?","The goal and the list of what you put aside are removed from this phone. Your money is not touched.","Delete",()=>{const X=dpGet(),g=X[hjK()],t=g&&X.t.find(t=>t.i===g.t);if(t)X.t=X.t.filter(q=>q!==t);X[hjK()]=null;dpSave(X);location.hash="#planner";if(t&&dpInCal(t.c))dpCalTell(t,dpToday(),"del")})});
