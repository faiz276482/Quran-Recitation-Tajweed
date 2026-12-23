/* ---- collection page: ordered items, repeat counts, play, drag to reorder ---- */
function colCur(){const cs=[...F].filter(f=>f.startsWith("c:"));return F.size===1&&cs.length===1?COLS.find(c=>"c:"+c.id===cs[0]):null}
function colCount(it){return it.e?it.e-it.a+1:it.a?1:SURAHS[it.s-1][4]}
function colStart(it){return it.a||1}
function colEnd(it){return it.e||(it.a?it.a:SURAHS[it.s-1][4])}
function colName(it){return it.e?`${SURAHS[it.s-1][1]} · āyāt ${it.a}–${it.e}`:it.a?`${SURAHS[it.s-1][1]} · āyah ${it.a}`:`${it.s}. ${SURAHS[it.s-1][1]}`}
function colHeadHTML(col){const plan=colPlan(col),plays=plan.reduce((t,it)=>t+colCount(it)*it.r,0),on=CP.on&&CP.col===col.id,n=colLeaves(col).length,ng=col.items.filter(x=>x.g).length;
  return `<div class="panel"><b>${escH(col.name)}</b> <span class="small">· ${n} item${n===1?"":"s"}${ng?` · ${ng} group${ng===1?"":"s"}`:""}${plan.length?` · ${plays} āyah recitations in all`:""}</span>
  <div class="cpbar"><button class="play" id="cpPlayB"${plan.length?"":" disabled"}>${on?"■ Stop":"▶ Play collection"}</button><label class="qari"><span>🎙 Qari</span><select id="cpRec" aria-label="Qari for the collection">${$("rec").innerHTML.replace(`value="${$("rec").value}"`,`value="${$("rec").value}" selected`)}</select></label></div>
  <p class="small cpmsg" id="cpMsg"></p>
  <div class="row2"><button id="csAddB">＋ Add a surah</button><button id="cgNew">＋ New group</button></div>
  <div class="row2"><input type="text" id="colRen" value="${escH(col.name)}" maxlength="40" aria-label="Collection name"><button id="colRenB">Rename</button><button id="colDel">Delete</button></div>
  <p class="small" style="margin:8px 0 0">Add a whole surah from its page (“＋ Add to collection”) or a single āyah with “📁” on the āyah. Drag ⠿ to reorder; “times” = how often it is played in a row. A group plays its items in order, and the whole group can repeat too; use “⇄” on an item to move it into a group (or out of one).</p></div>`}
function colTimesRow(it,extra){return `<div class="cr2"><span>${it.g?"Repeat group":"Play"}</span><button data-cr="-" aria-label="One time fewer">−</button><input type="number" min="1" max="99" inputmode="numeric" value="${it.r}" data-crin aria-label="Times to play"><button data-cr="+" aria-label="One time more">＋</button><span>time${it.r===1?"":"s"}</span>${extra||""}</div>`}
function colRowHTML(col,it){const now=CP.on&&CP.col===col.id&&CP.u===it.u;
  return `<li class="colrow${now?" now":""}" data-u="${it.u}">
   <div class="cr1"><span class="cgrip" role="button" tabindex="0" aria-label="Drag to reorder (or use the up and down arrow keys)">⠿</span>
   <a class="cnm" href="#surah-${it.s}${it.a?"-"+it.a:""}"><b>${escH(colName(it))}</b><span>${it.e?`${colCount(it)} āyāt (range)`:it.a?`single āyah`:`${colCount(it)} āyāt`}</span></a>
   <button class="cplay" data-cplay="${it.u}" aria-label="Play the collection from here" title="Play from here">▶</button><button class="x" data-crm="${it.u}" aria-label="Remove from the collection" title="Remove">✕</button></div>
   ${colTimesRow(it,`<button class="cmv" data-cmv aria-label="Move to a group" title="Move to a group">⇄</button>`)}</li>`}
