/* 📖 Muṣḥaf view: read-only pages of the surah, Arabic only, split where the 604-page Madani muṣḥaf turns a page (QM.page, from
   quran-meta / Tanzil metadata). A page that also holds the end of the surah before or the start of the next one shows only this surah.
   ▶ plays the qari and / or the translation (LMODE, shared with the other views; the āyah stays marked meanwhile), turns the pages by itself and, with Focus on, dims the other āyāt and follows each word. */
var MUS={pg:0,sel:-1};   /* var: mark() may run before this line on start-up */
function musPages(){const a=STARTS[SUR-1]+1,b=STARTS[SUR],P=QM.page,o=[];
  for(let p=0;p<P.length;p++){const s=P[p],e=(p+1<P.length?P[p+1]:STARTS[114]+1)-1;if(e<a||s>b)continue;o.push([p+1,Math.max(s,a)-a,Math.min(e,b)-a])}return o}
function musJuz(i){const g=STARTS[SUR-1]+1+i;let j=0;for(const s of QM.juz)if(s<=g)j++;return Math.max(1,j)}
function musFocus(){return store.get("mus-focus")!==false}
function renderMus(i){const v=$("musView");if(!v||!AY)return;const P=musPages();if(!P.length){v.innerHTML="";return}
  if(i!=null&&i>=0){const k=P.findIndex(x=>i>=x[1]&&i<=x[2]);if(k>=0)MUS.pg=k}
  if(MUS.pg<0||MUS.pg>=P.length)MUS.pg=0;const [no,a,b]=P[MUS.pg],S=SURAHS[SUR-1],ipk=SCRIPT==="ipk"&&IPK[SUR]?" ipk":"",ns=nextSurah(1),ps=nextSurah(-1);
  const st=MUS.sel>=a&&MUS.sel<=b?MUS.sel:a;
  v.innerHTML=`<div class="musacts"><button type="button" id="musBm" aria-pressed="false"></button><button type="button" id="musSh">${icn("share",18)} Share page</button><button type="button" id="musCol">🎨 ${COLOURS?"Colours":"Signs"}</button></div>
   <div class="musbar"><button type="button" id="musAb">${icn("info")}<b>About</b></button><button type="button" class="pri" id="musPlay">${musPlayT(st)}</button><button type="button" id="musRe">${icn("mic")}<b>Recite</b></button></div>
   <div class="musbook" id="musBook"></div>
   <div id="musKh"></div>
   <div class="musnav"><button data-mp="1"${MUS.pg>=P.length-1&&!ns?" disabled":""}>${MUS.pg>=P.length-1&&ns?"‹ Next surah":"‹ Next page"}</button><span>${MUS.pg+1} / ${P.length}<br>āyāt ${a+1}–${b+1}</span><button data-mp="-1"${MUS.pg<=0&&!ps?" disabled":""}>${MUS.pg<=0&&ps?"Previous surah ›":"Previous page ›"}</button></div>
   <div class="pn" id="musPN"><button class="nx" data-ms="1"${ns?"":" disabled"}>‹ Next surah${ns?`<small>${escH(SURAHS[ns-1][1])}</small>`:""}</button><button data-ms="-1"${ps?"":" disabled"}>Previous surah ›${ps?`<small>${escH(SURAHS[ps-1][1])}</small>`:""}</button></div>`;
  v.classList.toggle("foc",fullOn&&musFocus());try{qChipUpd()}catch(e){}musFab();musBuild()}
/* the big button: Play, and under it from where and by whom; ■ Stop while it plays (owner's drawing, 2026-12-26) */
function musPlayT(i){return fullOn?`<span>${icn("stop")} Stop</span>`:`<span>${icn("play")} Play</span><small>from āyah ${i+1} · ${escH(musQari())}</small>`}
function musQari(){const o=$("rec").selectedOptions[0];return o?o.textContent.replace(/\s*\(.*\)/,"").replace(/^Mishary /,""):""}
/* the colours, stop signs and other marks used in the open sūrah */
function musLegend(){const used=new Set(),N=new Set();AY.forEach((a,i)=>{segsOf(i).forEach(x=>x[1]&&x[1]!=="w"&&used.add(x[1]));signNotes(i).forEach(x=>N.add(x))});
  csOpen("Tajweed colours and signs",(COLOURS?`<p class="lklab">Colours</p><div class="lkbox muslgk">${tjKey(used)}</div>`:"")+(N.size?`<p class="lklab">Stop signs and marks</p><div class="lkbox tjn"><ul class="notes">${liHTML([...N])}</ul></div>`:"")+`<p class="small">What this sūrah uses. The letter rules of one āyah: tap the āyah → More → Tajweed.</p>`)}
