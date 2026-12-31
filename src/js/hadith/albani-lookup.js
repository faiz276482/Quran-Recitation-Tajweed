/* 🔎 al-Albānī's own books (Ṣaḥīḥ at-Targhīb, Ṣaḥīḥ al-Jāmiʿ, aṣ-Ṣaḥīḥah): LOOK-UP ONLY (owner, 2026-12-29). Their texts are rights-reserved, so the app
   holds none of them (aṣ-Ṣaḥīḥah: numbers, links and meaning vectors for smart search, hssSah). Arabic words go to Dorar's hadith API (dorarGet, the same relay as “Check on Dorar”) with its filter for ONE book (s[] = id) and
   st=w (every word), and what comes back is shown once and never stored (the service worker leaves /api/ alone). Dorar must stay named and linked beside
   the results, and no text without its grade. n = tohed.com uses al-Albānī's own number there; for aṣ-Ṣaḥīḥah it has another order, so no number link. Test: t165 */
const ALB={targhib:{t:"Ṣaḥīḥ at-Targhīb wa t-Tarhīb",d:"Only the authentic hadith of at-Targhīb wa-t-Tarhīb",id:531,src:"صحيح الترغيب",p:"sahih-al-targhib-wat-tarhib",n:3775},
 jami:{t:"Ṣaḥīḥ al-Jāmiʿ aṣ-Ṣaghīr",d:"Only the authentic hadith of al-Jāmiʿ aṣ-Ṣaghīr",id:3741,src:"صحيح الجامع",p:"sahih-al-jami-al-saghir",n:8202},
 sahihah:{t:"Silsilat al-Aḥādīth aṣ-Ṣaḥīḥah",d:"His own series of authentic hadith",id:561,src:"السلسلة الصحيحة",p:"silsilah-sahihah"}};
const albU=(A,n)=>["en.",""].map(x=>`https://${x}tohed.com/hadith/${A.p}/${n?n+"/":""}`),
 albTr=(A,n)=>{const [e,u]=albU(A,n);return `<a href="${e}" target="_blank" rel="noopener">English ↗</a> · <a href="${u}" target="_blank" rel="noopener" lang="ur">اردو ↗</a>`};
/* one closed row in the library (owner, 2026-12-31): as three rows they looked like the full books of nearly the same name */
const albRows=()=>lkFold({e:"🔎",t:"Search al-Albānī’s books",s:"Three books, live on Dorar · needs internet",at:'id="albF"'},`<ul class="list">${Object.entries(ALB).map(([k,A])=>`<li class="on"><a href="#hadith-${k}"><span class="nm"><b>${A.t}</b><span>${A.d}</span></span></a></li>`).join("")}</ul>`);
/* “5/70” in aṣ-Ṣaḥīḥah = volume / page */
const albNo=(A,n)=>/^\d+$/.test(n)?`No. ${n}`:/^\d+\/\d+$/.test(n)?`Volume ${n.replace("/",", page ")}`:escH(n);
/* his words decide the colour; “it has a strong supporting report” is not a grade of this one */
const albCat=g=>/شاهد/.test(g)?"no":arCat(g);
const albCard=(A,x)=>`<div class="drr"><p class="drtx" dir="rtl" lang="ar">${escH(x.text)}</p><p class="dj"><span class="djt dj-${albCat(x.grade)}" dir="rtl" lang="ar">${escH(x.grade)}</span></p>
  <p class="small"><b>${albNo(A,x.num)}</b>${x.rawi?` · narrator: <bdi lang="ar">${escH(x.rawi)}</bdi>`:""}</p>${A.n&&/^\d+$/.test(x.num)?`<p class="drg">With a translation, on tohed.com: ${albTr(A,x.num)}</p>`:""}</div>`;
