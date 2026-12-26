/* THE SHARED LOOK, helpers (styles: css/look.css). Every page builds its rows and icons with these.
   icn(name) = a line icon for a button inside a card; sections, lists and tiles use the colour emoji (owner, 2026-12-26). */
const ICN={
 gear:'<path d="M10.13 5.26L10.38 2.54L13.62 2.54L13.87 5.26L15.45 5.91L17.55 4.17L19.83 6.45L18.09 8.55L18.74 10.13L21.46 10.38L21.46 13.62L18.74 13.87L18.09 15.45L19.83 17.55L17.55 19.83L15.45 18.09L13.87 18.74L13.62 21.46L10.38 21.46L10.13 18.74L8.55 18.09L6.45 19.83L4.17 17.55L5.91 15.45L5.26 13.87L2.54 13.62L2.54 10.38L5.26 10.13L5.91 8.55L4.17 6.45L6.45 4.17L8.55 5.91z"/><circle cx="12" cy="12" r="3"/>',
 pin:'<path d="M12 21s-7-6-7-11.2a7 7 0 0 1 14 0C19 15 12 21 12 21z"/><circle cx="12" cy="10" r="2.5"/>',
 nav:'<path d="M20 4L3.500 11l7 2.500L13 20.500z"/>',up:'<path d="M6 14.500l6-6 6 6"/>',down:'<path d="M6 9.500l6 6 6-6"/>',left:'<path d="M14.500 6l-6 6 6 6"/>',right:'<path d="M9.500 6l6 6-6 6"/>',
 pen:'<path d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19zM14 6.500l3.500 3.500"/>',undo:'<path d="M9 5L4.500 9.500 9 14M4.500 9.500H14a5 5 0 0 1 0 10H9"/>',redo:'<path d="M4.500 12a7.500 7.500 0 1 0 2.400-5.500L4 9.200M4 4v5.200h5.200"/>',
 play:'<path d="M8 5v14l11-7z" fill="currentColor"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',share:'<path d="M12 15V4M8 7.500L12 3.500l4 4M5 12.500V20h14v-7.500"/>',info:'<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 7.800v.2"/>',dl:'<path d="M12 4v11M7.500 11L12 15.500 16.500 11M5 20h14"/>',check:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',book:'<path d="M12 6.500C10 5 7 4.500 3.500 5v13.500c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500zM12 6.500V20"/>',
 eye:'<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',eyeoff:'<path d="M4 4l16 16M9.500 5.800A9 9 0 0 1 12 5.500c6 0 9.500 6.500 9.500 6.500a17 17 0 0 1-3 3.700M6.300 7.500A16 16 0 0 0 2.500 12S6 18.500 12 18.500a9 9 0 0 0 4.700-1.300M10 10a3 3 0 0 0 4 4"/>',
 search:'<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',scroll:'<path d="M7 4h11v13.500a2.500 2.500 0 0 1-2.500 2.500H6a2.500 2.500 0 0 1-2.500-2.500V16h9.500v1.500a2.500 2.500 0 0 0 2.500 2.500M7 4v12M10.500 8h4M10.500 11.500h4"/>',
 folder:'<path d="M3.500 6.500h6l2 2.500h9v10h-17z"/>',say:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',stop:'<path d="M7 7h10v10H7z" fill="currentColor"/>',
 mark:'<path d="M6 3.500h12v17l-6-4.500-6 4.500z"/>',
 more:'<path d="M5.500 12v.01M12 12v.01M18.500 12v.01" stroke-width="3"/>',
 grip:'<path d="M9 5v.01M9 12v.01M9 19v.01M15 5v.01M15 12v.01M15 19v.01"/>'};
ICN.grid='<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>';ICN.list=ICN.list||'<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>';
const icn=(n,z=20,w=2)=>`<svg width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICN[n]}</svg>`;
/* a card that opens: the row on top, the rest (html) inside */
const lkFold=({e,t,s="",cls="",at=""},body)=>`<details class="lkbox lkf ${cls}" ${at}><summary class="lkr"><span class="lki" aria-hidden="true">${e}</span><span><b>${escH(t)}</b>${s?`<small>${escH(s)}</small>`:""}</span></summary><div class="lkfb">${body}</div></details>`;
/* THE bookmark sign everywhere (owner, 2026-12-26: a bookmark, never a star): outline = not saved, filled = saved */
const bmk=(on,t="")=>`<span class="ibm${on?" on":""}">${icn("mark",19)}${t}</span>`;
/* the header at the top of a page: a round back button, the title, a small line. t and s are plain text; b = where back goes, bt = that page's name,
   x = buttons on the right (class lkic). The arrow is drawn by css, so pages written in index.html hold the same markup */
/* “A learning aid, not a teacher” (html/teacher-notice.html, on several pages): folded the first time, then as the user left it ("tn-shut", false = opened), the same on every page */
document.querySelectorAll("details[data-tn]").forEach(d=>{d.open=store.get("tn-shut")===false;
  d.addEventListener("toggle",()=>{if(d.open===(store.get("tn-shut")===false))return;store.set("tn-shut",!d.open);document.querySelectorAll("details[data-tn]").forEach(x=>{x.open=d.open})})});
const lkHead=(t,{b="#home",bt="Home",s="",x=""}={})=>`<header class="lkhd"><a class="back lkic" href="${b}" aria-label="Back to ${escH(bt)}"></a><div><h1>${escH(t)}</h1>${s?`<p class="sub">${escH(s)}</p>`:""}</div>${x}</header>`;
/* one row. h = link, e = emoji, t = title, s = small text (both plain text), cls "lkc" = a card of its own, at = extra attributes (then it is a button if there is no link) */
const lkRow=({h,e,t,s="",cls="",at=""})=>`<${h?`a href="${h}"`:`button type="button"`} class="lkr ${cls}" ${at}><span class="lki" aria-hidden="true">${e}</span><span><b>${escH(t)}</b>${s?`<small>${escH(s)}</small>`:""}</span></${h?"a":"button"}>`;