/* nav row and ▶ label after a page turn (the book itself is not rebuilt) */
function musChrome(){const v=$("musView"),P=musPages();if(!v||!P[MUS.pg])return;const [no,a,b]=P[MUS.pg],ns=nextSurah(1),ps=nextSurah(-1),N=P.length,last=musLastVis();
  const nv=v.querySelector(".musnav");if(nv)nv.innerHTML=`<button data-mp="1"${last>=N-1&&!ns?" disabled":""}>${last>=N-1&&ns?"‹ Next surah":"‹ Next page"}</button><span>${MUS.pg+1}${last>MUS.pg?"–"+(last+1):""} / ${N}<br>āyāt ${a+1}–${P[last][2]+1}</span><button data-mp="-1"${MUS.pg<=0&&!ps?" disabled":""}>${MUS.pg<=0&&ps?"Previous surah ›":"Previous page ›"}</button>`;
  const pb=$("musPlay");if(pb&&!fullOn)pb.innerHTML=musPlayT(MUS.sel>=a&&MUS.sel<=P[last][2]?MUS.sel:a);
  const bm=$("musBm"),on=musBmHas(no);if(bm){bm.innerHTML=bmk(on,"Page "+no);bm.setAttribute("aria-label",on?"Page "+no+" is bookmarked, tap to remove":"Bookmark page "+no);bm.setAttribute("aria-pressed",on);bm.classList.toggle("on",on)}
  const kh=$("musKh");if(kh)kh.innerHTML=khBtn(gid(SUR,P[last][2]+1),`✓ Read up to here · end of page ${P[last][0]} (āyah ${P[last][2]+1})`,"khline");}
/* 🔖 muṣḥaf page bookmarks: localStorage mus-bm = [{p: page of the muṣḥaf, s: surah, a: its first āyah on that page, t}] — listed in
   Home → Bookmarks; a link #page-P opens the Muṣḥaf view on that page (also used for 📤 Share page) */
function musBms(){const v=store.get("mus-bm");return Array.isArray(v)?v:[]}
function musBmHas(p){return musBms().some(x=>x.p===p&&x.s===SUR)}
function musBmToggle(){const P=musPages()[MUS.pg];if(!P)return;const [no,a]=P;let L=musBms();
  if(L.some(x=>x.p===no&&x.s===SUR))L=L.filter(x=>!(x.p===no&&x.s===SUR));else L.push({p:no,s:SUR,a:a+1,t:Date.now()});store.set("mus-bm",L);musChrome()}
function musShare(){const P=musPages()[MUS.pg];if(!P)return;const [no,a,b]=P;
  const ip=SCRIPT==="ipk"&&IPK[SUR];
  shareIt({title:"Muṣḥaf page "+no,pic:{k:"MUṢḤAF PAGE "+no,t:`${SURAHS[SUR-1][1]} ${a+1}–${b+1}`,b:[[ip?"i":"q",(a===0&&SUR!==1&&SUR!==9?`<div>${ip?IPK_BISM:BISM}</div>`:"")+AY.slice(a,b+1).map((_,i)=>arHTML(a+i)).join(" ")]]},text:`Quran — muṣḥaf page ${no}: ${SURAHS[SUR-1][1]}, āyāt ${a+1}–${b+1}`,url:location.origin+"/#page-"+no+(SUR!==musPageSurah(no)?"-"+SUR:"")})}
/* the surah and āyah a muṣḥaf page starts with (or, given a surah on that page, that surah's first āyah on it) */
function musPageSurah(no){const g=QM.page[no-1];let s=1;while(s<114&&STARTS[s]<g)s++;return s}
function musPageAyah(no,s){const g=QM.page[no-1],a=STARTS[s-1]+1,b=STARTS[s],e=(no<604?QM.page[no]:STARTS[114]+1)-1;return Math.max(g,a)<=Math.min(e,b)?Math.max(g,a)-STARTS[s-1]:1}
/* one page: frame, header (juz · surah), title + Bismillāh on the surah's first page, ruled lines, page number */
function musPageHTML(k){const P=musPages(),[no,a,b]=P[k],S=SURAHS[SUR-1],ipk=SCRIPT==="ipk"&&IPK[SUR]?" ipk":"";let t="";
  for(let i=a;i<=b;i++)t+=`<span class="ma${fullOn&&i===fullIdx?" now":""}${i===MUS.sel?" sel":""}" id="ma${i}" data-i="${i}">${arHTML(i)}</span> `;
  return `<div class="muspage" data-k="${k}"><div class="musfr"><div class="musin"><div class="mushd"><span>Juz ${musJuz(a)}</span><span>${escH(S[1])}</span></div>
   ${a===0?`<div class="musttl"><b>${escH(S[1])}</b><span class="arn">${escH(S[2])}</span></div>${SUR!==1&&SUR!==9?`<p class="musbism${ipk}">${ipk?IPK_BISM:BISM}</p>`:""}`:""}
   <p class="musp${ipk}" lang="ar">${t}</p><div class="musft"><span aria-label="Page ${no} of the muṣḥaf" title="Page ${no} of the muṣḥaf">${no}</span></div></div></div></div>`}
