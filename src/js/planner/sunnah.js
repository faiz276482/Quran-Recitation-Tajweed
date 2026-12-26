/* 🌱 Sunnah suggestions of the planner (owner, 2026-12-25): while a task is added, the form offers the sunnah acts of that part of the day, once each, never pushed; the Day page mentions tomorrow's sunnah fast.
   Owner's rules: Salafi rulings only, and every hadith is one of this app's own (checked against the data, with al-Albānī's and Zubair ʿAlī Zaʾī's gradings). Where the scholars differ, both are named.
   An act: p = parts of the day (DP_P), wd = weekday(s) it belongs to (p2 / wd2: a second window), why = one line, ev = evidence, sch = the scholars, href = open it in the app, hs = words for the app's hadith search.
   Add an act only with a ṣaḥīḥ / ḥasan hadith AND a Salafi scholar's answer that was opened and read. Acts without both are not offered (so no set fast or prayer for Rajab or mid-Shaʿbān, no Yā-Sīn or al-Wāqiʿah for a set benefit). */
const DP_IQ=(n,t="")=>`<a href="https://islamqa.info/en/answers/${n}" target="_blank" rel="noopener">IslamQA ${n} ↗</a>${t}`;
const DP_SUN=[
 {id:"tahajjud",p:[0],n:"Pray tahajjud",why:"In the last third of the night Allah answers those who call on Him.",
  ev:"In the last third of every night our Lord asks who is calling on Him, so that He may answer (al-Bukhārī 1145). The best prayer after the obligatory ones is prayer at night (Muslim 1163). Even a little, kept up (al-Bukhārī 6465).",
  sch:()=>`The end of the night is the best time; pray two by two and end with witr (${DP_IQ(216236)}).`,href:"#dua-s-tahajjud",ht:"Tahajjud duʿāʾ",hs:"night prayer in the last third of the night"},
 {id:"sitfajr",p:[1],n:"Dhikr until sunrise, then two rakʿahs",why:"The Prophet ﷺ used to sit in his place after Fajr until the sun had risen.",
  ev:"He ﷺ sat where he had prayed until sunrise (an-Nasāʾī 1357: ṣaḥīḥ per al-Albānī and Zubair ʿAlī Zaʾī; Muslim 670). Pray the two rakʿahs about 15–20 minutes after sunrise.",
  sch:()=>`<b>Scholars differ</b> on the reward “like Ḥajj and ʿUmrah” (at-Tirmidhī 586): ḥasan per al-Albānī, ḥasan through its other chains per Ibn Bāz (Fatāwā 25/171); ḍaʿīf per Zubair ʿAlī Zaʾī, and Ibn ʿUthaymīn said many scholars call it weak (${DP_IQ(95782)}).`,hs:"sitting after Fajr remembering Allah until sunrise"},
 {id:"morning",p:[1],n:"Morning adhkār",why:"“And exalt Him morning and afternoon” (al-Aḥzāb 33:42).",
  ev:"The command to remember Allah much, morning and afternoon: al-Aḥzāb 33:41–42. Each dhikr in the app’s Morning section has its own hadith and grading.",
  sch:()=>`They have a set time: from Fajr; the scholars differ on its exact end, and later in the morning is accepted if missed (${DP_IQ(22765)}).`,href:"#dua-s-morning",ht:"Morning adhkār",hs:"what to say in the morning"},
 {id:"duha",p:[2],n:"Pray Ḍuḥā",why:"Two rakʿahs count as charity for every joint of the body.",
  ev:"A charity is due each morning for every joint, and two rakʿahs of Ḍuḥā are enough for it (Muslim 720). The Prophet ﷺ advised Abū Hurayrah to pray it (al-Bukhārī 1178).",
  sch:()=>`A confirmed sunnah: Ibn Bāz (Majmūʿ al-Fatāwā 11/389; ${DP_IQ(145070)}). Its time is from about a quarter of an hour after sunrise until ten minutes before Dhuhr: Ibn ʿUthaymīn (ash-Sharḥ al-Mumtiʿ 4/122; ${DP_IQ(22389)}).`,hs:"Duha prayer two rakahs charity for every joint"},
 {id:"kahf",p:[1,2,3,4],wd:[5],p2:[5,6],wd2:[4],n:"Read Sūrat al-Kahf",why:"Read on Friday or the night before it; scholars differ on the hadith.",
  ev:"Its first ten āyāt, learnt by heart, protect from the Dajjāl (Muslim 809). The hadith of light “from one Friday to the next” is not in this app’s hadith data.",
  sch:()=>`<b>Scholars differ:</b> al-Albānī graded the Friday hadith ṣaḥīḥ (Ṣaḥīḥ al-Jāmiʿ 6471), and IslamQA says its reports support one another; its time is from sunset on Thursday to sunset on Friday (${DP_IQ(10700)}, ${DP_IQ(127699)}). Shaykh ʿAbdullāh al-Fawzān: naming Friday is not established from the Prophet ﷺ, only from a Companion; reading it is good, but not a duty.`,href:"#surah-18",ht:"Al-Kahf",hs:"surah al-Kahf protection from Dajjal"},
 {id:"rawatib",p:[3],n:"Sunnah of Dhuhr: 4 before, 2 after",why:"Part of the twelve rakʿahs a day for which a house is built in Paradise.",nwd:[5],
  ev:"Twelve rakʿahs a day: four before Dhuhr and two after it, two after Maghrib, two after ʿIshāʾ, two before Fajr (at-Tirmidhī 415: ṣaḥīḥ per al-Albānī and Zubair ʿAlī Zaʾī; Muslim 728).",
  sch:()=>`The regular sunnah prayers are twelve rakʿahs: Ibn Bāz (${DP_IQ(175137)}).`,hs:"twelve rakahs of sunnah a house in Paradise"},
 {id:"evening",p:[4],n:"Evening adhkār",why:"“And exalt Him morning and afternoon” (al-Aḥzāb 33:42).",
  ev:"The command to remember Allah much, morning and afternoon: al-Aḥzāb 33:41–42. Each dhikr in the app’s Evening section has its own hadith and grading.",
  sch:()=>`Best between ʿAṣr and Maghrib; if missed, until a third of the night has passed (${DP_IQ(22765)}).`,href:"#dua-s-evening",ht:"Evening adhkār",hs:"what to say in the evening"},
 {id:"baqarah",p:[5],n:"Read from Sūrat al-Baqarah at home",why:"Shayṭān runs away from a house in which it is recited.",
  ev:"Do not make your houses graveyards: Shayṭān runs away from a house in which it is recited (Muslim 780). It and Āl ʿImrān come on the Day of Resurrection for those who recited them (Muslim 804). No hadith here ties it to Maghrib: read it whenever you are at home.",
  sch:()=>`Read it yourself, aloud or quietly; a recording does not take the place of reading (${DP_IQ(69963)}, with Ibn ʿUthaymīn’s answer). “Three days” is only in a weak hadith (${DP_IQ(243279)}).`,href:"#surah-2",ht:"Al-Baqarah",hs:"surah al-Baqarah in the house Satan runs away"},
 {id:"mulk",p:[6],n:"Read Sūrat al-Mulk",why:"Thirty āyāt that intercede for the one who reads them until he is forgiven.",
  ev:"at-Tirmidhī 2891: ḥasan per al-Albānī, isnād ḥasan per Zubair ʿAlī Zaʾī. That the Prophet ﷺ did not sleep until he had read as-Sajdah and al-Mulk (at-Tirmidhī 3404): ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī, so <b>scholars differ</b>.",
  sch:()=>`Its virtue is for reading it at any time, night or day; reading it at night is good but not a condition (${DP_IQ(191947)}).`,href:"#surah-67",ht:"Al-Mulk",hs:"a surah of thirty verses intercedes until he is forgiven"},
 {id:"sleep",p:[6],n:"Before sleep: Āyat al-Kursī, end of al-Baqarah, three Quls",why:"A guardian from Allah stays with you until the morning.",
  ev:"Āyat al-Kursī in bed: a guardian from Allah until morning (al-Bukhārī 2311). The last two āyāt of al-Baqarah at night are enough for you (al-Bukhārī 5009). al-Ikhlāṣ, al-Falaq and an-Nās, blown into the hands and wiped over the body, three times (al-Bukhārī 5017).",
  sch:()=>`All of these are recommended before sleep (${DP_IQ(72591)}).`,href:"#dua-s-sleep",ht:"Before sleep",hs:"what to recite before sleeping"},
 {id:"witr",p:[6],n:"Pray witr",why:"The last prayer of your night.",
  ev:"“Make witr as your last prayer at night” (al-Bukhārī 998). Whoever fears he will not wake up prays it before sleeping; whoever is sure to wake up prays it at the end of the night (Muslim 755).",
  sch:()=>`Witr is a sunnah and the end of the night prayer: Ibn Bāz (Fatāwā 11/309; ${DP_IQ(52875)}).`,hs:"witr before sleeping if you fear not waking up"}];
