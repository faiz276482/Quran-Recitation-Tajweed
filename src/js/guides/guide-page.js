/* a section for someone in deep distress: people to call come first (Tele-MANAS: India's national line, day and night; KIRAN was merged into it in 2024) */
const duHelp=about=>`<div class="lkbox duhelp"><p>${escH(about)}</p><p><b>If you are thinking of ending your life, please talk to someone now.</b></p></div>
  <div class="ducall"><a class="lkgo" href="tel:14416">📞 Tele-MANAS 14416</a><a class="lksec" href="tel:18008914416">📞 1800-891-4416</a><a class="lksec" href="tel:112">📞 Emergency 112</a></div>
  <div class="dhead"><p>These are for India, free, day and night. Elsewhere call your local emergency number or a crisis line, and tell someone you trust.</p></div>`;
/* the section a guide is bookmarked as, where its name differs */
const GD_ID={ramadan:"ramguide",hajj:"hajjguide"};
/* what the drawing says at the top of each guide: t title (if not the guide's own) · s small line · ev the closed row with the opening evidence: title, sources · n the heading over the chapters */
const GD_UI={pillars:{s:"al-Bukhārī 8 · Muslim 16",ev:["The hadith of the pillars","Muslim 8"],n:"The five pillars"},
 hajjguide:{s:"Step by step, with the evidence",ev:["“Take your rites from me”","Muslim 1297, al-Bukhārī 1773"]},
 ramguide:{s:"Fasting, ʿĪd and qurbānī",ev:["The āyah of Ramaḍān","al-Baqarah 2:185"]},
 bidah:{t:"Bidʿah & Shirk",s:"How to stay safe",ev:["“This day I have perfected your religion”","al-Māʾidah 5:3, al-Bukhārī 2697"]},
 shirk:{t:"Bidʿah & Shirk",s:"The one sin not forgiven",ev:["The evidence","an-Nisāʾ 4:48, al-Bukhārī 4477"],top:1},
 prayers:{s:"Sunnah and special prayers",top:1},give:{t:"Instead of a coffee, give",s:"For the needy, not for me"}};
/* every guide has the same parts: header (+ tabs) · its own rows · the opening evidence, folded · the chapters in one box */
function renderGuide(G,open){const c=open&&open.split("/")[0],id0=GD_ID[G.id]||G.id;if(id0!=="give"&&gdCards()){if(open&&!G.top.includes(open)&&gdChapter(G,id0,open))return}if(id0==="virasat"&&(c==="calc"||c==="result"))return renderIh(c);   /* a card's address opens its chapter in the list */
  const v=$("duaView"),id=GD_ID[G.id]||G.id,U=GD_UI[id],evs=`<div class="pilev">${G.top.map(k=>dCard(k,G.id)).join("")}</div>`,about=`<div class="dhead"><p>${escH(G.intro)}</p></div>`;
  v.innerHTML=`${lkHead(U.t||G.t,{s:U.s,...(G.back?{b:G.back[0],bt:G.back[1].replace("← ","")}:id==="give"?{}:{b:"#dua-s-guides",bt:"All Islamic guides"}),x:(id==="give"?"":gdShareB(id))+duBtns(id)})}
   ${id==="give"?"":`<div class="lkhx">${G.tabs?`<div class="vt gtabs" role="tablist"><a href="#dua-s-bidah" role="tab" aria-pressed="${G.id==="bidah"}">Bidʿah</a><a href="#dua-s-shirk" role="tab" aria-pressed="${G.id==="shirk"}">Shirk</a></div>`:""}${gdSwitch()}</div>`}
   ${U.top?about:""}${id!=="give"&&gdCards()?gdOn(id):""}${id==="virasat"?ihCard():""}
   ${id==="give"?giveHTML(G,evs):`${id==="ramguide"?`${ramBanHTML()}<div class="lkset">${lkRow({h:"#ramadan-calendar",e:"🗓️",t:"Suḥūr and iftār times",s:"For your place, day by day"})}<div data-owed="f"></div>${lkFold({e:"▶️",t:"Learn from a scholar",s:"4 lessons by Shaikh Abdullah Abdur Rasheed Madani"},RMDM)}</div>`:""}
   ${U.ev?`<div id="gdEv">${lkFold({e:"📖",t:U.ev[0],s:U.ev[1]+" · read or listen"},(U.top?"":about)+evs)}</div><h2 class="lklab">${U.n||G.secs.filter(x=>+x.n).length+" chapters"}</h2>`:""}
   ${gdCards()?gdTiles(id,G.secs):`<div class="lkset">${pilCards(G.secs,"#dua-s-"+id)}</div>`}${GIVEBN}`}
   <p class="small gdfoot">${escH(G.foot)}</p>`;
  if(id!=="give"&&gdCards()){refLinks(v);scrollTo(0,0)}else{v.querySelectorAll(".pilbody li").forEach(iqLinks);pilBind(v,G.secs,G.id,open)}if(open&&G.top.includes(open)&&$("gdEv"))$("gdEv").firstElementChild.open=true;owFill(v)}
