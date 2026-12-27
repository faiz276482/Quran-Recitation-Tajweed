/* — Customize home: ONE flat list mixes the menu tiles with full-width blocks (greeting banner, widgets, cards), so a banner can sit between any two tiles.
   Saved in localStorage "home-cfg" = {o:[keys in order], h:[hidden keys]}; keys are "t:<href>" (tile) and "s:<section>" (block); "weather" hides the weather in the date card.
   Anything the user has not seen yet (added by an update) goes LAST in their own arrangement; if they never rearranged anything, the markup order is used. — */
const HM_SEC={today:"☀️ Date, Hijri date and weather",prayers:"🕌 Today’s prayers",khatm:"▶️ Continue reading and khatm",banner:"🌙 Ramaḍān and ʿĪd banner",offline:"📥 Use offline",install:"📲 Install the app",share:"📤 Share this app",report:"🐞 Report an issue",coffee:"💚 Buy me a coffee",backup:"💾 Backup",storage:"🗄️ Storage and data"};
const HM_SUB=[["weather","Show the weather in the date card"]];
/* The four guide tiles became one (15.0.0): in a layout saved before that (also in an old backup) it takes the place of the first of them, and is hidden if they all were. */
const HM_GD=["t:#dua-s-pillars","t:#dua-s-hajjguide","t:#dua-s-ramguide","t:#dua-s-bidah"],HM_GDN="t:#dua-s-guides";
function hmGuides(C){const old=k=>HM_GD.includes(k);if(!C.o.some(old)&&!C.h.some(old))return C;
  const at=C.o.includes(HM_GDN)?-1:C.o.findIndex(old),off=C.h.some(old)&&HM_GD.every(k=>C.h.includes(k)||(C.o.length&&!C.o.includes(k)));
  return {o:C.o.map((k,i)=>i===at?HM_GDN:k).filter(k=>!old(k)),h:C.h.filter(k=>!old(k)).concat(off&&!C.h.includes(HM_GDN)?[HM_GDN]:[])}}
function hmCfg(){const c=store.get("home-cfg")||{};return hmGuides({o:Array.isArray(c.o)?c.o:[],h:Array.isArray(c.h)?c.h:[]})}
function hmOrder(saved,all){if(!saved.length)return all.slice();const o=saved.filter(k=>all.includes(k)),miss=all.filter(k=>!o.includes(k)),last=()=>{let at=-1;o.forEach((x,i)=>{if(x[0]==="t")at=i});return at};
  /* keys the user has not placed yet: a new TILE goes right after their last tile, a new block goes right below the tiles (after the last tile) */
  miss.filter(k=>k[0]==="t").forEach(k=>{const at=last();o.splice(at>=0?at+1:o.length,0,k)});
  let at=last();miss.filter(k=>k[0]!=="t").forEach(k=>{if(at>=0){o.splice(at+1,0,k);at++}else o.push(k)});return o}
let HM_DEF=null;   /* the built-in order, captured from the markup before any reorder */
function hmKey(e){return e.classList.contains("mt")?"t:"+e.getAttribute("href"):e.dataset.hs?"s:"+e.dataset.hs:""}
function hmItems(){const g=$("hmGrid"),M={},ord=[];if(!g)return {M,ord};
  [...g.children].forEach(e=>{const k=hmKey(e);if(!k)return;if(!M[k]){M[k]={k,els:[],l:k[0]==="t"?(m=>m?m.dataset.em||m.textContent:"")(e.querySelector(".mi"))+" "+((e.querySelector("b")||{}).textContent||""):(HM_SEC[k.slice(2)]||k.slice(2))};ord.push(k)}M[k].els.push(e)});
  if(!HM_DEF)HM_DEF=ord.slice();return {M,ord:HM_DEF.filter(k=>M[k]).concat(ord.filter(k=>!HM_DEF.includes(k)))}}
/* "NEW" tags. home-seen = {k:[every item the user already knows], n:[items still tagged NEW]}.
   A brand-new visitor (nothing in localStorage but the app's own start-up keys) knows everything, so no tags. A returning user from before this feature knows only
   the HM_BASE items (what the live site had), so what an update adds is tagged. After later updates, any item not in k is tagged; it takes its built-in place if the user never rearranged the home screen, else it is placed LAST and its position saved.
   The tag stays until the user opens that item once. */
