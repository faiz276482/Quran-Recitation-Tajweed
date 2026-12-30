/* Books of the library that hadith-api does not have: the app's own file /data/hadith-lib/<book>.json, made by program (scripts/make_hadith_<book>.py).
   <book>-tr.json = {"<number>":[english, urdu, translator's note]}: AI-written from that Arabic (scripts/make_hadith_own_tr.py), 🤖 and behind a tap like
   every AI translation; no published one is free to copy, so the card also links to pages that have one. The Arabic has no vowel marks, so it is not read aloud and not practised (both would guess the vowels). Format: {babs:[…], h:[[number, bab, text, [[grade key, the scholar's words, part]]]]}
   341.2 = the second report the edition prints under 341. Test: t160 */
const HB_OWN={adab:{by:"Al-Albani",
  about:"Imam al-Bukhārī’s book on manners. It is not part of his Ṣaḥīḥ and also holds weak reports, so each hadith shows al-Albānī’s grade. The Arabic has no vowel marks, so it isn’t read aloud. The English and Urdu were written by AI (🤖) and no scholar has checked them.",
  tr:n=>{const k=Math.floor(n);return [["English","https://en.tohed.com/hadith/al-adab-al-mufrad/"+k],["اردو","https://tohed.com/hadith/adab-al-mufrad/"+k+"/"]]},
  credit:`Text and gradings: <a href="https://openiti.org/" target="_blank" rel="noopener">OpenITI</a>, CC BY-NC-SA 4.0. The 🤖 English and Urdu were written by AI from this Arabic, under the same licence. Numbers are M. Fuʾād ʿAbd al-Bāqī’s, the ones people cite. Every grade is al-Albānī’s, as printed with the hadith.`},
 mundhiri:{by:"Al-Albani",
  about:"al-Mundhirī’s collection (d. 656 AH) of hadith that encourage good and warn against evil. <b>It also holds weak and fabricated reports</b>, so look at the grade first: al-Albānī’s, with his number in Ṣaḥīḥ or Ḍaʿīf at-Targhīb. About one in sixteen has no grade here and says so. The Arabic has no vowel marks, so it isn’t read aloud. The English and Urdu are written by AI (🤖) and no scholar has checked them. <b>The translation is still being written</b>: a hadith without one says so.",
  tr:()=>[],
  credit:`Text: al-Mundhirī’s own book from <a href="https://openiti.org/" target="_blank" rel="noopener">OpenITI</a>, CC BY-NC-SA 4.0; numbers as in the Dār al-Kutub al-ʿIlmiyyah edition. The 🤖 English and Urdu were written by AI from this Arabic, under the same licence. Grades and their numbers are al-Albānī’s, matched to this text by program; his own texts are not in the app.`}};
const HOWN={};
const hOwnGet=f=>fetch(`/data/hadith-lib/${f}.json`).then(r=>{if(!r.ok)throw new Error("HTTP "+r.status);return r.json()});
const hOwn=b=>HOWN[b]||(HOWN[b]=Promise.all([hOwnGet(b),hOwnGet(b+"-tr"),hAlb(b)]).then(([d,tr])=>({...d,tr})).catch(e=>{delete HOWN[b];throw e}));
/* the same shape as a hadith-api chapter, so the reader, bookmarks and Share work as for every other book */
async function hOwnSec(b,sec){const d=await hOwn(b),S=HBOOKS[b].secs,i=S.findIndex(q=>q[0]===sec),lo=S[i][2],hi=S[i+1]?S[i+1][2]:1e9;
  return [{hadiths:d.h.filter(h=>h[0]>=lo&&h[0]<hi).map(h=>({hadithnumber:h[0],text:h[2],bab:d.babs[h[1]],ai:d.tr[h[0]],src:h[4]||"",alb:h[3][0]&&h[3][0][4]?[[h[3][0][3]?3:0,h[3][0][4],h[3][0][1],h[3][0][5]]]:albGot(b,h[0]),grades:h[3].map(g=>({name:HB_OWN[b].by,grade:g[0],ar:g[1],part:g[2]}))}))},{hadiths:[]},null]}
const hCredit=b=>HB_OWN[b]?`<p class="small hdsrc">${HB_OWN[b].credit}</p>`:H_CREDIT;
/* under the tag: the scholar's own words, when they say more than the tag does */
const hOwnGr=gr=>{const g=gr.find(x=>x.ar&&(x.part||/\s/.test(x.ar)));return g?`<p class="small hdsn${g.part?" hdwarn":""}">${g.part?"<b>⚠ This grade is not for every word of the hadith.</b> ":""}${escH(HG_NAME[g.name]||g.name)}’s words: <span lang="ar" dir="rtl">${escH(g.ar)}</span></p>`:""};
/* al-Mundhirī's words after the hadith: who relates it, what a rare word means */
const hOwnSrc=h=>h.src?`<details class="hdsrcs"><summary>al-Mundhirī’s notes on it</summary><p class="small hdsrct" lang="ar" dir="rtl">${escH(h.src).replace(/\n/g,"<br>")}</p></details>`:"";
const hOwnTr=(b,h)=>!HB_OWN[b].tr(1).length?"":`<p class="small hdown">The English leaves out the chain of narrators. A published translation is on tohed.com: ${HB_OWN[b].tr(h.hadithnumber).map(([l,u])=>`<a href="${u}" target="_blank" rel="noopener"${l==="اردو"?' lang="ur"':""}>${l} ↗</a>`).join(" · ")}</p>`;
