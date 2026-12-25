/* show one view and hide all the others (TL_VIEWS); "" = hide them all */
function onlyView(id){TL_VIEWS.forEach(i=>$(i).classList.toggle("hide",i!==id))}
function route(){
  const m=location.hash.match(/^#surah-(\d+)(?:-(\d+))?$/),n=m?+m[1]:0,s=SURAHS[n-1],goA=m&&m[2]?+m[2]:0;
  try{stopAll()}catch(e){}
  if(toolRoute(location.hash||"#home")){document.querySelector(".pagefoot").style.display="";return}
  {const h=location.hash;document.querySelector(".pagefoot").style.display=(!h||h==="#home"||h==="#sources")?"none":""}
  const h=location.hash||"#home",at=p=>h===p||h.startsWith(p+"-"),V=h==="#zakat"?"zakatView":at("#dua")?"duaView":at("#namaz")?"namazView":h==="#qibla"?"qiblaView":h==="#home"||h==="#"?"menuView":h==="#bookmarks"?"bmView":h.startsWith("#soon-")?"soonView"
    :h==="#sources"?"sources":h.startsWith("#hadith")?"hadithView":h==="#learn"?"learn":s?"surahView":h==="#quran"||/^#surah-/.test(h)?"home":"";
  if(!V){location.replace("#home");return}
  onlyView(V);
  if(V==="zakatView"){scrollTo(0,0);renderZakat();refLinks($(V));return}
  if(V==="duaView"){renderDua();refLinks($(V));return}
  if(V==="hadithView"){renderHadith();return}
  if(V==="home"){renderList();return}
  if(V!=="surahView"){scrollTo(0,0);
    if(V==="namazView"){if(h.startsWith("#namaz-"))NZ.tab=h.slice(7);renderNamaz()}
    else if(V==="qiblaView")renderQibla();
    else if(V==="menuView"){try{bkInfo()}catch(e){}try{ramHome()}catch(e){}const n=BMS.length+HBM.length+musBms().length;$("mBmN").textContent=n?`${n} saved`:"Quran & hadith"}
    else if(V==="bmView"){$("bmQ").value="";renderBmPage()}
    else if(V==="soonView")renderSoon(h.slice(6));
    return}
  const [num,t,ar,mn,c,pl,about]=s,ok=AVAIL.has(num);
  $("intro").innerHTML=`<div style="display:flex;justify-content:space-between;align-items:start;gap:12px"><div><h1>${escH(t)}</h1><p class="meta">${num}. ${escH(mn)} · ${c} āyāt · revealed in ${pl} · ${surahJuz(num)}</p><button class="bm" id="colB" style="padding:0">＋ Add to collection${(k=>k?` (in ${k})`:"")(COLS.filter(x=>x.s.includes(num)).length)}</button> ${ok?qdBtn(num):""}</div><span class="arn" style="font-size:34px">${escH(ar)}</span></div>`+(INTRO[num]||`<p>${escH(about)}</p>`)+(SUNNAH[num]?`<details class="panel sunp"><summary style="cursor:pointer;min-height:36px;display:flex;align-items:center"><b>🕌 Sunnah times for this surah</b></summary><ul>${SUNNAH[num].map(([t,d])=>`<li><b>${escH(t)}:</b> ${escH(d)}</li>`).join("")}</ul></details>`:"")+(!INTRO[num]&&(num===13||num===55||num===76||num===98||num===99)?`<p class="meta" style="margin-top:8px">Scholars differ on whether this surah is Makki or Madani.</p>`:"");
  try{refLinks($("intro"))}catch(e){}
  $("soonBox").classList.toggle("hide",ok);
  if(!ok){const av=[...AVAIL].sort((x,y)=>x-y),nx=av.find(x=>x>num)||av[av.length-1];
    $("intro").before($("soonBox"));$("soonBox").innerHTML=`<b style="font-size:18px">🚧 ${escH(t)} is coming soon, in shā’ Allāh</b><br>We are actively building this app and adding new surahs in regular batches — the Arabic, colour-coded tajweed, translation, audio and recitation practice for this surah will appear on this page once it's ready. Please check back soon.<br><span class="small">Meanwhile, ${av.length} surahs are ready to practise — the nearest is <a href="#surah-${nx}" style="color:var(--acc);font-weight:700">${escH(SURAHS[nx-1][1])}</a>.</span>`}$("reader").classList.toggle("hide",!ok);
  $("intro").insertAdjacentHTML("beforeend",`<div class="panel hide" id="colPanel"></div>`);
  if(ok&&SUR!==num){SUR=num;FULLSEC=-1;AY=TEXTS[num];best=store.get(bestKey())||{};lastBlob=null;lastPCM=null;result=null;$("mine").style.display="none";show(Math.min(AY.length-1,Math.max(0,store.get(curKey())||0)))}
  try{if(ok&&view==="mus"){MUS.sel=-1;renderMus(goA?goA-1:cur)}musFab()}catch(e){}
  if(ok&&goA){show(Math.min(AY.length,goA)-1);setTimeout(()=>{let f=false;try{f=view==="full"}catch(e){}const el=f?$("fa"+(goA-1)):$("card");el&&el.scrollIntoView({block:"start"})},60)}else scrollTo(0,0);
}
/* #page-P (or #page-P-S for a page that holds more than one surah): the muṣḥaf page P in the Muṣḥaf view */
function pageRoute(){const m=location.hash.match(/^#page-(\d{1,3})(?:-(\d{1,3}))?$/);if(!m)return false;const no=Math.min(604,Math.max(1,+m[1]));
  let s=m[2]?+m[2]:musPageSurah(no);if(s<1||s>114)s=musPageSurah(no);const a=musPageAyah(no,s);
  try{setView("mus")}catch(e){store.set("view","mus")}location.replace("#surah-"+s+"-"+a);return true}
addEventListener("hashchange",()=>{if(!pageRoute())route()});
if(!pageRoute())route();

best=store.get(bestKey())||{};show(Math.min(AY.length-1,Math.max(0,store.get(curKey())||0)));
