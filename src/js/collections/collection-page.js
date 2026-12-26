/* ---- collection page: ordered items, repeat counts, play, drag to reorder ---- */
function colCur(){const cs=[...F].filter(f=>f.startsWith("c:"));return F.size===1&&cs.length===1?COLS.find(c=>"c:"+c.id===cs[0]):null}
function colCount(it){return it.e?it.e-it.a+1:it.a?1:SURAHS[it.s-1][4]}
function colStart(it){return it.a||1}
function colEnd(it){return it.e||(it.a?it.a:SURAHS[it.s-1][4])}
function colName(it){return it.e?`${SURAHS[it.s-1][1]} · āyāt ${it.a}–${it.e}`:it.a?`${SURAHS[it.s-1][1]} · āyah ${it.a}`:`${it.s}. ${SURAHS[it.s-1][1]}`}
/* above the list: play and add. Below it (colFootHTML): qari, new group, rename, share, delete. One item's own choices are behind its ⋯ (colItemSheet) */
function colHeadHTML(col){const on=CP.on&&CP.col===col.id;return `<div class="lkpair"><button type="button" class="lkgo" id="cpPlayB"${colPlan(col).length?"":" disabled"}>${cpBText(on)}</button><button type="button" class="lksec" id="csAddB">＋ Add</button></div><p class="small cpmsg" id="cpMsg"></p>`}
function cpBText(on){return on?"■ Stop":"▶ Play it all"}
function colQari(){const o=$("rec").selectedOptions[0];return o?o.textContent:""}
function colFootHTML(){return `<p class="small">Hold the dots and drag to change the order, or to put it in a group. The number is how often it plays in a row.</p>
  <div class="lkbox">${lkRow({e:"🎙️",t:"Qari",s:colQari(),at:'id="cpQari"'})}${lkRow({e:"📁",t:"New group",s:"Repeat a few sūrahs together",at:'id="cgNew"'})}${lkRow({e:"📝",t:"Rename",at:'id="colRenB"'})}${lkRow({e:"📤",t:"Share",s:"The list, as text",at:'id="colShB"'})}${lkRow({e:"🗑️",t:"Delete this collection",at:'id="colDel"'})}</div>`}
function colGrip(){return `<span class="cgrip" role="button" tabindex="0" aria-label="Drag to reorder (or use the up and down arrow keys)">${icn("grip")}</span>`}
function colTimes(it,nm){return `<span class="cr2"><button type="button" data-cr="-" aria-label="One time fewer">−</button><label><input type="number" min="1" max="99" inputmode="numeric" value="${it.r}" data-crin aria-label="Times to play">×</label><button type="button" data-cr="+" aria-label="One time more">＋</button><button type="button" class="cmo" data-cmo aria-label="More for ${escH(nm)}">${icn("more")}</button></span>`}
function colRowHTML(col,it){const now=CP.on&&CP.col===col.id&&CP.u===it.u;
  return `<li class="colrow${now?" now":""}" data-u="${it.u}"><div class="cr1">${colGrip()}<a class="cnm" href="#surah-${it.s}${it.a?"-"+it.a:""}"><b>${escH(colName(it))}</b><span>${it.e?`${colCount(it)} āyāt (range)`:it.a?`single āyah`:`${colCount(it)} āyāt`}</span></a>${colTimes(it,colName(it))}</div></li>`}
function colGroupHTML(col,g){const gnow=CP.on&&CP.col===col.id&&CP.items.some(x=>x.gu===g.u&&x.u===CP.u),n=g.items.length;
  return `<li class="colrow cgroup${gnow?" now":""}" data-u="${g.u}"><div class="cr1">${colGrip()}<span class="cnm"><b>📂 ${escH(g.name)}</b><span>${n} item${n===1?"":"s"}, played together</span></span>${colTimes(g,g.name)}</div>
   <ul class="cgul">${n?g.items.map(it=>colRowHTML(col,it)).join(""):`<li class="empty small">Empty group. Drag an item here, or tap ⋯ on one, then “Move”.</li>`}</ul></li>`}
