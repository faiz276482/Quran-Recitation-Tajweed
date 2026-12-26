const SUNNAH_NOTE="Only practices with narrations graded authentic by al-Albānī are tagged; where Zubair ʿAlī Zaʾī differs, the tag says so. Popular ones based on weak narrations (such as Yā-Sīn or al-Wāqiʿah at night) are left out.";
function sunnahTags(n){return [...new Set((SUNNAH[n]||[]).map(x=>x[0]))]}
/* famous āyāt — Arabic is read from the Quran text, never typed here */
const FAMOUS=[
["Āyat al-Kursī",2,255,255,"After every obligatory prayer: “nothing prevents him from entering Paradise except death” (an-Nasāʾī, as-Sunan al-Kubrā; graded ṣaḥīḥ by Ibn Ḥibbān; not in this app’s hadith data).","p"],
["Al-Falaq",113,1,5,"“The Prophet ﷺ commanded me to recite al-Muʿawwidhāt after every prayer” — ʿUqbah ibn ʿĀmir (Abū Dāwūd 1523, an-Nasāʾī 1336, at-Tirmidhī 2903; ṣaḥīḥ per al-Albānī, isnād ḥasan per Zubair ʿAlī Zaʾī).","p"],
["An-Nās",114,1,6,"Recited with al-Falaq after every prayer — the same narration of ʿUqbah ibn ʿĀmir (Abū Dāwūd 1523, an-Nasāʾī 1336, at-Tirmidhī 2903; ṣaḥīḥ per al-Albānī, isnād ḥasan per Zubair ʿAlī Zaʾī).","p"],
["Al-Ikhlāṣ",112,1,4,"Many scholars include it, because Abū Dāwūd 1523 and an-Nasāʾī 1336 word the command as “al-Muʿawwidhāt” (plural); at-Tirmidhī 2903’s wording names only al-Falaq and an-Nās.","p"],
["Āyat al-Kursī",2,255,255,"The greatest āyah in the Quran (Muslim 810). Recited before sleep for protection (al-Bukhārī 2311)."],
["Last two āyāt of al-Baqarah",2,285,286,"Whoever recites them at night, they will suffice him (al-Bukhārī 5009, Muslim 807)."],
["Al-Fātiḥah",1,1,7,"The greatest surah, the seven oft-repeated āyāt (al-Bukhārī 4474). Recited in every rakʿah."],
["First ten āyāt of al-Kahf",18,1,10,"Whoever memorises them is protected from the Dajjāl (Muslim 809)."],
["Last ten āyāt of Āl ʿImrān",3,190,200,"Recited by the Prophet ﷺ on waking for the night prayer (al-Bukhārī 4569, Muslim 763)."],
["Rabbanā ātinā",2,201,201,"The duʿāʾ the Prophet ﷺ made most often (al-Bukhārī 6389, Muslim 2690)."],
["Duʿāʾ of Yūnus",21,87,87,"No Muslim calls on Allah with it for anything except that He answers him (at-Tirmidhī 3505; ṣaḥīḥ per al-Albānī, isnād ṣaḥīḥ per Zubair ʿAlī Zaʾī)."],
["Āyat an-Nūr",24,35,35,"“Allah is the Light of the heavens and the earth” — the famous parable of light."],
["Names of Allah, end of al-Ḥashr",59,22,24,"Three āyāt naming Allah with many of His most beautiful names."],
["Do not despair of Allah’s mercy",39,53,53,"Allah forgives all sins for those who turn back to Him."],
["“I am near”",2,186,186,"Allah answers the call of the one who calls on Him."],
["Hearts find rest",13,28,28,"In the remembrance of Allah hearts find rest."],
["With hardship comes ease",94,5,6,"Said twice, as a promise."],
["Kindness to parents",17,23,24,"Do not say “uff” to them, and the duʿāʾ for their mercy."],
["Trust in Allah",65,2,3,"Whoever fears Allah, He makes a way out for him and provides from where he does not expect."],
["Duʿāʾ for knowledge",20,114,114,"“My Lord, increase me in knowledge.”"],
["Duʿāʾ for family",25,74,74,"For spouses and children who are a comfort to the eyes."],
["Duʿāʾ for steadfast hearts",3,8,8,"“Our Lord, let not our hearts deviate after You have guided us.”"],
["Ṣalāh upon the Prophet ﷺ",33,56,56,"Allah and His angels send blessings on the Prophet."],
["Most noble is the most righteous",49,13,13,"Mankind made into nations and tribes to know one another."]];
const FAM_NOTE="The popular list “Yā-Sīn after Fajr, al-Fatḥ after Ẓuhr, an-Nabaʾ after ʿAṣr, al-Wāqiʿah after Maghrib, al-Mulk after ʿIshāʾ” is not found in any hadith collection, so it is not included.";
function renderFamous(){
  const q=fold($("q").value.trim()),hit=([t,s,a,b,d])=>!q||fold(t+" "+d+" "+SURAHS[s-1][1]).includes(q)||`${s}:${a}`===q;
  const row=([t,s,a,b,d])=>{const T=TEXTS[s]||[],k=b-a+1,ar=T.slice(a-1,k<=6?b:a).map((x,j)=>ayCol(s,a+j)+" ﴿"+toAr(a+j)+"﴾").join(" ");
    return `<li class="fam on"><a href="#surah-${s}-${a}"><span class="nm"><b>${escH(t)}</b><span class="famref">${escH(SURAHS[s-1][1])} · ${s}:${a}${b>a?"–"+b:""}</span><span class="famar">${ar}${k>6?" …":""}</span></span></a><p class="famd">${escH(d)}</p></li>`};
  const P=FAMOUS.filter(x=>x[5]==="p"&&hit(x)),O=FAMOUS.filter(x=>x[5]!=="p"&&hit(x));
  $("cnt").textContent="";$("qSub").textContent=`${P.length+O.length} places people ask for`;
  $("list").innerHTML=(P.length?`<li class="famh"><b class="lklab">After each obligatory prayer</b><span class="small">${escH(FAM_NOTE)}</span></li>`+P.map(row).join(""):"")
    +(O.length?`<li class="famh"><b class="lklab">Famous āyāt</b></li>`+O.map(row).join(""):"")||`<li class="empty">Nothing matches your search.</li>`;
  $("list").querySelectorAll(".famd").forEach(refLinks);
}
function renderList(){
  const q=fold($("q").value.trim());
  renderChips();$("colHead").innerHTML="";colPage(null);
  pressed(document.querySelectorAll("#hm button"),b=>b.dataset.h===HOME);
  $("home").querySelector(".chips").style.display=HOME!=="surah"?"none":"";$("q").placeholder=HOME==="juz"?"Juz number or name":HOME==="famous"?"Search famous āyāt":"Sūrah name, meaning or number";
  $("list").classList.toggle("fams",HOME==="famous");$("qTop").classList.toggle("hide",HOME!=="surah"||!!q||!F.has("all"));$("qSub").textContent="114 sūrahs";quranTop();
  if(HOME==="juz"){renderJuz();return}
  if(HOME==="famous"){renderFamous();return}
  if(F.has("bm")){renderBookmarks();return}
  for(const f of [...F])if(f.startsWith("c:")&&!COLS.some(c=>"c:"+c.id===f))F.delete(f);if(!F.size)F.add("all");
  const cols=[...F].filter(f=>f.startsWith("c:")).map(f=>COLS.find(c=>"c:"+c.id===f)),col=cols.length===1?cols[0]:null;
  if(col)$("colHead").innerHTML=colHeadHTML(col);
  if(col&&F.size===1&&!q){renderColItems(col);return}
  const PASS={all:()=>true,sunnah:n=>!!SUNNAH[n],star:n=>stars.has(n),makki:n=>SURAHS[n-1][5]==="Makkah",madani:n=>SURAHS[n-1][5]==="Madinah"};
  const rows=SURAHS.filter(([n,t,ar,m])=>[...F].every(f=>f.startsWith("c:")?cols.find(c=>"c:"+c.id===f).s.includes(n):(PASS[f]||PASS.all)(n))&&(!q||String(n)===q||fold(t).includes(q)||fold(m).includes(q)||fold(ar).includes(q)));
  $("cnt").textContent=(rows.length===114?"":`${rows.length} surah${rows.length===1?"":"s"}`)+(F.size>1?" · matching all selected filters":"")+(F.has("makki")||F.has("madani")?" · classification follows the standard Tanzil list; scholars differ on a few":"")+(F.has("sunnah")?" · "+SUNNAH_NOTE:"");
  $("list").innerHTML=rows.length?rows.map(([n,t,ar,m,c,pl])=>{const ok=AVAIL.has(n);
    return `<li class="${ok?"on":""}"><a href="#surah-${n}"><span class="badge">${n}</span><span class="nm"><b>${escH(t)}${stars.has(n)?` <i class="str" title="Bookmarked">${bmk(1)}</i>`:""}</b><span>${escH(m)} · ${c} āyāt · ${surahJuz(n)}</span>${SUNNAH[n]?`<span class="stags">Sunnah: ${escH(sunnahTags(n).join(" · "))}</span>`:""}</span><span class="arn">${escH(ar)}</span></a>${ok?`<button type="button" class="lkdots" data-s="${n}" aria-label="More for ${escH(t)}">${icn("more")}</button>`:`<span class="soon">Coming soon</span>`}</li>`}).join("")
    :`<li class="empty">${F.size===1&&F.has("star")?"No bookmarked sūrahs yet. Tap ⋯ beside a sūrah, then “Bookmark it”.":col&&F.size===1?"This collection is empty — open a surah and tap “＋ Add to collection”.":(F.size>1?"No surah matches all the selected filters — tap one to unselect it, or tap “All 114”.":"No surah matches your search.")}</li>`;
}
$("q").addEventListener("input",renderList);
$("home").querySelector(".chips").addEventListener("click",e=>{const b=e.target.closest("button");if(!b||!b.dataset.f)return;const f=b.dataset.f;
  if(f==="all"||f==="bm")F=new Set([f]);
  else{F.delete("all");F.delete("bm");if(F.has(f))F.delete(f);else{F.add(f);if(f==="makki")F.delete("madani");if(f==="madani")F.delete("makki")}if(!F.size)F.add("all")}
  saveF();renderList()});
function saveF(){store.set("menu-filter",[...F])}
$("list").addEventListener("click",e=>{const b=e.target.closest(".lkdots");if(b)surahMenu(+b.dataset.s)});
$("qSet").innerHTML=icn("gear");$("qSet").addEventListener("click",()=>qSettings("all"));
$("backB").addEventListener("click",()=>{location.hash="quran"});
let cameFrom=null;addEventListener("hashchange",e=>{if(location.hash==="#learn")cameFrom=e.oldURL.includes("#")?e.oldURL.split("#")[1]:"home"});
$("learnBack").addEventListener("click",()=>{location.hash=cameFrom||"home"});

