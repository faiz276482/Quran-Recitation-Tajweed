/* Books of the library that hadith-api does not have: the app's own file /data/hadith-lib/<book>.json, made by program (scripts/make_hadith_<book>.py).
   <book>-tr.json = {"<number>":[english, urdu, translator's note]}: AI-written from that Arabic (scripts/make_hadith_own_tr.py), 🤖 and behind a tap like
   every AI translation; no published one is free to copy, so the card also links to pages that have one. The Arabic has no vowel marks, so it is not read aloud and not practised (both would guess the vowels). Format: {babs:[…], h:[[number, bab, text, [[grade key, the scholar's words, part]]]]}
   341.2 = the second report the edition prints under 341. Test: t160 */
const HB_OWN={adab:{by:"Al-Albani",
  tr:n=>{const k=Math.floor(n);return [["English","https://en.tohed.com/hadith/al-adab-al-mufrad/"+k],["اردو","https://tohed.com/hadith/adab-al-mufrad/"+k+"/"]]},
  credit:`Text and gradings: <a href="https://openiti.org/" target="_blank" rel="noopener">OpenITI</a>, CC BY-NC-SA 4.0. The 🤖 English and Urdu were written by AI from this Arabic, under the same licence. Numbers are M. Fuʾād ʿAbd al-Bāqī’s, the ones people cite. Every grade is al-Albānī’s, as printed with the hadith.`}};
const HOWN={};
const hOwnGet=f=>fetch(`/data/hadith-lib/${f}.json`).then(r=>{if(!r.ok)throw new Error("HTTP "+r.status);return r.json()});
const hOwn=b=>HOWN[b]||(HOWN[b]=Promise.all([hOwnGet(b),hOwnGet(b+"-tr")]).then(([d,tr])=>({...d,tr})).catch(e=>{delete HOWN[b];throw e}));
/* the same shape as a hadith-api chapter, so the reader, bookmarks and Share work as for every other book */
async function hOwnSec(b,sec){const d=await hOwn(b),S=HBOOKS[b].secs,i=S.findIndex(q=>q[0]===sec),lo=S[i][2],hi=S[i+1]?S[i+1][2]:1e9;
  return [{hadiths:d.h.filter(h=>h[0]>=lo&&h[0]<hi).map(h=>({hadithnumber:h[0],text:h[2],bab:d.babs[h[1]],ai:d.tr[h[0]],grades:h[3].map(g=>({name:HB_OWN[b].by,grade:g[0],ar:g[1],part:g[2]}))}))},{hadiths:[]},null]}
const hCredit=b=>HB_OWN[b]?`<p class="small hdsrc">${HB_OWN[b].credit}</p>`:H_CREDIT;
/* under the tag: the scholar's own words, when they say more than the tag does */
const hOwnGr=gr=>{const g=gr.find(x=>x.ar&&(x.part||/\s/.test(x.ar)));return g?`<p class="small hdsn${g.part?" hdwarn":""}">${g.part?"<b>⚠ This grade is not for every word of the hadith.</b> ":""}${escH(HG_NAME[g.name]||g.name)}’s words: <span lang="ar" dir="rtl">${escH(g.ar)}</span></p>`:""};
const hOwnTr=(b,h)=>`<p class="small hdown">The English leaves out the chain of narrators. A published translation is on tohed.com: ${HB_OWN[b].tr(h.hadithnumber).map(([l,u])=>`<a href="${u}" target="_blank" rel="noopener"${l==="اردو"?' lang="ur"':""}>${l} ↗</a>`).join(" · ")}</p>`;
/* 🔎 Arabic words in this book: smart search does not have it (its index is made once for all books) */
const hOwnFindHTML=b=>`<div class="row2 hdgo"><input type="search" id="hdW" dir="rtl" lang="ar" placeholder="كلمات من الحديث" aria-label="Arabic words in this book" data-b="${b}"><button id="hdWGo" class="lksec">Find</button></div><div id="hdWR" aria-live="polite"></div>`;
async function hOwnFind(){const I=$("hdW"),R=$("hdWR"),b=I.dataset.b,w=hssNorm(I.value).trim().split(/\s+/).filter(Boolean);
  if(!w.length||!/[\u0621-\u064A]/.test(I.value)){R.innerHTML=`<p class="small">Type one or more Arabic words, with or without vowel marks.</p>`;return}
  R.innerHTML=ldLine("Looking through the book…");
  try{const d=await hOwn(b);if(!R.isConnected)return;
    const F=d.h.filter(h=>{const t=hssNorm(h[2]);return w.every(x=>t.includes(x))}),
      cut=t=>{const W=t.split(/\s+/),i=Math.max(0,W.findIndex(x=>hssNorm(x).includes(w[0])));return (i>6?"… ":"")+W.slice(Math.max(0,i-6),i+14).join(" ")+" …"};
    R.innerHTML=`<p class="small">${F.length?`${F.length} hadith ha${F.length>1?"ve":"s"} ${w.length>1?"all these words":"this word"}${F.length>50?", the first 50 are shown":""}.`:"No hadith in this book has "+(w.length>1?"all these words":"this word")+". Try fewer or other words."}</p>${F.length?`<ul class="list">${F.slice(0,50).map(h=>{const c=hCat(h[3][0][0]);return `<li class="on"><a href="#hadith-${b}-${h[0]}"><span class="nm"><b>${escH(hLabel(b,h[0]))}${c?` · ${escH(c[1].split(" · ")[0])}`:""}</b><span class="hdwx" lang="ar" dir="rtl">${escH(cut(h[2]))}</span></span></a></li>`}).join("")}</ul>`:""}`}
  catch(e){if(R.isConnected)R.innerHTML=`<p class="small">Couldn’t load the book. Check your connection and try again.</p>`}}
document.addEventListener("click",e=>{if(e.target.id==="hdWGo")hOwnFind()});
document.addEventListener("keydown",e=>{if(e.target.id==="hdW"&&e.key==="Enter"){e.preventDefault();hOwnFind()}});