/* “Instead of a coffee, give”: nothing folded */
function giveHTML(G,evs){const [O,T]=G.secs;
  return `<div class="lkbox gvin"><p>${escH(G.intro)}</p></div>
   <h2 class="lklab" id="pil-${O.id}">${escH(O.t)}</h2><div class="dhead"><p>${escH(O.what)}</p></div>
   ${O.orgs.map(([n,d,u])=>`<div class="lkbox gvin"><b>${escH(n)}</b><p>${escH(d)}</p><a class="lksec" href="${u}" target="_blank" rel="noopener">Open their site</a></div>`).join("")}
   <h2 class="lklab" id="pil-${T.id}">${escH(T.t)}</h2><div class="dhead"><p>${escH(T.what)}</p></div><ul class="lkset gvtips">${T.pts.map(x=>`<li>${pilTx(x)}</li>`).join("")}</ul>
   <div class="dlinks">${T.links.map(([t,h])=>`<a class="bm" href="${h}">${escH(t)}</a>`).join("")}</div><h2 class="lklab">Why give</h2>${evs}`}
const GIVEBN=lkRow({h:"#dua-s-give",e:"💚",t:"Buy me a coffee?",s:"Instead, give your ṣadaqah & zakāh to the needy — for your ākhirah and mine.",cls:"lkc"});
function dSection(id,open){const GD={guides:()=>renderGuides(),pillars:()=>renderGuide(GD_PIL,open),hajjguide:()=>renderGuide(HAJJ,open),give:()=>renderGuide(GIVE,open),prayers:()=>renderGuide(PRAYERS,open),ramguide:()=>renderGuide(RAMADAN,open),bidah:()=>renderGuide(BIDAH,open),shirk:()=>renderGuide(SHIRK,open)};
  if(GD[id])return GD[id]();if(GD_ALL[id])return renderGuide(GD_ALL[id](),open);const s=DSEC.find(x=>x.id===id),v=$("duaView");if(!s){location.hash="#dua";return}const DB={b:"#dua",bt:"Duʿāʾ & Dhikr"};
  if(s.soon){v.innerHTML=`${lkHead(s.t,DB)}<div class="panel" style="text-align:center"><div style="font-size:44px">${emH(s.em)}</div><p><b>Coming soon, in shāʾ Allāh.</b></p><p class="small">Being prepared with the same checks: Arabic copied from the hadith or Quran, references, gradings, translation and audio.</p></div>`;scrollTo(0,0);return}
  const cards=vwCards("du-view")&&!!open&&s.items.includes(open),N=$("namazView");if(N&&N.querySelector(".dsec"))N.innerHTML="";   /* the same list may stand on the Namaz page: only one at a time */
  v.innerHTML=lkHead(s.t,{...(cards?{b:"#dua-s-"+id,bt:s.t}:s.tab==9?{}:DB),x:duBtns(id)})+dSecHTML(s,cards);dSecWire(v,s,open,cards);refLinks(v);scrollTo(0,0)}