/* ⋯ of one item or group */
function colItemSheet(c,u){const f=colFind(c,u);if(!f)return;const it=f.it,r=(k,e,t,s)=>lkRow({e,t,s,at:`data-ca="${k}"`});
  const el=csOpen(it.g?it.name:colName(it),`<div class="lkbox">${it.g?r("play","▶️","Play this group","And what comes after it")+r("name","📝","Name the group")+r("del","🗑️","Undo the group","Its items stay in the collection")
    :r("play","▶️","Play from here")+r("move","📁","Move into a group, or out of it")+lkRow({h:`#surah-${it.s}${it.a?"-"+it.a:""}`,e:"📖",t:"Open the sūrah"})+r("del","🗑️","Take it out of the collection")}</div>`);
  el.addEventListener("click",e=>{const b=e.target.closest("[data-ca],a");if(!b)return;const k=b.dataset.ca;el.remove();const g=colFind(c,u);if(!g||!k)return;
    if(k==="play")cpStart(c,u);else if(k==="move")colMoveSheet(c,u);else if(k==="name")colNameSheet("Name of the group",it.name,v=>{it.name=v;saveCols();colRefresh(c)});
    else if(it.g)colAsk("Remove the group?",`Remove the group <b>${escH(it.name)}</b>? Its ${it.items.length} item${it.items.length===1?"":"s"} stay in the collection.`,"Remove group",()=>{const g=colFind(c,u);if(!g)return;c.items.splice(g.i,1,...it.items);saveCols();if(CP.on&&CP.col===c.id&&CP.items.some(x=>x.gu===u))cpStop();colRefresh(c)});
    else colAsk("Remove from collection?",`Remove <b>${escH(colName(it))}</b> from “${escH(c.name)}”?`,"Remove",()=>{const g=colFind(c,u);if(!g)return;g.arr.splice(g.i,1);saveCols();if(CP.on&&CP.col===c.id&&CP.u===u)cpStop();colRefresh(c)})})}
function colNameSheet(title,v,fn){const el=csOpen(title,`<label class="lkfld">Name<input type="text" id="colRen" value="${escH(v)}" maxlength="40" autocomplete="off" enterkeyhint="done"></label><button type="button" class="lkgo lkfull" data-cok>Save</button>`),I=el.querySelector("#colRen"),ok=()=>{const x=I.value.trim();if(!x){I.focus();return}el.remove();fn(x)};
  el.classList.add("ask");el.querySelector("[data-cok]").onclick=ok;I.onkeydown=e=>{if(e.key==="Enter")ok()};setTimeout(()=>{I.focus();I.select()},50)}
/* the Quran page turns into the page of this collection: its name in the header, back = the list of sūrahs */
function colPage(col){$("home").classList.toggle("colpg",!!col);const H=$("home").querySelector(".lkhd"),n=col?colLeaves(col).length:0;H.querySelector("h1").textContent=col?col.name:"Quran";H.querySelector(".back").setAttribute("aria-label",col?"Back to Quran":"Back to Home");$("colFoot").innerHTML=col?colFootHTML():"";
  if(col){$("cnt").textContent="";$("qSub").textContent=`${n} item${n===1?"":"s"} · ${colPlan(col).reduce((t,it)=>t+colCount(it)*it.r,0)} āyāt in all`}}
$("home").querySelector(".lkhd .back").addEventListener("click",e=>{if(!$("home").classList.contains("colpg"))return;e.preventDefault();e.stopPropagation();F=new Set(["all"]);saveF();renderList();scrollTo(0,0)});
function renderColItems(col){colPage(col);
  $("list").innerHTML=col.items.length?col.items.map(it=>it.g?colGroupHTML(col,it):colRowHTML(col,it)).join(""):`<li class="empty">This collection is empty. Tap “＋ Add”, or 📁 on an āyah.</li>`}
/* confirm before anything is removed from a collection */
function colAsk(title,msg,okLabel,fn,{id,no="Cancel"}={}){const el=csOpen(title,`<p style="margin:0">${msg}</p><div class="row2"><button data-csx>${no}</button><button data-ok class="danger">${okLabel}</button></div>`,id);
  el.classList.add("ask","askq");el.querySelector("[data-ok]").addEventListener("click",()=>{el.remove();fn()})}
function colRefresh(c){if(!colCur())return;renderColItems(c);$("colHead").innerHTML=colHeadHTML(c)}
/* ⇄ Group: move an item into a group, out of it, or into a new group */
function colMoveSheet(c,u){const f=colFind(c,u);if(!f)return;const groups=c.items.filter(x=>x.g&&x!==f.g);
  const el=csOpen(`Move · ${colName(f.it)}`,`${f.g||groups.length?`<div class="lkbox">${f.g?lkRow({e:"⬆️",t:"Out of the group",at:'data-mv="-"'}):""}${groups.map(g=>lkRow({e:"📂",t:g.name,at:`data-mv="${g.u}"`})).join("")}</div>`:""}<button type="button" class="lkgo lkfull" id="mvNewB">＋ New group</button>`);
  const go=(k,name)=>{const cur=colFind(c,u);if(!cur)return;cur.arr.splice(cur.i,1);
    if(k==="+"){const g={u:colUid(),g:1,name:name.slice(0,40),r:1,items:[cur.it]};c.items.splice(cur.g?c.items.indexOf(cur.g)+1:Math.min(cur.i,c.items.length),0,g)}
    else if(k==="-"){c.items.splice(c.items.indexOf(cur.g)+1,0,cur.it)}
    else{const g=c.items.find(x=>x.u===k);if(g)g.items.push(cur.it);else cur.arr.splice(cur.i,0,cur.it)}
    el.remove();saveCols();colRefresh(c)};
  el.addEventListener("click",e=>{const mv=e.target.closest("[data-mv]");if(mv)go(mv.dataset.mv);else if(e.target.closest("#mvNewB"))colNameSheet("Name of the group","Group "+(c.items.filter(x=>x.g).length+1),v=>go("+",v))})}
/* ＋ Add: search a sūrah, tap it, then the whole of it, a part or one āyah (owner's drawing, 2026-12-26). The sheet stays open to add several */
function colAddSheet(c){const nz=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,"");let pick=0,msg="",q="";
  const el=csOpen(`Add to “${c.name}”`,`<div id="saBody"></div>`),body=el.querySelector("#saBody"),T=el.querySelector("h3"),$b=x=>body.querySelector(x);
  const list=()=>{const k=nz(q),rows=SURAHS.filter(s=>!k||nz(s[0]+" "+s[1]+" "+s[3]).includes(k)||String(s[0])===k);
    $b("#saList").innerHTML=rows.length?`<div class="lkbox">${rows.map(s=>`<button type="button" class="lkr lkn" data-sa="${s[0]}"><span class="lki">${s[0]}</span><span><b>${escH(s[1])}</b><small>${escH(s[3])} · ${s[4]} āyāt</small></span>${colHasSurah(c,s[0])?`<span class="lktag">✓ Added</span>`:`<span lang="ar" class="sa-ar">${escH(s[2])}</span>`}</button>`).join("")}</div>`:`<p class="small">No sūrah matches “${escH(q)}”.</p>`};
  const num=(id,l,n,ph)=>`<label class="lkfld">${l}<input type="number" id="${id}" min="1" max="${n}" inputmode="numeric" placeholder="${ph}"></label>`;
  const draw=()=>{el.querySelector(".csdone").hidden=!!pick;if(!pick){T.textContent=`Add to “${c.name}”`;body.innerHTML=`<input type="search" class="search" id="saQ" placeholder="Sūrah name, meaning or number" autocomplete="off" aria-label="Search a sūrah" value="${escH(q)}">${msg?`<p class="small" id="saMsg" role="status">${escH(msg)}</p>`:""}<div id="saList"></div>`;list();return}
    const s=SURAHS[pick-1],n=s[4];T.textContent=s[1];
    body.innerHTML=`<div class="lkbox">${lkRow({e:"📖",t:"The whole sūrah",s:n+" āyāt",at:'data-sg="all"'})}</div>
     <div class="lkbox sacard"><b>A part of it</b><div class="lkpair">${num("saFrom","From āyah",n,1)}${num("saTo","To āyah",n,n)}</div><button type="button" class="lkgo lkfull" data-sg="range">Add this part</button></div>
     <div class="lkbox sacard"><b>One āyah</b><div class="lkpair">${num("saOne","Āyah",n,"1 to "+n)}<button type="button" class="lksec" data-sg="one">Add it</button></div></div>
     <p class="small saErr" id="saErr" role="alert"></p><button type="button" class="bm" id="saBack">‹ Another sūrah</button>`};
  const add=mode=>{const s=SURAHS[pick-1],n=s[4],err=t=>{const E=$b("#saErr");E.textContent=t;E.scrollIntoView({block:"nearest"})},num=id=>{const v=$b(id).value.trim();return /^\d+$/.test(v)?+v:NaN};let it,what;
    if(mode==="all"){if(colHasSurah(c,pick)){err("The whole sūrah is already in this collection.");return}it={u:colUid(),s:pick,r:1};what=s[1]}
    else if(mode==="one"){const a=num("#saOne");if(!(a>=1&&a<=n)){err(`Enter an āyah number from 1 to ${n}.`);return}
      if(colHasAyah(c,pick,a)){err(`${s[1]} ${a} is already in this collection.`);return}it={u:colUid(),s:pick,a,r:1};what=`${s[1]} ${a}`}
    else{const a=num("#saFrom"),e=num("#saTo");if(!(a>=1&&a<=n&&e>=1&&e<=n)){err(`Enter both numbers, from 1 to ${n}.`);return}
      if(e<a){err("The last āyah must not be before the first.");return}
      it=e===a?{u:colUid(),s:pick,a,r:1}:{u:colUid(),s:pick,a,e,r:1};what=e===a?`${s[1]} ${a}`:`${s[1]} ${a}–${e}`}
    c.items.push(it);saveCols();colRefresh(c);msg=`✓ Added ${what}`;pick=0;draw()};
  el.addEventListener("input",e=>{if(e.target.id==="saQ"){q=e.target.value;list()}});
  el.addEventListener("click",e=>{const r=e.target.closest("[data-sa]"),g=e.target.closest("[data-sg]");
    if(r){pick=+r.dataset.sa;msg="";draw();return}if(g){add(g.dataset.sg);return}
    if(e.target.closest("#saBack")){pick=0;draw()}});
  el.addEventListener("keydown",e=>{if(e.key==="Enter"&&pick&&e.target.matches("input"))add(e.target.id==="saOne"?"one":"range")});
  draw()}