function colGroupHTML(col,g){const gnow=CP.on&&CP.col===col.id&&CP.items.some(x=>x.gu===g.u&&x.u===CP.u);
  return `<li class="colrow cgroup${gnow?" now":""}" data-u="${g.u}">
   <div class="cr1"><span class="cgrip" role="button" tabindex="0" aria-label="Drag the group to reorder (or use the up and down arrow keys)">⠿</span>
   <div class="gname"><input type="text" data-gname value="${escH(g.name)}" maxlength="40" aria-label="Group name"><span class="small">📂 group · ${g.items.length} item${g.items.length===1?"":"s"}</span></div>
   <button class="cplay" data-cplay="${g.u}" aria-label="Play this group" title="Play this group">▶</button><button class="x" data-gdel="${g.u}" aria-label="Remove the group (its items stay in the collection)" title="Remove the group — its items stay">✕</button></div>
   ${colTimesRow(g)}
   <ul class="cgul">${g.items.length?g.items.map(it=>colRowHTML(col,it)).join(""):`<li class="empty small">Empty group — tap “⇄” on an item to move it here.</li>`}</ul></li>`}
function renderColItems(col){const n=colLeaves(col).length;
  $("cnt").textContent=`${n} item${n===1?"":"s"} · in your order`;
  $("list").innerHTML=col.items.length?col.items.map(it=>it.g?colGroupHTML(col,it):colRowHTML(col,it)).join(""):`<li class="empty">This collection is empty — open a surah and tap “＋ Add to collection”, or tap 📁 on an āyah.</li>`}
/* confirm before anything is removed from a collection */
function colAsk(title,msg,okLabel,fn){const el=csOpen(title,`<p style="margin:0 0 12px">${msg}</p><div class="row2"><button data-ok class="danger">${okLabel}</button><button data-csx>Cancel</button></div>`);
  el.classList.add("ask");el.querySelector("[data-ok]").addEventListener("click",()=>{el.remove();fn()})}
function colRefresh(c){renderColItems(c);$("colHead").innerHTML=colHeadHTML(c)}
/* ⇄ Group: move an item into a group, out of it, or into a new group */
function colMoveSheet(c,u){const f=colFind(c,u);if(!f)return;const groups=c.items.filter(x=>x.g&&x!==f.g);
  const el=csOpen(`Move · ${colName(f.it)}`,`<div class="mvl">${f.g?`<button data-mv="-">⬆ Out of the group (top level)</button>`:""}${groups.map(g=>`<button data-mv="${g.u}">📂 ${escH(g.name)}</button>`).join("")}</div>
   <div class="row2"><input type="text" id="mvNew" placeholder="New group name" maxlength="40" aria-label="New group name"><button id="mvNewB">Create group &amp; move</button></div>`);
  const done=()=>{el.remove();saveCols();colRefresh(c)};
  el.addEventListener("click",e=>{const mv=e.target.closest("[data-mv]"),nb=e.target.closest("#mvNewB");if(!mv&&!nb)return;
    const cur=colFind(c,u);if(!cur)return;cur.arr.splice(cur.i,1);
    if(nb){const g={u:colUid(),g:1,name:(el.querySelector("#mvNew").value.trim()||"Group "+(c.items.filter(x=>x.g).length+1)).slice(0,40),r:1,items:[cur.it]};
      const at=cur.g?c.items.indexOf(cur.g)+1:Math.min(cur.i,c.items.length);c.items.splice(at,0,g)}
    else if(mv.dataset.mv==="-"){c.items.splice(c.items.indexOf(cur.g)+1,0,cur.it)}
    else{const g=c.items.find(x=>x.u===mv.dataset.mv);if(g)g.items.push(cur.it);else cur.arr.splice(cur.i,0,cur.it)}
    done()})}
