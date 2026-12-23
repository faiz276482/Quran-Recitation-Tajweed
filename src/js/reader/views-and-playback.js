function setView(v){if(!["ayah","full","mus"].includes(v))v="ayah";view=v;store.set("view",v);if(v==="full")FULLSEC=-1;
  document.querySelectorAll("#vt button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===v));
  $("reader").classList.toggle("full",v==="full");$("reader").classList.toggle("mus",v==="mus");$("surahView").classList.toggle("musOn",v==="mus");
  stopFull();if(v==="full")renderFull();if(v==="mus"){MUS.sel=-1;renderMus(cur)}try{musFab()}catch(e){}}
function urlsFor(n){return [`https://everyayah.com/data/${$("rec").value}/${pad3(SUR)}${pad3(n)}.mp3`,`https://cdn.islamic.network/quran/audio/128/${ALT[$("rec").value]}/${globalAyah(n)}.mp3`]}
function mark(i){if(view==="mus")musMark(i);fullEnsure(i);fullIdx=i;document.querySelectorAll(".fa").forEach(e=>e.classList.toggle("now",e.id==="fa"+i));const el=$("fa"+i);if(el&&i>=0)el.scrollIntoView({behavior:"smooth",block:"center"})}
function stopFull(){bismCancel();fullOn=false;rdClear();au.onended=null;au.pause();try{stopTr()}catch(e){}mark(-1);$("fullPlay").textContent="▶ Play whole surah";try{fpHeld=null;fpUpdate()}catch(e){}}
function playAyah(i,cont,pre){
  if(pre&&i===0&&LMODE!=="tr"&&bismNeeded(SUR)){mark(0);au.onended=null;au.pause();bismPlay(()=>playAyah(i,cont));return}
  if(LMODE==="tr"){mark(i);au.onended=null;au.pause();playTranslation(i,()=>{if(trPlayed()&&cont&&fullOn&&i+1<AY.length)playAyah(i+1,true);else if(cont)stopFull()});return}
  srcs=[];const us=urlsFor(i+1);let k=0;mark(i);
  let att=0;const fail=x=>{if(x!==att)return;k++;tryU()};
  const tryU=()=>{if(k>=us.length){stopFull();return}const x=++att;au.onerror=()=>fail(x);au.src=us[k];au.play().catch(()=>fail(x))};
  au.onended=()=>{rdClear();const go=()=>{if(cont&&fullOn&&i+1<AY.length)playAyah(i+1,true);else if(cont)stopFull()};if(LMODE==="both"&&(fullOn||!cont))playTranslation(i,go);else go()};
  tryU();const pa=$("fa"+i),pe=view==="mus"?(musFocus()?$("ma"+i):null):pa&&pa.querySelector("p.ar:not(.hzar)");rdFollowMedia(au,pe,true,0.25,0.35,au.src);
}
$("vt").addEventListener("click",e=>{const b=e.target.closest("button");if(b)setView(b.dataset.v)});
$("fullNotes").addEventListener("change",renderFull);
/* note form inside the full-surah āyah card (stays in full view); tap the 📝 again to close it */
function fullNote(i){const card=$("fa"+i);if(!card)return;const old=card.querySelector(".fnote");if(old){old.remove();return}
  const f=document.createElement("div");f.className="panel fnote";const has=!!getNote(SUR,i+1);
  f.innerHTML=`<textarea rows="3" maxlength="2000" placeholder="Your note on this āyah…" aria-label="Note on āyah ${i+1}"></textarea><div class="row2"><button data-n="save">Save note</button>${has?`<button data-n="del">Delete note</button>`:""}<button data-n="x">Cancel</button></div><p class="small" style="margin:6px 0 0">Saving a note also bookmarks this āyah. Notes stay on this device.</p>`;
  const tx=f.querySelector("textarea");tx.value=getNote(SUR,i+1);
  f.addEventListener("click",e=>{const n=e.target.closest("[data-n]");if(!n)return;e.stopPropagation();
    if(n.dataset.n==="x"){f.remove();return}
    csKeep(card,()=>{setNote(SUR,i+1,n.dataset.n==="del"?"":tx.value);renderFull()})});
  card.querySelector(".acts").after(f);tx.focus();f.scrollIntoView({block:"nearest",behavior:"smooth"})}
/* full-surah qari + translation toggle, kept in sync with the āyah view */
$("fullRec").innerHTML=$("rec").innerHTML;$("fullRec").value=$("rec").value;
$("rec").addEventListener("change",()=>{$("fullRec").value=$("rec").value});
$("fullRec").addEventListener("change",()=>{$("rec").value=$("fullRec").value;store.set("fatiha-rec",$("rec").value);if(fullOn&&fullIdx>=0){try{stopTr()}catch(e){}playAyah(fullIdx,true)}});
setLmode(LMODE);["lmode","fullLmode"].forEach(id=>$(id).addEventListener("change",()=>setLmode($(id).value)));
