/* 🪙 Zakat dates of the planner (owner, 2026-12-26: “zakat day cannot be just one”). Each kind of wealth has its own Hijri year, so each is a task of its own:
   zk = its kind (DP_ZK), s = the day the year began (that day itself is in x, so the first due day is one Hijri year later), r = hyear (a harvest: once, on its day),
   zi = names of new money paid early together with this one. Rulings: the Salafi answers named below; sheets: dpZkList (all), dpZkForm (add / change). */
const DP_ZK={
 sav:{l:"Savings, salary",n:"Zakāh: savings",q:"The day it reached the niṣāb, or the day you last paid",h:()=>`Cash, bank money, silver. The year begins when it reaches the niṣāb (${DP_IQ(26716)}); for cash this app goes by the niṣāb of silver. The salary you have saved is paid on this date too, with the rest (Shaykh Dil Muhammad Salafi, Zakāt ke Masāʾil part 3 (24:11–24:38)).`},
 new:{l:"Inheritance, gift",n:"Zakāh: inheritance",q:"The day you received it",h:()=>`New money that did not come from your old money has a year of its own, from the day you received it. Paying it early, together with your savings, is allowed (${DP_IQ(93414)}).`},
 gold:{l:"Gold",n:"Zakāh: gold",q:"The day it reached the niṣāb, or the day you last paid",h:()=>`The year begins when it reaches the niṣāb (${DP_IQ(26716)}).`},
 trade:{l:"Trade goods",n:"Zakāh: trade goods",q:"The day you got the money you bought them with, or the day you last paid",h:()=>`The goods carry on the year of the money they were bought with; buying them does not start a new one (${DP_IQ(32715)}).`},
 live:{l:"Animals",n:"Zakāh: animals",q:"The day you had enough of them, or the day you last paid",h:()=>"Camels, cattle, sheep and goats that graze. A lunar year must pass (scholars’ ruling)."},
 crop:{l:"Harvest",n:"Zakāh: harvest",q:"The day of the harvest",h:()=>"No year is needed: “Give its due on the day of its harvest” (al-Anʿām 6:141)."}};
/* due on the same Hijri day of every following year: the first one, and the next one from today on. Null = this browser has no Hijri calendar */
function dpZkDue(t){if(t.zk==="crop")return {first:t.s,next:t.s};const H=hjOf(dpD(t.s));if(!H.y)return null;const at=y=>{const g=hjToG(y,H.m,H.d)||hjToG(y,H.m,H.d-1);return g&&khDate(g)},td=dpToday(),first=at(H.y+1);
  let next=first,y=H.y+1;while(next&&next<td)next=at(++y);return first&&next?{first,next}:null}
const dpZkAll=X=>X.t.filter(t=>t.zk&&(!t.e||t.e>=dpToday())&&(t.r!=="once"||t.s>=dpToday()||!(X.d[t.s]||{})[t.i]));
const dpZkSay=ds=>{const H=hjOf(dpD(ds));return `${H.y?`${H.d} ${HJ_MON[H.m-1]} ${H.y} · `:""}${dpSay(ds,{weekday:"short",day:"numeric",month:"short",year:"numeric"})}`};
const DP_ZE=()=>`<details class="panel dpev"><summary><b>Why more than one date:</b> the evidence</summary><ul class="small">
  <li><b>A year must pass:</b> no zakāh is due on money one acquires until a year has passed over it (at-Tirmidhī 631; Ibn Mājah 1792). Scholars differ on both: ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī. As the words of Ibn ʿUmar himself its isnād is ṣaḥīḥ per both (at-Tirmidhī 632).</li>
  <li><b>Paying early:</b> al-ʿAbbās asked to pay before it was due, and the Prophet ﷺ allowed him (at-Tirmidhī 678; Abū Dāwūd 1624). Scholars differ: ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī.</li>
  <li><b>Inheritance, gifts:</b> a year of their own; or all together on one date, which is easier and avoids mistakes (${DP_IQ(93414)}, ${DP_IQ(26716)}).</li>
  <li><b>Salary you save:</b> everything on one date, together with your other money (Shaykh Dil Muhammad Salafi, Zakāt ke Masāʾil part 3 (24:11–24:38); the Standing Committee 9/280, in ${DP_IQ(26113)}). Whoever wants can also count a year for each month’s savings.</li>
  <li><b>Your needs:</b> what you have spent before the date is not counted. What is still there after the year is counted, even if you keep it for a house or a wedding (Ibn ʿUthaymīn and the Standing Committee 9/269, in ${DP_IQ(41805)}).</li>
  <li><b>If it falls below the niṣāb during the year:</b> no zakāh is due for that year, and a new year begins on the day it reaches the niṣāb again (an-Nawawī and al-Buhūtī, in ${DP_IQ(99381)}; ${DP_IQ(88168)}).</li>
  <li><b>Profit</b> from your old money has no year of its own: it is paid together with that money (${DP_IQ(93414)}).</li></ul></details>`;
