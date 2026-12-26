/* QURAN PAGE: the green "Continue reading" card at the top and ⋯ on a sūrah (play, collection, save audio, bookmark, hifz). The list itself: surah-list.js */
function quranTop(){const L=store.get("last-read"),ok=L&&SURAHS[L.s-1]&&L.a<=SURAHS[L.s-1][4];
  $("qCont").innerHTML=ok?`<a class="qcont" href="#surah-${L.s}-${L.a}"><span><small>Continue reading</small><b>${escH(SURAHS[L.s-1][1])} ${L.s}:${L.a}</b><small>Page ${khPage(gid(L.s,L.a))}</small></span><i>Go on</i></a>`:""}
function surahMenu(n){const t=SURAHS[n-1][1],st=stars.has(n),hz=rvKnown(rvGet(),n)===SURAHS[n-1][4],r=(k,e,t,s)=>lkRow({e,t,s,at:`data-smk="${k}"`});
  const el=csOpen(`${n}. ${t}`,`<div class="lkbox">${r("play","▶️","Play it","The whole sūrah, by your qari")}${r("col","📁","Add to a collection")}${r("save","📥","Save audio","To listen without internet")}${r("star","🔖",st?"Bookmarked ✓":"Bookmark it",st?"Tap to take it off":"Find it again under “Bookmarked”")}${r("hifz","🧠",hz?"In my hifz ✓":"Add to my hifz",hz?"Open the revision plan":"The app tells you when to revise it")}${lkRow({h:"#surah-"+n,e:"ℹ️",t:"About this sūrah",s:"History, virtues, Sunnah times"})}</div>`);
  el.addEventListener("click",e=>{const b=e.target.closest("[data-smk],a");if(!b)return;const k=b.dataset.smk;el.remove();
    if(k==="play")cpStart({id:"",name:t,items:[{u:"1",s:n,r:1}]},0);
    else if(k==="col")colAyahSheet(n);
    else if(k==="save")qdSheet(n);
    else if(k==="star"){st?stars.delete(n):stars.add(n);store.set("stars",[...stars]);renderList()}
    else if(k==="hifz"){if(hz)location.hash="#hifz-plan";else{const X=rvGet();rvPut(X,n,1,SURAHS[n-1][4]);rvSave(X);rvAdded(X,n,1,SURAHS[n-1][4])}}})}
