/* GUIDES AS CARDS (owner, 2026-12-26; drawn first: canvas page 18). Every guide opens as cards or as the old list ("gd-view", the switch at its top; the same for all guides).
   #dua-s-<guide> = its chapters as tiles · #dua-s-<guide>/<chapter> = the points of a chapter as tiles · #dua-s-<guide>/<chapter>/<n> = point n as a swipe card;
   the last card of a chapter holds its evidence and links. Nothing is written twice: the words come from the guide's own data, the titles from GD_CARD.
   "gd-read" = {l: the last card "guide/chapter/n", r: {"guide/chapter": [cards seen]}} */
const gdCards=()=>vwCards("gd-view");
const gdPts=p=>[...(p.steps||[]),...(p.pts||[])];
/* the cards of a chapter: its points, then the evidence with the links */
function gdList(id,p){const T=(GD_CARD[id]||{})[p.id]||["📄"],L=gdPts(p).map((x,i)=>({t:T[i+1]||p.t,x}));
  if((p.ev||[]).length||(p.links||[]).length)L.push({t:(p.ev||[]).length?"The evidence":"See also",ev:1});return L}
const gdEm=(id,p)=>((GD_CARD[id]||{})[p.id]||["📄"])[0];
const gdName=G=>(GD_UI[GD_ID[G.id]||G.id]||{}).n1||G.t;
const gdRead=()=>{const x=store.get("gd-read");return x&&x.r?x:{l:"",r:{}}};
function gdSeen(id,c,i){const R=gdRead(),k=id+"/"+c,L=R.r[k]||(R.r[k]=[]);if(GD_ALL[id])R.l=k+"/"+(i+1);if(!L.includes(i))L.push(i);store.set("gd-read",R)}
const gdTick=on=>on?`<span class="lktag">✓ read</span>`:"";
const gdTile=(h,e,t,s,on)=>`<a class="gdt" href="${h}"><span class="gdtt"><span class="lki" aria-hidden="true">${e}</span>${gdTick(on)}</span><b>${escH(t)}</b><small>${escH(s)}</small></a>`;
const gdSwitch=()=>vwSwitch("gd-view");
/* the green card: where the reader stopped. only = just for this guide */
function gdOn(only){const [g,c,n]=gdRead().l.split("/"),G=g&&(!only||g===only)&&GD_ALL[g]&&GD_ALL[g](),p=G&&G.secs.find(x=>x.id===c);if(!p)return "";const L=gdList(g,p),x=L[n-1];if(!x)return "";
  return `<a class="qcont gdon" href="#dua-s-${g}/${c}/${n}"><span><small>Where you stopped</small><b>${escH(p.t)}</b><small>${only?"Card":escH(gdName(G))+" · card"} ${n} of ${L.length}: ${escH(x.t)}</small></span><i>Go on</i></a>`}
/* A BOOK OF CARDS, for the guides, the Namaz guide and the Zakat rules. K = {id (for gd-read), base: address, name, v: its page, x: header buttons, secs: [{id, t, what}], list(p) → [{t, sub, n}], em(p), fill(p, x), done(el)} */
const bkTile=(K,p)=>{const C=K.list(p),k=(gdRead().r[K.id+"/"+p.id]||[]).length;return gdTile(`${K.base}/${p.id}`,K.em(p),p.t,k&&k<C.length?`${k} of ${C.length} cards read`:C.length===1?"1 card":C.length+" cards",k>=C.length)};
const gdBook=(G,id)=>({id,base:"#dua-s-"+id,name:gdName(G),v:$("duaView"),x:duBtns(id),secs:G.secs,list:p=>gdList(id,p),em:p=>gdEm(id,p),fill:(p,x)=>gdFill(id,p,x),done:b=>{b.querySelectorAll(".gdtx p").forEach(iqLinks);refLinks(b);if(G.id==="ramadan")darsLinks(b)}});
/* the chapters of a guide as tiles */
function gdTiles(id,L){const K=gdBook(GD_ALL[id](),id);return `<div class="gdg">${L.map(p=>bkTile(K,p)).join("")}</div>`}
/* a long point is easier to read in short paragraphs: cut only after a finished sentence, never inside brackets or quotes, nor after “p.” or “no.” */
function gdParas(s){if(s.length<150)return [s];const out=[];let a=0,b=0,q=0;for(let i=0;i<s.length;i++){const c=s[i];if("([".includes(c))b++;else if(")]".includes(c))b--;else if(c==="“")q++;else if(c==="”")q--;
    else if(c===" "&&!b&&!q&&/[.!?][)”]?$/.test(s.slice(a,i))&&!/\b(p|pp|no|nos|vol|approx|e\.g|i\.e)\.$/.test(s.slice(a,i))&&/[^a-z0-9ʿʾāīūṣṭḍẓḥ(]/.test(s[i+1]||"")&&i-a>50&&s.length-i>30){out.push(s.slice(a,i));a=i+1}}
  out.push(s.slice(a));return out}
function gdFill(id,p,x){if(!x.ev)return `<div class="gdtx">${gdParas(x.x).map(t=>`<p>${pilTx(t)}</p>`).join("")}</div>`;
  return `${(p.ev||[]).length?`<div class="pilev">${p.ev.map(k=>dCard(k,(GD_ALL[id]()||{}).id)).join("")}</div>`:""}${(p.links||[]).length?`<div class="dlinks">${p.links.map(([t,h])=>`<a class="bm" href="${h}">${escH(t)}</a>`).join("")}</div>`:""}`}
