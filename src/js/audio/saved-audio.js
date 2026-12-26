/* recordings on this phone (owner, 2026-12-25): (1) the next āyāt are fetched while one plays, so the change needs no internet and no waiting
   (a phone with the screen off puts a page to sleep in that gap); (2) “⤓ Save audio”: the chosen qari's āyāt of a section or a whole sūrah, kept in
   Cache qari-v1 under their first address (qariUrls[0]). qari-saved = {"<rec>|<sūrah>": {<section number>: bytes}} says what is complete.
   playClip asks audReady(address) for both. */
var AUP=new Map();   /* address → {p, url}: at most 6 recordings held in memory */
function qdIx(){const x=store.get("qari-saved");return x&&typeof x==="object"?x:{}}
function qdOf(u){const m=/everyayah\.com\/data\/([^/]+)\/(\d{3})(\d{3})\.mp3$/.exec(u||"");return m?{rec:m[1],s:+m[2],a:+m[3]}:null}
function qdHas(s,a,rec){const x=qdIx()[rec+"|"+s];if(!x)return false;const k=sectionsOf(s).findIndex(([p,q])=>a>=p&&a<=q);return x[k]!=null}
function qdSaved(u){const o=qdOf(u);return !!o&&qdHas(o.s,o.a,o.rec)}
/* fetch (or take from the phone) one recording; us = its addresses, the last one of a qari list (al-ʿAfāsī instead) is never fetched ahead */
function audLoad(us){const key=us[0];if(AUP.has(key))return AUP.get(key).p;const it={url:""};AUP.set(key,it);
  it.p=(async()=>{let b=null;
    if(qdSaved(key)){const m=await (await caches.open("qari-v1")).match(key).catch(()=>null);if(m)b=await m.blob()}
    for(let u of b?[]:us.slice(0,us.length>1&&qdOf(key)?2:3)){try{
        if(u.startsWith("api:")){const j=await (await fetch(u.slice(4),{quiet:1})).json();u=j.data.audio}
        const r=await fetch(u,{quiet:1});if(r.ok){b=await r.blob();break}}catch(e){}}
    if(!b){AUP.delete(key);return ""}
    it.url=URL.createObjectURL(b);
    for(const [k,x] of AUP){if(AUP.size<=6)break;if(x===it||!x.url||[au,ta,cpa].some(m=>m.getAttribute("src")===x.url))continue;URL.revokeObjectURL(x.url);AUP.delete(k)}
    return it.url})();return it.p}
/* what playClip should play for this address: "" = nothing here, use the address itself. One that is still coming: wait 0.8 s, or 2.5 s when the app is in the background */
function audReady(u){const x=AUP.get(u);if(x&&x.url)return x.url;if(!x&&!qdSaved(u))return "";
  return Promise.race([x?x.p:audLoad([u]),new Promise(z=>setTimeout(z,document.hidden?2500:800,""))])}
/* āyāt that come next: [[sūrah, āyah], …] with what Listen plays */
function audAhead(L,mode=LMODE){for(const [s,a] of L){if(!SURAHS[s-1]||a<1||a>SURAHS[s-1][4])continue;if(mode!=="tr")audLoad(cpUrls(s,a));if(mode!=="qari"&&!urVoice())audLoad(trAudioUrls(a,s))}}

/* — ⤓ Save audio — */
var QD={on:"",ac:null,done:0,n:0};
const qdRecName=rec=>{const o=[...$("rec").options].find(x=>x.value===rec);return o?o.textContent.replace(/\s*\(default\)/,""):rec};
const qdKey=(s,rec)=>rec+"|"+s,qdBytes=x=>Object.values(x||{}).reduce((a,b)=>a+b,0);
function qdPut(s,rec,k,b){const I=qdIx(),q=qdKey(s,rec);I[q]=I[q]||{};if(b==null)delete I[q][k];else I[q][k]=b;if(!Object.keys(I[q]).length)delete I[q];store.set("qari-saved",I)}
function qdLabel(s,rec=$("rec").value){const x=qdIx()[qdKey(s,rec)],n=sectionsOf(s).length,k=x?Object.keys(x).length:0;
  return QD.on===qdKey(s,rec)?`⤓ Saving audio… ${QD.done} / ${QD.n}`:k>=n?`✓ Audio saved (${stMB(qdBytes(x))})`:k?`✓ Audio: ${k} of ${n} sections`:"⤓ Save audio"}