/* page turns: StPageFlip (page-flip 2.0.7 by Nodlik, MIT; static/lib, loaded on first use, then kept offline by the service worker)
   draws a real page curl from the corner that follows the finger. It reads left-to-right, so the pages are given in REVERSE order:
   dragging from the left edge to the right (swipe right) turns to the NEXT muṣḥaf page, and an open spread shows the later page on the
   LEFT, as in a printed muṣḥaf. Settings → Page turn: One page (default: owner, 2026-12-26) or Two pages (an open spread). Without the library (first visit
   offline) the page is shown plainly and the buttons still turn it. */
const MUSLIB="/lib/page-flip-2.0.7.js";let musLibP=null,MPF=null;
function musLib(){return musLibP||(musLibP=new Promise((res,rej)=>{if(window.St&&window.St.PageFlip)return res(window.St);const s=document.createElement("script");s.src=MUSLIB;s.onload=()=>window.St?res(window.St):rej();s.onerror=()=>{musLibP=null;rej()};document.head.append(s)}))}
function musTurnMode(){return store.get("mus-turn")==="spread"?"spread":"one"}
const musReduce=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
/* TWO PAGES keeps ONE page in focus at full size; the other page of the open spread is out of view. Moving to the other page of the
   same spread slides across; going beyond it folds the leaf: the view zooms out to show both pages while the leaf turns (following the
   finger), then zooms into the new page. The library runs in landscape with its own touch handling OFF — musTouch decides between a slide
   and a fold and feeds the fold to the library (startUserTouch / userMove / userStop) in its own coordinates (divided by the zoom).
   An odd number of pages gets a blank leaf first, so the surah's first page is a RIGHT page. ONE PAGE = the library in portrait with its
   own touch handling. Each page keeps its natural height; musFitH cuts the book to the page in view (the taller of two while turning). */
const MZ={s:1,tx:0,side:"R"},MT={dir:0,drag:0,back:0,end:null};
/* library index of page k of this surah (k = −1: the previous surah's last page, k = N: the next surah's first page) */
const musOff=()=>MPF?MPF.off:0;
const musLi=(k,N)=>musOff()+N-1-k;
const musFromLiOne=li=>MPF.N-1-(li-musOff());
const musHas=k=>k>=0&&k<musPages().length||!!MPF&&(k===-1&&MPF.hasPrev||k===MPF.N&&MPF.hasNext);
/* the neighbouring surah's first (d>0) or last (d<0) page, so a page turn carries on into it (text loaded by program, ids removed) */
function musEdgeHTML(n,d){if(!n||!TEXTS[n])return null;const sv=[SUR,AY];try{SUR=n;AY=TEXTS[n];const P=musPages();
  return musPageHTML(d>0?0:P.length-1).replace(/ id="ma\d+"/g,"").replace(/class="ma[^"]*"/g,'class="ma"').replace(/ data-k="\d+"/," data-x=\"1\"")}finally{[SUR,AY]=sv}}
/* landing on the neighbouring surah's page opens that surah there */
function musLand(){const N=musPages().length;if(MUS.pg>=N)musSurahGo(1);else if(MUS.pg<0)musSurahGo(-1)}
function musSide(k){return MPF&&MPF.two&&musLi(k,MPF.N)%2===1?"R":"L"}
function musSameSpread(a,b){return MPF&&MPF.two&&Math.floor(musLi(a,MPF.N)/2)===Math.floor(musLi(b,MPF.N)/2)}
function musLastVis(){return MUS.pg}
function musTx(s,side){return side==="R"?-MPF.w*(2*s-1):0}
function musApplyZ(){const f=$("musFlip"),bk=$("musBook");if(!f||!MPF)return;f.style.transform=`translateX(${MZ.tx}px) scale(${MZ.s})`;
  const z=Math.min(1,(1-MZ.s)*2);bk.style.height=Math.ceil(musPH(MUS.pg)*(1-z)+MPF.H*.5*z)+"px"}
let MZG=0;   /* zoom generation: a rebuild (another surah) stops a zoom still running from the old book */
function musZoomTo(s,side,dur){if(!MPF||!MPF.two)return Promise.resolve();MZ.side=side;const g=++MZG,s0=MZ.s,t0=MZ.tx,t1=musTx(s,side),st=performance.now(),D=musReduce()?1:dur;
  return new Promise(res=>{const f=now=>{if(g!==MZG)return res();const x=Math.min(1,(now-st)/D),e=x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;MZ.s=s0+(s-s0)*e;MZ.tx=t0+(t1-t0)*e;musApplyZ();x<1?requestAnimationFrame(f):res()};requestAnimationFrame(f)})}