/* a chapter: open = "<chapter>", "<chapter>/<n>" or the key of a piece of evidence. false = not a chapter of this guide */
function gdChapter(G,id,open){return bkChapter(gdBook(G,id),open)}
function bkChapter(K,open){const {v,base,id,name:nm,secs:S}=K,[c,n]=open.split("/"),p=S.find(x=>x.id===c)||S.find(x=>(x.ev||[]).includes(open));if(!p)return false;
  const L=K.list(p),h=`${base}/${p.id}`,at=n?Math.min(Math.max(1,parseInt(n)||1),L.length)-1:p.id===c?-1:L.length-1;
  if(at<0){const R=gdRead().r[id+"/"+p.id]||[],to=L.findIndex((x,i)=>!R.includes(i)),none=!R.length||to<0;
    v.innerHTML=`${lkHead(p.t,{b:base,bt:nm,s:`${nm}\u200e · ${L.length===1?"1 card":L.length+" cards"}`,x:K.x})}
     ${p.what?`<div class="dhead"><p>${escH(p.what)}</p></div>`:""}${pilStory(p,h)}${p.story&&S[S.indexOf(p)+1]?`<a class="gdnx" href="${base}/${S[S.indexOf(p)+1].id}">Next: ${escH(S[S.indexOf(p)+1].t)} →</a><h2 class="lklab">Point by point, with the sources</h2>`:""}<a class="lkgo lkfull bkgo" href="${h}/${none?1:to+1}">${none?"Go through the cards":"Go on with card "+(to+1)}</a>
     <div class="gdg">${L.map((x,i)=>gdTile(`${h}/${i+1}`,x.ev?"📖":i+1,x.t,x.ev&&(p.ev||[]).length?"Āyāt and hadith, read or listen":"Card "+(i+1),R.includes(i))).join("")}</div>`;
    const d=v.querySelector(".dhead");if(d)refLinks(d);scrollTo(0,0);return true}
  v.innerHTML=`${lkHead(p.t,{b:h,bt:p.t,s:nm,x:K.x})}<ol class="dlist rail gdrail" tabindex="0" aria-label="Cards, swipe left or right">${L.map((x,i)=>`<li><details><summary><span><span class="duat">Card ${i+1} of ${L.length}</span><b>${escH(x.t)}</b></span></summary><div class="dbody"></div></details></li>`).join("")}</ol>`;
  scrollTo(0,0);const k=S.indexOf(p);
  railCards(v.querySelector(".gdrail"),{at,fill:i=>K.fill(p,L[i]),hash:i=>`${h}/${i+1}`,done:K.done,
    bar:i=>{gdSeen(id,p.id,i);return railNav(i,L.length,"Choose a card")},pick:()=>{location.hash=h},
    /* Before on the first card = the chapter's page, Next on the last one = the next chapter */
    out:(d,ask)=>{const to=d<0?h:S[k+1]&&`${base}/${S[k+1].id}`;if(ask)return !!to;location.hash=to}});return true}
/* two guides are pages of their own, a tab of Namaz and of Zakat (owner, 2026-12-28): listed with the others and opened directly, no copy. page = the tab's html, read by gdShare */
const GD_OUT={namaz:{h:"#namaz-pray",page:()=>nzPrayHTML()},zakat:{h:"#zakat-rules",page:()=>zkRules()}};
/* opened from All Islamic guides, the ← of Namaz / Zakat goes back there, on every tab and after its chapters; from Home (or another list) it goes Home. route() tells every address */
let GD_LAST="",GD_BK="";
function gdFrom(h){if(GD_LAST==="#dua-s-guides"&&Object.values(GD_OUT).some(x=>x.h===h))GD_BK=h.split("-")[0];else if(RB_LIST.includes(h))GD_BK="";GD_LAST=h}
const gdBack=k=>GD_BK===k?{b:"#dua-s-guides",bt:"All Islamic guides"}:{};
/* all guides on one page */
function renderGuides(){const v=$("duaView"),row=([id,e,t,s])=>lkRow({h:(GD_OUT[id]||{}).h||"#dua-s-"+id,e,t,s:s||`${GD_ALL[id]().secs.length} topics`});
  v.innerHTML=`${lkHead("All Islamic guides",{s:"Every topic, with the evidence",x:gdShareB("guides")+duBtns()})}${gdOn()}${GD_PAGE.map(([t,L])=>`<h2 class="lklab">${t}</h2><div class="lkset">${L.map(row).join("")}</div>`).join("")}
   <p class="small gdfoot">Every guide opens as cards or as a list. You choose once, the app remembers.</p>`;scrollTo(0,0)}
const GD_ALL={pillars:()=>GD_PIL,hajjguide:()=>HAJJ,ramguide:()=>RAMADAN,prayers:()=>PRAYERS,bidah:()=>BIDAH,shirk:()=>SHIRK};
const GD_PAGE=[["Worship",[["pillars","🏛️","Pillars of Islam"],["namaz","🕌","Namaz","How to pray, step by step"],["zakat","🪙","Zakat","The rules, and what is due on what"],["ramguide","🌙","Ramaḍān & ʿĪd"],["hajjguide","🕋","Ḥajj & ʿUmrah"],["prayers","🧎","More prayers","Witr, Tahajjud, Jumuʿah, ʿĪd and others"]]],["Belief",[["bidah","🛡️","Bidʿah","What it is, and how to check"],["shirk","☝️","Shirk","The one sin not forgiven"]]]];
