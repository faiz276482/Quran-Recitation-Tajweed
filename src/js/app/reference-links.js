const REF_RE=/((?<!(?:Ṣaḥīḥ|Ḍaʿīf) )al-Adab al-Mufrad|al-Jāmiʿ aṣ-Ṣaghīr|(?<!(?:Ṣaḥīḥ|Ḍaʿīf) )at-Targhīb wa-t-Tarhīb|al-Bukhārī|Muslim|Abū Dāwūd|at-Tirmidhī|an-Nasāʾī|Ibn Mājah)\s(\d{1,5})((?:,\s\d{1,5})*)(?![\d–-])/g,REF_BOOK={"al-Adab al-Mufrad":"adab","al-Jāmiʿ aṣ-Ṣaghīr":"suyuti","at-Targhīb wa-t-Tarhīb":"mundhiri","al-Bukhārī":"bukhari","Muslim":"muslim","Abū Dāwūd":"abudawud","at-Tirmidhī":"tirmidhi","an-Nasāʾī":"nasai","Ibn Mājah":"ibnmajah"};
/* Muslim is cited by ʿAbd al-Bāqī's numbers (e.g. 2137); the library numbers its hadith 1…7563 in its own way. MUSLIM_MAP (standard → library) is built from the library's own "arabicnumber" field. */
const MUSLIM_REV=MUSLIM_MAP.map((hn,n)=>[hn,n]).filter(x=>x[0]>0).sort((a,b)=>a[0]-b[0]);
function hLabel(b,n,an){if(HB_OWN[b]&&n%1)return HB_SHORT[b]+" "+Math.floor(n)+" · report "+Math.round(n%1*10);if(b!=="muslim")return (HB_SHORT[b]||b)+" "+n;
  if(an!=null&&an!==""&&an!=="None"){const [i,f]=String(an).split(".");return "Muslim "+i+(f&&+f>1?" · part "+(+f):"")}
  n=+n;if(n<93)return "Muslim, introduction "+n;let lo=0,hi=MUSLIM_REV.length-1,r=null;while(lo<=hi){const m=(lo+hi)>>1;if(MUSLIM_REV[m][0]<=n){r=MUSLIM_REV[m];lo=m+1}else hi=m-1}
  return r?"Muslim "+r[1]:"Muslim (library no. "+n+")"}
/* The library's own Muslim numbers (1…7563) are not the numbers people cite, so menus show the cited (ʿAbd al-Bāqī) range of a section instead; other books use their own numbers. */
function hRng(b,a,z){if(b!=="muslim")return "Hadith "+a+"–"+z;if(z<93)return "Introduction";let lo=1e9,hi=0;for(const x of MUSLIM_REV){if(x[0]>z)break;if(x[0]>=a){if(x[1]<lo)lo=x[1];if(x[1]>hi)hi=x[1]}}return hi?"Hadith "+lo+(hi>lo?"–"+hi:""):"Hadith"}
function hCnt(b){const n=HBOOKS[b].count;return b==="muslim"?"Numbered 1–"+(MUSLIM_MAP.length-1)+" as cited ("+n.toLocaleString()+" entries in the library, which splits some numbers into parts)":n.toLocaleString()+" hadith"}
/* Muslim numbers like 580 cover several hadiths (580.01, 580.02 …). For a duʿāʾ card the link goes to the one that holds that duʿāʾ — picked by comparing its text with the hadith data at build time (numbers only) */
const MUSLIM_PICK={sd_musarrif:{2654:6751},wudu_after:{234:554},finger_53:{580:1310},me_istighfar100:{2702:6859},rise5:{476:1069},ms_nur:{763:1799},dk_ighfirli:{2697:6850},dif_ahzab:{1742:4543},hj_safa:{1218:2951},hj_dhabh:{1966:5090},so_sabab:{2601:6623},na_rih:{899:2085},sd_kasal:{589:6871},pl_bunia:{16:113},pe_qada:{335:763},op_jumtah:{875:2024},op_sahw:{572:1287},rz_shaar:{1977:5119},bd_amal:{1718:4493}};
/* outside the duʿāʾ cards: Muslim numbers whose first part is not the one the sentence is about (found by comparing the sentences with the hadith text) */
const MUSLIM_PROSE={134:345,464:1039,763:1789,1618:4154,1797:4657,2658:6756,881:2037,1218:2951,1977:5119,1144:2684};
function refHref(b,n,key){if(b==="muslim"){const pk=key&&MUSLIM_PICK[key]&&MUSLIM_PICK[key][n];n=pk||(!key&&MUSLIM_PROSE[n])||MUSLIM_MAP[n]||0;if(!n)return null}if(b==="adab"&&n>1322)return null;return "#hadith-"+b+"-"+n}
function refLinksH(root){if(!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:t=>t.parentNode.closest("a,button,script,style,textarea,input,.nzar,.hdar,summary")?NodeFilter.FILTER_REJECT:REF_RE.test(t.nodeValue)?(REF_RE.lastIndex=0,NodeFilter.FILTER_ACCEPT):NodeFilter.FILTER_SKIP});
  const ns=[];let t;while((t=w.nextNode()))ns.push(t);
  for(const tn of ns){const tx=tn.nodeValue,f=document.createDocumentFragment();let last=0;REF_RE.lastIndex=0;let m;
    while((m=REF_RE.exec(tx))){f.append(tx.slice(last,m.index));const nk=(tn.parentNode.closest("[data-nk]")||{dataset:{}}).dataset.nk,b=REF_BOOK[m[1]],nums=[m[2]].concat(m[3]?m[3].split(",").map(x=>x.trim()).filter(Boolean):[]);
      nums.forEach((n,i)=>{if(i)f.append(", ");const h=refHref(b,+n,nk),a=document.createElement(h?"a":"span");a.textContent=(i?"":m[1]+" ")+n;if(h){a.href=h;a.className="reflink"}f.append(a)});last=m.index+m[0].length}
    f.append(tx.slice(last));tn.replaceWith(f)}}