/* ＋ Add a surah: search by name, meaning or number, tap to add (the sheet stays open to add several) */
function colAddSheet(c){const nz=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,"");let pick=0,mode="all",msg="";
  const el=csOpen("Add a surah",`<div id="saBody"></div>`),body=el.querySelector("#saBody"),Q=()=>body.querySelector("#saQ");
  const list=()=>{const q=nz(Q()?Q().value:"");const rows=SURAHS.filter(s=>!q||nz(s[0]+" "+s[1]+" "+s[3]).includes(q)||String(s[0])===q);
    body.querySelector("#saList").innerHTML=rows.length?rows.map(s=>`<button class="sarow" data-sa="${s[0]}"><span><b>${s[0]}. ${escH(s[1])}</b> <span lang="ar" class="sa-ar">${escH(s[2])}</span><br><small>${escH(s[3])} · ${s[4]} āyāt</small></span><span>${colHasSurah(c,s[0])?"✓ Added":"＋ Add"}</span></button>`).join(""):`<p class="small">No surah matches “${escH(Q().value)}”.</p>`};
  const draw=()=>{el.classList.toggle("ask",!!pick);if(!pick){const v=Q()?Q().value:"";body.innerHTML=`<input type="text" id="saQ" placeholder="Search a surah — name, meaning or number" autocomplete="off" aria-label="Search a surah"><p class="small" id="saMsg">${escH(msg)}</p><div id="saList" class="mvl"></div>`;Q().value=v;list();return}
    const s=SURAHS[pick-1],n=s[4];
    body.innerHTML=`<p style="margin:0 0 8px"><b>${s[0]}. ${escH(s[1])}</b> <span class="small">· ${n} āyāt</span></p>
     <div class="vt" role="group" aria-label="What to add">${[["all","Entire surah"],["range","Āyah range"],["one","One āyah"]].map(([m,l])=>`<button data-sm="${m}" aria-pressed="${m===mode}">${l}</button>`).join("")}</div>
     <div class="saIn"${mode==="range"?"":" hidden"} data-m="range"><label>From āyah <input type="number" id="saFrom" min="1" max="${n}" inputmode="numeric" placeholder="1"></label><label>to <input type="number" id="saTo" min="1" max="${n}" inputmode="numeric" placeholder="${n}"></label></div>
     <div class="saIn"${mode==="one"?"":" hidden"} data-m="one"><label>Āyah number <input type="number" id="saOne" min="1" max="${n}" inputmode="numeric" placeholder="1–${n}"></label></div>
     <p class="small saErr" id="saErr" role="alert"></p><div class="row2"><button id="saGo">Add</button><button id="saBack">Back</button></div>`};
  const add=()=>{const s=SURAHS[pick-1],n=s[4],err=t=>{body.querySelector("#saErr").textContent=t},num=id=>{const v=body.querySelector(id).value.trim();return /^\d+$/.test(v)?+v:NaN};let it,what;
    if(mode==="all"){if(colHasSurah(c,pick)){err("The whole surah is already in this collection.");return}it={u:colUid(),s:pick,r:1};what=s[1]}
    else if(mode==="one"){const a=num("#saOne");if(!(a>=1&&a<=n)){err(`Enter an āyah number from 1 to ${n}.`);return}
      if(colHasAyah(c,pick,a)){err(`${s[1]} ${a} is already in this collection.`);return}it={u:colUid(),s:pick,a,r:1};what=`${s[1]} ${a}`}
    else{const a=num("#saFrom"),e=num("#saTo");if(!(a>=1&&a<=n&&e>=1&&e<=n)){err(`Enter both numbers, from 1 to ${n}.`);return}
      if(e<a){err("The last āyah must not be before the first.");return}
      it=e===a?{u:colUid(),s:pick,a,r:1}:{u:colUid(),s:pick,a,e,r:1};what=e===a?`${s[1]} ${a}`:`${s[1]} ${a}–${e}`}
    c.items.push(it);saveCols();colRefresh(c);msg=`✓ Added ${what}`;pick=0;mode="all";draw()};
  el.addEventListener("input",e=>{if(e.target.id==="saQ")list()});
  el.addEventListener("click",e=>{const r=e.target.closest("[data-sa]"),m=e.target.closest("[data-sm]");
    if(r){pick=+r.dataset.sa;mode="all";msg="";draw();return}
    if(m){mode=m.dataset.sm;body.querySelectorAll("[data-sm]").forEach(x=>x.setAttribute("aria-pressed",x===m));body.querySelectorAll(".saIn").forEach(x=>{x.hidden=x.dataset.m!==mode});body.querySelector("#saErr").textContent="";const f=body.querySelector(mode==="range"?"#saFrom":mode==="one"?"#saOne":null);f&&f.focus();return}
    if(e.target.closest("#saBack")){pick=0;draw();return}
    if(e.target.closest("#saGo"))add()});
  el.addEventListener("keydown",e=>{if(e.key==="Enter"&&pick&&e.target.matches("input"))add()});
  draw();Q().focus()}