/* the sunnah fasts that can be switched on: k = the flag in planner.f */
const DP_FAST={
 mt:{n:"Monday and Thursday fasts",why:"Deeds are presented on Monday and Thursday, and the Prophet ﷺ loved to be fasting then.",ev:"at-Tirmidhī 747: ṣaḥīḥ per al-Albānī, isnād ḥasan per Zubair ʿAlī Zaʾī; at-Tirmidhī 745: ṣaḥīḥ per al-Albānī, isnād ṣaḥīḥ per Zubair ʿAlī Zaʾī.",hs:"fasting on Monday and Thursday"},
 wd:{n:"White days fasts",why:"Three days of each month: the 13th, 14th and 15th.",ev:"at-Tirmidhī 761: ḥasan ṣaḥīḥ per al-Albānī, isnād ḥasan per Zubair ʿAlī Zaʾī; an-Nasāʾī 2420: ḥasan per al-Albānī, ṣaḥīḥ per Zubair ʿAlī Zaʾī. Three days of every month: al-Bukhārī 1178.",hs:"fasting the white days thirteenth fourteenth fifteenth"},
 yr:{n:"Day of ʿArafah and ʿĀshūrāʾ",why:"ʿArafah: hoped to expiate the year before and the year after. ʿĀshūrāʾ: the year before.",ev:"Muslim 1162. The ninth of Muḥarram with the tenth: Muslim 1134. The Day of ʿArafah is for those who are not on Ḥajj.",hs:"fasting the day of Arafah and Ashura"}};
