/* darjah tag: one scholar's grade (al-Albānī by default) turned into a colour-coded label; every grading stays listed below it */
let HGRADER=(()=>{try{return JSON.parse(localStorage.getItem("hadith-grader"))||"Al-Albani"}catch(e){return "Al-Albani"}})();
const HG_NAME={"Al-Albani":"al-Albānī","Zubair Ali Zai":"Zubair ʿAlī Zaʾī","Shuaib Al Arnaut":"Shuʿayb al-Arnaʾūṭ","Salim al-Hilali":"Salīm al-Hilālī","Ahmad Muhammad Shakir":"Aḥmad Shākir","Abu Ghuddah":"Abū Ghuddah","Bashar Awad Maarouf":"Bashshār ʿAwwād","Muhammad Fouad Abd al-Baqi":"M. Fuʾād ʿAbd al-Bāqī","Muhammad Muhyi Al-Din Abdul Hamid":"M. Muḥyī ad-Dīn"};
function hCat(g){g=String(g||"").toLowerCase();
  const q=(/mauquf|muquf|mawquf/.test(g)?" · mawqūf":/maqtu/.test(g)?" · maqṭūʿ":/mursal/.test(g)?" · mursal":"")+(/li?ghairihi|lighayrihi/.test(g)?" · li-ghayrihi":"");
  if(/mawdu|batil|fabricat/.test(g))return ["mw","Mawḍūʿ · موضوع",""];
  if(/very daif/.test(g))return ["vd","Ḍaʿīf jiddan · ضعيف جدا",q];
  if(/daif|munkar|shadh|malool/.test(g))return ["df","Ḍaʿīf · ضعيف",q];
  if(/hasan sahih/.test(g))return ["sh","Ḥasan Ṣaḥīḥ · حسن صحيح",q];
  if(/sahih/.test(g))return ["sh","Ṣaḥīḥ · صحيح",q+(/isnaad|isnad|sanad/.test(g)&&!/^sahih$/.test(g)?" · isnād":"")];
  if(/hasan/.test(g))return ["hs","Ḥasan · حسن",q+(/isnaad|isnad/.test(g)?" · isnād":"")];
  return null}
const DJ_DEF={
 sh:"<b>Ṣaḥīḥ (authentic):</b> every narrator in the chain heard it from the one before, each is upright and precise in memory, and the hadith has no contradiction of stronger narrations (shudhūdh) and no hidden defect (ʿillah). It is accepted and acted upon in belief and rulings.",
 shs:"<b>Ḥasan Ṣaḥīḥ:</b> a term used by at-Tirmidhī and later scholars such as al-Albānī. Scholars explain it differently — for example ḥasan by one chain and ṣaḥīḥ by another — but it is accepted as authentic.",
 hs:"<b>Ḥasan (good):</b> meets the same conditions as ṣaḥīḥ, except that a narrator’s precision is slightly lower. It is accepted and acted upon like ṣaḥīḥ.",
 df:"<b>Ḍaʿīf (weak):</b> fails one or more conditions of acceptance — for example a break in the chain or a narrator weak in memory. It is not used as evidence for beliefs or rulings.",
 vd:"<b>Ḍaʿīf jiddan (very weak):</b> severe weakness, such as a narrator accused of lying or of making many mistakes. Other chains do not raise it to an acceptable level.",
 mw:"<b>Mawḍūʿ (fabricated):</b> falsely attributed to the Prophet ﷺ. It must not be narrated as his words, except to warn people about it.",
 no:"<b>Not graded:</b> the source this app uses has no grade for this hadith. That says nothing about whether it is authentic or weak."};
