/* NEW and UPDATED (owner, 2026-12-27): when an older section gets something, its tile or row says UPDATED until it is opened; the new thing inside it says NEW until THAT is opened.
   What to tag stands in the release (RELEASES, `up`): {"<address of the older section>": ["<address of a new page inside it>", …]}. Nothing else to call: every tile and row (a.mt, a.lkr, .gdg a) with such an address gets its tag.
   "tag-seen" = {v: the release this person knew when tags began (all newer ones are news), g: {address: release in which it was opened}}. Somebody new knows everything: no tags. A Home tile that is itself new keeps its own NEW (home-seen, customize.js) */
const NWT=(()=>{let S=store.get("tag-seen");if(!S||!S.v){S={v:hmOld()?store.get("rel-seen")||"0.0.0":APP_V,g:{}};store.set("tag-seen",S)}return S})();
const nwNews=(a,r)=>relCmp(r.v,NWT.g[a]||"0.0.0")>0&&relCmp(r.v,NWT.v)>0;
function nwTag(a){for(const r of RELEASES)if(r.up&&nwNews(a,r)){if(Object.values(r.up).some(l=>l.includes(a)))return "NEW";if(r.up[a])return "UPDATED"}return ""}
function nwPaint(){document.querySelectorAll('a.mt[href^="#"],a.lkr[href^="#"],.gdg a[href^="#"]').forEach(e=>{const t=nwTag(e.getAttribute("href"));if(t)e.dataset.nw=t;else delete e.dataset.nw})}
/* opened = the page itself or anything under it (#dua-s-purify/wudu/3); a sūrah is under #quran */
function nwSeen(){const h=location.hash,A=new Set(RELEASES.flatMap(r=>r.up?[...Object.keys(r.up),...Object.values(r.up).flat()]:[]));let n=0;
  for(const a of A)if((h===a||h.startsWith(a+"/")||a==="#quran"&&/^#(surah|page)-/.test(h))&&nwTag(a)){NWT.g[a]=APP_V;n++}if(n)store.set("tag-seen",NWT)}
function nwGo(){nwSeen();setTimeout(nwPaint,0);setTimeout(nwPaint,500)}
addEventListener("hashchange",nwGo);nwGo();
