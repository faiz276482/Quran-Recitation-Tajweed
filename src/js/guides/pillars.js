/* the numbered cards of every guide page (Pillars, Ḥajj, Ramaḍān, Prayers, Bidʿah, Shirk, Give). id = the DSEC section its evidence belongs to */
/* [[words|guide/section]] in a guide's text = a link to that section */
const pilTx=x=>escH(x).replace(/\[\[([^|\]]+)\|([a-z0-9]+\/[a-z0-9]+)\]\]/g,(m,t,h)=>`<a class="seclink" href="#dua-s-${h}">${t}</a>`);
const pilCards=(L,open)=>L.map(p=>`<details class="panel pil" id="pil-${p.id}"${open?" open":""}><summary><span class="dn">${p.n}</span><span><b>${escH(p.t)}</b></span></summary>
     <div class="pilbody"><p class="pilwhat">${escH(p.what)}</p>
     ${p.orgs?`<div class="gvorgs">${p.orgs.map(([n,d,u])=>`<a class="gvorg" href="${u}" target="_blank" rel="noopener"><b>${escH(n)} ↗</b><small>${escH(d)}</small></a>`).join("")}</div>`:""}
     ${p.steps&&p.steps.length?`<h3>Step by step</h3><ol class="pilsteps">${p.steps.map(x=>`<li>${pilTx(x)}</li>`).join("")}</ol>`:""}
     ${p.pts&&p.pts.length?`<h3>Key points</h3><ul>${p.pts.map(x=>`<li>${pilTx(x)}</li>`).join("")}</ul>`:""}
     ${p.ev.length?`<h3>Evidence</h3><div class="pilev" data-ev="${p.ev.join(",")}"></div>`:""}
     ${p.links.length?`<div class="dlinks">${p.links.map(([t,h])=>`<a class="bm" href="${h}">${escH(t)}</a>`).join("")}</div>`:""}</div></details>`).join("");
/* evidence is filled in when a card is opened; open = a card id or a piece of evidence to go to */
function pilBind(v,L,id,open){const fill=d=>{const e=d.querySelector("[data-ev]");if(e&&!e.innerHTML){e.innerHTML=e.dataset.ev.split(",").map(k=>dCard(k,id)).join("");refLinks(e)}};
  v.querySelectorAll("details.pil").forEach(d=>{d.addEventListener("toggle",()=>{if(d.open)fill(d)});if(d.open)fill(d)});
  dAudioBind(v);refLinks(v);if(id==="ramadan")darsLinks(v);
  const p=open&&L.find(p=>p.id===open||p.ev.includes(open));if(p){const d=$("pil-"+p.id);d.open=true;fill(d);setTimeout(()=>d.scrollIntoView({block:"start"}),60)}else scrollTo(0,0)}
function renderPillars(open){const v=$("duaView");
  v.innerHTML=`<div class="dhead"><a class="back" href="#home">← Home</a><h1>🏛️ Pillars of Islam</h1><p>Islam is built on five pillars (al-Bukhārī 8, Muslim 16). Tap a pillar to read what it is, its key rulings and its evidence from the Qurʾān and authentic Sunnah.</p></div>
   ${dAudioHtml()}
   <div class="pilev">${dCard("pe_jibril","pillars")}</div>
   ${pilCards(PIL)}
   ${GIVEBN}<p class="small">Arabic of every hadith is copied by program from the hadith data, with its grading; āyāt play your chosen qari. The explanations are a summary — ask a scholar for detailed rulings.</p>`;
  pilBind(v,PIL,"pillars",open)}