document.addEventListener("click",e=>{if(!e.target.closest("#csAddB"))return;const c=colCur();if(c)colAddSheet(c)});
document.addEventListener("click",e=>{if(!e.target.closest("#cgNew"))return;const c=colCur();if(!c)return;
  const g={u:colUid(),g:1,name:"Group "+(c.items.filter(x=>x.g).length+1),r:1,items:[]};c.items.push(g);saveCols();colRefresh(c);
  colNameSheet("Name of the group",g.name,v=>{g.name=v;saveCols();colRefresh(c)})});
$("list").addEventListener("click",e=>{const c=colCur();if(!c)return;const li=e.target.closest("li.colrow");if(!li)return;const f=colFind(c,li.dataset.u);if(!f)return;const it=f.it;
  const st=e.target.closest("[data-cr]");if(st){it.r=colR(it.r+(st.dataset.cr==="+"?1:-1));saveCols();colRefresh(c);return}
  if(e.target.closest("[data-cmo]"))colItemSheet(c,it.u)});
$("list").addEventListener("change",e=>{const c=colCur(),li=e.target.closest("li.colrow"),f=c&&li&&colFind(c,li.dataset.u);if(!f)return;
  if(e.target.matches("[data-crin]")){f.it.r=colR(e.target.value);saveCols();colRefresh(c)}});