/* Qurʾān references written as sūrah:āyah (e.g. al-Baqarah 2:187, 98:5, 3:190–200) link to that exact āyah. Only a valid sūrah/āyah pair counts, and time-like uses
   (prayer times, "part 3 (12:04)" video seconds, AM/PM, numbers with a leading zero) are left alone. */
const QV_RE=/(?<![\d:.\/–-])([1-9]\d{0,2}):([1-9]\d{0,2})(?:[–-]([1-9]\d{0,2}))?(?![\d:])/g,QV_SKIP=".nzt,.nzmon,.nztab,#nzNext,.nzcd,.nzhead,.rcmon,.hjc,.tsbdev,.tsblcd,time,[data-noref]",
  QV_TIMEW=/(?:\b(?:at|until|till|by|from|about|around|after|before|sunset|sunrise|Fajr|Dhuhr|Maghrib|Isha|Asr|time|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Bukhari|Bukhārī|Muslim|Ahmad|Aḥmad|Tirmidhi|Tirmidhī|Nasa'i|Nasāʾī|Dawud|Dāwūd|Majah|Mājah|Musnad|Sahih|Ṣaḥīḥ|Sunan|vol|volume|page|pp?|Tafsir|Tafsīr|Fath)|ʿIshāʾ|ʿAṣr)[.,]?\s*\(?$/i;
function quranLinks(root){if(!root)return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:t=>{const p=t.parentNode;if(!p||p.closest("a,button,script,style,textarea,input,.nzar,.hdar,summary,"+QV_SKIP))return NodeFilter.FILTER_REJECT;
    return /\d:\d/.test(t.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP}});
  const ns=[];let t;while((t=w.nextNode()))ns.push(t);
  for(const tn of ns){const tx=tn.nodeValue;let last=0,hit=false;const f=document.createDocumentFragment();QV_RE.lastIndex=0;let m;
    while((m=QV_RE.exec(tx))){const sn=+m[1],a=+m[2],b=m[3]?+m[3]:0,pre=tx.slice(Math.max(0,m.index-48),m.index),post=tx.slice(m.index+m[0].length,m.index+m[0].length+6);
      const c=SURAHS[sn-1]&&SURAHS[sn-1][4];
      if(!c||sn>114||a>c||/(?:part|dars)\s*\d\s*\([^)]*$/i.test(pre)||QV_TIMEW.test(pre)||/^\s?(?:[AaPp]\.?[Mm]\b)/.test(post))continue;
      f.append(tx.slice(last,m.index));const el=document.createElement("a");el.className="reflink";el.href="#surah-"+sn+"-"+a;el.textContent=m[0];f.append(el);last=m.index+m[0].length;hit=true}
    if(hit){f.append(tx.slice(last));tn.replaceWith(f)}}}
function refLinks(root){refLinksH(root);quranLinks(root)}
/* "← Back to …" (owner's rule, 2026-12-25: every link goes back to where it came from). After ANY in-app link <a href="#…">, a pill (and the browser's Back button)
   returns to the exact page, scroll position and opened sections. Left out: pages that are only lists and are the "←" of what they open (RB_LIST), tabs, "←" links,
   and the next / previous sūrah or chapter. look = a reference to check, not reading (khatm.js); here = the link went to another place on the same page */
const RB_LIST=["#home","#quran","#dua","#hadith","#dua-s-guides"];
/* the guide card that a link means, when that guide is the page on screen */
function rbCard(to){const m=/^#dua-s-([^\/]+)\/([a-z0-9]+)$/.exec(to),d=m&&$("pil-"+m[2]);return d&&d.checkVisibility()&&(location.hash||"").startsWith("#dua-s-"+m[1])?d:null}
function rbLink(a){if(a.matches(".reflink,.nzcl,.seclink"))return true;const to=a.getAttribute("href"),f=location.hash||"#home";
  if(RB_LIST.includes(f)||RB_LIST.includes(to)||a.matches(".back,.mt,[role=tab],[data-norb]"))return false;
  const gd=h=>(/^#dua-s-([a-z]+)/.exec(h)||[])[1];if(GD_ALL[gd(f)]&&gd(f)===gd(to)||["#namaz-pray","#zakat"].some(x=>f.startsWith(x)&&to.startsWith(x)))return false;   /* guide → its chapter → its card: the ← of each page goes back there */
  return !(/^#surah-/.test(f)&&/^#surah-/.test(to)||/^#hadith-(?!search)/.test(f)&&/^#hadith/.test(to))}
const RB=[];
function rbVis(){return [...document.querySelectorAll("details")].filter(d=>d.offsetParent!==null)}
function rbRestore(r){if(r.mus){musReturn(r.mus);return}let n=0,ok=0;   /* the place must hold a moment: a page may still scroll to its own section, or grow */
  const go=()=>{ok=Math.abs(scrollY-r.y)>6?0:ok+1;if(!ok){rbVis().forEach((d,i)=>{if(r.open.includes(i))d.open=true});scrollTo(0,r.y)}if(++n<24&&ok<3)setTimeout(go,ok?80:60+20*n)};setTimeout(go,30)}
function rbPill(label){let p=$("rbPill");if(label==null){if(p)p.remove();return}
  if(!p){p=document.createElement("button");p.id="rbPill";p.type="button";p.className="rbpill";document.body.appendChild(p)}p.setAttribute("aria-label","Back to "+label);p.innerHTML=`<span><small>Back to</small><b>${escH(label)}</b></span>`}
function rbRel(h,t){const k=x=>x.split("-").slice(0,2).join("-");return h===t||(/^#surah-\d+/.test(t)&&k(h)===k(t))}
function rbUpdate(){const T=RB[RB.length-1];if(!T){rbPill(null);return}const h=location.hash||"#home";
  if(T.here){if(h===T.from)rbPill(T.label);else{RB.pop();rbUpdate()}return}
  if(h===T.from){RB.pop();rbRestore(T);rbUpdate();return}
  if(rbRel(h,T.to)||T.mus&&/^#surah-/.test(h)){const b=[...document.querySelectorAll("a.back")].find(x=>x.checkVisibility());rbPill(b&&b.getAttribute("href")===T.from?null:T.label);return}RB.length=0;rbPill(null)}
document.addEventListener("click",e=>{const pill=e.target.closest&&e.target.closest("#rbPill");
  if(pill){const m=RB[RB.length-1];if(m&&m.mus&&location.hash!==m.from){location.hash=m.from;return}   /* rbUpdate brings the Muṣḥaf back once the page has changed */
    const r=RB.pop();if(r){location.hash=r.from;setTimeout(()=>rbRestore(r),0)}rbPill(null);if(r&&r.here)rbUpdate();return}
  const a=e.target.closest&&e.target.closest("a[href^='#']");if(!a||e.defaultPrevented||e.button||!rbLink(a))return;let to=a.getAttribute("href");if(!to||to[0]!=="#")return;if(/^#tasbih\//.test(to))to="#tasbih";
  const from=location.hash||"#home";const card=rbCard(to);if(to===from&&!card)return;const hd=[...document.querySelectorAll("h1")].find(x=>x.offsetParent!==null),lb=hd?hd.textContent.replace(/\s+/g," ").trim().slice(0,32):"";
  RB.push({from,to,y:scrollY,open:rbVis().map((d,i)=>d.open?i:-1).filter(i=>i>=0),label:card?"where you were":lb||"where you were",look:a.matches(".reflink"),here:!!card});if(RB.length>20)RB.shift();
  if(card){e.preventDefault();card.open=true;card.scrollIntoView({block:"start"});flashAt(card);rbPill("where you were")}},true);
addEventListener("hashchange",()=>setTimeout(rbUpdate,60));
try{refLinks(document.getElementById("sources"))}catch(e){}
