/* Duas page and the extra duʿāʾ inside the prayer steps. Arabic from #nz-adhkar (copied from the hadith by the build). */
Object.assign(NZ_EN,{
 open3:"I have turned my face towards the One who created the heavens and the earth, as a pure monotheist, and I am not of those who associate partners with Him. My prayer, my sacrifice, my living and my dying are for Allah, Lord of the worlds; He has no partner. With this I have been commanded and I am of the Muslims. O Allah, You are the King; none has the right to be worshipped but You. You are my Lord and I am Your slave. I have wronged myself and I admit my sin, so forgive me all my sins, for none forgives sins but You. Guide me to the best of character, for none guides to the best of it but You, and turn its bad away from me, for none turns its bad away but You. Here I am at Your service; all good is in Your hands and evil is not to be ascribed to You. I am by You and to You. Blessed and Exalted are You; I ask Your forgiveness and I repent to You.",
 ruku3:"Glorified and Most Holy, Lord of the angels and the Spirit (Jibrīl).",
 ruku4:"O Allah, to You I have bowed, in You I have believed and to You I have submitted. My hearing, my sight, my brain, my bones and my sinews are humbled before You.",
 rise4:"Our Lord, to You belongs all praise, filling the heavens and the earth and whatever else You will. You are worthy of praise and glory — the truest thing a slave has said, and all of us are Your slaves. O Allah, none can withhold what You give, none can give what You withhold, and the riches of the rich cannot avail him against You.",
 sujud2:"O Allah, to You I have prostrated, in You I have believed and to You I have submitted. My face has prostrated to the One who created it, shaped it and opened its hearing and sight. Blessed is Allah, the Best of creators.",
 sujud3:"O Allah, forgive me all my sins — the small and the great, the first and the last, the open and the hidden.",
 between2:"O Allah, forgive me, have mercy on me, grant me well-being, guide me and provide for me.",
 tash2:"O Allah, I have wronged myself greatly, and none forgives sins but You. So forgive me with forgiveness from You, and have mercy on me; You are the Oft-Forgiving, the Most Merciful.",
 tash3:"O Allah, I seek refuge in You from the punishment of the grave, I seek refuge in You from the trial of the False Messiah, and I seek refuge in You from the trials of life and death. O Allah, I seek refuge in You from sin and from debt.",
 tash4:"O Allah, forgive me what I have done before and what I will do after, what I have hidden and what I have done openly, what I have done in excess, and what You know better than I. You are the One who brings forward and the One who puts back; none has the right to be worshipped but You.",
 masjid_in:"O Allah, open for me the doors of Your mercy.",masjid_out:"O Allah, I ask You of Your bounty.",
 adhan_after:"O Allah, Lord of this perfect call and of the prayer about to be established, grant Muhammad al-Wasīlah and excellence, and raise him to the praised station that You have promised him.",
 finger_53:"…and he formed (his right hand as when counting) fifty-three, and pointed with the index finger.",
 finger_ring:"…he closed two (fingers) and made a ring.",finger_move:"…and I saw him moving it, supplicating with it."});
const DUA_CATS=[
 ["prayer-open","Opening the prayer","After the first takbīr, silently.",["open1","open2","open3"]],
 ["prayer-ruku","In rukūʿ","",["ruku1","ruku2","ruku3","ruku4"]],
 ["prayer-rise","Rising from rukūʿ","",["rise1","rise2","rise3","rise4"]],
 ["prayer-sujud","In sujūd","“The closest a slave is to his Lord is when he is prostrating, so supplicate much.” (Muslim 482)",["sujud1","ruku2","ruku3","sujud2","sujud3"]],
 ["prayer-between","Between the two sujūd","",["between","between2"]],
 ["prayer-tash","Tashahhud","",["tashahhud","salawat"]],
 ["prayer-end","After the tashahhud, before the salām","",["beforesalam","tash2","tash3","tash4","sb_jannah","inna_lillah"]],
 ["prayer-after","After the salām","",["astaghfirullah","after1","after2","after3","after4","after5"]],
 ["witr","Witr","",["witr_qunut","witr_after"]],
 ["wudu","Wuḍūʾ","",["wudu_after","wudu_after2"]],
 ["masjid","The masjid","Entering with the right foot and leaving with the left; these are said on entering and leaving.",["masjid_in","masjid_out"]],
 ["adhan","The adhān","Repeat what the muʾadhdhin says (al-Bukhārī 611), then:",["adhan_after"]]];