/* THE LIST OF A SECTION, the same on the duʿāʾ page and on Namaz → After (owner, 2026-12-27): search, Play all, Cards or List, the duʿāʾ, what belongs under them. dSecWire(root, s, open, cards) makes it work */
function dSecHTML(s,cards){const fav=dFav(),day=DU_DAY.includes(s.id),af=s.id==="after",when=k=>!af?"":AF_WHEN[k]||(AF_MAY.includes(k)?"You may add it: a suggestion of this app":"");
  return `<div class="lkhx"><div class="row2">${cards?"":`<input class="search" id="dSQ" type="search" placeholder="Search here" aria-label="Search this section" autocomplete="off">`}<button class="lkgo play${cards?" lkfull":""}" id="dPlayAll">▶ Play all</button></div>${cards?"":vwSwitch("du-view")}</div>
   ${cards?"":`${s.help?duHelp(s.about):s.about?`<div class="dhead"><p>${escH(s.about)}</p></div>`:""}${s.links?`<div class="dlinks">${s.links.map(([t,h])=>`<a class="bm" href="${h}">${escH(t)}</a>`).join("")}</div>`:""}`}
   <ol class="dlist dsec${cards?" rail":""}"${cards?` tabindex="0" aria-label="Duʿāʾ cards, swipe left or right"`:""}>${s.items.map((k,i)=>`<li id="dli-${k}"><details data-dk="${k}"><summary><span class="dn">${i+1}</span><span><span class="duat">${i+1} of ${s.items.length}</span><b>${escH((s.tt&&s.tt[k])||dTitle(k))}</b>${when(k)?`<small class="dwhen">${when(k)}</small>`:""}</span>${cards?"":`<span class="dx"></span>`}<button class="dfav${fav.has(k)?" on":""}" data-dfav="${k}" aria-label="Bookmark">${bmk(fav.has(k))}</button></summary><div class="dbody"></div></details></li>`).join("")}</ol>
   ${cards?"":`<div class="duinfo">${af?nzAfterMore():""}${day?lkFold({e:"ℹ️",t:"About these adhkār",s:"Where they come from, and what was left out"},`<p>Collected from Ḥiṣn al-Muslim and checked against the hadith. Where al-Albānī and Zubair ʿAlī Zaʾī differ on a grading, the card says “scholars differ”. Left out because they are weak or disputed:</p><ul>${DLEFT().map(t=>`<li>${escH(t)}</li>`).join("")}</ul>`):""}
   ${s.weak?lkFold({e:"ℹ️",t:"Left out: weak or not proven",s:"Commonly said, not listed above"},`<p>These are commonly said but their chains are weak, so they are not listed above (the Ahl al-Ḥadīth way: act only on what is authentic).</p><ul>${s.weak.map(t=>`<li>${escH(t)}</li>`).join("")}</ul>`):""}</div>`}`}
function dSecWire(v,s,open,cards){const id=s.id,inList=!vwCards("du-view"),ol=v.querySelector(".dsec");$("dPlayAll").onclick=()=>dPlayAll(s);
  if(cards)duCards(ol,s,open);else if(inList)foldList(ol,{at:open?s.items.indexOf(open):-1,fill:i=>dCard(s.items[i],s.id)});
  if(!cards){if(!inList)ol.addEventListener("click",e=>{const d=e.target.closest("summary")&&!e.target.closest("[data-dfav]")&&e.target.closest("details[data-dk]");if(d){e.preventDefault();dSecGo(id,d.dataset.dk)}});
    $("dSQ").oninput=()=>{const q=$("dSQ").value.trim().toLowerCase();s.items.forEach((k,i)=>{const x=nzd()[k]||{};ol.children[i].classList.toggle("hide",!!q&&![(s.tt&&s.tt[k])||dTitle(k),NZ_EN[k]||x.en||"",x.ur||"",x.ar||"",x.tr||""].join(" ").toLowerCase().includes(q))})};if(DU_CNT.includes(id))duTick(s)}}
/* where the list stands: its cards open on the same page, #dua-s-<id>/<key> or, on the Namaz page, #namaz-after/<key> (owner, 2026-12-27: the same code, and one stays in Namaz) */
const dBase=id=>location.hash.startsWith("#namaz")?"#namaz-after":"#dua-s-"+id;
function dSecGo(id,k){location.hash=`${dBase(id)}/${encodeURIComponent(k)}`}
document.addEventListener("click",e=>{const f=e.target.closest("[data-dfav]");if(f){e.preventDefault();e.stopPropagation();const s=dFav(),k=f.dataset.dfav;s.has(k)?s.delete(k):s.add(k);store.set("dua-fav",[...s]);f.innerHTML=bmk(s.has(k));f.classList.toggle("on",s.has(k));f.setAttribute("aria-pressed",String(s.has(k)));return}
  const q=e.target.closest("[data-dqplay]");if(q){dQuranPlay(q)}});
