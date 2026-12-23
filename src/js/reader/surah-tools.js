/* surah page: add to collection */
function renderColPanel(n){
  $("colPanel").innerHTML=`<b>Collections</b>${COLS.length?COLS.map(c=>`<label><input type="checkbox" data-col="${c.id}" ${c.s.includes(n)?"checked":""}> ${escH(c.name)}</label>`).join(""):`<p class="small">No collections yet.</p>`}<div class="row2"><input type="text" id="colNew" placeholder="New collection name" maxlength="40"><button id="colNewB">Create &amp; add</button></div>`;
}
$("intro").addEventListener("click",e=>{const n=+(location.hash.match(/surah-(\d+)/)||[])[1];if(!n)return;
  if(e.target.closest("#colB")){const p=$("colPanel");p.classList.toggle("hide");if(!p.classList.contains("hide"))renderColPanel(n)}
  if(e.target.id==="colNewB"){if(createCol($("colNew").value,n)){renderColPanel(n);$("colB").textContent=`＋ Add to collection (in ${COLS.filter(x=>x.s.includes(n)).length})`}}});
$("intro").addEventListener("change",e=>{const id=e.target.dataset&&e.target.dataset.col;if(!id)return;const n=+(location.hash.match(/surah-(\d+)/)||[])[1],c=COLS.find(x=>x.id===id);
  if(e.target.checked)colAddSurah(c,n);else colDelSurah(c,n);saveCols();
  const k=COLS.filter(x=>x.s.includes(n)).length;$("colB").textContent="＋ Add to collection"+(k?` (in ${k})`:"")});
/* ayah bookmark */
$("bmB").addEventListener("click",()=>{const b=$("bmB");if(isBM(SUR,cur+1)&&getNote(SUR,cur+1)&&!b.dataset.sure){b.dataset.sure=1;b.textContent="Tap again — removes the note too";return}toggleBM(SUR,cur+1);show(cur)});
function openNote(){$("noteTx").value=getNote(SUR,cur+1);$("notePanel").classList.remove("hide");$("noteDel").style.display=getNote(SUR,cur+1)?"":"none";$("noteTx").focus()}
$("noteB").addEventListener("click",()=>{$("notePanel").classList.contains("hide")?openNote():$("notePanel").classList.add("hide")});
$("noteSave").addEventListener("click",()=>{setNote(SUR,cur+1,$("noteTx").value);show(cur)});
$("noteDel").addEventListener("click",()=>{setNote(SUR,cur+1,"");show(cur)});
$("noteCancel").addEventListener("click",()=>$("notePanel").classList.add("hide"));
/* sections + go to */
$("secSel").addEventListener("change",()=>{const k=+$("secSel").value,[a]=sectionsOf(SUR)[k];
  if(view==="full"){fullGo(k)}else{show(a-1);$("card").scrollIntoView({behavior:"smooth",block:"start"})}});
function goTo(){const v=parseInt($("goN").value,10);if(!v)return;const i=Math.min(AY.length,Math.max(1,v))-1;
  if(view==="full"){fullEnsure(i);const el=$("fa"+i);el&&el.scrollIntoView({behavior:"smooth",block:"center"})}else{show(i);$("card").scrollIntoView({behavior:"smooth",block:"start"})}}
$("goB").addEventListener("click",goTo);$("goN").addEventListener("keydown",e=>{if(e.key==="Enter")goTo()});
updSecbar();renderChips();

/* home: browse by juz */
function sa(g){let s=1;while(s<114&&STARTS[s]<g)s++;return [s,g-STARTS[s-1]]}
function juzParts(j){const g0=QM.juz[j-1],g1=(QM.juz[j]||6237)-1,[s0,a0]=sa(g0),[s1,a1]=sa(g1),out=[];
  for(let n=s0;n<=s1;n++)out.push([n,n===s0?a0:1,n===s1?a1:SURAHS[n-1][4]]);return out}
function renderJuz(){
  const q=fold($("q").value.trim());
  const js=[...Array(30)].map((_,k)=>k+1).filter(j=>!q||String(j)===q||fold(JUZN[j-1][0]).includes(q)||fold(JUZN[j-1][1]).includes(q)||juzParts(j).some(([n])=>fold(SURAHS[n-1][1]).includes(q)));
  $("cnt").textContent=`${js.length} juz`;
  $("list").innerHTML=js.map(j=>{const P=juzParts(j),av=P.filter(([n])=>AVAIL.has(n)),tot=P.reduce((t,[,a,b])=>t+b-a+1,0),done=av.reduce((t,[,a,b])=>t+b-a+1,0),[s0,a0]=[P[0][0],P[0][1]],[s1,,a1]=P[P.length-1];
    return `<li class="jz${av.length?" on":""}"><details${q?" open":""}><summary><span class="badge">${j}</span><span class="nm"><b>Juz ${j} · ${escH(JUZN[j-1][0])}</b><span>${s0}:${a0} – ${s1}:${a1} · ${P.length} surah${P.length>1?"s":""} · ${done?Math.round(100*done/tot)+"% available":"coming soon"}</span><span class="bar"><i style="width:${100*done/tot}%"></i></span></span><span class="arn">${escH(JUZN[j-1][1])}</span></summary>
      <ul>${P.map(([n,a,b])=>`<li><a href="#surah-${n}${a>1?"-"+a:""}"${AVAIL.has(n)?' style="color:var(--acc)"':""}>${n}. ${escH(SURAHS[n-1][1])}</a><span class="small">${a===1&&b===SURAHS[n-1][4]?"whole surah":"āyāt "+a+"–"+b} · ${AVAIL.has(n)?"available":"coming soon"}</span></li>`).join("")}</ul></details></li>`}).join("")||`<li class="empty">No juz matches your search.</li>`;
}
$("hm").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;HOME=b.dataset.h;store.set("home-mode",HOME);$("q").value="";renderList()});
if(!$("home").classList.contains("hide"))renderList();