/* programmatic turns (buttons, playback): the library only turns by API when "turn by tapping" is allowed, so allow it for that one call */
function musLibTurn(fn){const st=MPF.pf.getSettings(),o=st.disableFlipByClick;st.disableFlipByClick=false;try{fn(MPF.pf)}finally{st.disableFlipByClick=o}}
/* move a lifted leaf smoothly from a to b (library coordinates), then done(); MT.end() jumps to the end */
function musCarry(a,b,ms,done){const M=MPF,t0=performance.now(),D=musReduce()?1:Math.max(1,ms);
  const end=()=>{if(MT.end!==end)return;MT.end=null;M.pf.userMove(b,true);done()};MT.end=end;
  const f=now=>{if(MT.end!==end)return;const x=(now-t0)/D;if(x>=1)return end();if(x>0)M.pf.userMove({x:a.x+(b.x-a.x)*x,y:a.y+(b.y-a.y)*x},true);requestAnimationFrame(f)};requestAnimationFrame(f)}
/* ONE PAGE, going back = the "next" turn played backwards. The library would fold a copy of the page over, showing the same text on its
   back; instead the earlier page is laid underneath and the open page is lifted off it to the left. */
function musBackLift(k,y){MT.back=1;const pf=MPF.pf;pf.turnToPage(musLi(k,MPF.N));pf.startUserTouch({x:4,y});pf.userMove({x:12,y},true);pf.userMove({x:MPF.w-2,y},true)}
function musBackDrop(k,from,y,go){const W=MPF.w,b={x:go?-8:W-2,y},M=MPF;   /* −8 = just off the left edge */
  musCarry(from,b,Math.abs(b.x-from.x)*1.4,()=>{MT.back=0;MT.drag=0;M.pf.userStop(b);M.pf.getRender().finishAnimation();   /* the rest is out of view: end it now. Not gone: the library turns back to the open page itself */
    if(go){MUS.pg=k;musChrome();musFitH();musLand()}})}
function musOnFlip(li){if(!MPF||MT.back)return;const N=MPF.N;if(!MPF.two){MUS.pg=musFromLiOne(li);musChrome();musFitH(MPF.pf.getState()!=="read");if(MUS.pg<0||MUS.pg>=N)setTimeout(musLand,150);return}
  const L=musFromLiOne(li),Rt=musFromLiOne(li+1),ok=k=>musHas(k),d=MT.dir||(ok(Rt)&&Rt>MUS.pg?1:-1);MT.dir=0;
  MUS.pg=d>0?(ok(Rt)?Rt:L):(ok(L)?L:Rt);musChrome();if(MUS.pg<0||MUS.pg>=N)setTimeout(musLand,250)}