const DUA_NOTE={ruku2:"said in rukūʿ and sujūd (al-Bukhārī 794)",ruku3:"said in rukūʿ and sujūd (Muslim 487)",adhan_after:"whoever says it will have the Prophet’s ﷺ intercession (al-Bukhārī 614)",
  wudu_after:"the eight gates of Paradise are opened for whoever says it",
  sb_jannah:"say it three times for the reward of at-Tirmidhī 2572 (Paradise says “O Allah, admit him”; the Fire says “O Allah, save him”). That hadith does not mention the prayer; the last sitting, after the ṣalāt on the Prophet ﷺ, is a time when duʿāʾ is answered (at-Tirmidhī 593; 3499 — scholars differ)",
  after5:"the Prophet ﷺ told Muʿādh not to leave it after every prayer (Abū Dāwūd 1522; it is also on the After Prayer page). Saying it in the last sitting too is a suggestion — any duʿāʾ may be asked there, as it is a time when duʿāʾ is answered (at-Tirmidhī 593; 3499 — scholars differ)",
  af_ajirni:"the Sunnah is to say it seven times after Fajr and after Maghrib (Abū Dāwūd 5079; gradings differ, see the card). Saying it in the last sitting is a suggestion — any duʿāʾ may be asked there, as it is a time when duʿāʾ is answered (at-Tirmidhī 593; 3499 — scholars differ)",
  rm_qadr:"taught for Laylat al-Qadr (at-Tirmidhī 3513; gradings differ, see the card). Saying it in the last sitting, especially in the last ten nights of Ramaḍān, is a suggestion — any duʿāʾ may be asked there, as it is a time when duʿāʾ is answered (at-Tirmidhī 593; 3499 — scholars differ)",
  inna_lillah:"said when a calamity strikes (full duʿāʾ: Muslim 918). Saying it in the last sitting is this app’s suggestion, not a reported Sunnah of the prayer; any duʿāʾ may be asked there, as it is a time when duʿāʾ is answered (at-Tirmidhī 593; 3499 — scholars differ)",astaghfirullah:"three times"};
function duaCat(k){const c=DUA_CATS.find(c=>c[3].includes(k));return c?c[0]:""}
/* in a prayer step: “More duʿāʾ for this position” */
function nzMore(ks,label){return `<details class="nzmore"><summary>➕ More duʿāʾ ${label||"for this position"} (${ks.length})</summary>${ks.map(k=>nzDhikr(k,{note:DUA_NOTE[k],link:1})).join("")}</details>`}
/* diagrams (simple side views, facing the Qibla to the right) */
const NZ_FIG={
 qiyam:`<figure class="nzfigw"><svg viewBox="0 0 120 130" class="nzfig" aria-label="Standing, right hand over left on the chest"><circle cx="60" cy="18" r="10"/><path d="M60 28 L60 80 M60 80 L54 124 M60 80 L66 124 M60 36 L72 48 L60 54 M60 38 L70 50"/><path class="hl" d="M58 46 L74 50"/></svg><figcaption>Qiyām</figcaption></figure>`,
 ruku:`<figure class="nzfigw"><svg viewBox="0 0 130 130" class="nzfig" aria-label="Rukūʿ: back straight and level, hands on the knees"><circle cx="108" cy="58" r="9"/><path d="M45 62 L98 62 M45 62 L45 122 M92 62 L52 92"/><circle class="pt" cx="50" cy="92" r="4"/><path class="hl" d="M45 56 L98 56" stroke-dasharray="4 4"/></svg><figcaption>Rukūʿ — back level</figcaption></figure>`,
 sujud:`<figure class="nzfigw"><svg viewBox="0 0 140 130" class="nzfig" aria-label="Sujūd on seven bones: forehead with nose, two hands, two knees, toes of both feet"><circle cx="112" cy="104" r="9"/><path d="M14 118 L22 98 L52 118 L48 80 L100 100 M96 98 L96 118 M98 100 L104 92"/><circle class="pt" cx="118" cy="114" r="4"/><circle class="pt" cx="96" cy="118" r="4"/><circle class="pt" cx="52" cy="118" r="4"/><circle class="pt" cx="16" cy="118" r="4"/></svg><figcaption>Sujūd — 7 points on the ground</figcaption></figure>`,
 iftirash:`<figure class="nzfigw"><svg viewBox="0 0 130 130" class="nzfig" aria-label="Sitting on the left foot with the right foot upright"><circle cx="50" cy="40" r="10"/><path d="M50 50 L50 104 M50 104 L92 104 L86 120 M50 112 L96 112 M96 112 L98 96 M50 62 L84 100"/></svg><figcaption>Iftirāsh — between sujūd &amp; first tashahhud</figcaption></figure>`,
 tawarruk:`<figure class="nzfigw"><svg viewBox="0 0 130 130" class="nzfig" aria-label="Final sitting: seat on the ground, left foot out under the right shin"><circle cx="46" cy="44" r="10"/><path d="M46 54 L46 116 M46 116 L90 112 L94 120 M46 118 L108 118 M90 112 L96 98 M46 66 L82 108"/></svg><figcaption>Tawarruk — final tashahhud</figcaption></figure>`,
 hand:`<figure class="nzfigw"><svg viewBox="0 0 160 130" class="nzfig nzhand" aria-label="Right hand in tashahhud: little and ring fingers folded, thumb and middle finger forming a ring, index finger pointing and moving"><rect x="20" y="78" width="122" height="22" rx="11" class="thigh"/><path d="M40 78 Q36 56 52 50 L88 48 Q100 50 100 62 L98 78 Z" class="palm"/><circle cx="74" cy="56" r="9" class="ring"/><path d="M58 64 q-6 6 0 12 M66 66 q-6 6 0 12"/>
  <g class="idx"><path d="M96 54 L134 40" stroke-width="7" stroke-linecap="round"/></g><path class="arr" d="M140 26 l0 12 m-4 -8 l4 -4 l4 4 M140 56 l0 -12 m-4 8 l4 4 l4 -4"/></svg><figcaption>Right hand: two fingers folded · thumb and middle finger make a ring · index finger points and moves</figcaption></figure>`};

