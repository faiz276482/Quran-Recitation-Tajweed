/* show one view and hide all the others (TL_VIEWS); "" = hide them all */
function onlyView(id){$("rdBar").hidden=id!=="surahView";TL_VIEWS.forEach(i=>$(i).classList.toggle("hide",i!==id))}
function route(){
  const m=location.hash.match(/^#surah-(\d+)(?:-(\d+))?$/),n=m?+m[1]:0,s=SURAHS[n-1],goA=m&&m[2]?+m[2]:0;
  try{stopAll()}catch(e){}
  gdFrom(location.hash||"#home");
  if(toolRoute(location.hash||"#home")){document.querySelector(".pagefoot").style.display="";return}
  {const h=location.hash;document.querySelector(".pagefoot").style.display=(!h||h==="#home"||h==="#sources")?"none":""}
  const h=location.hash||"#home",at=p=>h===p||h.startsWith(p+"-"),V=at("#zakat")?"zakatView":at("#dua")?"duaView":at("#namaz")?"namazView":h==="#qibla"?"qiblaView":h==="#home"||h==="#"?"menuView":h==="#bookmarks"?"bmView":h.startsWith("#soon-")?"soonView"
    :h==="#sources"?"sources":h.startsWith("#hadith")?"hadithView":h==="#learn"?"learn":s?"surahView":h==="#quran"||/^#surah-/.test(h)?"home":"";
  if(!V){location.replace("#home");return}
  onlyView(V);
  if(V==="zakatView"){scrollTo(0,0);renderZakat();refLinks($(V));return}
  if(V==="duaView"){renderDua();refLinks($(V));return}
  if(V==="hadithView"){renderHadith();return}
  if(V==="home"){renderList();return}
  if(V!=="surahView"){scrollTo(0,0);
    if(V==="namazView"){NZ.tab=h.slice(7)||"times";renderNamaz()}
    else if(V==="qiblaView")renderQibla();
    else if(V==="menuView"){try{bkInfo()}catch(e){}try{ramHome()}catch(e){}const n=BMS.length+HBM.length+musBms().length;$("mBmN").textContent=n?`${n} saved`:"What you saved"}
    else if(V==="bmView"){$("bmQ").value="";renderBmPage()}
    else if(V==="soonView")renderSoon(h.slice(6));
    return}
  const [num,t,ar,mn,c,pl,about]=s,ok=AVAIL.has(num);
  surHead(num);$("surTabs").classList.toggle("hide",!ok);$("intro").open=false;$("intro").innerHTML=aboutSurah(s,ok);
  try{refLinks($("intro"))}catch(e){}
  $("soonBox").classList.toggle("hide",ok);
  if(!ok){const av=[...AVAIL].sort((x,y)=>x-y),nx=av.find(x=>x>num)||av[av.length-1];
    $("intro").before($("soonBox"));$("soonBox").innerHTML=`<b style="font-size:18px">🚧 ${escH(t)} is coming soon, in shā’ Allāh</b><br>We are actively building this app and adding new surahs in regular batches — the Arabic, colour-coded tajweed, translation, audio and recitation practice for this surah will appear on this page once it's ready. Please check back soon.<br><span class="small">Meanwhile, ${av.length} surahs are ready to practise — the nearest is <a href="#surah-${nx}" style="color:var(--acc);font-weight:700">${escH(SURAHS[nx-1][1])}</a>.</span>`}$("reader").classList.toggle("hide",!ok);
  if(ok&&SUR!==num){SUR=num;FULLSEC=-1;AY=TEXTS[num];best=store.get(bestKey())||{};lastBlob=null;lastPCM=null;result=null;$("mine").style.display="none";show(Math.min(AY.length-1,Math.max(0,store.get(curKey())||0)))}
  try{if(ok&&view==="mus"){MUS.sel=-1;renderMus(goA?goA-1:cur)}musFab()}catch(e){}
  if(ok&&goA){show(Math.min(AY.length,goA)-1);setTimeout(()=>{let f=false;try{f=view==="full"}catch(e){}const el=f?$("fa"+(goA-1)):$("card");el&&el.scrollIntoView({block:"start"})},60)}else scrollTo(0,0);
}
/* “About this sūrah”, a sheet: facts, Play / Save / Collection / Share, sections, history and virtues, Sunnah times (owner's drawing, 2026-12-26). A tap on the sūrah's name opens it in every view */
function aboutSurah([num,t,ar,mn,c,pl,about],ok){return `<summary class="lkr"><span class="lki" aria-hidden="true">ℹ️</span><span><b>About ${escH(t)}</b><small>History, virtues, Sunnah time, save audio</small></span></summary>${shdIn(escH(t),`<div class="intb"><div class="lkbox sacard"><div class="inth"><div><b>${c} āyāt · ${escH(pl)} · ${surahJuz(num)}</b><p class="small">${escH(mn)}</p></div><span class="arn">${escH(ar)}</span></div></div>
   ${ok?`<div class="intbt"><button type="button" class="lksec" data-ab="play">${icn("play",17)} Play it all</button>${qdBtn(num).replace('class="bm"','class="lksec"')}<button type="button" class="lksec" id="colB">${colBText(num)}</button><button type="button" class="lksec" data-ab="share">${icn("share",17)} Share</button></div><div data-absec></div>`:""}
   <p class="lklab">History and virtues</p><div class="lkbox sacard">${INTRO[num]||`<p>${escH(about)}</p>`}${!INTRO[num]&&(num===13||num===55||num===76||num===98||num===99)?`<p class="meta">Scholars differ on whether this surah is Makki or Madani.</p>`:""}</div>
   ${SUNNAH[num]?`<p class="lklab">Sunnah times for this sūrah</p><div class="lkbox sacard sunp"><ul>${SUNNAH[num].map(([t,d])=>`<li><b>${escH(t)}:</b> ${escH(d)}</li>`).join("")}</ul></div>`:""}</div>`)}`}
$("intro").addEventListener("toggle",()=>{const b=$("intro").open&&$("intro").querySelector("[data-absec]");if(!b||b.firstChild)return;const S=sectionsOf(SUR);
  $("intro").querySelectorAll(".sacard details").forEach(d=>d.open=true);
  b.innerHTML=S.length<2?"":`<p class="lklab">Sections</p>${S.length>8?`<div class="lkbox">${lkRow({e:"📖",t:S.length+" sections",s:"Choose one, or go to an āyah",at:'data-ab="secs"'})}</div>`:`<div class="lkbox">${S.map(([a,z],i)=>`<div class="absr">${lkRow({h:`#surah-${SUR}-${a}`,e:i+1,t:"Section "+(i+1),s:`Āyāt ${a} to ${z}`})}<button type="button" data-ab="sec" data-a="${a}" data-z="${z}" aria-label="Play section ${i+1}">${icn("play",18)}</button><button type="button" data-qd="${SUR}" data-ico aria-label="Save audio of section ${i+1}">${icn("dl",18)}</button></div>`).join("")}</div>`}`});
$("intro").addEventListener("click",e=>{const b=e.target.closest("[data-ab]");if(!b)return;const k=b.dataset.ab,t=SURAHS[SUR-1][1];
  if(k==="share"){shareIt({title:"Sūrah "+t,pic:{k:"SŪRAH "+SUR,t,b:[["s",escH(SURAHS[SUR-1][2])],["e",escH(`${SURAHS[SUR-1][3]} · ${SURAHS[SUR-1][4]} āyāt`)]]},text:`Sūrah ${t} (${SUR}), ${SURAHS[SUR-1][3]}: ${SURAHS[SUR-1][4]} āyāt`,url:shUrl("#surah-"+SUR)});return}
  $("intro").open=false;if(k==="sec")cpStart({id:"",name:`${t} ${b.dataset.a}–${b.dataset.z}`,items:[{u:"1",s:SUR,a:+b.dataset.a,e:+b.dataset.z,r:1}]},0);else if(k==="play")cpStart({id:"",name:t,items:[{u:"1",s:SUR,r:1}]},0);else goSheet()});
/* #page-P (or #page-P-S for a page that holds more than one surah): the muṣḥaf page P in the Muṣḥaf view */
function pageRoute(){const m=location.hash.match(/^#page-(\d{1,3})(?:-(\d{1,3}))?$/);if(!m)return false;const no=Math.min(604,Math.max(1,+m[1]));
  let s=m[2]?+m[2]:musPageSurah(no);if(s<1||s>114)s=musPageSurah(no);const a=musPageAyah(no,s);
  try{setView("mus")}catch(e){store.set("view","mus")}location.replace("#surah-"+s+"-"+a);return true}
addEventListener("hashchange",()=>{if(!pageRoute())route()});
if(!pageRoute())route();

best=store.get(bestKey())||{};show(Math.min(AY.length-1,Math.max(0,store.get(curKey())||0)));