function musOnState(st){if(MPF&&!MPF.two)musFitH(st!=="read");if(st==="read"&&MPF&&MPF.two&&!MT.drag&&MZ.s<1)setTimeout(()=>{if(MPF&&MPF.pf.getState()==="read"&&!MT.drag)musZoomTo(1,musSide(MUS.pg),260)},30)}
let musGen=0;
async function musBuild(){const bk=$("musBook");if(!bk)return;MZG++;MT.back=MT.drag=MT.dir=0;MT.end=null;const g=++musGen,P=musPages(),N=P.length,two=musTurnMode()==="spread";
  if(MPF){try{MPF.pf.destroy()}catch(e){}MPF=null}
  try{await document.fonts.ready}catch(e){}if(g!==musGen||!bk.isConnected)return;
  if(!bk.clientWidth){setTimeout(()=>{if(g===musGen&&view==="mus")musBuild()},250);return}   /* hidden (still loading / other view): build once it is on screen */
  const W=bk.clientWidth;bk.style.height="";
  const nx=nextSurah(1),pv=nextSurah(-1);
  try{await Promise.race([Promise.allSettled([nx&&loadSurah(nx),pv&&loadSurah(pv)]),new Promise(z=>setTimeout(z,2500))])}catch(e){}
  if(g!==musGen||!bk.isConnected)return;
  const nxH=musEdgeHTML(nx,1),pvH=musEdgeHTML(pv,-1);
  /* measure every page, then nudge each page's text size towards the median height (two rounds) */
  bk.innerHTML=`<div class="musmeasure" style="width:${W}px">${P.map((_,k)=>musPageHTML(k)).join("")}</div><div class="musmeasure" id="musMx" style="width:${W}px">${nxH||""}${pvH||""}</div>`;
  /* each page keeps its own height (hN); the library needs one size, so pages sit in boxes as tall as the tallest, and the book is cut to the
     height of the page on screen (musFitH) — a short page stays short */
  const els=[...bk.querySelectorAll(".musmeasure:not(#musMx)>.muspage")],ex=[...bk.querySelectorAll("#musMx>.muspage")],F=els.map(()=>1),fx=ex.map(()=>1);
  const hN={};els.forEach((x,k)=>hN[k]=x.offsetHeight);let j=0;if(nxH)hN[N]=ex[j++].offsetHeight;if(pvH)hN[-1]=ex[j++].offsetHeight;
  const H=Math.ceil(Math.max(...Object.values(hN)));
  const pg=k=>`<div class="mpg" data-density="soft"><div class="mpgin" style="width:${W}px;height:${H}px">${k==="b"?`<div class="muspage musblank"><div class="musfr"><div class="musin"></div></div></div>`:k==="n"?nxH:k==="p"?pvH:musPageHTML(k)}</div></div>`;
  let St=null;try{St=await musLib()}catch(e){}
  if(g!==musGen||!bk.isConnected)return;
  const plain=()=>{MPF=null;bk.innerHTML=`<div class="mpgin" style="width:${W}px">${musPageHTML(MUS.pg)}</div>`;bk.querySelector(".muspage").style.setProperty("--pgf",F[MUS.pg]);musChrome()};
  if(!St){plain();return}
  /* library order (it reads left-to-right, so reversed): [blank?] [next surah's first page] this surah's pages last→first [previous surah's last page] [blank?];
     in Two pages the blanks keep this surah's first page a RIGHT page and the count even */
  const hasNext=nxH?1:0,hasPrev=pvH?1:0,pad=two&&(hasNext+N)%2===1?1:0,tail=two&&(pad+hasNext+N+hasPrev)%2===1?1:0,off=pad+hasNext;
  const order=(pad?["b"]:[]).concat(hasNext?["n"]:[],P.map((_,k)=>N-1-k),hasPrev?["p"]:[],tail?["b"]:[]);
  bk.innerHTML=`<div id="musFlip" style="width:${two?2*W:W}px;height:${H}px">${order.map(pg).join("")}</div>`;bk.classList.toggle("one",!two);
  bk.querySelectorAll("#musFlip .muspage[data-k]").forEach(x=>x.style.setProperty("--pgf",F[+x.dataset.k].toFixed(3)));
  let pf;try{pf=new St.PageFlip($("musFlip"),{width:W,height:H,size:"stretch",minWidth:two?50:W,   /* one page: below 2 × minWidth the library shows a single page */
    maxWidth:5000,minHeight:50,maxHeight:20000,autoSize:false,usePortrait:!two,showCover:false,mobileScrollSupport:true,useMouseEvents:false,
    disableFlipByClick:true,clickEventForward:true,swipeDistance:30,flippingTime:musReduce()?1:1400,maxShadowOpacity:.5,drawShadow:true,
    startPage:off+N-1-MUS.pg,startZIndex:0});
  bk.querySelectorAll("#musFlip .muspage[data-x]").forEach((x,j)=>x.style.setProperty("--pgf",fx[j]||.9));
  pf.loadFromHTML(bk.querySelectorAll(".mpg"));
  /* the library's own swipe and our buttons call flipPrev / flipNext from a point that is not a corner, which "turn by tapping: off" would ignore */
  for(const m of ["flipPrev","flipNext"]){const f=pf[m].bind(pf);pf[m]=c=>{const st=pf.getSettings(),o=st.disableFlipByClick;st.disableFlipByClick=false;try{f(c)}finally{st.disableFlipByClick=o}}}
  }catch(e){plain();return}
  MPF={pf,N,two,w:W,H,off,hasNext,hasPrev,hN};
  pf.on("flip",e=>musOnFlip(e.data));pf.on("changeState",e=>musOnState(e.data));
  if(two){MZG++;MZ.s=1;MZ.side=musSide(MUS.pg);MZ.tx=musTx(1,MZ.side);musApplyZ()}else{MUS.pg=musFromLiOne(pf.getCurrentPageIndex());musFitH()}
  musChrome()}
/* book height = the page on screen; while a leaf turns, tall enough for both pages */
function musPH(k){return MPF&&MPF.hN[k]||MPF&&MPF.H||0}
function musFitH(turning){const bk=$("musBook");if(!bk||!MPF||MPF.two)return;const h=turning?Math.max(musPH(MUS.pg),musHas(MUS.pg-1)?musPH(MUS.pg-1):0,musHas(MUS.pg+1)?musPH(MUS.pg+1):0):musPH(MUS.pg);bk.style.height=Math.ceil(h)+"px"}
let musRsz=0;addEventListener("resize",()=>{clearTimeout(musRsz);musRsz=setTimeout(()=>{if(view==="mus"&&$("musBook")&&Math.abs(($("musBook").clientWidth||0)-(MPF&&MPF.w||0))>4)renderMus()},300)});
/* keep the reader's place while the text size changes: the āyah at (x, y), and how far down it that point is. x, y = the fingers; without
   them (⚙) the āyah nearest the middle of the screen, and only once the page is scrolled */