const dpFSch=()=>`These fasts are recommended; the ʿĪds and the days of tashrīq are forbidden, and Friday is not to be singled out (${DP_IQ(21979)}).`;
/* the acts for a part p of the day ds that are not in the plan yet */
function dpSunFor(X,p,ds){if(!X.sg)return [];const w=dpD(ds).getDay(),td=dpToday(),has=new Set(X.t.filter(t=>t.u&&(!t.e||t.e>=td)&&(t.r!=="once"||t.s>=td)).map(t=>t.u));
  return DP_SUN.filter(a=>!has.has(a.id)&&!(a.nwd&&a.nwd.includes(w))&&(a.p.includes(p)&&(!a.wd||a.wd.includes(w))||a.p2&&a.p2.includes(p)&&a.wd2.includes(w)))}
/* a sunnah fast on ds that is not switched on: {k, n} or null; `quiet` also leaves out what the user put off (“Not now”) */
function dpFastFor(X,ds,quiet){if(!X.sg||dpFast(X,ds))return null;for(const k of ["yr","wd","mt"]){if(quiet&&X.no[k]&&ds<=X.no[k])continue;const n=dpFast({f:{[k]:1}},ds);if(n)return {k,n}}return null}
/* the last third of the night before Fajr of ds, in minutes */
function dpThird(X,ds){const m=dpTimes(X,dpAdd(ds,-1)).m.maghrib,f=dpTimes(X,ds).m.fajr;return ((f-(1440-m+f)/3)%1440+1440)%1440}
function dpEvHTML(a,links){return `<div class="dpsev dpev"><p><b>🌱 ${a.why}</b></p><p class="small"><b>Hadith:</b> ${a.ev}</p><p class="small"><b>Scholars:</b> ${(a.sch||dpFSch)()}</p>${links?`<div class="dpsv">${a.href?`<a class="khline" href="${a.href}" data-csx>Open: ${a.ht}</a>`:""}<button type="button" class="khline" data-dphs="${escH(a.hs)}">🔎 More hadith on this, in the app</button></div>`:""}</div>`}
function dpEv(a){const el=csOpen(a.n,dpEvHTML(a,1));el.classList.add("dpsh");el.querySelectorAll(".dpev").forEach(refLinks)}
