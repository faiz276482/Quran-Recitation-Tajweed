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
