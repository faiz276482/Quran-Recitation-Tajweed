/* THE MUṢḤAF LOADS AHEAD (owner, 2026-12-26). All pages of the open sūrah stand in the book at once; what one had to wait for was the page-turning
   library, and the sūrah before and after, whose edge pages belong to the book. They are fetched while the phone is idle, two sūrahs each way while the
   Muṣḥaf is open, so turning past the last page goes on without a download. The page turn itself is not touched. Not with the phone's data saver on */
let musAheadT=0;
function musAhead(){clearTimeout(musAheadT);musAheadT=setTimeout(()=>whenIdle(async()=>{if(!/^#surah-/.test(location.hash)||(navigator.connection||{}).saveData)return;
  const near=[1,-1].concat(view==="mus"?[2,-2]:[]).map(d=>nextSurah(d)).filter(Boolean);musLib().catch(()=>{});for(const n of near)try{await loadSurah(n,{quiet:1})}catch(e){}}),1200)}
addEventListener("hashchange",musAhead);$("vt").addEventListener("click",musAhead);musAhead();
