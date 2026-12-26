/* THE SHARED LOOK, helpers (styles: css/look.css). Every page builds its rows and icons with these.
   icn(name) = a line icon for a button inside a card; sections, lists and tiles use the colour emoji (owner, 2026-12-26). */
const ICN={
 gear:'<path d="M10.13 5.26L10.38 2.54L13.62 2.54L13.87 5.26L15.45 5.91L17.55 4.17L19.83 6.45L18.09 8.55L18.74 10.13L21.46 10.38L21.46 13.62L18.74 13.87L18.09 15.45L19.83 17.55L17.55 19.83L15.45 18.09L13.87 18.74L13.62 21.46L10.38 21.46L10.13 18.74L8.55 18.09L6.45 19.83L4.17 17.55L5.91 15.45L5.26 13.87L2.54 13.62L2.54 10.38L5.26 10.13L5.91 8.55L4.17 6.45L6.45 4.17L8.55 5.91z"/><circle cx="12" cy="12" r="3"/>',
 pin:'<path d="M12 21s-7-6-7-11.2a7 7 0 0 1 14 0C19 15 12 21 12 21z"/><circle cx="12" cy="10" r="2.5"/>',
 nav:'<path d="M20 4L3.500 11l7 2.500L13 20.500z"/>',up:'<path d="M6 14.500l6-6 6 6"/>',down:'<path d="M6 9.500l6 6 6-6"/>',
 pen:'<path d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19zM14 6.500l3.500 3.500"/>',redo:'<path d="M4.500 12a7.500 7.500 0 1 0 2.400-5.500L4 9.200M4 4v5.200h5.200"/>',
 mark:'<path d="M6 3.500h12v17l-6-4.500-6 4.500z"/>',
 more:'<path d="M5.500 12v.01M12 12v.01M18.500 12v.01" stroke-width="3"/>',
 grip:'<path d="M9 5v.01M9 12v.01M9 19v.01M15 5v.01M15 12v.01M15 19v.01"/>'};
const icn=(n,z=20,w=2)=>`<svg width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICN[n]}</svg>`;
/* THE bookmark sign everywhere (owner, 2026-12-26: a bookmark, never a star): outline = not saved, filled = saved */
const bmk=(on,t="")=>`<span class="ibm${on?" on":""}">${icn("mark",19)}${t}</span>`;
/* the header at the top of a page: a round back button, the title, a small line. t and s are plain text; b = where back goes, bt = that page's name,
   x = buttons on the right (class lkic). The arrow is drawn by css, so pages written in index.html hold the same markup */
const lkHead=(t,{b="#home",bt="Home",s="",x=""}={})=>`<header class="lkhd"><a class="back lkic" href="${b}" aria-label="Back to ${escH(bt)}"></a><div><h1>${escH(t)}</h1>${s?`<p class="sub">${escH(s)}</p>`:""}</div>${x}</header>`;
/* one row. h = link, e = emoji, t = title, s = small text (both plain text), cls "lkc" = a card of its own, at = extra attributes (then it is a button if there is no link) */
const lkRow=({h,e,t,s="",cls="",at=""})=>`<${h?`a href="${h}"`:`button type="button"`} class="lkr ${cls}" ${at}><span class="lki" aria-hidden="true">${e}</span><span><b>${escH(t)}</b>${s?`<small>${escH(s)}</small>`:""}</span></${h?"a":"button"}>`;
