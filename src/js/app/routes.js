function route(){
  const m=location.hash.match(/^#surah-(\d+)(?:-(\d+))?$/),n=m?+m[1]:0,s=SURAHS[n-1],goA=m&&m[2]?+m[2]:0;
  try{stopAll()}catch(e){}
  if(toolRoute(location.hash||"#home")){document.querySelector(".pagefoot").style.display="";return}
  {const h=location.hash;document.querySelector(".pagefoot").style.display=(!h||h==="#home"||h==="#sources")?"none":""}
  {const h=location.hash||"#home",MN=h==="#home"||h==="#",BV=h==="#bookmarks",SV=h.startsWith("#soon-"),QV=h==="#qibla",NV=h==="#namaz"||h.startsWith("#namaz-"),DV=h==="#dua"||h.startsWith("#dua-"),ZV=h==="#zakat";$("zakatView").classList.toggle("hide",!ZV);
   if(ZV){["home","surahView","learn","hadithView","sources","menuView","bmView","soonView","qiblaView","namazView","duaView"].forEach(i=>$(i).classList.add("hide"));scrollTo(0,0);renderZakat();refLinks($("zakatView"));return}
   $("namazView").classList.toggle("hide",!NV);$("duaView").classList.toggle("hide",!DV);
   if(DV){["home","surahView","learn","hadithView","sources","menuView","bmView","soonView","qiblaView","namazView"].forEach(i=>$(i).classList.add("hide"));renderDua();refLinks($("duaView"));return}
   if(NV&&h.startsWith("#namaz-"))NZ.tab=h.slice(7);
   if(NV){["home","surahView","learn","hadithView","sources","menuView","bmView","soonView","qiblaView","duaView"].forEach(i=>$(i).classList.add("hide"));scrollTo(0,0);renderNamaz();return}
   $("menuView").classList.toggle("hide",!MN);$("bmView").classList.toggle("hide",!BV);$("soonView").classList.toggle("hide",!SV);$("qiblaView").classList.toggle("hide",!QV);
   if(QV){["home","surahView","learn","hadithView","sources"].forEach(i=>$(i).classList.add("hide"));scrollTo(0,0);renderQibla();return}
   if(MN||BV||SV){["home","surahView","learn","hadithView","sources"].forEach(i=>$(i).classList.add("hide"));scrollTo(0,0);
     if(MN){try{bkInfo()}catch(e){}try{ramHome()}catch(e){}const n=BMS.length+HBM.length+musBms().length;$("mBmN").textContent=n?`${n} saved`:"Quran & hadith"}
     if(BV){$("bmQ").value="";renderBmPage()}if(SV)renderSoon(h.slice(6));return}}
  const SRCP=location.hash==="#sources";$("sources").classList.toggle("hide",!SRCP);
  if(SRCP){["home","surahView","learn","hadithView"].forEach(i=>$(i).classList.add("hide"));scrollTo(0,0);return}
  const HD=location.hash.startsWith("#hadith");$("hadithView").classList.toggle("hide",!HD);
  if(HD){$("home").classList.add("hide");$("surahView").classList.add("hide");$("learn").classList.add("hide");renderHadith();return}
  const LRN=location.hash==="#learn";$("learn").classList.toggle("hide",!LRN);
  if(LRN){$("home").classList.add("hide");$("surahView").classList.add("hide");scrollTo(0,0);return}
  if(!s){if(location.hash!=="#quran"&&!/^#surah-/.test(location.hash)){location.replace("#home");return}$("home").classList.remove("hide");$("surahView").classList.add("hide");renderList();return}
  const [num,t,ar,mn,c,pl,about]=s,ok=AVAIL.has(num);
  $("home").classList.add("hide");$("surahView").classList.remove("hide");
  $("intro").innerHTML=`<div style="display:flex;justify-content:space-between;align-items:start;gap:12px"><div><h1>${esc(t)}</h1><p class="meta">${num}. ${esc(mn)} · ${c} āyāt · revealed in ${pl} · ${surahJuz(num)}</p><button class="bm" id="colB" style="padding:0">＋ Add to collection${(k=>k?` (in ${k})`:"")(COLS.filter(x=>x.s.includes(num)).length)}</button></div><span class="arn" style="font-size:34px">${esc(ar)}</span></div>`+(INTRO[num]||`<p>${esc(about)}</p>`)+(SUNNAH[num]?`<details class="panel sunp"><summary style="cursor:pointer;min-height:36px;display:flex;align-items:center"><b>🕌 Sunnah times for this surah</b></summary><ul>${SUNNAH[num].map(([t,d])=>`<li><b>${escH(t)}:</b> ${escH(d)}</li>`).join("")}</ul></details>`:"")+(!INTRO[num]&&(num===13||num===55||num===76||num===98||num===99)?`<p class="meta" style="margin-top:8px">Scholars differ on whether this surah is Makki or Madani.</p>`:"");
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