document.addEventListener("click",e=>{if(!e.target.closest("#csAddB"))return;const c=colCur();if(c)colAddSheet(c)});
document.addEventListener("click",e=>{if(!e.target.closest("#cgNew"))return;const c=colCur();if(!c)return;
  const g={u:colUid(),g:1,name:"Group "+(c.items.filter(x=>x.g).length+1),r:1,items:[]};c.items.push(g);saveCols();colRefresh(c);
  const inp=$("list").querySelector(`li[data-u="${g.u}"] [data-gname]`);if(inp){inp.focus();inp.select();inp.scrollIntoView({block:"center",behavior:"smooth"})}});
$("list").addEventListener("click",e=>{const c=colCur();if(!c)return;const li=e.target.closest("li.colrow");if(!li)return;const f=colFind(c,li.dataset.u);if(!f)return;const it=f.it;
  const st=e.target.closest("[data-cr]");if(st){it.r=colR(it.r+(st.dataset.cr==="+"?1:-1));saveCols();li.querySelector("[data-crin]").value=it.r;li.querySelector(".cr2 span:last-of-type").textContent=it.r===1?"time":"times";$("colHead").innerHTML=colHeadHTML(c);return}
  if(e.target.closest("[data-crm]")){colAsk("Remove from collection?",`Remove <b>${escH(colName(it))}</b> from “${escH(c.name)}”?`,"Remove",()=>{const g=colFind(c,it.u);if(!g)return;g.arr.splice(g.i,1);saveCols();if(CP.on&&CP.col===c.id&&CP.u===it.u)cpStop();colRefresh(c)});return}
  if(e.target.closest("[data-gdel]")){colAsk("Remove the group?",`Remove the group <b>${escH(it.name)}</b>? Its ${it.items.length} item${it.items.length===1?"":"s"} stay in the collection.`,"Remove group",()=>{const g=colFind(c,it.u);if(!g)return;c.items.splice(g.i,1,...it.items);saveCols();if(CP.on&&CP.col===c.id&&CP.items.some(x=>x.gu===it.u))cpStop();colRefresh(c)});return}
  if(e.target.closest("[data-cmv]")){colMoveSheet(c,it.u);return}
  if(e.target.closest("[data-cplay]")){cpStart(c,it.u)}});
$("list").addEventListener("change",e=>{const c=colCur(),li=e.target.closest("li.colrow"),f=c&&li&&colFind(c,li.dataset.u);if(!f)return;
  if(e.target.matches("[data-gname]")){f.it.name=e.target.value.trim().slice(0,40)||"Group";e.target.value=f.it.name;saveCols();return}
  if(!e.target.matches("[data-crin]"))return;
  f.it.r=colR(e.target.value);e.target.value=f.it.r;saveCols();li.querySelector(".cr2 span:last-of-type").textContent=f.it.r===1?"time":"times";$("colHead").innerHTML=colHeadHTML(c)});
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
const cpUrls=(s,a)=>{let g=0;for(let k=1;k<s;k++)g+=SURAHS[k-1][4];g+=a;const rec=$("rec").value;
  return [`https://everyayah.com/data/${rec}/${pad3(s)}${pad3(a)}.mp3`,`https://cdn.islamic.network/quran/audio/128/${ALT[rec]}/${g}.mp3`,`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${g}.mp3`]};