/* drag ⠿ (pointer: mouse and touch) or arrow keys on the handle. A group moves among the collection's items; a surah / āyah can be dropped
   into any group, out of it, or into another group — the result is read back from the DOM when the finger lifts. */
/* while dragging: no text selection, no long-press callout/context menu (phones select text on a long press) */
let colBusy=false;
const dragStop=e=>e.preventDefault();
/* drag animation: the lifted item follows the finger; the others slide (FLIP) when the order changes; on drop it settles into place */
const DRM=matchMedia("(prefers-reduced-motion:reduce)").matches;
function flipSnap(els){const m=new Map();els.forEach(e=>{const r=e.getBoundingClientRect();m.set(e,[r.left,r.top])});return m}
function flipPlay(m){if(DRM)return;m.forEach((p,e)=>{e.style.transition="none";e.style.transform="";const r=e.getBoundingClientRect(),dx=p[0]-r.left,dy=p[1]-r.top;if(!dx&&!dy)return;e.style.transform=`translate(${dx}px,${dy}px)`;e.getBoundingClientRect();e.style.transition="transform .18s ease";e.style.transform=""})}
function dragFollow(el,ev,g,sc){el.style.transition="none";el.style.transform="";const r=el.getBoundingClientRect();el.style.transform=`translate(${ev.clientX-g[0]-r.left}px,${ev.clientY-g[1]-r.top}px) scale(${sc})`}
function dragSettle(el){if(DRM){el.style.transform="";return}el.classList.add("settle");el.style.transition="transform .18s ease";el.style.transform="";setTimeout(()=>{el.classList.remove("settle");el.style.transition=""},210)}
function dragOn(on){document.body.classList.toggle("dragging",on);const f=on?addEventListener:removeEventListener;f("selectstart",dragStop);f("contextmenu",dragStop);if(on){const s=getSelection&&getSelection();s&&s.removeAllRanges&&s.removeAllRanges()}}
$("list").addEventListener("pointerdown",e=>{const g=e.target.closest(".cgrip"),c=colCur();if(!g||!c)return;e.preventDefault();dragOn(true);const li=g.closest("li"),isGroup=li.classList.contains("cgroup"),top=$("list");if(colBusy)return;const r0=li.getBoundingClientRect(),gp=[e.clientX-r0.left,e.clientY-r0.top];li.classList.add("drag");dragFollow(li,e,gp,1.02);let tgt=li.parentElement;
  const move=ev=>{const y=ev.clientY;let ul=top;
    if(!isGroup){const hit=document.elementFromPoint(ev.clientX,y),gl=hit&&hit.closest("li.cgroup");ul=hit&&hit.closest("ul.cgul")||(gl&&gl.querySelector(":scope > ul.cgul"))||top}
    if(tgt!==ul){tgt.classList.remove("dropt");tgt=ul}tgt.classList.toggle("dropt",ul!==top);
    let before=null;for(const r of ul.querySelectorAll(":scope > li.colrow:not(.drag)")){const bb=r.getBoundingClientRect();if(y<bb.top+bb.height/2){before=r;break}}
    if(li.parentElement!==ul||li.nextElementSibling!==before){const sn=flipSnap([...top.querySelectorAll("li.colrow")].filter(r=>!li.contains(r)));if(before)ul.insertBefore(li,before);else ul.appendChild(li);flipPlay(sn)}
    dragFollow(li,ev,gp,1.02);if(y<90)scrollBy(0,-14);else if(y>innerHeight-90)scrollBy(0,14)};
  const up=()=>{dragOn(false);removeEventListener("pointermove",move);removeEventListener("pointerup",up);removeEventListener("pointercancel",up);li.classList.remove("drag");dragSettle(li);document.querySelectorAll(".dropt").forEach(x=>x.classList.remove("dropt"));
    const leaf=new Map(colLeaves(c).map(x=>[x.u,x])),grp=new Map(c.items.filter(x=>x.g).map(x=>[x.u,x]));
    const items=[...top.querySelectorAll(":scope > li.colrow")].map(r=>{const u=r.dataset.u;if(r.classList.contains("cgroup")){const G=grp.get(u);if(!G)return null;G.items=[...r.querySelectorAll(":scope > ul.cgul > li.colrow")].map(x=>leaf.get(x.dataset.u)).filter(Boolean);return G}return leaf.get(u)||null}).filter(Boolean);
    if(colLeaves({items}).length===leaf.size&&items.length)c.items=items;saveCols();if(DRM)colRefresh(c);else{colBusy=true;setTimeout(()=>{colBusy=false;colRefresh(c)},210)}};
  addEventListener("pointermove",move);addEventListener("pointerup",up);addEventListener("pointercancel",up)});