const HM_BASE=["t:#quran","t:#hadith","t:#bookmarks","t:#namaz","t:#dua","t:#zakat","t:#qibla","t:#dua-s-pillars","t:#dua-s-hajjguide","t:#dua-s-ramguide","t:#dua-s-bidah","s:offline","s:install","s:share","s:report","s:coffee","s:backup"];
/* items shipped together with the customize feature itself: they take their built-in place for everyone (weather, prayers, tiles, then banners). Anything added AFTER this is "later" and is placed by the remembering rule. */
const HM_LAUNCH=["s:today","s:prayers","s:banner","t:#tasbih","t:#hijri"];
const HM_FRESH=["hz-min","lmode","fatiha-cur","fatiha-blind","view","home-seen","home-cfg","nt-ask","rel-seen","tag-seen","jt-id"];
const hmOld=()=>LS0.some(k=>!HM_FRESH.includes(k));   /* this person used the app before today's visit */
function hmSeenInit(all){let S=store.get("home-seen");
  if(!S||!Array.isArray(S.k)){S={k:hmOld()?HM_BASE.filter(k=>all.includes(k)):all.slice(),n:[]}}
  if(!Array.isArray(S.n))S.n=[];
  const fresh=all.filter(k=>!S.k.includes(k));
  if(fresh.length){S.k=S.k.concat(fresh);S.n=S.n.concat(fresh);const later=fresh.filter(k=>!HM_LAUNCH.includes(k));
    if(later.length){const C=hmCfg(),o=C.o.filter(k=>all.includes(k)),was=all.filter(k=>!later.includes(k)||o.includes(k));
      /* never rearranged (no saved order, or one equal to the built-in order, and nothing hidden): new items take their built-in place; otherwise they go after the user's last tile */
      if(!C.h.length&&(!o.length||o.join()===was.join()))store.set("home-cfg",null);else store.set("home-cfg",{o:hmOrder(o.length?o:was,all),h:C.h})}}
  store.set("home-seen",S);return S}
function hmMarkSeen(it){const k=hmKey(it),S=store.get("home-seen");it.classList.remove("hmnw");if(S&&Array.isArray(S.n)&&S.n.includes(k)){S.n=S.n.filter(x=>x!==k);store.set("home-seen",S)}}
function homeApply(){const g=$("hmGrid");if(!g)return;const {M,ord}=hmItems(),S=hmSeenInit(ord),C=hmCfg();
  hmOrder(C.o,ord).forEach(k=>M[k].els.forEach(e=>{g.appendChild(e);e.classList.toggle("hmx",C.h.includes(k));e.classList.toggle("hmnw",S.n.includes(k))}));
  let run=[];const wide=()=>{run.forEach((e,i)=>e.classList.toggle("mtw",i===run.length-1&&run.length%2===1));run=[]};
  [...g.children].forEach(e=>{if(e.classList.contains("hmx"))return;if(e.classList.contains("mtf"))wide();else if(e.classList.contains("mt"))run.push(e);else if(e.childElementCount&&!e.classList.contains("hide"))wide()});wide();
  document.querySelectorAll('[data-hs="weather"]').forEach(e=>e.classList.toggle("hmx",C.h.includes("weather")))}
function hmRows(ul,items,order,hidden,sub){ul.innerHTML=hmOrder(order,items.map(x=>x[0])).map(k=>{const it=items.find(x=>x[0]===k);return `<li data-k="${escH(k)}"${hidden.includes(k)?" class='hmoff'":""}>${sub?"":`<span class="hmh" aria-hidden="true">${icn("grip",20,3)}</span>`}<label><span>${escH(it[1])}</span><input type="checkbox" class="lksw"${hidden.includes(k)?"":" checked"}></label>${sub?"":`<button type="button" class="hmu" aria-label="Move up">${icn("up",18)}</button><button type="button" class="hmd" aria-label="Move down">${icn("down",18)}</button>`}</li>`}).join("")}
function hmSave(){const L=[...document.querySelectorAll("#hmL li")],W=[...document.querySelectorAll("#hmW li")],off=l=>!l.querySelector("input").checked;
  store.set("home-cfg",{o:L.map(l=>l.dataset.k),h:L.filter(off).map(l=>l.dataset.k).concat(W.filter(off).map(l=>l.dataset.k))});homeApply();try{homeWidgets()}catch(e){}}
function hmFill(C){const {M,ord}=hmItems();hmRows($("hmL"),ord.map(k=>[k,M[k].l]),C.o,C.h);hmRows($("hmW"),HM_SUB,[],C.h,1)}
function hmLocHTML(){const P=nzPlace();return `<b>${P?escH(P.city?P.name:(tzCity(P.tz)||"Your location")):"No place yet"}</b><br><small class="small">For the date, weather and prayers</small>`}