const ALBQ={};   /* the words typed in this visit, so they stand there again after ← */
let albTok=0;
function renderAlb(k,B){const A=ALB[k];albTok++;
  B.innerHTML=`${lkHead(A.t,{b:"#hadith",bt:"the hadith library",s:"Look-up on Dorar, not a book in the app"})}
  <p class="small" style="margin:0 0 8px">The text of this book is protected, so the app doesn’t hold it${A.n?" and “Search all books” doesn’t cover it":". “Search all books” can only show numbers and links that may fit"}. Type Arabic words of a hadith, and Dorar.net lists what it has from this book, with al-Albānī’s number and grade. It needs internet, nothing is saved, and Dorar may not have every hadith of the book.${A.n?"":" Some of his words here judge one chain of narrators, not the whole hadith."}</p>
  <div class="drbox"><textarea id="albQ" class="drQ" rows="2" dir="rtl" lang="ar" aria-label="Arabic words to look up" placeholder="كلمات من الحديث">${escH(ALBQ[k]||"")}</textarea><button type="button" class="lkgo lkfull" id="albGo" data-k="${k}">${icn("search",18)} Look up</button><div id="albR" aria-live="polite"></div></div>
  ${A.n?`<p class="lklab">You know the number?</p><div class="row2 hdgo"><input type="number" id="albN" inputmode="numeric" min="1" max="${A.n}" placeholder="1 to ${A.n}" aria-label="Hadith number in this book"><button type="button" id="albNGo" class="lksec" data-k="${k}">Show links</button></div><p class="small" id="albNR" aria-live="polite"></p>`:""}
  <p class="small">Read the whole book with a translation on tohed.com: ${albTr(A)}${A.n?"":". It is ordered by subject there, so its numbers are not al-Albānī’s."}</p>`}
async function albRun(k,page){const A=ALB[k],R=$("albR"),q=$("albQ").value.replace(/\s+/g," ").trim(),tok=++albTok;
  if(!/[\u0621-\u064A]{2}/.test(q)){R.innerHTML=`<p class="small">Type one or more Arabic words.</p>`;return}
  ALBQ[k]=q;page=page||1;
  if(navigator.onLine===false){R.innerHTML=`<p class="small">You are offline. This look-up needs internet, because the app holds no text of this book.</p>`;return}
  const more=$("albMore");if(page>1&&more)more.remove();else R.innerHTML="";
  const ld=document.createElement("div");ld.innerHTML=ldLine("Asking Dorar…");R.append(ld);
  try{const all=dorarParse(await dorarGet(arPlain(q),`&st=w&s[]=${A.id}&page=${page}`)),L=all.filter(x=>x.book.trim()===A.src&&x.mohdith.includes("الألباني")&&x.grade&&x.text);if(tok!==albTok||!R.isConnected)return;
    if(all.length&&!L.length)throw new Error("not this book");
    ld.innerHTML=L.length?L.map(x=>albCard(A,x)).join("")+(all.length>=15?`<button type="button" class="lksec lkfull" id="albMore" data-k="${k}" data-pg="${page+1}">More results</button>`:""):`<p class="small">${page>1?"That was all of them.":"Dorar has no hadith from this book with "+(q.includes(" ")?"all these words":"this word")+". Try fewer or other words."}</p>`;
    const c=$("albC");if(c)c.remove();R.insertAdjacentHTML("beforeend",`<p class="small" id="albC">Source: <b>Dorar.net</b> (<span lang="ar" dir="rtl">الدرر السنية</span>) · <a href="${dorarURL(q)}" target="_blank" rel="noopener">These words on Dorar ↗</a></p>`)}
  catch(e){if(tok!==albTok||!R.isConnected)return;
    ld.innerHTML=`<p class="small">Dorar didn’t answer for this book. It may be busy, or this connection blocks it.</p><div class="row2"><button type="button" class="lkgo" id="albAgain" data-k="${k}" data-pg="${page}">Try again</button><a class="lksec" href="${dorarURL(q)}" target="_blank" rel="noopener">Open dorar.net ↗</a></div>`}}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("#albGo,#albMore,#albAgain,#albNGo");if(!t)return;
  if(t.id==="albNGo"){const A=ALB[t.dataset.k],n=+$("albN").value;$("albNR").innerHTML=Number.isInteger(n)&&n>0&&n<=A.n?`${A.t} ${n}, with a translation on tohed.com: ${albTr(A,n)}`:`Type a number from 1 to ${A.n}.`;return}
  if(t.id==="albAgain")t.closest("div").parentElement.remove();
  albRun(t.dataset.k,+t.dataset.pg||1)});
document.addEventListener("keydown",e=>{if(e.key!=="Enter")return;if(e.target.id==="albN"){e.preventDefault();$("albNGo").click()}else if(e.target.id==="albQ"&&!e.shiftKey){e.preventDefault();$("albGo").click()}});