$("list").addEventListener("keydown",e=>{const g=e.target.closest&&e.target.closest(".cgrip");if(!g||(e.key!=="ArrowUp"&&e.key!=="ArrowDown"))return;const c=colCur();if(!c)return;e.preventDefault();
  const u=g.closest("li").dataset.u,f=colFind(c,u);if(!f)return;const j=f.i+(e.key==="ArrowUp"?-1:1);if(j<0||j>=f.arr.length)return;
  [f.arr[f.i],f.arr[j]]=[f.arr[j],f.arr[f.i]];saveCols();colRefresh(c);const n=$("list").querySelector(`li[data-u="${u}"] .cgrip`);n&&n.focus()});
/* play the collection: each item in order, each played its own number of times; surah = all its āyāt */
function cpLabel(){const it=CP.items[CP.i];if(!it)return "Collection";return `📁 ${it.gu?`${it.gn}${it.gr>1?` ${it.gk}/${it.gr}`:""} · `:""}${SURAHS[it.s-1][1]} ${CP.a}${it.r>1?` · ${CP.r}/${it.r}`:""}`}
function cpMark(){const c=colCur();if(c)document.querySelectorAll("#list li.colrow").forEach(li=>{const cu=CP.items[CP.i];li.classList.toggle("now",CP.on&&CP.col===c.id&&(li.dataset.u===CP.u||(!!cu&&li.dataset.u===cu.gu)))});
  const b=$("cpPlayB");if(b&&c)b.textContent=cpBText(CP.on&&CP.col===c.id)}
