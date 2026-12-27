/* CARDS OR LIST (owner, 2026-12-27): the same page as swipe cards or as a list. The choice is remembered for each kind: "gd-view" = all guides, the Namaz guide and the Zakat rules,
   "du-view" = the duʿāʾ sections, "hd-view" = the hadith of a book. Cards is the default. The words are never written twice: both looks are filled by the same function. */
const vwCards=k=>store.get(k)!=="list";
const vwSwitch=k=>{const c=vwCards(k);return `<div class="vt gdvt" role="group" aria-label="How this is shown"><button type="button" data-gdv="cards" data-gdk="${k}" aria-pressed="${c}">${icn("grid",17)}Cards</button><button type="button" data-gdv="list" data-gdk="${k}" aria-pressed="${!c}">${icn("list",17)}List</button></div>`};
/* the same as one round button, for a header with no room for the switch */
const vwIcon=k=>{const c=vwCards(k);return `<button type="button" class="lkic" data-gdv="${c?"list":"cards"}" data-gdk="${k}" aria-label="${c?"Show as a list":"Show as cards"}">${icn(c?"list":"grid")}</button>`};
document.addEventListener("click",e=>{const b=e.target.closest("[data-gdv]");if(!b)return;store.set(b.dataset.gdk,b.dataset.gdv);const h=location.hash,y=scrollY,m=/^#dua-s-([a-z]+)/.exec(h);
  if(h.startsWith("#hadith"))renderHadith();else{if(m)dSection(m[1]);else if(h.startsWith("#namaz"))renderNamaz();else if(h.startsWith("#zakat")){renderZakat();refLinks($("zakatView"))}scrollTo(0,y)}});
/* the twin of railCards for a list of details: a text is filled in when it is opened; at = the one to open first (-1 = none) */
function foldList(ol,{at=-1,fill,done}){const L=[...ol.children];L.forEach((li,i)=>{const d=li.querySelector("details");d.addEventListener("toggle",()=>{const b=d.querySelector(".dbody");if(!d.open||b.innerHTML)return;b.innerHTML=fill(i);done?done(b,i):refLinks(b)})});
  if(L[at]){const d=L[at].querySelector("details");d.open=true;setTimeout(()=>{if(L[at].isConnected)scrollTo(0,L[at].getBoundingClientRect().top+scrollY-12)},60)}}
/* the twin of railCards for long cards standing under each other: filled when they come near the screen, and the address follows the one being read. */
function longList(ol,{at,fill,done,hash,jump}){const L=[...ol.children],anchor=window.CSS&&CSS.supports("overflow-anchor","auto");   /* Safari may have no scroll anchoring: there a card filled above the screen moves the page by its own growth */
  const one=i=>{const li=L[i],b=li&&li.querySelector(".dbody");if(!b||b.innerHTML)return;const r=li.getBoundingClientRect();b.innerHTML=fill(i);li.classList.remove("wait");done&&done(b,i);if(!anchor&&r.bottom<=0)scrollBy(0,li.offsetHeight-r.height)};
  L.forEach(l=>l.classList.add("wait"));ol.dataset.at=at;for(const d of[0,1,2,3,-1,-2])one(at+d);if(jump)scrollTo(0,L[at].getBoundingClientRect().top+scrollY-12);
  const io=new IntersectionObserver(E=>E.forEach(x=>{if(x.isIntersecting){io.unobserve(x.target);one(L.indexOf(x.target))}}),{rootMargin:"1400px 0px"});L.forEach(l=>io.observe(l));
  let t=0;const on=()=>{clearTimeout(t);t=setTimeout(()=>{if(!ol.isConnected||!ol.offsetParent){removeEventListener("scroll",on);io.disconnect();return}const i=L.findIndex(l=>l.getBoundingClientRect().bottom>150);if(i>=0&&i!==+ol.dataset.at){ol.dataset.at=i;history.replaceState(null,"",hash(i))}},150)};addEventListener("scroll",on,{passive:true})}

/* A PAGE OF FOLDS AS CARDS: the topics of a page are its parts with data-sec="<id>" (a fold, or any box with data-t = title and data-e = emoji). The html of the list is the only source. */
function secsOf(html){const T=document.createElement("template");T.innerHTML=html;return {T,secs:[...T.content.querySelectorAll("[data-sec]")].map(d=>{const f=d.matches("details"),q=x=>{const e=f&&d.querySelector(":scope>summary "+x);return e?e.textContent.trim():""},b=f&&d.querySelector(":scope>.lkfb");
  return {id:d.dataset.sec,el:d,e:f?q(".lki"):d.dataset.e,t:f?q("b"):d.dataset.t,what:f?q("small"):d.dataset.s||"",cards:splitCards(f?(b||d).innerHTML:d.outerHTML,f?q("b"):d.dataset.t)}})}}
/* one topic → its cards: each point of a list, each duʿāʾ, each table. A line before a list that ends with “:” stands on every card of that list; other lines stay with what they follow. No word is left out */
function splitCards(html,title){const T=document.createElement("template");T.innerHTML=html;const out=[];let lead="",every=false;
  const cut=s=>{s=s.replace(/\s+/g," ").trim();return s.length<=54?s:s.slice(0,54).replace(/\s+\S*$/,"").replace(/[,;:(—–-]+$/,"").trim()+"…"},add=(t,h)=>{out.push({t:cut(t),h:lead+h});lead=""};
  /* the words that became the title need not stand again at the start of the card */
  const bare=(li,b)=>{b.remove();const x=li.firstChild;if(x&&x.nodeType===3)x.textContent=x.textContent.replace(/^[\s:.,—–-]+/,"").replace(/^\p{Ll}/u,c=>c.toUpperCase())};
  for(const n of T.content.childNodes){if(n.nodeType===3&&!n.textContent.trim()||n.nodeType===8)continue;
    if(n.nodeType===1&&n.matches("ul,ol")){const L=every?lead:"";[...n.children].forEach((li,i)=>{const b=li.firstElementChild,own=b&&b.tagName==="B"&&li.textContent.trim().startsWith(b.textContent.trim());if(L&&i)lead=L;const t=own?b.textContent.trim().replace(/[:.,]$/,""):"";if(own&&cut(t)===t)bare(li,b);add(own?t:n.tagName==="OL"?"Step "+(i+1):li.textContent,`<div class="gdtx">${li.innerHTML}</div>`)});every=false}
    else if(n.nodeType===1&&n.matches(".zkref"))[...n.children].forEach(d=>{const b=d.querySelector("b"),t=b.textContent;if(cut(t)===t)b.remove();add(t,`<div class="zkref">${d.outerHTML}</div>`)});
    else if(n.nodeType===1&&n.dataset.nk)add(dTitle(n.dataset.nk)||title,n.outerHTML);
    else if(n.nodeType===1&&n.matches("table"))add(title,n.outerHTML);
    else{const h=n.nodeType===3?escH(n.textContent):n.outerHTML;every=/:\s*$/.test(n.textContent);if(every||!out.length)lead+=h;else out[out.length-1].h+=h}}
  if(lead)out.length?out[out.length-1].h+=lead:out.push({t:title,h:lead});return out}
/* the page with its topics as tiles. K = the book for bkChapter */
function secTiles(K,S){for(const s of S.secs){const p=s.el.previousElementSibling,g=p&&p.matches(".gdg")?p:document.createElement("div");if(g!==p){g.className="gdg";s.el.before(g)}g.insertAdjacentHTML("beforeend",bkTile(K,s));s.el.remove()}const d=document.createElement("div");d.append(S.T.content);return d.innerHTML}