function cpLabel(){const it=CP.items[CP.i];if(!it)return "Collection";return `📁 ${it.gu?`${it.gn}${it.gr>1?` ${it.gk}/${it.gr}`:""} · `:""}${SURAHS[it.s-1][1]} ${CP.a}${it.r>1?` · ${CP.r}/${it.r}`:""}`}
function cpMark(){const c=colCur();if(c)document.querySelectorAll("#list li.colrow").forEach(li=>{const cu=CP.items[CP.i];li.classList.toggle("now",CP.on&&CP.col===c.id&&(li.dataset.u===CP.u||(!!cu&&li.dataset.u===cu.gu)))});
  const b=$("cpPlayB");if(b&&c)b.textContent=CP.on&&CP.col===c.id?"■ Stop":"▶ Play collection"}
function cpMsg(t){const m=$("cpMsg");if(m)m.textContent=t||""}
function cpStop(){BQ.tok++;BQ.on=false;CP.on=false;CP.tok++;cpa.onended=null;cpa.onerror=null;try{cpa.pause()}catch(e){}cpa.removeAttribute("src");fpHeld=null;cpMark();fpUpdate()}
function cpStart(col,fromU){const plan=colPlan(col);if(!col||!plan.length)return;
  try{stopAll();ttsStop()}catch(e){}try{dQuranStop()}catch(e){}
  CP.on=true;CP.col=col.id;CP.items=plan;CP.i=Math.max(0,fromU?plan.findIndex(x=>x.u===fromU||x.gu===fromU):0);CP.r=1;CP.a=colStart(CP.items[CP.i]);CP.u=CP.items[CP.i].u;CP.nb=true;cpMsg("");cpPlay()}
function cpPlay(){const it=CP.items[CP.i];if(!it){cpStop();return}CP.u=it.u;
  if(CP.nb){CP.nb=false;if(bismNeeded(it.s)){const t=++CP.tok;cpMark();bismPlay(()=>{if(t===CP.tok&&CP.on)cpPlay()});return}}
const a=CP.a,us=cpUrls(it.s,a),tok=++CP.tok;let k=0;cpMark();
  const next=()=>{if(tok!==CP.tok)return;if(k>=us.length){cpMsg("Couldn't load the audio — check your connection.");cpStop();return}
    const my=++k;cpa.onerror=()=>{if(my===k)next()};cpa.src=us[my-1];cpa.play().catch(()=>{if(my===k)next()})};
  cpa.onended=()=>{if(tok!==CP.tok)return;
    if(CP.a<colEnd(it)){CP.a++}
    else if(CP.r<it.r){CP.r++;CP.a=colStart(it)}
    else{CP.i++;CP.r=1;CP.nb=true;const n=CP.items[CP.i];if(!n){cpStop();cpMsg("Finished the collection.");return}CP.a=colStart(n)}
    cpPlay()};
  fpUpdate();next()}
