/* SHARE A GUIDE (owner, 2026-12-28): a share button at the top of every guide's main page (also How to pray and the Zakat rules, GD_OUT) and of “All Islamic guides”. It shares the page's
   link and a picture of the page: its title, what it is about and its chapters, drawn by sharePic like everything else that is shared
   (a web page cannot photograph the screen itself). Nothing typed here: every word comes from the guide's own data. */
const gdShareB=id=>`<button type="button" class="lkic" data-gdshare="${id}" aria-label="Share this guide">${icn("share")}</button>`;
function gdShare(id){let t,s="",intro="",parts;
  if(id==="guides"){t="All Islamic guides";s="Every topic, with the evidence";parts=GD_PAGE.map(([h,L])=>h+"\n"+L.map(([,e,n])=>e+" "+n).join("\n"))}
  else if(GD_OUT[id]){[,,t,s]=GD_PAGE.flatMap(x=>x[1]).find(x=>x[0]===id);const S=secsOf(GD_OUT[id].page()),q=S.T.content.querySelector(".qcont b");parts=[(q?["▶ "+q.textContent]:[]).concat(S.secs.map(p=>(p.e||"•")+" "+p.t)).join("\n")]}
  else{const G=GD_ALL[id]&&GD_ALL[id]();if(!G)return;const U=GD_UI[id]||{};t=U.t||G.t;s=U.s||"";intro=G.intro||"";
    parts=[G.secs.map(p=>{const e=gdEm(id,p);return (e&&!e.startsWith("<")&&!e.startsWith("svg:")?e:"•")+" "+p.t}).join("\n")]}
  const words=[intro,...parts].filter(Boolean);
  shareIt({title:t,pic:{k:"ISLAMIC GUIDE",t,b:[...words.map(x=>["e",escH(x)]),["m",escH(s)]]},text:`${t}${s?"\n"+s:""}\n\n${words.join("\n\n")}`,url:shUrl(GD_OUT[id]?GD_OUT[id].h:"#dua-s-"+id)})}
document.addEventListener("click",e=>{const b=e.target.closest("[data-gdshare]");if(!b)return;e.preventDefault();gdShare(b.dataset.gdshare)});
