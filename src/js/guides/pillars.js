function renderPillars(open){const v=$("duaView");
  v.innerHTML=`<div class="dhead"><a class="back" href="#home">← Home</a><h1>🏛️ Pillars of Islam</h1><p>Islam is built on five pillars (al-Bukhārī 8, Muslim 16). Tap a pillar to read what it is, its key rulings and its evidence from the Qurʾān and authentic Sunnah.</p></div>
   ${dAudioHtml()}
   <div class="pilev">${dCard("pe_jibril","pillars")}</div>
   ${PIL.map(p=>`<details class="panel pil" id="pil-${p.id}"><summary><span class="dn">${p.n}</span><span><b>${escH(p.t)}</b></span></summary>
     <div class="pilbody"><p class="pilwhat">${escH(p.what)}</p><h3>Key points</h3><ul>${p.pts.map(x=>`<li>${escH(x)}</li>`).join("")}</ul>
     <h3>Evidence</h3><div class="pilev" data-ev="${p.ev.join(",")}"></div>
     <div class="dlinks">${p.links.map(([t,h])=>`<a class="bm" href="${h}">${escH(t)}</a>`).join("")}</div></div></details>`).join("")}
   ${GIVEBN}<p class="small">Arabic of every hadith is copied by program from the hadith data, with its grading; āyāt play your chosen qari. The explanations are a summary — ask a scholar for detailed rulings.</p>`;
  v.querySelectorAll("details.pil").forEach(d=>d.addEventListener("toggle",()=>{if(!d.open)return;const e=d.querySelector("[data-ev]");if(!e.innerHTML){e.innerHTML=e.dataset.ev.split(",").map(k=>dCard(k,"pillars")).join("");refLinks(e)}}));
  dAudioBind(v);refLinks(v);
  const p=open&&PIL.find(p=>p.id===open||p.ev.includes(open));if(p){const d=$("pil-"+p.id);d.open=true;setTimeout(()=>d.scrollIntoView({block:"start"}),60)}else scrollTo(0,0)}