const DJ_Q=[[/li?ghairihi|lighayrihi/i,"<b>li-ghayrihi:</b> it reaches this grade through supporting chains, not by its own chain alone."],
 [/mauquf|muquf|mawquf/i,"<b>Mawqūf:</b> the words or action of a Companion, not of the Prophet ﷺ himself."],
 [/maqtu/i,"<b>Maqṭūʿ:</b> the words or action of a Successor (tābiʿī), the generation after the Companions."],
 [/mursal/i,"<b>Mursal:</b> a Successor reports from the Prophet ﷺ without naming the Companion he heard it from; most hadith scholars class this as weak."],
 [/isnaad|isnad|sanad/i,"<b>Isnād grade:</b> the scholar graded the chain of narrators only, not the text as a whole."],
 [/shadh/i,"<b>Shādhdh:</b> a reliable narrator contradicts narrators more reliable than him."],
 [/munkar/i,"<b>Munkar:</b> a weak narrator contradicts reliable narrators."],
 [/malool/i,"<b>Maʿlūl:</b> the chain looks sound but has a hidden defect found by the scholars."]];
const djInfo=h=>`<button class="djI" aria-label="What does this grade mean?" aria-expanded="false">ⓘ</button></p><div class="djx hide">${h}</div>`;
/* hadith-api issue #32 (open): its an-Nasa'i gradings were extracted by program from al-Maktaba and have mistakes. A reader compared al-Albani's grades with Turath and listed 127 hadith whose grade differs (the issue's attachment differentnumbers.txt). Those al-Albani grades are shown with a warning, and every an-Nasa'i card carries a general caution. */
const HB_GRDOUBT={nasai:new Set([36,82,123,204,217,232,316,317,319,398,415,459,483,534,559,589,599,612,657,879,923,932,1036,1037,1038,1064,1270,1271,1341,1387,1453,1477,1483,1580,1696,1726,1748,1788,1792,1847,2148,2186,2193,2212,2237,2324,2335,2370,2401,2404,2418,2467,2474,2477,2514,2515,2516,2614,2626,2649,2668,2679,2704,2732,2737,2809,2921,2935,3030,3147,3164,3216,3261,3264,3436,3449,3450,3608,3711,3810,3947,3988,3993,3994,3996,4007,4028,4066,4255,4258,4276,4281,4359,4372,4382,4383,4489,4542,4642,4646,4647,4686,4735,4744,4906,4924,4940,4971,4972,4974,4976,5140,5184,5185,5218,5292,5382,5519,5564,5593,5621,5622,5643,5682,5699,5715,5728])};
const hGrQ=(b,n,g)=>!!g&&b==="nasai"&&g.name==="Al-Albani"&&HB_GRDOUBT.nasai.has(Math.round(+n));
/* the same extraction (from al-Maktaba) produced the gradings of Abu Dawud, at-Tirmidhi, an-Nasa'i and Ibn Majah; hadith-api issues #32 and #139 (Abu Dawud 27 and 152: al-Albani "Daif" here, "Sahih" on Sunnah.com) and #65 (at-Tirmidhi's own "hasan sahih" credited to Bashar 'Awwad) show mistakes. Bukhari and Muslim carry no grades; the Muwatta has only al-Hilali's */
/* narrator names the English translation gets wrong, checked against the Arabic chain in the same dataset (hadith-api issue #155): Bukhari 1984 (Muhammad bin 'Abbad) and 2056 ('Abbad bin Tamim); Muslim 355 (the chain is Abu Wa'il from 'Abdullah = Ibn Mas'ud, whose kunya Abu 'Abd ar-Rahman is mentioned; the English says Ibn 'Umar) */
const HB_ENPATCH={"bukhari":{"1984":[["Muhammad bin `Abbas","Muhammad bin `Abbad"]],"2056":[["`Abbas bin Tamim","`Abbad bin Tamim"]]},"muslim":{"355":[["Abdullah (b. Umar)","Abdullah (b. Mas'ud)"],["Abdullah b. Umar)","Abdullah b. Mas'ud)"]]}};
const hEnP=(b,n,t)=>((HB_ENPATCH[b]||{})[n]||[]).reduce((x,[a,c])=>x.split(a).join(c),t);
const HQ_BOOKS=new Set(["abudawud","tirmidhi","nasai","ibnmajah"]);
const hQNote=b=>"The gradings in this dataset (hadith-api) were extracted by program and have known mistakes (hadith-api issues #32, #139, and for Zubair ʿAlī Zaʾī’s grades #88, #39"+(b==="tirmidhi"?", #65: at-Tirmidhī’s own “ḥasan ṣaḥīḥ” may be credited to Bashar ʿAwwād":"")+"). Check the grade in the book or on Dorar before relying on it.";
function hDarjah(b,n,gr,sx){
  if(b==="bukhari"||(b==="muslim"&&n>92))return `<p class="dj"><span class="djt dj-sh">Ṣaḥīḥ · صحيح</span><span class="small">in ${HB_LABEL[b]} — accepted by the scholars of hadith${b==="bukhari"?" (except its unconnected muʿallaq reports)":""}</span>`+djInfo(DJ_DEF.sh+`<br><br><b>Why no individual grade:</b> the scholars of the Ummah accepted the connected (musnad) hadith of Ṣaḥīḥ al-Bukhārī and Ṣaḥīḥ Muslim as authentic, so they are not graded one by one.`+(b==="bukhari"?` <b>Muʿallaq</b> reports — which al-Bukhārī quotes without his full chain, often in chapter headings, like “and ʿUthmān ibn al-Haytham said…” — are not covered by this and are judged individually.`:``));
  if(b==="muslim"&&n<=92)return `<p class="dj"><span class="djt dj-no">Introduction (Muqaddimah)</span><span class="small">Imam Muslim’s preface — not part of the Ṣaḥīḥ itself</span>`+djInfo(`<b>Muslim 1–92</b> is Imam Muslim’s introduction (al-Muqaddimah). Much of it is his own words — for example on which narrators may be accepted — and the reports he quotes in it were not held to the conditions of the Ṣaḥīḥ, so they don’t get the “Ṣaḥīḥ” tag automatically and are judged one by one. Use 🔎 Dorar to check a specific report.`);
  if(!gr.length)return `<p class="dj"><span class="djt dj-no">Not graded in this source</span>`+djInfo(DJ_DEF.no);
  const pick=gr.find(x=>x.name===HGRADER)||gr.find(x=>x.name==="Al-Albani")||gr.find(x=>x.name==="Zubair Ali Zai")||gr[0],c=hCat(pick.grade);
  const cats=new Set(gr.map(x=>(hCat(x.grade)||[""])[0]).filter(Boolean).map(k=>k==="hs"||k==="sh"?"ok":"weak"));
  return `<p class="dj"><span class="djt dj-${c?c[0]:"no"}">${c?escH(c[1]):escH(pick.grade)}</span><span class="small">${escH(c&&c[2]?c[2].slice(3)+" · ":"")}per ${escH(HG_NAME[pick.name]||pick.name)}${cats.size>1?" · <b>scholars differ</b>":""}${hGrQ(b,n,pick)?" · <b>⚠ this grade may be wrong</b>":""}</span>`+djInfo(
    `<p style="margin:0 0 6px">${escH(HG_NAME[pick.name]||pick.name)} graded it: <b>${escH(pick.grade)}</b></p>`
    +(hGrQ(b,n,pick)?`<p style="margin:0 0 6px"><b>⚠ Possible error:</b> a reader who compared this dataset with Turath found that al-Albānī’s grade here differs from the book for this hadith (hadith-api issue #32). It may be only part of his grade, or the grade of a different part of the hadith.</p>`:HQ_BOOKS.has(b)?`<p style="margin:0 0 6px">${hQNote(b)}</p>`:"")
    +(c?(/hasan sahih/i.test(pick.grade)?DJ_DEF.shs:DJ_DEF[c[0]]):"This wording has no single category; see all gradings below.")
    +DJ_Q.filter(([r])=>r.test(pick.grade)).map(([,t])=>"<br><br>"+t).join("")
    +(cats.size>1?"<br><br><b>Scholars differ:</b> at least one scholar accepts this hadith (ṣaḥīḥ or ḥasan) while another grades it weak. Compare their gradings below, and ask a scholar before relying on it.":"")
    +(sx||"")+`<br><br><span class="small">Change whose grade the tag shows on the Hadith library page.</span>`)}