function dpZkList(){const X=dpGet(),td=dpToday(),L=dpZkAll(X).map(t=>({t,d:dpZkDue(t)})).filter(o=>o.d).sort((a,b)=>a.d.next<b.d.next?-1:1);
  const el=csOpen("Zakat dates",`<p style="margin:0 0 10px">Each kind of wealth can have its own date.</p>
   ${L.map(({t,d})=>{const n=dpDayNo(dpD(d.next))-dpDayNo(dpD(td));return `<div class="dplf dpzk"><b>${escH(t.n)}</b><small>${dpZkSay(d.next)}</small><small>${n<0?"Not marked as paid yet":n===0?"<b>Today</b>":n===1?"Tomorrow":"In "+n+" days"}${t.r2>=0?" · 🔔":""}</small>
    ${t.zi.map((z,i)=>`<p class="dpzi"><span>＋ ${escH(z)} <small>(paid early with it)</small></span><button type="button" class="dpr" data-zi="${t.i}/${i}" aria-label="Remove ${escH(z)}">✕</button></p>`).join("")}
    <div class="dp3"><button type="button" data-ze="${t.i}">✎ Change</button><button type="button" data-zc="${t.i}">📅 Calendar</button><button type="button" data-zd="${t.i}">🗑 Delete</button></div></div>`}).join("")}
   <button type="button" class="play khline" data-za>＋ Add a date</button>
   <a class="khline dpzl" href="#zakat" data-csx>🪙 How much? Zakat calculator</a>${DP_ZE()}`);el.classList.add("dpsh");el.querySelectorAll(".dpev").forEach(refLinks);
  el.addEventListener("click",e=>{const b=e.target.closest("[data-za],[data-ze],[data-zc],[data-zd],[data-zi]");if(!b)return;const D=b.dataset,Y=dpGet(),q=Y.t.find(t=>t.i===+(D.ze||D.zc||D.zd||(D.zi||"").split("/")[0]));
    if("za" in D)dpZkForm();else if(!q)return;else if(D.ze)dpZkForm(q);else if(D.zc)dpCal(q,dpZkDue(q).next);else if(D.zd)dpZkDel(q);
    else{q.zi.splice(+D.zi.split("/")[1],1);dpSave(Y);dpZkList()}})}