function musAnchor(x,y){const v=$("musView");if(x==null&&v.getBoundingClientRect().top>=0)return null;const yy=y??innerHeight/2,
    L=[...v.querySelectorAll(`#musBook .muspage[data-k="${MUS.pg}"] .ma`)].map(e=>[e.id,[...e.getClientRects()]]),
    far=q=>Math.min(...q[1].map(c=>Math.max(c.top-yy,yy-c.bottom,0)*3+(x==null?0:Math.max(c.left-x,x-c.right,0))));if(!L.length)return null;
  const m=L.reduce((a,b)=>far(b)<far(a)?b:a),R=$(m[0]).getBoundingClientRect();return{id:m[0],yy,fr:R.height?Math.max(0,Math.min(1,(yy-R.top)/R.height)):0}}
function musHold(a){const e=a&&$(a.id),q=e&&e.getBoundingClientRect();if(q&&q.height)scrollBy({top:q.top+a.fr*q.height-a.yy,behavior:"instant"})}
/* a new text size: measure and build the pages again (the box keeps its height meanwhile, so nothing jumps) */
async function musResize(a){const bk=$("musBook");if(!bk)return;bk.style.minHeight=bk.offsetHeight+"px";await musBuild();
  if(a)await musShown(a.id);   /* Two pages: the library lays the page out a frame later */
  bk.style.minHeight="";musHold(a)}
/* the next surah opens at its first page; going back from a first page opens the previous surah at its last page */
function musSurahGo(d){if(live||HZ.rec)return;const n=nextSurah(d);if(!n)return;stopFull();MUS.sel=-1;store.set(n===1?"fatiha-cur":"cur-"+n,d>0?0:SURAHS[n-1][4]-1);location.hash="surah-"+n;scrollTo(0,0)}
async function musGo(d){if(MT.back&&MT.end)MT.end();const P=musPages(),N=P.length,k=MUS.pg+d;
  if(!musHas(k)){musSurahGo(d);return}
  if(!MPF){MUS.pg=k;renderMus();return}
  const r=$("musView").getBoundingClientRect();if(r.top<0)$("musView").scrollIntoView({block:"start"});
  if(MPF.two){if(MPF.pf.getState()!=="read")return;
    if(musSameSpread(MUS.pg,k)){MUS.pg=k;musChrome();await musZoomTo(1,musSide(k),320);musLand();return}   /* the other page of this spread: slide across */
    MT.dir=d;await musZoomTo(.5,MZ.side,220)}                                              /* beyond it: show the spread and fold the leaf */
  else if(d<0){if(MPF.pf.getState()!=="read")MPF.pf.getRender().finishAnimation();const y=MPF.H-2;musBackLift(k,y);musBackDrop(k,{x:MPF.w-2,y},y,true);return}
  musLibTurn(pf=>d>0?pf.flipPrev("bottom"):pf.flipNext("bottom"))}
function musMark(i){const v=$("musView");if(!v)return;
  if(i>=0){const P=musPages(),k=P.findIndex(x=>i>=x[1]&&i<=x[2]);if(k>=0&&k!==MUS.pg&&k!==musLastVis()){   /* turn to the page of the āyah being recited */
    if(!MPF){MUS.pg=k;renderMus()}else if(k===MUS.pg+1&&!document.hidden)musGo(1);   /* hidden: no page animation runs, so turn at once */
    else{MPF.pf.turnToPage(musLi(k,P.length));MUS.pg=k;if(MPF.two){MZ.s=1;MZ.side=musSide(k);MZ.tx=musTx(1,MZ.side);musApplyZ()}musChrome()}}}
  v.querySelectorAll(".ma.now").forEach(e=>e.classList.remove("now"));v.classList.toggle("foc",i>=0&&fullOn&&musFocus());
  const b=$("musPlay");if(b)b.innerHTML=musPlayT(MUS.sel>=0?MUS.sel:(musPages()[MUS.pg]||[0,0])[1]);
  const el=i>=0&&$("ma"+i);if(el){el.classList.add("now");const r=el.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-90)el.scrollIntoView({behavior:"smooth",block:"center"})}}
$("musView").addEventListener("click",e=>{const m=e.target.closest("[data-mp]");if(m){musGo(+m.dataset.mp);return}if(e.target.closest("#musBm")){musBmToggle();return}if(e.target.closest("#musSh")){musShare();return}if(e.target.closest("#musCol")){musLegend();return}if(e.target.closest("#musAb")){$("intro").open=true;return}
  if(e.target.closest("#musRe")){const P=musPages()[MUS.pg];if(fullOn)stopFull();cur=MUS.sel>=0?MUS.sel:P?P[1]:cur;fullIdx=-1;setView("full");hzVis(false);hzEnter();return}
  if(e.target.closest("#musX")){MUS.sel=-1;$("musView").querySelectorAll(".ma.sel").forEach(x=>x.classList.remove("sel"));musMark(-1);musFab();return}if(e.target.closest("#musMo")){ayMore(MUS.sel);return}const sg=e.target.closest("[data-ms]");if(sg){musSurahGo(+sg.dataset.ms);return}
  if(e.target.closest("#musPlay,#musFab")){if(fullOn){stopFull();return}const P=musPages(),last=P[musLastVis()]||P[MUS.pg];const i=MUS.sel>=0&&MUS.sel<=last[2]&&MUS.sel>=P[MUS.pg][1]?MUS.sel:P[MUS.pg][1];
    MUS.sel=-1;document.querySelectorAll("#musView .ma.sel").forEach(x=>x.classList.remove("sel"));musFab();
    fullOn=true;$("musView").classList.toggle("foc",musFocus());playAyah(i,true,true);$("musPlay").innerHTML=musPlayT(i);return}
  if(e.target.closest("#musMean")){musMean(MUS.sel);return}
  const a=e.target.closest(".ma");if(a&&!fullOn){const i=+a.dataset.i;MUS.sel=MUS.sel===i?-1:i;$("musView").querySelectorAll(".ma.sel").forEach(x=>x.classList.remove("sel"));if(MUS.sel>=0)a.classList.add("sel");musMark(-1);musFab()}});
