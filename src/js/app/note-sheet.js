/* 📝 a note, one sheet for an āyah (Āyah by āyah, Full sūrah) and a hadith (owner's drawing, 2026-12-26). save(text): "" = the note is deleted */
function noteSheet(title,val,save,what="āyah"){const el=csOpen("Note on "+title,`<textarea class="ntx" rows="7" maxlength="2000" placeholder="Write what you learnt" aria-label="Note">${escH(val)}</textarea>
   <button type="button" class="lkgo lkfull" data-ns="1">Save note</button>${val?`<button type="button" class="lksec lkfull" data-ns="0">Delete note</button>`:""}<p class="small">Only on this phone. Saving a note also bookmarks this ${what}: you find both in Bookmarks &amp; notes.</p>`);
  el.classList.add("ask");const t=el.querySelector("textarea");t.focus({preventScroll:true});t.setSelectionRange(t.value.length,t.value.length);
  el.addEventListener("click",e=>{const b=e.target.closest("[data-ns]");if(!b)return;el.remove();save(b.dataset.ns==="1"?t.value.trim():"")})}
