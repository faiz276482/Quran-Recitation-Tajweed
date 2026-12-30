/* 🗓️ Planner, the Year tab (owner, 2026-12-31; drawn first on the design canvas: “14. Deen & Duniya: the year”). Coming up = the great days of the Hijri year, zakat dates and tasks; Goals; the twelve months.
   An English year, like the Month tab, with the Hijri month that begins in each. Hijri dates are worked out in advance, so the page says “about”. */
/* the days every year has: [Hijri month, day, emoji, name, link ("" = opens that day)] */
const DP_YD=[[9,1,"🌙","Ramaḍān begins","#ramadan-calendar"],[10,1,"🎉","ʿĪd al-Fiṭr","#dua-s-ramguide"],[12,8,"🕋","The days of Ḥajj begin","#dua-s-hajjguide"],[12,9,"⛰️","Day of ʿArafah",""],[12,10,"🐑","ʿĪd al-Aḍḥā","#dua-s-ramguide"],[1,10,"🌊","ʿĀshūrāʾ",""]];
const dpYNow=()=>{const [y,m]=dpToday().split("-").map(Number);return m===12?y+1:y};   /* in December the coming year is the useful one */
const dpIn=ds=>{const n=khNum(ds)-khNum(dpToday());return n===0?"today":n===1?"tomorrow":"in "+n+" days"};
/* what stands on the days from a to b: [{ds, e, t, s, h: link, at: attributes}]. Tasks: yearly ones, and single ones more than a week ahead (nearer ones are on the Day page) */
function dpYEv(X,a,b){const L=X.t.filter(t=>["year","hyear"].includes(t.r)||t.r==="once"),far=dpAdd(dpToday(),7),out=[];
  for(let ds=a;ds<=b;ds=dpAdd(ds,1)){const d=dpD(ds),H=hjOf(d),say=dpSay(ds,{weekday:"short",day:"numeric",month:"long"});
    for(const [m,n,e,t,h] of DP_YD)if(H.m===m&&H.d===n)out.push({ds,e,t,s:"About "+say,h,at:h?"":`data-dpg="${ds}"`});
    for(const t of L)if(dpOn(t,ds,d,H)&&!(X.d[ds]||{})[t.i]&&(t.r!=="once"||ds>=far||t.zk))out.push(t.zk?{ds,e:"🪙",t:t.n,s:`${H.y?H.d+" "+HJ_MON[H.m-1]+" · ":""}${say}`,at:'data-dpq="zakat"'}:{ds,e:"📝",t:t.n,s:(t.r==="once"?"":"Your yearly task · ")+say,at:`data-dpg="${ds}"`})}
  return out}
function dpYearHTML(){const X=dpGet(),td=dpToday(),now=dpYNow(),y=DP.yr=DP.yr||now,a=y+"-01-01",b=y+"-12-31",E=dpYEv(X,a,b),up=y===now?dpYEv(X,td,dpAdd(td,364)):y>now?E:[],max=DP.all?up.length:6,
    c=dpD(a),H0=hjOf(c),H1=hjOf(dpD(b)),K=khOn(),V=Object.keys(rvGet().p).length,ow=Object.values(owGet().f).reduce((s,n)=>s+n,0);
  const row=o=>{const r=lkRow({h:o.h,e:o.e,t:o.t,s:o.s,at:(o.at||"")});return r.replace(/<\/(a|button)>$/,`<em class="dpin">${dpIn(o.ds)}</em></$1>`)};
  const cells=Array.from({length:12},(_,i)=>{const M=`${y}-${String(i+1).padStart(2,"0")}`,n=new Date(y,i+1,0).getDate();let h="";for(let q=1;q<=n&&!h;q++){const H=hjOf(dpD(M+"-"+String(q).padStart(2,"0")));if(H.d===1)h=HJ_MON[H.m-1].replace("al-Awwal","I").replace("ath-Thānī","II").replace("al-Ūlā","I").replace("al-Ākhirah","II")+" "+q}
    const on=E.filter(o=>o.ds.startsWith(M)),em=[...new Set(on.map(o=>o.e))].slice(0,3).join(""),nm=new Date(y,i,1).toLocaleDateString([],{month:"long"});
    return `<button type="button" class="dpym" data-dpym="${M}"${td.startsWith(M)?' aria-current="date"':""} aria-label="${escH(nm)}${h?", "+h:""}${on.length?": "+escH(on.map(o=>o.t).join(", ")):""}"><b>${escH(nm)}</b><small>${h}</small><span aria-hidden="true">${em}</span></button>`}).join("");
  return `<div class="dpnav"><button type="button" class="lkic dpr dpbk" data-dpy="-1" aria-label="Previous year"></button><div><b>${y}</b>${H0.y?`<small>${HJ_MON[H0.m-1]} ${H0.y===H1.y?"":H0.y+" "}to ${HJ_MON[H1.m-1]} ${H1.y} AH</small>`:""}</div><button type="button" class="lkic dpr dpfw" data-dpy="1" aria-label="Next year"></button></div></div>
   ${up.length?`<p class="lklab">${y===now?"Coming up":"In "+y}</p><div class="lkbox dpyl">${up.slice(0,max).map(row).join("")}</div>${up.length>max?`<button type="button" class="khline" data-dpya>Show all ${up.length}</button>`:""}<p class="small">Hijri dates are worked out in advance. Match them to your local sighting in the <a class="seclink" href="#hijri">Hijri calendar</a>.</p>`:""}
   <p class="lklab">Goals</p><div class="lkbox">${hjRow(X)}${hjRow(X,"um")}${lkRow({h:"#khatm",e:"📖",t:"Khatm plan",s:K?`Page ${Math.floor(khPg(K.g))} of 604`:"No plan yet"})}${lkRow({h:"#hifz-plan",e:"🧠",t:"Hifz revision",s:V?`${V} part${V===1?"":"s"} in your plan`:"No plan yet"})}${ow?lkRow({h:"#ramadan-calendar",e:"🌙",t:"Fasts to make up",s:ow+" left"}):""}${dpWkRow()}</div>
   <p class="lklab">The months</p><div class="lkbox dpyg">${cells}</div><p class="small">Small: the Hijri month that begins, and its day. Tap a month to open it.</p>
   <button type="button" class="play khline" data-dpyn>＋ Add something for the year</button>`}
document.addEventListener("click",e=>{const q=s=>e.target.closest&&e.target.closest(s);let b;if(!$("dpBody"))return;
  if(b=q("[data-dpy]")){DP.yr+=+b.dataset.dpy;DP.all=0;dpDraw()}else if(q("[data-dpya]")){DP.all=1;dpDraw()}
  else if(b=q("[data-dpym]")){DP.mon=b.dataset.dpym;DP.tab="month";dpDraw();scrollTo(0,0)}
  else if(q("[data-dpyn]"))dpForm({r:"year",s:dpToday()})});
