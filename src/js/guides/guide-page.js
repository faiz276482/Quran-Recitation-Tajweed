function renderGuide(G,open){const v=$("duaView");
  v.innerHTML=`<div class="dhead"><a class="back" href="${(G.back||["#home"])[0]}">${escH((G.back||[0,"← Home"])[1])}</a><h1>${G.em} ${escH(G.t)}</h1><p>${escH(G.intro)}</p></div>
   ${G.id==="ramadan"?(ramBanHTML()||`<a class="givebn nzmore" href="#ramadan-calendar"><span class="gvcup" aria-hidden="true">📅</span><span><b>Ramaḍān calendar</b><small>Suḥūr and iftār times for every day of Ramaḍān, for your place</small></span><span aria-hidden="true">→</span></a>`):""}
   ${G.tabs?`<div class="vt gtabs" role="tablist"><a href="#dua-s-bidah" role="tab" aria-pressed="${G.id==="bidah"}">🛡️ Bidʿah</a><a href="#dua-s-shirk" role="tab" aria-pressed="${G.id==="shirk"}">⚠️ Shirk</a></div>`:""}
   ${G.id==="ramadan"?RMDM:""}
   ${G.top.length||G.secs.some(x=>x.ev.length)?dAudioHtml():""}
   ${G.top.length&&G.id!=="give"?`<div class="pilev">${G.top.map(k=>dCard(k,G.id)).join("")}</div>`:""}
   ${G.secs.map(p=>`<details class="panel pil" id="pil-${p.id}"${G.secs.length<3?" open":""}><summary><span class="dn">${p.n}</span><span><b>${escH(p.t)}</b></span></summary>
     <div class="pilbody"><p class="pilwhat">${escH(p.what)}</p>
     ${p.orgs?`<div class="gvorgs">${p.orgs.map(([n,d,u])=>`<a class="gvorg" href="${u}" target="_blank" rel="noopener"><b>${escH(n)} ↗</b><small>${escH(d)}</small></a>`).join("")}</div>`:""}
     ${p.steps&&p.steps.length?`<h3>Step by step</h3><ol class="pilsteps">${p.steps.map(x=>`<li>${escH(x)}</li>`).join("")}</ol>`:""}
     ${p.pts&&p.pts.length?`<h3>Key points</h3><ul>${p.pts.map(x=>`<li>${escH(x)}</li>`).join("")}</ul>`:""}
     ${p.ev.length?`<h3>Evidence</h3><div class="pilev" data-ev="${p.ev.join(",")}"></div>`:""}
     ${p.links.length?`<div class="dlinks">${p.links.map(([t,h])=>`<a class="bm" href="${h}">${escH(t)}</a>`).join("")}</div>`:""}</div></details>`).join("")}
   ${G.id==="give"?`<h2 style="margin:18px 0 6px">Why give</h2><div class="pilev">${G.top.map(k=>dCard(k,G.id)).join("")}</div>`:GIVEBN}
   <p class="small">${escH(G.foot)}</p>`;
  const fill=d=>{const e=d.querySelector("[data-ev]");if(e&&!e.innerHTML){e.innerHTML=e.dataset.ev.split(",").map(k=>dCard(k,G.id)).join("");refLinks(e)}};
  v.querySelectorAll("details.pil").forEach(d=>{d.addEventListener("toggle",()=>{if(d.open)fill(d)});if(d.open)fill(d)});
  dAudioBind(v);refLinks(v);if(G.id==="ramadan")darsLinks(v);
  const p=open&&G.secs.find(p=>p.id===open||p.ev.includes(open));if(p){const d=$("pil-"+p.id);d.open=true;fill(d);setTimeout(()=>d.scrollIntoView({block:"start"}),60)}else scrollTo(0,0)}