function cpMsg(t){const m=$("cpMsg");if(m)m.textContent=t||""}
function cpStop(){BQ.tok++;BQ.on=false;CP.on=false;CP.tok++;cpa.onended=null;cpa.onerror=null;try{cpa.pause()}catch(e){}cpa.removeAttribute("src");fpHeld=null;cpMark();fpUpdate()}
function cpStart(col,fromU){const plan=colPlan(col);if(!col||!plan.length)return;
  try{stopAll();ttsStop()}catch(e){}try{dQuranStop()}catch(e){}
  CP.on=true;CP.col=col.id;CP.items=plan;CP.i=Math.max(0,fromU?plan.findIndex(x=>x.u===fromU||x.gu===fromU):0);CP.r=1;CP.a=colStart(CP.items[CP.i]);CP.u=CP.items[CP.i].u;CP.nb=true;cpMsg("");cpPlay()}
function cpPlay(){const it=CP.items[CP.i];if(!it){cpStop();return}CP.u=it.u;
  if(CP.nb){CP.nb=false;if(bismNeeded(it.s)){const t=++CP.tok;cpMark();bismPlay(()=>{if(t===CP.tok&&CP.on)cpPlay()});return}}
  const tok=++CP.tok;cpMark();
  playClip(cpa,cpUrls(it.s,CP.a),{load:audOther,started:()=>{const n=CP.items[CP.i+1];audAhead(CP.a<colEnd(it)?[[it.s,CP.a+1],[it.s,Math.min(colEnd(it),CP.a+2)]]:CP.r<it.r?[[it.s,colStart(it)]]:n?[[1,1],[n.s,colStart(n)]]:[],"qari")},fail:e=>{cpStop();cpMsg(audFail(e))},done:()=>{if(tok!==CP.tok)return;
    if(CP.a<colEnd(it)){CP.a++}
    else if(CP.r<it.r){CP.r++;CP.a=colStart(it)}
    else{CP.i++;CP.r=1;CP.nb=true;const n=CP.items[CP.i];if(!n){cpStop();cpMsg("Finished the collection.");return}CP.a=colStart(n)}
    cpPlay()}});
  fpUpdate()}
