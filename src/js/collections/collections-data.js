/* a collection = { id, name, items:[ leaf | group ], s:[whole surahs] }. leaf = {u, s, a?, e?, r}: r = times to play it; a alone = a single āyah, a and e = the āyāt a…e of the surah; neither = the whole surah.
   group = {u, g:1, name, r, items:[leaf…]}: plays its items in order, the whole group r times (groups do not nest).
   Items are in the user's order. c.s is derived from the leaves (whole-surah ones) so the surah-list filter and older app versions keep working. */
const colUid=()=>Math.random().toString(36).slice(2,9);
function colR(v){return Math.min(99,Math.max(1,Math.round(+v)||1))}
function colLeaves(c){return c.items.flatMap(x=>x.g?x.items:[x])}
function colFind(c,u){for(let i=0;i<c.items.length;i++){const x=c.items[i];if(x.u===u)return{it:x,arr:c.items,i,g:null};
  if(x.g)for(let k=0;k<x.items.length;k++)if(x.items[k].u===u)return{it:x.items[k],arr:x.items,i:k,g:x}}return null}
function colPlan(c){const out=[];c.items.forEach(x=>{if(x.g){for(let k=1;k<=x.r;k++)x.items.forEach(y=>out.push({...y,gu:x.u,gk:k,gr:x.r,gn:x.name}))}else out.push({...x})});return out}
function colSync(c){if(!Array.isArray(c.items))c.items=(c.s||[]).map(s=>({s,r:1}));
  const okLeaf=x=>x&&x.s>=1&&x.s<=114,leaf=x=>{if(!x.u)x.u=colUid();x.r=colR(x.r);const n=SURAHS[x.s-1][4];if(!x.a)delete x.a;else x.a=Math.min(n,Math.max(1,Math.round(+x.a)||1));if(x.e&&x.a&&Math.round(+x.e)>x.a&&Math.round(+x.e)<=n)x.e=Math.round(+x.e);else delete x.e;return x};
  c.items=c.items.filter(x=>x&&(x.g||okLeaf(x))).map(x=>{if(!x.g)return leaf(x);
    if(!x.u)x.u=colUid();x.g=1;x.name=String(x.name||"Group").slice(0,40);x.r=colR(x.r);x.items=(Array.isArray(x.items)?x.items:[]).filter(okLeaf).map(leaf);return x});
  c.s=[...new Set(colLeaves(c).filter(x=>!x.a).map(x=>x.s))].sort((a,b)=>a-b)}
COLS.forEach(colSync);
function saveCols(){COLS.forEach(colSync);try{localStorage.setItem("collections",JSON.stringify(COLS))}catch(e){}}
const colHasSurah=(c,n)=>colLeaves(c).some(x=>x.s===n&&!x.a),colHasAyah=(c,s,a)=>colLeaves(c).some(x=>x.s===s&&x.a===a&&!x.e);
function colAddSurah(c,n){if(!colHasSurah(c,n))c.items.push({u:colUid(),s:n,r:1})}
function colDelSurah(c,n){const k=x=>!(x.s===n&&!x.a);c.items=c.items.filter(x=>x.g||k(x));c.items.forEach(x=>{if(x.g)x.items=x.items.filter(k)})}
function colAddAyah(c,s,a){if(!colHasAyah(c,s,a))c.items.push({u:colUid(),s,a,r:1})}
function colDelAyah(c,s,a){const k=x=>!(x.s===s&&x.a===a&&!x.e);c.items=c.items.filter(x=>x.g||k(x));c.items.forEach(x=>{if(x.g)x.items=x.items.filter(k)})}
function isBM(s,a){return BMS.some(b=>b.s===s&&b.a===a)}
function getNote(s,a){const b=BMS.find(b=>b.s===s&&b.a===a);return b&&b.n||""}
function setNote(s,a,txt){txt=String(txt||"").trim();let b=BMS.find(b=>b.s===s&&b.a===a);if(!b){if(!txt)return;b={s,a,t:Date.now()};BMS.push(b)}if(txt)b.n=txt;else delete b.n;saveBM()}
function toggleBM(s,a){if(isBM(s,a))BMS=BMS.filter(b=>!(b.s===s&&b.a===a));else BMS.push({s,a,t:Date.now()});saveBM()}
function sectionsOf(n){const c=SURAHS[n-1][4],out=[];let st=1;for(let a=1;a<=c;a++){if(QM.rukuEnd.includes(gid(n,a))||a===c){out.push([st,a]);st=a+1}}return out}
function secOf(i){const ss=sectionsOf(SUR);return Math.max(0,ss.findIndex(([a,b])=>i+1>=a&&i+1<=b))}
function updSecbar(){const ss=sectionsOf(SUR);
  $("secbar").classList.remove("hide2");$("secbar").classList.toggle("solo",ss.length<2);$("secSel").style.display=ss.length<2?"none":"";
  $("secSel").innerHTML=ss.map(([a,b],k)=>`<option value="${k}">Section ${k+1} · āyāt ${a}–${b}${(t=>t?" · "+t:"")(sectionLabel(a))}</option>`).join("");
  $("secSel").value=String(secOf(cur));$("goN").max=AY.length}