const GIVEBN=`<a class="givebn" href="#dua-s-give"><span class="gvcup" aria-hidden="true">☕</span><span><b>Buy me a coffee?</b><small>Instead, give your ṣadaqah &amp; zakāh to the needy — for your ākhirah and mine.</small></span><span aria-hidden="true">→</span></a>`;
function dSection(id,open){const GD={pillars:()=>renderPillars(open),hajjguide:()=>renderGuide(HAJJ,open),give:()=>renderGuide(GIVE,open),prayers:()=>renderGuide(PRAYERS,open),ramguide:()=>renderGuide(RAMADAN,open),bidah:()=>renderGuide(BIDAH,open),shirk:()=>renderGuide(SHIRK,open)};
  if(GD[id]){const r=GD[id](),h=$("duaView").querySelector(".dhead");if(h&&!h.querySelector(".dsfav"))h.insertAdjacentHTML("beforeend",dSecFavBtn(id));return r}const s=DSEC.find(x=>x.id===id),v=$("duaView");if(!s){location.hash="#dua";return}
  if(s.soon){v.innerHTML=`<a class="back" href="#dua">← Duʿāʾ &amp; Dhikr</a><div class="panel" style="text-align:center;margin-top:8px"><div style="font-size:44px">${emH(s.em)}</div><h1 style="margin:4px 0">${escH(s.t)}</h1><p><b>Coming soon, in shāʾ Allāh.</b></p><p class="small">Being prepared with the same checks: Arabic copied from the hadith or Quran, references, gradings, translation and audio.</p></div>`;scrollTo(0,0);return}
  const fav=dFav();
  v.innerHTML=`<div class="dhead" style="background:${s.bg}">${s.tab==9?`<a class="back" href="#home" >← Home</a>`:`<a class="back" href="#dua" >← Duʿāʾ &amp; Dhikr</a>`}<h1>${emH(s.em)} ${escH(s.t)}</h1>${s.about?`<p>${escH(s.about)}</p>`:""}${dSecFavBtn(id)}</div>
   ${s.links?`<div class="dlinks">${s.links.map(([t,h])=>`<a class="bm" href="${h}">${escH(t)}</a>`).join("")}</div>`:""}
   ${dAudioHtml()}
   ${id==="morning"||id==="evening"?`<details class="panel small"><summary><b>ⓘ About these adhkār</b></summary><p>Collected from Ḥiṣn al-Muslim and checked against the hadith. Where al-Albānī and Zubair ʿAlī Zaʾī differ on a grading, the card says “scholars differ”. Left out because they are weak or disputed:</p><ul>${DLEFT().map(t=>`<li>${escH(t)}</li>`).join("")}</ul></details>`:""}
   ${s.weak?`<details class="panel small"><summary><b>ⓘ Left out — weak or not proven</b></summary><p>These are commonly said but their chains are weak, so they are not listed above (the Ahl al-Ḥadīth way: act only on what is authentic).</p><ul>${s.weak.map(t=>`<li>${escH(t)}</li>`).join("")}</ul></details>`:""}
   <ol class="dlist dsec">${s.items.map((k,i)=>`<li id="dli-${k}"><details${k===open?" open":""} data-dk="${k}"><summary><span class="dn">${i+1}</span><span><b>${escH((s.tt&&s.tt[k])||dTitle(k))}</b></span><button class="dfav${fav.has(k)?" on":""}" data-dfav="${k}" aria-label="Bookmark">${fav.has(k)?"★":"☆"}</button></summary><div class="dbody">${k===open?dCard(k,id):""}</div></details></li>`).join("")}</ol>
   <div class="dbar"><button class="play" id="dPlayAll">▶ Play all</button></div>`;
  v.querySelectorAll("details[data-dk]").forEach(d=>d.addEventListener("toggle",()=>{if(d.open){const b=d.querySelector(".dbody");if(!b.innerHTML)b.innerHTML=dCard(d.dataset.dk,id);refLinks(b)}}));
  $("dPlayAll").onclick=()=>dPlayAll(s);dAudioBind(v);refLinks(v);
  if(open){const el=$("dli-"+open);el&&setTimeout(()=>{el.scrollIntoView({block:"start"});el.classList.add("duhl");setTimeout(()=>el.classList.remove("duhl"),2500)},60)}else scrollTo(0,0)}
document.addEventListener("click",e=>{const f=e.target.closest("[data-dfav]");if(f){e.preventDefault();e.stopPropagation();const s=dFav(),k=f.dataset.dfav;s.has(k)?s.delete(k):s.add(k);store.set("dua-fav",[...s]);f.textContent=f.dataset.lbl?(s.has(k)?"★ Bookmarked":"☆ Bookmark this section"):s.has(k)?"★":"☆";f.classList.toggle("on",s.has(k));if(f.dataset.lbl)f.setAttribute("aria-pressed",String(s.has(k)));return}
  const q=e.target.closest("[data-dqplay]");if(q){dQuranPlay(q)}});
