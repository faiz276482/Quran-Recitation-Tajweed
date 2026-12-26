/* bookmarks, collections, sections */
function renderChips(){
  $("chipsDyn").innerHTML=`<button data-f="bm" aria-pressed="${F.has("bm")}">Āyāt &amp; notes (${BMS.length})</button>`+COLS.map(c=>`<button data-f="c:${c.id}" aria-pressed="${F.has("c:"+c.id)}">${escH(c.name)}</button>`).join("")+`<button data-act="newcol" aria-pressed="false">＋ Collection</button>`;
  pressed(document.querySelectorAll("#home .chips button[data-f]"),b=>F.has(b.dataset.f));
}
/* kind = only q(uran) h(adith) d(uʿāʾ) m(uṣḥaf pages) or n(otes) */
function renderBookmarks(mode,L,C,qv,kind=""){mode=mode||"quran";L=L||$("list");C=C||$("cnt");const kd=(k,l,note)=>!kind||kind===k?l:kind==="n"&&note?l.filter(note):[];
  const q=fold(((qv!=null?qv:$("q").value)||"").trim()),list=kd("q",mode==="hadith"?[]:[...BMS],b=>b.n).sort((x,y)=>x.s-y.s||x.a-y.a).filter(b=>!q||fold(SURAHS[b.s-1][1]).includes(q)||String(b.s)===q||fold(b.n||"").includes(q));
  const hl=kd("h",mode==="quran"?[]:[...HBM],x=>x.note).sort((x,y)=>y.t-x.t).filter(x=>!q||fold(hLabel(x.b,x.n)+" "+x.n+" "+(x.note||"")+" "+(x.s||"")).includes(q));
  const dl=mode==="all"?kd("d",dFavList()).filter(k=>!q||fold(dTitle(k)+" "+dSub(k)).includes(q)):[];
  const ml=mode==="hadith"?[]:kd("m",musBms().slice()).sort((x,y)=>x.p-y.p||x.s-y.s).filter(x=>!q||fold("page "+x.p+" "+SURAHS[x.s-1][1]).includes(q)||String(x.p)===q);
  const mRows=ml.map(x=>`<li class="bmrow on"><a href="#page-${x.p}-${x.s}"><span class="badge">📖 ${x.p}</span><span class="nm"><b>Muṣḥaf page ${x.p}</b><span class="small hsnip">${escH(SURAHS[x.s-1][1])} · from āyah ${x.a}</span></span></a><button class="x" data-unmbm="${x.p}:${x.s}" aria-label="Remove bookmark">✕</button></li>`).join("");
  const dRows=dl.map(k=>`<li class="bmrow on"><a href="${dHref(k)}"><span class="badge">${dIco(k,"🤲")}</span><span class="nm"><b>${escH(dTitle(k))}</b><span class="small hsnip">${escH(dSub(k))}</span></span></a><button class="x" data-undua="${escH(k)}" aria-label="Remove bookmark">✕</button></li>`).join("");
  C.textContent=`${list.length+hl.length+dl.length+ml.length} bookmark${list.length+hl.length+dl.length+ml.length===1?"":"s"}`+((k=>k?` · ${k} with notes`:"")(list.filter(b=>b.n).length+hl.filter(x=>x.note).length));
  const hRows=hl.map(x=>`<li class="bmrow on"><a href="#hadith-${x.b}-${x.n}"><span class="badge">📜</span><span class="nm"><b>${escH(hLabel(x.b,x.n))}</b>${x.s?`<span class="small hsnip">${escH(x.s)}…</span>`:""}${x.note?`<span class="bmnote">📝 ${escH(x.note)}</span>`:""}</span></a><button class="x" data-unhbm="${x.b}|${x.n}" aria-label="Remove bookmark">✕</button></li>`).join("");
  L.innerHTML=(hl.length&&list.length?`<li class="famh"><b>Āyāt</b></li>`:"")+(list.length?list.map(b=>{const sr=SURAHS[b.s-1],tx=TEXTS[b.s]&&TEXTS[b.s][b.a-1];
    return `<li class="bmrow on"><a href="#surah-${b.s}-${b.a}"><span class="badge">${b.s}:${b.a}</span><span class="nm"><b>${escH(sr[1])} · āyah ${b.a}</b>${tx?`<span class="snip">${ayCol(b.s,b.a)}</span>`:""}${b.n?`<span class="bmnote">📝 ${escH(b.n)}</span>`:""}</span></a><button class="x" data-unbm="${b.s}:${b.a}" aria-label="Remove bookmark">✕</button></li>`}).join(""):"")+(hl.length?(list.length?`<li class="famh"><b>Hadith</b></li>`:"")+hRows:"")+(ml.length?(list.length||hl.length||dl.length?`<li class="famh"><b>Muṣḥaf pages</b></li>`:"")+mRows:"")+(dl.length?(list.length||hl.length||ml.length?`<li class="famh"><b>Duʿāʾ</b></li>`:"")+dRows:"")
    +(list.length||hl.length||dl.length||ml.length?"":`<li class="bmnone"><span aria-hidden="true">🔖</span><b>${kind?"Nothing here yet":"Save what you want to find again"}</b><p>Tap ${bmk(0)} on ${mode==="quran"?"an āyah or a page of the Muṣḥaf":mode==="hadith"?"a hadith":"an āyah, a hadith, a duʿāʾ, a whole section or a page of the Muṣḥaf"}. Your notes come here too.</p></li>`);
}
$("home").querySelector(".chips").addEventListener("click",e=>{const b=e.target.closest("[data-act=newcol]");if(!b)return;$("colForm").classList.remove("hide");$("colName").focus()},true);
$("colCancel").addEventListener("click",()=>$("colForm").classList.add("hide"));
function createCol(name,withSurah){name=name.trim();if(!name)return null;const c={id:Date.now().toString(36),name,items:withSurah?[{u:colUid(),s:withSurah,r:1}]:[]};colSync(c);COLS.push(c);saveCols();return c}
$("colCreate").addEventListener("click",()=>{const c=createCol($("colName").value);if(!c)return;$("colName").value="";$("colForm").classList.add("hide");F=new Set(["c:"+c.id]);saveF();renderList()});
$("colName").addEventListener("keydown",e=>{if(e.key==="Enter")$("colCreate").click()});