document.addEventListener("click",e=>{const b=e.target.closest("#cpPlayB");if(!b)return;const c=colCur();if(!c)return;if(CP.on&&CP.col===c.id)cpStop();else cpStart(c,0)});
document.addEventListener("change",e=>{if(e.target.id!=="cpRec")return;$("rec").value=e.target.value;store.set("fatiha-rec",$("rec").value);$("rec").dispatchEvent(new Event("change"));if(CP.on)cpPlay()});
/* add one āyah to a collection (📁 on the āyah) */
function colAyahSheet(s,a){const list=()=>COLS.length?COLS.map(c=>`<label class="csr"><span>${escH(c.name)}</span><input type="checkbox" data-cc="${c.id}"${colHasAyah(c,s,a)?" checked":""}></label>`).join(""):`<p class="small">No collections yet — create one below.</p>`;
  const el=csOpen(`Add to collection · ${SURAHS[s-1][1]} ${s}:${a}`,`<div id="ccList">${list()}</div><div class="row2"><input type="text" id="ccNew" placeholder="New collection name" maxlength="40" aria-label="New collection name"><button id="ccNewB">Create &amp; add</button></div>`);
  el.addEventListener("change",e=>{const id=e.target.dataset&&e.target.dataset.cc;if(!id)return;const c=COLS.find(x=>x.id===id);if(!c)return;if(e.target.checked)colAddAyah(c,s,a);else colDelAyah(c,s,a);saveCols()});
  el.addEventListener("click",e=>{if(!e.target.closest("#ccNewB"))return;const c=createCol(el.querySelector("#ccNew").value);if(!c)return;colAddAyah(c,s,a);saveCols();el.querySelector("#ccNew").value="";el.querySelector("#ccList").innerHTML=list();renderChips()})}
$("colAyB").addEventListener("click",()=>colAyahSheet(SUR,cur+1));
$("colHead").addEventListener("click",e=>{const cs=[...F].filter(f=>f.startsWith("c:"));const col=cs.length===1?COLS.find(c=>"c:"+c.id===cs[0]):null;if(!col)return;
  if(e.target.id==="colRenB"){const v=$("colRen").value.trim();if(v){col.name=v;saveCols();renderList()}}
  if(e.target.id==="colDel"){colAsk("Delete this collection?",`Delete the collection <b>${escH(col.name)}</b> (${colLeaves(col).length} item${colLeaves(col).length===1?"":"s"})? The surahs themselves are not touched.`,"Delete",()=>{if(CP.on&&CP.col===col.id)cpStop();COLS=COLS.filter(c=>c!==col);saveCols();F.delete("c:"+col.id);if(!F.size)F.add("all");saveF();renderList()})}});
document.addEventListener("click",e=>{const y=e.target.closest("[data-unhbm]");if(!y||!y.closest("#list,.bmlist"))return;e.preventDefault();const [b,ns]=y.dataset.unhbm.split("|"),h=hbGet(b,+ns);
  if(h&&h.note&&!y.dataset.sure){y.dataset.sure=1;y.textContent="Remove + note?";return}HBM=HBM.filter(z=>z!==h);saveHBM();bmRefresh()});
document.addEventListener("click",e=>{const x=e.target.closest("[data-unbm]");if(!x||!x.closest("#list,.bmlist"))return;e.preventDefault();{const [s0,a0]=x.dataset.unbm.split(":").map(Number);if(getNote(s0,a0)&&!x.dataset.sure){x.dataset.sure=1;x.textContent="Remove + note?";return}}const [s1,a1]=x.dataset.unbm.split(":").map(Number);toggleBM(s1,a1);bmRefresh()});
function bmRefresh(){const h=location.hash;if(h==="#bookmarks")renderBmPage();else if(h==="#hadith-bookmarks")renderHadith();else renderList()}
$("bmList").addEventListener("click",e=>{const y=e.target.closest("[data-unmbm]");if(y){e.preventDefault();const [p,s2]=y.dataset.unmbm.split(":").map(Number);store.set("mus-bm",musBms().filter(z=>!(z.p===p&&z.s===s2)));renderBmPage();return}});
$("bmList").addEventListener("click",e=>{const x=e.target.closest("[data-undua]");if(!x)return;e.preventDefault();const s=dFav();s.delete(x.dataset.undua);store.set("dua-fav",[...s]);renderBmPage()});
function renderBmPage(){renderBookmarks("all",$("bmList"),$("bmCnt"),$("bmQ").value)}
$("bmQ").addEventListener("input",renderBmPage);