const qdBtn=s=>`<button type="button" class="bm" data-qd="${s}">${qdLabel(s)}</button>`;
function qdPaint(){document.querySelectorAll("[data-qd]:not([data-ico])").forEach(b=>{const t=qdLabel(+b.dataset.qd,b.dataset.rec);if(b.textContent!==t)b.textContent=t});const q=$("qdSheet");if(q&&q.dataset.k)qdFill(q)}
function qdFill(el){const [rec,s0]=el.dataset.k.split("|"),s=+s0,S=sectionsOf(s),x=qdIx()[el.dataset.k]||{},run=!!QD.on,all=S.every((_,k)=>x[k]!=null),any=Object.keys(x).length>0,off=navigator.onLine?"":" disabled";
  el.querySelector("#qdO").innerHTML=qdOthersHTML(rec);
  el.querySelector("#qdL").innerHTML=(run?`<div class="csr"><span>Saving… ${QD.done} of ${QD.n} āyāt</span><button data-qs="stop">■ Stop</button></div>`:"")
   +`<div class="csr"><span><b>${S.length>1?"Whole sūrah":"The sūrah"}</b><small>${SURAHS[s-1][4]} āyāt${any?" · "+stMB(qdBytes(x))+" saved":""}</small></span><span class="qdb">${all?"":`<button class="pri" data-qs="all"${run?" disabled":off}>⤓ Save</button>`}${any?`<button data-qx="all"${run?" disabled":""}>🗑 Delete</button>`:""}</span></div>`
   +(S.length>1?S.map(([a,b],k)=>`<div class="csr"><span>Section ${k+1}<small>āyāt ${a}–${b}${x[k]!=null?" · "+stMB(x[k]):""}</small></span><span class="qdb">${x[k]!=null?`<button data-qx="${k}"${run?" disabled":""}>🗑 Delete</button>`:`<button class="pri" data-qs="${k}"${run?" disabled":off}>⤓ Save</button>`}</span></div>`).join(""):"")}
function qdOthersHTML(rec){const L=qdOthers(rec);return L.length?`<p class="small" style="margin:10px 0 4px"><b>Other qaris on this phone</b></p>${L.map(x=>`<div class="csr"><span>🎙 ${escH(qdRecName(x[0]))}<small>${x[2]} sūrah${x[2]===1?"":"s"} · ${stMB(x[1])}</small></span><button data-qo="${escH(x[0])}">🗑 Delete</button></div>`).join("")}`:""}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-qo]");if(b)colAsk("Delete this qari’s audio?",`All saved audio by <b>${escH(qdRecName(b.dataset.qo))}</b> is deleted from this phone.`,"Delete",()=>qdDelRecs([b.dataset.qo]),{id:"dlAsk"})});
function qdSheet(s,rec=$("rec").value){const el=csOpen(`Audio on this phone · ${SURAHS[s-1][1]}`,`<p class="small" style="margin:0 0 8px">🎙 ${escH(qdRecName(rec))}. Saved audio plays without internet. Saving uses mobile data, so Wi-Fi is best. To save another qari, choose him first.</p><div id="qdL"></div><div id="qdO"></div><p class="small" id="qdM" aria-live="polite">${navigator.onLine?"":"You are offline: connect to the internet to save."}</p>`,"qdSheet");
  el.dataset.k=qdKey(s,rec);qdFill(el);
  el.addEventListener("click",e=>{const b=e.target.closest("[data-qs],[data-qx]");if(!b)return;const v=b.dataset.qs||b.dataset.qx,S=sectionsOf(s),ks=v==="all"?S.map((_,k)=>k):[+v];
    if(v==="stop"){dlAsk("recitation");return}
    if(b.dataset.qo!=null)return;
    if(b.dataset.qs){qdAskOthers(rec,del=>qdSave(s,rec,ks).then(bad=>{if(!bad&&del)return qdDelRecs(del)}));return}
    colAsk("Delete this audio?",`${escH(SURAHS[s-1][1])}${v==="all"?"":", section "+(+v+1)} by ${escH(qdRecName(rec))} is deleted from this phone. You can save it again any time.`,"Delete",()=>qdDel(s,rec,ks),{id:"dlAsk"})})}
async function qdDel(s,rec,ks){const c=await caches.open("qari-v1"),S=sectionsOf(s);for(const k of ks){qdPut(s,rec,k,null);for(let a=S[k][0];a<=S[k][1];a++)await c.delete(qariUrls(s,a,rec)[0]).catch(()=>{})}qdPaint();if(location.hash==="#storage")stDraw()}
/* other qaris' audio on this phone: [[rec, bytes, sūrahs], …] */
function qdOthers(rec){const I=qdIx(),o={};for(const k in I){const r=k.split("|")[0];if(r===rec)continue;o[r]=o[r]||[r,0,0];o[r][1]+=qdBytes(I[k]);o[r][2]++}return Object.values(o)}
async function qdDelRecs(recs){for(const k of Object.keys(qdIx())){const [r,s]=k.split("|");if(recs.includes(r))await qdDel(+s,r,Object.keys(qdIx()[k]).map(Number))}audNote("🗑 The other qari’s audio is deleted.")}
/* owner, 2026-12-25: several qaris fill the phone, so before the first save of a new one the app asks: keep both, or delete the other audio
   (only after the new one is saved). “Keep both” is remembered for this qari (qari-keep). go(recs to delete | null) */