/* floating ▶ while an āyah is selected, so it can be played from deep in a long page without scrolling up */
function musFab(){let f=$("musFabs");const on=view==="mus"&&MUS.sel>=0&&!fullOn;
  if(!on){if(f)f.remove();return}
  if(!f){f=document.createElement("div");f.id="musFabs";f.className="musfabs";$("musView").append(f)}
  f.innerHTML=`<div class="musft"><b>${escH(SURAHS[SUR-1][1])} ${SUR}:${MUS.sel+1}</b><button type="button" id="musX" aria-label="Close">✕</button></div><div class="acacts"><button type="button" id="musFab">${icn("play")}Play from here</button><button type="button" id="musMean">${icn("book")}Meaning</button>${khBtn(gid(SUR,MUS.sel+1),icn("check")+"Read up to here")}<button type="button" id="musMo">${icn("more")}More</button></div>`}
/* 📖 Meaning (owner, 2026-12-25): the tapped āyah in Āyah by āyah (translation, notes, tafsīr); the “← Back to Muṣḥaf” pill or the phone's Back
   returns to that very āyah. The saved view stays Muṣḥaf. */
function musMean(i){const s=SUR,to="#surah-"+s+"-"+(i+1);let from=location.hash;if(from===to){from="#surah-"+s;history.replaceState(null,"",from)}
  RB.push({from,to,y:0,open:[],label:"Muṣḥaf · āyah "+(i+1),mus:{s,i}});setView("ayah");store.set("view","mus");location.hash=to}
async function musReturn({s,i}){for(let n=0;SUR!==s&&n<100;n++)await new Promise(z=>setTimeout(z,50));if(SUR!==s)return;
  cur=i;setView("mus");MUS.sel=i;musFab();await musShown("ma"+i);const e=$("ma"+i);if(e)e.scrollIntoView({block:"center",behavior:"instant"})}
/* wait until the library has laid out the page that holds this element */
async function musShown(id){for(let n=0;n<240&&!($(id)||{}).offsetHeight;n++)await new Promise(requestAnimationFrame)}
/* gestures (both modes; the library's own touch handling is off). A turn starts only on a clearly sideways drag (more than twice as wide as
   it is tall), so scrolling never turns a page. The fold always starts at the page edge that belongs to the direction — swipe right (next)
   lifts the LEFT edge, swipe left (previous) the RIGHT edge — and then follows the finger. Two pages: the other page of the spread slides in.
   Two fingers: pinch out = bigger Arabic, pinch in = smaller, one step of FS_STEPS at a time. The open page changes at once; the rest is built when the fingers lift. */
