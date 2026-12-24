/* EXPERIMENTAL full-surah view — delete this block (and the marked HTML above) to revert */
const FLG={m:"Madd 2 counts",M:"Madd 4–5 (munfaṣil/muttaṣil)",a:"Madd at stop 2/4/6",L:"Madd lāzim 6",g:"Ghunnah / ikhfāʾ",q:"Qalqalah",d:"Idghām / merged",i:"Iqlāb",x:"Silent (not pronounced)",h:"Heavy (tafkhīm)",z:"Clear (iẓhār)"};
let view=store.get("view")||"ayah",fullIdx=-1,fullOn=false;
const HZ={on:false,rec:false,busy:false,ay:0,w:0,st:{},chunks:[],len:0,cut:0,lastSent:0,ctx:null,proc:null,stream:null,timer:null,ok:0,bad:0,miss:0,rate:16000};
/* the coloured pieces of āyah i in the script in use; its marks (sajda, rubʿ…) need the Madani text; its notes */
function segsOf(i){return (SCRIPT==="ipk"&&IPK[SUR]?IPK[SUR][i]:SEGS[SUR]&&SEGS[SUR][i])||[]}
function noteHTML(i){return AY[i].n.concat(ayahMarks(SUR,i+1,SCRIPT==="ipk"?"":(SEGS[SUR]&&SEGS[SUR][i]||[]).map(x=>x[0]).join("")).notes,SCRIPT==="ipk"&&IPK[SUR]?ipkNotes(ipkText(SUR,i)):[]).map(x=>`<li>${x}</li>`).join("")}
function arHTML(i){if(SCRIPT==="ipk"&&IPK[SUR])return segHTML(IPK[SUR][i]);const sg=SEGS[SUR]&&SEGS[SUR][i],MK=ayahMarks(SUR,i+1,sg?sg.map(x=>x[0]).join(""):AY[i].ar);return (MK.rub?"۞ ":"")+(sg?segHTML(sg):escH(AY[i].ar))+(MK.sajda?" ۩":"")+" ﴿"+toAr(i+1)+"﴾"+(MK.ruku?`<span class="ruku" title="End of a rukūʿ">ع</span>`:"")}
function renderFull(){$("fullList").classList.toggle("hifz",HZ.on);
  const notes=$("fullNotes").checked,tr=$("fullTr").checked,used=new Set();
  AY.forEach((a,i)=>{if(COLOURS)[...a.tr.matchAll(/\{(\w):/g)].forEach(x=>used.add(x[1]));if(COLOURS)segsOf(i).forEach(x=>x[1]&&used.add(x[1]))});
  $("fullLegend").innerHTML=Object.keys(FLG).filter(k=>used.has(k)).map(k=>`<span class="t-${k}">${FLG[k]}</span>`).join("");
  $("fullBism").textContent=(SUR!==1&&SUR!==9)?(SCRIPT==="ipk"?IPK_BISM:BISM):"";$("fullBism").classList.toggle("ipk",SCRIPT==="ipk");
  const SS=sectionsOf(SUR),R=fullRange();FULLSEC=R[2];try{$("secSel").value=String(R[2])}catch(e){}
  $("fullList").innerHTML=secNavHTML(R,SS)+AY.map((a,i)=>i<R[0]||i>R[1]?"":`${SS.length>1&&SS.some(([x])=>x===i+1)?`<h3 class="sech" id="sec-${SS.findIndex(([x])=>x===i+1)}">Section ${SS.findIndex(([x])=>x===i+1)+1} · āyāt ${SS.find(([x])=>x===i+1).join("–")}</h3>`:""}<article class="fa${i===fullIdx?" now":""}" id="fa${i}">
    <div style="display:flex;justify-content:space-between;align-items:center"><span class="num">${i+1}</span>${HZ.on?`<button class="bm" data-fa="hzfrom" data-i="${i}">🎙 Start from here</button>`:""}${best[i]!=null?`<span class="small">Best: ${best[i]}%</span>`:""}</div>
    ${(m=>m.top.length?`<p class="mk">${m.top.map(t=>`<span>${t}</span>`).join("")}</p>`:"")(ayahMarks(SUR,i+1,""))}${HZ.on?`<p class="ar hzar" dir="rtl">${hzHTML(i)}</p>${hzAyBar(i)}`:`<p class="ar${SCRIPT==="ipk"?" ipk":""}">${arHTML(i)}</p>`}${(m=>m.end.length?`<p class="mk">${m.end.map(t=>`<span>${t}</span>`).join("")}</p>`:"")(ayahMarks(SUR,i+1,""))}${tr?`<p class="tr">${fmt(a.tr)}</p>`:""}${TZON&&TZ[SUR]&&TZ[SUR][i]?`<p class="tz"><b>Tanzil</b>${escH(TZ[SUR][i])}</p>`:""}${(t=>`<p class="en${LANG==="ur"?" ur":""}">${escH(t[0])}</p>`)(trText(i))}${HZ.on?"":tfHTML(i)}
    <div class="acts"><button class="pri" data-fa="play" data-i="${i}">▶ Listen</button><button class="pri" data-fa="go" data-i="${i}">🎙 Practise</button><span class="acts2"><button data-fa="one" data-i="${i}" title="Single āyah" aria-label="Single āyah">🔎</button><button data-fa="bm" data-i="${i}" aria-pressed="${isBM(SUR,i+1)}" title="${isBM(SUR,i+1)?"Bookmarked":"Bookmark"}" aria-label="Bookmark">${isBM(SUR,i+1)?"★":"☆"}</button><button data-fa="note" data-i="${i}" title="${getNote(SUR,i+1)?"Edit note":"Note"}" aria-label="Note">📝</button><button data-fa="col" data-i="${i}" title="Add to a collection" aria-label="Add to a collection">📁</button><button data-fa="share" data-i="${i}" title="Share" aria-label="Share">📤</button><button data-fa="set" data-i="${i}" title="Settings" aria-label="Settings">⚙</button></span></div>${getNote(SUR,i+1)?`<p class="myNote">📝 ${escH(getNote(SUR,i+1))}</p>`:""}
    ${notes?`<ul class="notes">${noteHTML(i)}</ul>`:""}</article>`).join("")+secNavHTML(R,SS);
}
/* full-surah view shows one section (rukūʿ) at a time; FULLSEC=-1 means “the section of the current āyah” */
function fullRange(){const ss=sectionsOf(SUR);if(ss.length<2)return [0,AY.length-1,0];const k=FULLSEC>=0&&FULLSEC<ss.length?FULLSEC:secOf(fullIdx>=0?fullIdx:cur);return [ss[k][0]-1,ss[k][1]-1,k]}
function secNavHTML(R,SS){if(SS.length<2)return "";const k=R[2];return `<div class="secnav">${k>0?`<button data-sec="${k-1}">← Section ${k} · āyāt ${SS[k-1].join("–")}</button>`:"<span></span>"}${k<SS.length-1?`<button data-sec="${k+1}">Section ${k+2} · āyāt ${SS[k+1].join("–")} →</button>`:"<span></span>"}</div>`}
function fullEnsure(i){if(view!=="full"||i<0)return;const r=fullRange();if(i<r[0]||i>r[1]){FULLSEC=secOf(i);renderFull()}}
function fullGo(k){FULLSEC=k;renderFull();$("fullList").scrollIntoView({block:"start"})}