document.addEventListener("click",e=>{const b=e.target.closest("#cpPlayB");if(!b)return;const c=colCur();if(!c)return;if(CP.on&&CP.col===c.id)cpStop();else cpStart(c,0)});
/* another qari while the collection plays: go on with the new voice */
$("rec").addEventListener("change",()=>{if(CP.on)cpPlay()});
/* add one āyah (📁 on the āyah) or, without a, the whole sūrah to a collection */
function colAyahSheet(s,a){const has=c=>a?colHasAyah(c,s,a):colHasSurah(c,s),add=c=>{a?colAddAyah(c,s,a):colAddSurah(c,s)},del=c=>{a?colDelAyah(c,s,a):colDelSurah(c,s)},done=()=>{saveCols();const b=$("colB");if(b&&!a)b.innerHTML=colBText(s);if(location.hash==="#quran")renderList()};
  const el=csOpen(`Add ${SURAHS[s-1][1]}${a?` ${s}:${a}`:""}`,(COLS.length?csBox("",...COLS.map(c=>`<label class="csr"><span class="lki" aria-hidden="true">📁</span><span>${escH(c.name)}<small>${(n=>n+(n===1?" item":" items"))(colLeaves(c).length)}</small></span><input type="checkbox" class="lksw" data-cc="${c.id}"${has(c)?" checked":""}></label>`)):`<p class="small">No collection yet. A collection keeps sūrahs and āyāt you want to hear together.</p>`)+`<button type="button" class="${COLS.length?"lksec":"lkgo"} lkfull" id="ccNewB">＋ New collection</button>`);
  el.addEventListener("change",e=>{const id=e.target.dataset&&e.target.dataset.cc;if(!id)return;const c=COLS.find(x=>x.id===id);if(!c)return;if(e.target.checked)add(c);else del(c);done()});
  el.querySelector("#ccNewB").onclick=()=>colNameSheet("Name of the collection","",v=>{const c=createCol(v);if(!c)return;add(c);done();renderChips();colAyahSheet(s,a)})}
$("colAyB").addEventListener("click",()=>colAyahSheet(SUR,cur+1));
$("colFoot").addEventListener("click",e=>{const col=colCur(),b=e.target.closest("button");if(!col||!b)return;
  if(b.id==="cpQari"){const el=csOpen("Qari",csQari());csBindAudio(el);el.addEventListener("change",()=>{$("colFoot").innerHTML=colFootHTML()})}
  if(b.id==="colRenB")colNameSheet("Name of the collection",col.name,v=>{col.name=v;saveCols();renderList()});
  if(b.id==="colShB")shareIt({title:col.name,text:col.name+"\n"+col.items.map(x=>x.g?`${x.name}${x.r>1?` ×${x.r}`:""}: `+x.items.map(y=>colName(y)+(y.r>1?` ×${y.r}`:"")).join(", "):colName(x)+(x.r>1?` ×${x.r}`:"")).join("\n"),url:location.origin});
  if(b.id==="colDel")colAsk("Delete this collection?",`Delete the collection <b>${escH(col.name)}</b> (${colLeaves(col).length} item${colLeaves(col).length===1?"":"s"})? The surahs themselves are not touched.`,"Delete",()=>{if(CP.on&&CP.col===col.id)cpStop();COLS=COLS.filter(c=>c!==col);saveCols();F.delete("c:"+col.id);if(!F.size)F.add("all");saveF();renderList()})});