function qdAskOthers(rec,go){const L=qdOthers(rec),keep=store.get("qari-keep")||[],have=Object.keys(qdIx()).some(k=>k.split("|")[0]===rec);if(!L.length||have||keep.includes(rec)){go(null);return}
  const sum=L.reduce((a,x)=>a+x[1],0),el=csOpen("Audio by another qari is saved",`<p style="margin:0 0 8px">This phone already has:</p><ul class="stparts">${L.map(x=>`<li><span>🎙 ${escH(qdRecName(x[0]))}<small>${x[2]} sūrah${x[2]===1?"":"s"}</small></span><span>${stMB(x[1])}</span></li>`).join("")}</ul><p class="small">Audio by more than one qari takes more space. What do you want to do?</p><div class="qdask"><button data-k="del" class="danger">🗑 Delete the old audio (frees ${stMB(sum)}), save ${escH(qdRecName(rec))}</button><button data-k="both" class="pri">Keep both</button><button data-csx>Cancel</button></div>`,"dlAsk");
  el.classList.add("ask");el.addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(!b)return;el.remove();if(b.dataset.k==="both"){store.set("qari-keep",keep.concat(rec));go(null)}else go(L.map(x=>x[0]))})}
/* save the sections ks one after another, four āyāt at a time. A section counts as saved only when every āyah is there; ■ Stop drops the one in progress */
async function qdSave(s,rec,ks){if(QD.on){audNote("Another recitation is being saved. Wait for it, or stop it first.");return "busy"}
  const S=sectionsOf(s),x=qdIx()[qdKey(s,rec)]||{},todo=ks.filter(k=>x[k]==null),say=t=>{const m=$("qdM");if(m)ldSay(m,t);else if(t)audNote(t)};if(!todo.length)return "";
  QD.on=qdKey(s,rec);QD.done=0;QD.n=todo.reduce((t,k)=>t+S[k][1]-S[k][0]+1,0);QD.ac=new AbortController();DL.stop.recitation=()=>QD.ac.abort();DL.keep.recitation="The sections that are finished stay saved. The section being saved now starts from the beginning next time.";
  keepData();qdPaint();const c=await caches.open("qari-v1");let bad="",cur1=-1;
  try{for(const k of todo){cur1=k;let a=S[k][0],sum=0;
      const one=async()=>{while(a<=S[k][1]){const n=a++,us=qariUrls(s,n,rec);let r=null;
          for(const u of us){try{r=await fetch(u,{signal:QD.ac.signal,quiet:1});if(r.ok)break}catch(e){if(e.name==="AbortError")throw e}r=null}
          if(!r)throw new Error(navigator.onLine?"āyah "+n+" couldn’t be downloaded":"the internet was lost");
          const b=await r.blob();if(QD.ac.signal.aborted)throw new DOMException("stopped","AbortError");
          await c.put(us[0],new Response(b,{headers:{"content-type":"audio/mpeg","content-length":String(b.size)}}));sum+=b.size;QD.done++;dlShow("recitation",{n:[QD.done,QD.n]});qdPaint()}};
      const R=await Promise.allSettled([one(),one(),one(),one()]),f=R.find(q=>q.status==="rejected");if(f)throw f.reason;
      qdPut(s,rec,k,sum)}}
  catch(e){bad=dlGone(e)?"stopped":e.name==="QuotaExceededError"?"the phone has no more space for it":e.message||String(e);
    for(let a=S[cur1][0];a<=S[cur1][1];a++)await c.delete(qariUrls(s,a,rec)[0]).catch(()=>{})}
  QD.on="";dlHide();qdPaint();say(bad==="stopped"?"Stopped.":bad?"Not saved: "+bad+".":`✓ Saved on this phone: ${SURAHS[s-1][1]}.`);if(location.hash==="#storage")stDraw();return bad}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-qd]");if(b)qdSheet(+b.dataset.qd,b.dataset.rec||$("rec").value)});
/* Storage: one row per qari and sūrah; its button opens the same sheet */
function qdRows(){const I=qdIx(),K=Object.keys(I);return K.length?`<ul class="stparts">${K.sort((a,b)=>a.split("|")[0].localeCompare(b.split("|")[0])||a.split("|")[1]-b.split("|")[1]).map(k=>{const [rec,s]=k.split("|"),n=sectionsOf(+s).length,m=Object.keys(I[k]).length;return `<li><span>${escH(SURAHS[s-1][1])}${m<n?` (${m} of ${n} sections)`:""}<small> · ${escH(qdRecName(rec))}</small></span><span>${stMB(qdBytes(I[k]))}</span><button data-qdst="${escH(k)}" aria-label="Manage ${escH(SURAHS[s-1][1])}">⚙</button></li>`}).join("")}</ul>`:""}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-qdst]");if(b){const [rec,s]=b.dataset.qdst.split("|");qdSheet(+s,rec)}});
/* 🗑 Delete in Storage remembers what was there, so ⤓ Download brings the same back */
function qdAllGone(){const I=qdIx();store.set("qari-gone",Object.keys(I).map(k=>[k,Object.keys(I[k]).map(Number)]));store.set("qari-saved",null)}
async function qdAgain(){const L=store.get("qari-gone")||[],left=[];let bad="";for(const [k,ks] of L){if(bad){left.push([k,ks]);continue}const [rec,s]=k.split("|");bad=await qdSave(+s,rec,ks);if(bad)left.push([k,ks])}store.set("qari-gone",left.length?left:null);if(bad)throw new Error(bad)}