(()=>{const V=$("musView");let T=null,P=null;
  const span=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
  const pinch=e=>{const v=P.n0*span(e)/P.d,n=FS_STEPS.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a);if(n===P.n)return;
    P.n=n;P.o.textContent=Math.round(n*100)+"%";P.pg.style.setProperty("--arfs",n);$("musBook").style.minHeight=P.pg.offsetHeight+"px";musHold(P.a)};
  const unpinch=()=>{const S=P;P=null;S.o.remove();if(S.n!==S.n0)fsSet("mus",S.n,S.a);else $("musBook").style.minHeight="";S.pg.style.removeProperty("--arfs")};
  /* let go of a fold held at p: go = finish the turn (carry the corner on beyond the far edge, as the library needs), else it falls back */
  const unfold=(S,p,go)=>{const W=MPF.w,M=MPF;
    if(S.back!=null){musBackDrop(S.back,p,S.sy,go);return}
    let q;if(go)q={x:MPF.two?(S.d>0?Math.max(p.x,W+8):Math.min(p.x,W-8)):Math.max(p.x,8),y:p.y};   /* past the spine (one page: anywhere on it) the library finishes the turn */
    else q={x:S.d>0?(MPF.two?S.sx+6:-10):S.sx-6,y:S.sy};   /* a short drag falls back (one page: just outside the edge) */
    musCarry(p,q,Math.abs(q.x-p.x)*1.2,()=>{MT.drag=0;M.pf.userStop(q);setTimeout(()=>{if(MPF&&MPF.two&&MZ.s<1&&MPF.pf.getState()==="read")musZoomTo(1,musSide(MUS.pg),260)},80)})};
  /* the drag is given up (second finger, or the phone took the touch): back to the open page */
  const drop=()=>{const S=T;T=null;if(!S||!MPF)return;if(S.mode==="fold")unfold(S,S.p||{x:S.sx,y:S.sy},false);else if(S.mode==="pan")musZoomTo(1,MZ.side,120)};
  V.addEventListener("touchstart",e=>{
    if(P){unpinch();return}   /* a third finger ends it */
    if(e.touches.length===2&&[...e.touches].every(t=>t.target.closest&&t.target.closest("#musBook"))){const turning=T&&T.lock;drop();if(turning||MPF&&MPF.pf.getState()!=="read"||MT.drag)return;
      const pg=document.querySelector(`#musBook .muspage[data-k="${MUS.pg}"]:not(.musmeasure *)`),d=span(e),n=fsGet("mus"),[a,b]=e.touches;if(!pg||d<20)return;
      const o=document.createElement("div");o.className="muspct";o.setAttribute("role","status");o.textContent=Math.round(n*100)+"%";V.append(o);
      P={pg,d,n0:n,n,o,a:musAnchor((a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2)};return}
    if(!e.target.closest("#musBook")||!e.touches[0]||e.touches.length>1){drop();return}const t=e.touches[0];T={x0:t.clientX,y0:t.clientY,t0:performance.now(),lock:0,mode:null}},{passive:true});
  V.addEventListener("touchmove",e=>{if(P){if(e.touches.length===2){if(e.cancelable)e.preventDefault();pinch(e)}return}if(!T)return;if(e.touches.length>1){drop();return}const t=e.touches[0],dx=t.clientX-T.x0,dy=t.clientY-T.y0;
    if(!T.lock){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)/2){T=null;return}   /* a scroll: leave it alone */
      if(Math.abs(dx)<16||Math.abs(dx)<2*Math.abs(dy))return;
      T.lock=1;T.d=dx>0?1:-1;const k=MUS.pg+T.d;
      if(!musHas(k))T.mode="edge";else if(!MPF||MPF.pf.getState()!=="read")T.mode="none";
      else if(MPF.two&&musSameSpread(MUS.pg,k))T.mode="pan";
      else{T.mode="fold";MT.drag=1;MT.dir=T.d;if(MPF.two)musZoomTo(.5,MZ.side,220);
        const r=$("musFlip").querySelector(".stf__block").getBoundingClientRect(),bw=r.width/MZ.s;
        T.sx=T.d>0?4:bw-4;T.sy=(T.y0-r.top)/MZ.s<MPF.H/2?2:MPF.H-2;T.fx=t.clientX;T.fy=t.clientY;   /* from the nearer corner, so the fold grows from the edge instead of popping up */
        if(!MPF.two&&T.d<0){T.back=k;T.sx=MPF.w-2;musBackLift(k,T.sy);return}
        MPF.pf.startUserTouch({x:T.sx,y:T.sy});
        MPF.pf.userMove({x:T.sx+(T.d>0?8:-8),y:T.sy},true)}}   /* lift the fold at once, at the right edge: the library picks the direction from its first fold point */
    if(T.mode==="pan"){if(e.cancelable)e.preventDefault();MZ.tx=Math.max(-MPF.w,Math.min(0,musTx(1,MZ.side)+dx));musApplyZ()}
    else if(T.mode==="fold"){if(e.cancelable)e.preventDefault();T.p={x:T.sx+(t.clientX-T.fx)/MZ.s,y:T.sy+(t.clientY-T.fy)/MZ.s};MPF.pf.userMove(T.p,true)}},{passive:false});
  const end=e=>{if(P){unpinch();return}if(!T)return;const t=e.changedTouches[0],S=T;T=null;if(!t||!S.lock)return;const dx=t.clientX-S.x0,quick=performance.now()-S.t0<350&&Math.abs(dx)>50;
    if(S.mode==="edge"){if(Math.abs(dx)>80)musSurahGo(S.d);return}
    if(S.mode==="pan"){if(Math.abs(dx)>MPF.w*.25||quick){MUS.pg+=S.d;musChrome()}musZoomTo(1,musSide(MUS.pg),220).then(musLand);return}
    if(S.mode==="fold")unfold(S,{x:S.sx+(t.clientX-S.fx)/MZ.s,y:S.sy+(t.clientY-S.fy)/MZ.s},quick||Math.abs(dx)>MPF.w*.33)};   /* past a third of the page (or a flick) finishes the turn */
  V.addEventListener("touchend",end,{passive:true});V.addEventListener("touchcancel",()=>{if(P)unpinch();else drop()},{passive:true})})();