function dpZkDel(t){colAsk("Delete this zakat date?",`<b>${escH(t.n)}</b> is removed.${t.zi.length?` So is the note about what is paid with it: ${escH(t.zi.join(", "))}.`:""}`,"Delete",()=>{const Y=dpGet(),d=dpZkDue(t);Y.t=Y.t.filter(x=>x.i!==t.i);dpSave(Y);dpDraw();if(d&&dpInCal(t.c))dpCalTell(t,d.next,"del");else dpZkList()})}
function dpZkForm(o){const X=dpGet(),td=dpToday(),F={i:0,zk:X.t.some(t=>t.zk==="sav")?"new":"sav",n:"",s:td,r2:ntCfg().on&&ntOK()?0:-1,early:false,...o},own=()=>F.n&&!Object.values(DP_ZK).some(k=>k.n===F.n);if(!F.n)F.n=DP_ZK[F.zk].n;
  const main=dpZkAll(X).filter(t=>t.zk==="sav"&&t.i!==F.i).map(t=>({t,d:dpZkDue(t)})).filter(m=>m.d).sort((a,b)=>a.d.next<b.d.next?-1:1)[0],el=csOpen(F.i?"Change zakat date":"New zakat date",`<div id="zkF"></div>`);el.classList.add("dpsh","ask");
  const draw=()=>{const K=DP_ZK[F.zk],crop=F.zk==="crop",bad=!F.s||!crop&&F.s>td,d=bad?null:dpZkDue(F),can=F.zk==="new"&&!F.i&&main&&!bad;if(!can)F.early=false;
    $("zkF").innerHTML=`<div class="dpfl">What is it?</div><div class="dp2 dpzt">${Object.entries(DP_ZK).map(([k,v])=>`<button type="button" data-zk="${k}" aria-pressed="${k===F.zk}">${v.l}</button>`).join("")}</div>
     <p class="small dpzh">${K.h()}</p>
     <label class="dpfl">Name<input type="text" id="zkN" maxlength="120" value="${escH(F.n)}" autocomplete="off"></label>
     <label class="dpfl">${K.q}<input type="date" id="zkS" value="${F.s}"${crop?"":` max="${td}"`}></label>
     ${can?`<div class="dpfl">When do you want to pay it?</div><div class="dp2 dpze"><button type="button" data-ear="" aria-pressed="${!F.early}"><b>Its own date</b><small>${d?dpZkSay(d.first):""}</small></button><button type="button" data-ear="1" aria-pressed="${F.early}"><b>Early, with “${escH(main.t.n)}”</b><small>${dpZkSay(main.d.next)}</small></button></div>`:""}
     <div class="dpnote"><span>${bad?"Choose a day that is not in the future.":!d?"This browser cannot work out Hijri dates.":F.early?`Paid with “${escH(main.t.n)}” on <b>${dpZkSay(main.d.next)}</b>, and from then on it is one date.`:crop?`Due on <b>${dpZkSay(d.first)}</b>. Add each harvest on its own.`:d.first<td?`It was due on <b>${dpZkSay(d.first)}</b>. If you have not paid it, it is still owed, for every missed year (Shaykh Dil Muhammad Salafi, Zakāt ke Masāʾil part 1 (14:32)). The next one: <b>${dpZkSay(d.next)}</b>.`:`Due on <b>${dpZkSay(d.first)}</b>, then every Hijri year.`}</span></div>
     ${F.early?"":`<label class="csr"><span>🔔 Remind me on that day</span><input type="checkbox" id="zkR"${F.r2>=0?" checked":""}></label>`}
     ${crop?"":`<p class="small">Did it fall below the niṣāb during the year? Then the year begins again: put the day it reached the niṣāb again (${DP_IQ(99381)}).</p>`}
     <p class="small">Hijri dates are worked out in advance: match them to your local sighting.</p>
     <p class="small khbad" id="zkM" role="alert"></p><div class="dpsv"><button type="button" class="play" data-zsave${bad||!d?" disabled":""}>Save</button></div>`;refLinks($("zkF"))};
  el.addEventListener("input",e=>{if(e.target.id==="zkN")F.n=e.target.value});
  el.addEventListener("change",async e=>{const g=e.target;if(g.id==="zkS"){F.s=g.value;draw()}else if(g.id==="zkR"){F.r2=g.checked?0:-1;if(g.checked&&!await dpAllow()){F.r2=-1;draw()}}});
  el.addEventListener("click",e=>{const b=e.target.closest("[data-zk],[data-ear],[data-zsave]");if(!b)return;const D=b.dataset;if(D.zk){const o=own();F.zk=D.zk;if(!o)F.n=DP_ZK[F.zk].n;draw();return}if("ear" in D){F.early=!!D.ear;draw();return}
    F.n=F.n.trim();if(!F.n){$("zkM").textContent="Give it a name.";$("zkN").focus();return}
    const Y=dpGet();if(F.early){const m=Y.t.find(t=>t.i===main.t.i);if(m&&m.zi.length<20)m.zi.push(F.n);dpSave(Y);dpDraw();dpZkList();return}
    const crop=F.zk==="crop",was=Y.t.find(t=>t.i===F.i),t={i:F.i||Y.n++,n:F.n,k:"d",p:was?was.p:3,a:"",z:"",r:crop?"once":"hyear",w:[],s:F.s,e:"",x:crop?[]:[F.s],r2:F.r2,u:"",c:was?was.c:"",zk:F.zk,zi:was?was.zi:[]};
    if(was)Y.t[Y.t.indexOf(was)]=t;else Y.t.push(t);dpSave(Y);dpDraw();if(was&&dpInCal(was.c)&&(was.s!==t.s||was.n!==t.n))dpCalTell(was,dpZkDue(was).next,"edit");else dpZkList()});draw()}
function dpDayNo(d){return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)}