function sectionLabel(a){const g=gid(SUR,a);if(QM.juz.includes(g))return "Juz "+juzOf(g)+" starts";const ri=QM.rub.indexOf(g);return ri>=0?"۞ Ḥizb "+Math.ceil((ri+1)/4):""}
function escH(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function show(i){
  bismCancel();cur=i;const a=AY[i];{const t=$("tfsCard");if(t)t.innerHTML=tfHTML(i)}
  $("num").textContent=i+1;const sg=SEGS[SUR]&&SEGS[SUR][i],MK=ayahMarks(SUR,i+1,sg?sg.map(x=>x[0]).join(""):a.ar);
  $("ar").classList.toggle("ipk",SCRIPT==="ipk");$("bism").classList.toggle("ipk",SCRIPT==="ipk");
  if(SCRIPT==="ipk"&&IPK[SUR])$("ar").innerHTML=segHTML(IPK[SUR][i]);else $("ar").innerHTML=(MK.rub?"۞ ":"")+(sg?segHTML(sg):escH(a.ar))+(MK.sajda?" ۩":"")+" ﴿"+toAr(i+1)+"﴾"+(MK.ruku?`<span class="ruku" title="End of a rukūʿ">ع</span>`:"");
  $("mkTop").innerHTML=MK.top.map(t=>`<span>${t}</span>`).join("");$("mkEnd").innerHTML=MK.end.map(t=>`<span>${t}</span>`).join("");$("tr").innerHTML=fmt(a.tr);$("tz").innerHTML=TZON&&TZ[SUR]&&TZ[SUR][i]?`<b>Tanzil</b>${escH(TZ[SUR][i])}`:"";{const [t,src]=trText(i);$("en").textContent=t;$("en").classList.toggle("ur",LANG==="ur");$("trSrc").textContent=src}
  $("bism").textContent=(i===0&&SUR!==1&&SUR!==9)?(SCRIPT==="ipk"?IPK_BISM:BISM):"";
  const LG={m:"Madd 2 counts",M:"Madd 4–5 (munfaṣil/muttaṣil)",a:"Madd at stop 2/4/6",L:"Madd lāzim 6",g:"Ghunnah / ikhfāʾ",q:"Qalqalah",d:"Idghām / merged",i:"Iqlāb",x:"Silent (not pronounced)",h:"Heavy (tafkhīm)",z:"Clear (iẓhār)",w:"Pause mark (see notes)"};
  const used=new Set((COLOURS?[...a.tr.matchAll(/\{(\w):/g)].map(x=>x[1]):[]).concat(COLOURS?((SCRIPT==="ipk"&&IPK[SUR]?IPK[SUR][i]:sg)||[]).map(x=>x[1]).filter(Boolean):[]));$("legend").innerHTML=Object.keys(LG).filter(k=>used.has(k)).map(k=>`<span class="t-${k}">${LG[k]}</span>`).join("");
  const mkN=ayahMarks(SUR,i+1,SCRIPT==="ipk"?"":(SEGS[SUR]&&SEGS[SUR][i]||[]).map(x=>x[0]).join("")).notes;
  $("notes").innerHTML=a.n.concat(mkN,SCRIPT==="ipk"&&IPK[SUR]?ipkNotes(ipkText(SUR,i)):[]).map(x=>`<li>${x}</li>`).join('');
  $("res").style.display="none";nav();
  const au=$("au");au.pause();au.removeAttribute("src");setPlay(false);try{rdClear()}catch(e){}$("audioMsg").textContent="";try{stopTr()}catch(e){}
  store.set(curKey(),i);
  try{const on=isBM(SUR,i+1);$("bmB").textContent=on?"★ Bookmarked":"☆ Bookmark";$("bmB").setAttribute("aria-pressed",on);delete $("bmB").dataset.sure;updSecbar()}catch(e){}
  try{const nt=getNote(SUR,i+1);$("noteShow").textContent=nt?"📝 "+nt:"";$("noteShow").classList.toggle("hide",!nt);$("noteB").textContent=nt?"📝 Edit note":"📝 Note";$("notePanel").classList.add("hide")}catch(e){}
  try{updPN()}catch(e){}
  try{const ff=$("fullFrom");if(ff){ff.max=AY.length;ff.value=i+1}}catch(e){}
}
const toAr=n=>String(n).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]);
$("nav").addEventListener("click",e=>{const b=e.target.closest("button");if(b)show(+b.dataset.i)});
addEventListener("keydown",e=>{if(e.target.tagName==="TEXTAREA")return;if(e.key==="ArrowRight"&&cur<AY.length-1)show(cur+1);if(e.key==="ArrowLeft"&&cur>0)show(cur-1)});

