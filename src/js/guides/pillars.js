/* the numbered cards of every guide page (Pillars, Ḥajj, Ramaḍān, Prayers, Bidʿah, Shirk, Give). id = the DSEC section its evidence belongs to */
/* [[words|guide/section]] in a guide's text = a link to that section */
/* [[words|guide/section]] = a place in the guides, [[words|https://…]] = the page of the scholar whose ruling it is */
const pilTx=x=>escH(x).replace(/\[\[([^|\]]+)\|(https:[^\]\s]+)\]\]/g,(m,t,u)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`).replace(/\[\[([^|\]]+)\|([a-z0-9]+\/[a-z0-9]+)\]\]/g,(m,t,h)=>`<a class="seclink" href="#dua-s-${h}">${t}</a>`);
/* p.story = the chapter told in one go, above its points (owner, 2026-12-29). {{title of a point}} in it = a small number: that point, where the source stands. h = the chapter's address */
const pilStory=(p,h)=>p.story?`<div class="gdst">${p.story.map(x=>`<p>${pilTx(x).replace(/([^\s<>]*) ?\{\{(.+?)\}\}([.,;:]?)/g,(m,w,t,e)=>{const i=p.titles.map(escH).indexOf(t)+1;return i?`<span class="gdsw">${w}<a class="gdsn" href="${h}/${i}" aria-label="Point ${i}: ${t}">${i}</a>${e}</span>`:w+e})}</p>`).join("")}</div>`:"";
const pilCards=(L,h)=>L.map(p=>`<details class="panel pil" id="pil-${p.id}"><summary><span class="dn">${p.n}</span><span><b>${escH(p.t)}</b></span></summary>
     <div class="pilbody"><p class="pilwhat">${escH(p.what)}</p>${pilStory(p,h+"/"+p.id)}
     ${p.steps&&p.steps.length?`<h3>Step by step</h3><ol class="pilsteps">${p.steps.map(x=>`<li>${pilTx(x)}</li>`).join("")}</ol>`:""}
     ${p.pts&&p.pts.length?`<h3>${p.story?"Point by point":"Key points"}</h3><ul${p.story?` class="gdnum"`:""}>${p.pts.map((x,i)=>`<li>${p.titles?`<b class="ptt">${escH(p.titles[i])}</b>`:""}${pilTx(x)}</li>`).join("")}</ul>`:""}
     ${p.ev.length?`<h3>Evidence</h3><div class="pilev" data-ev="${p.ev.join(",")}"></div>`:""}
     ${p.links.length?`<div class="dlinks">${p.links.map(([t,h])=>`<a class="bm" href="${h}">${escH(t)}</a>`).join("")}</div>`:""}</div></details>`).join("");
/* “IslamQA 1234, 5678” in an element = links to those answers */
function iqLinks(el){el.innerHTML=el.innerHTML.replace(/IslamQA ((?:\d{3,6})(?:, \d{3,6})*)/g,(m,ns)=>"IslamQA "+ns.split(", ").map(x=>`<a href="https://islamqa.info/en/answers/${x}" target="_blank" rel="noopener">${x}</a>`).join(", "))}
/* evidence is filled in when a card is opened; open = a card id or a piece of evidence to go to */
function pilBind(v,L,id,open){const fill=d=>{const e=d.querySelector("[data-ev]");if(e&&!e.innerHTML){e.innerHTML=e.dataset.ev.split(",").map(k=>dCard(k,id)).join("");refLinks(e)}};
  v.querySelectorAll("details.pil").forEach(d=>{d.addEventListener("toggle",()=>{if(d.open)fill(d)});if(d.open)fill(d)});
  refLinks(v);if(id==="ramadan")darsLinks(v);
  const [c,n]=(open||"").split("/"),p=c&&L.find(p=>p.id===c||p.ev.includes(c));if(p){const d=$("pil-"+p.id),to=n&&d.querySelectorAll(".pilsteps>li,.pilbody>ul>li")[n-1]||d;d.open=true;fill(d);setTimeout(()=>to.scrollIntoView({block:to===d?"start":"center"}),60)}else scrollTo(0,0)}
const GD_PIL={id:"pillars",t:"Pillars of Islam",top:["pe_jibril"],secs:PIL,intro:"Islam is built on five pillars. Tap a pillar to read what it is, its key rulings and its evidence from the Qurʾān and authentic Sunnah.",
  foot:"Arabic of every hadith is copied by program from the hadith data, with its grading; āyāt play your chosen qari. The explanations are a summary — ask a scholar for detailed rulings."};
