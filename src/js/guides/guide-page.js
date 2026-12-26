/* the section a guide is bookmarked as, where its name differs */
const GD_ID={ramadan:"ramguide",hajj:"hajjguide"};
function renderGuide(G,open){const v=$("duaView");
  v.innerHTML=`${lkHead(G.t,{...(G.back?{b:G.back[0],bt:G.back[1]}:{}),x:duBtns(GD_ID[G.id]||G.id)})}<div class="dhead"><p>${escH(G.intro)}</p></div>
   ${G.id==="ramadan"?(ramBanHTML()||lkRow({h:"#ramadan-calendar",e:"📅",t:"Ramaḍān calendar",s:"Suḥūr and iftār times for every day of Ramaḍān, for your place",cls:"lkc"})):""}
   ${G.tabs?`<div class="vt gtabs" role="tablist"><a href="#dua-s-bidah" role="tab" aria-pressed="${G.id==="bidah"}">🛡️ Bidʿah</a><a href="#dua-s-shirk" role="tab" aria-pressed="${G.id==="shirk"}">⚠️ Shirk</a></div>`:""}
   ${G.id==="ramadan"?`<div data-owed="f"></div>`+RMDM:""}
   ${G.top.length&&G.id!=="give"?`<div class="pilev">${G.top.map(k=>dCard(k,G.id)).join("")}</div>`:""}
   ${pilCards(G.secs,G.secs.length<3)}
   ${G.id==="give"?`<h2 style="margin:18px 0 6px">Why give</h2><div class="pilev">${G.top.map(k=>dCard(k,G.id)).join("")}</div>`:GIVEBN}
   <p class="small">${escH(G.foot)}</p>`;
  pilBind(v,G.secs,G.id,open);owFill(v)}
const GIVEBN=lkRow({h:"#dua-s-give",e:"💚",t:"Buy me a coffee?",s:"Instead, give your ṣadaqah & zakāh to the needy — for your ākhirah and mine.",cls:"lkc"});
function dSection(id,open){const GD={pillars:()=>renderPillars(open),hajjguide:()=>renderGuide(HAJJ,open),give:()=>renderGuide(GIVE,open),prayers:()=>renderGuide(PRAYERS,open),ramguide:()=>renderGuide(RAMADAN,open),bidah:()=>renderGuide(BIDAH,open),shirk:()=>renderGuide(SHIRK,open)};
  if(GD[id])return GD[id]();const s=DSEC.find(x=>x.id===id),v=$("duaView");if(!s){location.hash="#dua";return}const DB={b:"#dua",bt:"Duʿāʾ & Dhikr"};
  if(s.soon){v.innerHTML=`${lkHead(s.t,DB)}<div class="panel" style="text-align:center"><div style="font-size:44px">${emH(s.em)}</div><p><b>Coming soon, in shāʾ Allāh.</b></p><p class="small">Being prepared with the same checks: Arabic copied from the hadith or Quran, references, gradings, translation and audio.</p></div>`;scrollTo(0,0);return}
  const fav=dFav();
  const cards=!!open&&s.items.includes(open),day=DU_DAY.includes(id);
  v.innerHTML=`${lkHead(s.t,{...(cards?{b:"#dua-s-"+id,bt:s.t}:s.tab==9?{}:DB),x:duBtns(id)})}
   <div class="lkhx"><div class="row2">${cards?"":`<input class="search" id="dSQ" type="search" placeholder="Search here" aria-label="Search this section" autocomplete="off">`}<button class="lkgo play${cards?" lkfull":""}" id="dPlayAll">▶ Play all</button></div></div>
   ${cards?"":`${s.about?`<div class="dhead"><p>${escH(s.about)}</p></div>`:""}${s.links?`<div class="dlinks">${s.links.map(([t,h])=>`<a class="bm" href="${h}">${escH(t)}</a>`).join("")}</div>`:""}`}
   <ol class="dlist dsec${cards?" cards":""}"${cards?` tabindex="0" aria-label="Duʿāʾ cards, swipe left or right"`:""}>${s.items.map((k,i)=>`<li id="dli-${k}"><details data-dk="${k}"><summary><span class="dn">${i+1}</span><span><span class="duat">${i+1} of ${s.items.length}</span><b>${escH((s.tt&&s.tt[k])||dTitle(k))}</b></span>${cards?"":`<span class="dx"></span>`}<button class="dfav${fav.has(k)?" on":""}" data-dfav="${k}" aria-label="Bookmark">${bmk(fav.has(k))}</button></summary><div class="dbody"></div></details></li>`).join("")}</ol>
   ${cards?"":`<div class="duinfo">${day?lkFold({e:"ℹ️",t:"About these adhkār",s:"Where they come from, and what was left out"},`<p>Collected from Ḥiṣn al-Muslim and checked against the hadith. Where al-Albānī and Zubair ʿAlī Zaʾī differ on a grading, the card says “scholars differ”. Left out because they are weak or disputed:</p><ul>${DLEFT().map(t=>`<li>${escH(t)}</li>`).join("")}</ul>`):""}
   ${s.weak?lkFold({e:"ℹ️",t:"Left out: weak or not proven",s:"Commonly said, not listed above"},`<p>These are commonly said but their chains are weak, so they are not listed above (the Ahl al-Ḥadīth way: act only on what is authentic).</p><ul>${s.weak.map(t=>`<li>${escH(t)}</li>`).join("")}</ul>`):""}</div>`}`;
  $("dPlayAll").onclick=()=>dPlayAll(s);refLinks(v);scrollTo(0,0);const ol=v.querySelector(".dsec");
  if(cards)duCards(ol,s,open);
  else{ol.addEventListener("click",e=>{const d=e.target.closest("summary")&&!e.target.closest("[data-dfav]")&&e.target.closest("details[data-dk]");if(d){e.preventDefault();location.hash=`#dua-s-${id}/${encodeURIComponent(d.dataset.dk)}`}});
    $("dSQ").oninput=()=>{const q=$("dSQ").value.trim().toLowerCase();s.items.forEach((k,i)=>{const x=nzd()[k]||{};ol.children[i].classList.toggle("hide",!!q&&![(s.tt&&s.tt[k])||dTitle(k),NZ_EN[k]||x.en||"",x.ur||"",x.ar||"",x.tr||""].join(" ").toLowerCase().includes(q))})};if(day)duTick(s)}}
document.addEventListener("click",e=>{const f=e.target.closest("[data-dfav]");if(f){e.preventDefault();e.stopPropagation();const s=dFav(),k=f.dataset.dfav;s.has(k)?s.delete(k):s.add(k);store.set("dua-fav",[...s]);f.innerHTML=bmk(s.has(k));f.classList.toggle("on",s.has(k));f.setAttribute("aria-pressed",String(s.has(k)));return}
  const q=e.target.closest("[data-dqplay]");if(q){dQuranPlay(q)}});