function bmRefresh(){const h=location.hash;if(h==="#bookmarks")renderBmPage();else if(h==="#hadith-bookmarks")renderHadith();else renderList()}
/* ⋯ on a bookmark: open, note, share, remove (owner's drawing, 2026-12-26); what is removed can be brought back for a few seconds.
   kind q = āyah "s:a", h = hadith "book|n", m = Muṣḥaf page "p:s", d = duʿāʾ key or section */
function bmSheet(b){const kind=b.dataset.bmo,k=b.dataset.k,li=b.closest("li"),t=li.querySelector(".nm b").textContent,href=li.querySelector("a").getAttribute("href"),R=(at,e,t,s)=>lkRow({e,t,s,at:`data-bma="${at}"`}),[x,y]=k.split(/[:|]/),n=+y,
   note=kind==="q"?getNote(+x,n):kind==="h"?(hbGet(x,n)||{}).note||"":"";
  const el=csOpen(t,`<div class="lkbox">${R("open","📖","Open it")}${kind==="q"||kind==="h"?R("note","📝","My note",note?"Read or change it":"Write one"):""}${R("share","📤","Share")}${R("del","🗑️","Remove the bookmark",note?"The note goes too":"")}</div>`);
  el.addEventListener("click",e=>{const o=e.target.closest("[data-bma]");if(!o)return;el.remove();const a=o.dataset.bma;
    if(a==="open")location.hash=href;
    else if(a==="share")shareIt({title:t,text:[t,...[...li.querySelectorAll(".snip,.hsnip")].map(z=>z.textContent.trim())].join("\n"),url:shUrl(href)});
    else if(a==="note")noteSheet(t,note,v=>{if(kind==="q")setNote(+x,n,v);else{const h=hbGet(x,n);if(h){if(v)h.note=v;else delete h.note;saveHBM()}}bmRefresh()},kind==="q"?"āyah":"hadith");
    else{const keep=[BMS.slice(),HBM.slice(),musBms().slice(),[...dFav()]],put=([q,h,m,d])=>{BMS=q;saveBM();HBM=h;saveHBM();store.set("mus-bm",m);store.set("dua-fav",d);bmRefresh()};
      put([kind==="q"?BMS.filter(z=>!(z.s===+x&&z.a===n)):keep[0],kind==="h"?HBM.filter(z=>!(z.b===x&&z.n===n)):keep[1],kind==="m"?keep[2].filter(z=>!(z.p===+x&&z.s===n)):keep[2],kind==="d"?keep[3].filter(z=>z!==k):keep[3]]);
      audNote("Bookmark removed.",["Undo",()=>put(keep)])}})}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-bmo]");if(b){e.preventDefault();bmSheet(b)}});
/* the bookmarks page: everything, or one kind */
var BM_K;   /* var: the page can open here before this line has run */
function renderBmPage(){BM_K=BM_K||"";$("bmChips").innerHTML=[["","All"],["q","Quran"],["h","Hadith"],["d","Duʿāʾ"],["m","Muṣḥaf pages"],["n","Notes"]].map(([k,l])=>`<button type="button" data-bmk="${k}" aria-pressed="${k===BM_K}">${l}</button>`).join("");renderBookmarks("all",$("bmList"),$("bmCnt"),$("bmQ").value,BM_K)}
$("bmChips").addEventListener("click",e=>{const b=e.target.closest("[data-bmk]");if(b){BM_K=b.dataset.bmk;renderBmPage()}});
$("bmQ").addEventListener("input",renderBmPage);
