/* Guide pages (Pillars, Ḥajj & ʿUmrah, Give): sections with explanation, steps, evidence cards and links */
const PRAYERS={
  "id": "prayers",
  "em": "🕌",
  "t": "More prayers",
  "back": ["#namaz", "← Namaz"],
  "intro": "Sunnah and special prayers proven from the Prophet ﷺ with authentic hadith — the 12 daily Sunnah, Witr, the night prayer, ʿĪd, Janāzah, eclipse, rain and more. Each has its method and its evidence; weak or invented prayers are listed at the end.",
  "top": [],
  "secs": [
    {
      "pts": [
        "Praying these at home is best (an-Nasāʾī 1599); Sunnah prayers are prayed two by two (Abū Dāwūd 1295).",
        "If you miss the 2 before Fajr, you may pray them after Fajr or after sunrise (at-Tirmidhī 423 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
        "Also from the Sunnah (not part of the 12): two rakʿahs before Maghrib (al-Bukhārī 1183), and four before ʿAṣr (Abū Dāwūd 1271 — ḥasan)."
      ],
      "steps": [
        "Fajr: 2 rakʿahs before — light and short (al-Bukhārī 1165). He ﷺ was most regular about them of all voluntary prayers (al-Bukhārī 1163).",
        "Ẓuhr: 4 rakʿahs before (prayed two by two) and 2 after (at-Tirmidhī 415; al-Bukhārī 1182).",
        "Maghrib: 2 after (at-Tirmidhī 415).", "ʿIshāʾ: 2 after (at-Tirmidhī 415)."
      ],
      "links": [],
      "id": "sunnah12",
      "n": "1",
      "t": "The 12 daily Sunnah (rawātib)",
      "ar": "",
      "what": "Twelve rakʿahs a day with the five prayers — a house in Paradise for whoever keeps them (at-Tirmidhī 415; Muslim 728).",
      "ev": ["op_12t", "op_12", "op_fajr2", "op_zuhr4"]
    },
    {
      "pts": [],
      "steps": [
        "Time: after ʿIshāʾ until Fajr. Best at the end of the night if you will wake; otherwise before sleeping (Muslim 755).",
        "Pray 1, 3, 5 or more (Abū Dāwūd 1422). Three can be prayed as 2 + 1 with a salām after two (al-Bukhārī 991), or three together with one sitting at the end (scholars’ ruling — the report of this in an-Nasāʾī 1698 is graded shādh/ḍaʿīf).",
        "Qunūt (optional): in the last rakʿah, before the rukūʿ (an-Nasāʾī 1699; Ibn Mājah 1182) or after it (scholars allow both), say the duʿāʾ the Prophet ﷺ taught al-Ḥasan raḍiya llāhu ʿanhu (Abū Dāwūd 1425, below). Raising the hands is from the practice of the Companions (Companions’ practice).",
        "After the salām say “Subḥāna l-maliki l-quddūs” three times, the third aloud (Abū Dāwūd 1430; an-Nasāʾī 1732)."
      ],
      "links": [
        ["🌙 Tahajjud duʿāʾ", "#dua-s-tahajjud"]
      ],
      "id": "witr",
      "n": "2",
      "t": "Witr",
      "ar": "",
      "what": "An odd number of rakʿahs that closes the night prayer (al-Bukhārī 998) — he ﷺ prayed it even on his mount while travelling (al-Bukhārī 1000).",
      "ev": ["op_witrlast", "op_witr1", "op_witrhaqq", "witr_qunut", "witr_after"]
    },
    {
      "pts": [],
      "steps": [
        "Sleep, then wake in the night — the last third is best. Recite the last ten āyāt of Āl ʿImrān and make wuḍūʾ (al-Bukhārī 183; al-Bukhārī 1145).",
        "Open with two short rakʿahs, then pray two by two, with long recitation and long rukūʿ and sujūd (Muslim 768; al-Bukhārī 990).",
        "The Prophet’s ﷺ usual number was eleven rakʿahs, including witr (al-Bukhārī 1147); sometimes thirteen (al-Bukhārī 1138).",
        "End with witr. If you fear sleeping through it, pray witr before sleeping (al-Bukhārī 998; Muslim 755)."
      ],
      "links": [
        ["🌙 Tahajjud duʿāʾ", "#dua-s-tahajjud"]
      ],
      "id": "tahajjud",
      "n": "3",
      "t": "Tahajjud — the night prayer",
      "ar": "",
      "what": "The best prayer after the obligatory ones. Allah descends in the last third of every night asking who will call on Him (Muslim 1163; al-Bukhārī 1145).",
      "ev": ["op_layl", "op_mathna", "op_11", "wk_taarra", "q:wk_imran", "open6", "open4", "ms_nur"]
    },
    {
      "pts": [],
      "steps": [
        "After ʿIshāʾ and its two Sunnah, pray two by two (al-Bukhārī 990).",
        "Eleven rakʿahs, as ʿĀʾishah raḍiya llāhu ʿanhā described: 8 two by two, then 3 witr — the practice of the Ahl al-Ḥadīth following this hadith (al-Bukhārī 1147).",
        "Praying with the imam until he finishes is written as a whole night’s prayer (at-Tirmidhī 806 — ṣaḥīḥ)."
      ],
      "links": [
        ["🌙 Ramaḍān duʿāʾ", "#dua-s-ramadan"]
      ],
      "id": "tarawih",
      "n": "4",
      "t": "Tarāwīḥ — qiyām in Ramaḍān",
      "ar": "",
      "what": "The night prayer of Ramaḍān, prayed in congregation in the masjid or at home (al-Bukhārī 2009, 1147; at-Tirmidhī 806).",
      "ev": ["op_qiyamram", "op_11"]
    },
    {
      "pts": [],
      "steps": [
        "Time: after the sun has risen well above the horizon until shortly before it reaches its zenith — the times of prohibition are at sunrise and at noon (Muslim 831); best when the sun is hot (Muslim 748).",
        "Pray at least 2 rakʿahs (Muslim 720); he ﷺ prayed four and more (Muslim 719) and eight on the day of the Conquest (al-Bukhārī 1176)."
      ],
      "links": [],
      "id": "duha",
      "n": "5",
      "t": "Ḍuḥā (Ishrāq / Chāsht)",
      "ar": "",
      "what": "The forenoon prayer — it is charity for every joint of your body. Its late time is “the prayer of the awwābīn” (Muslim 720, 748).",
      "ev": ["op_sulama", "op_wasiyyah", "op_awwabin"]
    },
    {
      "pts": [],
      "steps": [
        "On entering the masjid, pray two rakʿahs before you sit — even during the Friday khuṭbah (keep them short) (al-Bukhārī 444; Muslim 875).",
        "After wuḍūʾ, pray two rakʿahs with focus — your past sins are forgiven (al-Bukhārī 159)."
      ],
      "links": [],
      "id": "masjid",
      "n": "6",
      "t": "Taḥiyyat al-Masjid and two rakʿahs after wuḍūʾ",
      "ar": "",
      "what": "Two rakʿahs to greet the masjid before sitting, and two after making wuḍūʾ (al-Bukhārī 444, 159).",
      "ev": ["op_tahiyyah", "op_wudu2", "op_jumtah", "masjid_in", "ms_in2", "masjid_out"]
    },
    {
      "pts": [],
      "steps": [
        "Pray two rakʿahs other than the obligatory prayer (al-Bukhārī 1166).",
        "After the two rakʿahs, say the duʿāʾ of istikhārah, naming your matter where it says “this matter” (al-Bukhārī 1166).",
        "Then go ahead with what seems best; it can be repeated. No dream is needed (IslamQA 5882, 72255)."
      ],
      "links": [],
      "id": "istikharah",
      "n": "7",
      "t": "Ṣalāt al-Istikhārah",
      "ar": "",
      "what": "Asking Allah to choose for you in any permissible decision (al-Bukhārī 1166).",
      "ev": ["istikharah"]
    },
    {
      "pts": [],
      "steps": [
        "Make wuḍūʾ well, pray two rakʿahs, then ask Allah’s forgiveness (Abū Dāwūd 1521). True repentance: regret — “regret is repentance” (Ibn Mājah 4252) — leaving the sin, resolving not to return (at-Taḥrīm 66:8), and returning any right you took (al-Bukhārī 6534)."
      ],
      "links": [
        ["🤲 Istighfār", "#dua-s-istighfar"]
      ],
      "id": "tawbah",
      "n": "8",
      "t": "Ṣalāt at-Tawbah — after a sin",
      "ar": "",
      "what": "Two rakʿahs of repentance (Abū Dāwūd 1521).",
      "ev": ["op_tawbah", "me_sayyid", "tash2", "sujud3"]
    },
    {
      "pts": [],
      "steps": [
        "Take a bath, wear your best clothes and perfume (men), and go early (al-Bukhārī 877, 883).",
        "Pray what you can on arrival (at least two rakʿahs), then listen quietly to the khuṭbah (al-Bukhārī 883; Muslim 875).",
        "Pray two rakʿahs with the imam (an-Nasāʾī 1420).",
        "After it pray four rakʿahs in the masjid, or two at home (Muslim 881; al-Bukhārī 937)."
      ],
      "links": [],
      "id": "jumuah",
      "n": "9",
      "t": "Jumuʿah",
      "ar": "",
      "what": "Two rakʿahs after the khuṭbah, in place of Ẓuhr — obligatory on men (al-Jumuʿah 62:9).",
      "ev": ["op_ghusl", "op_jumtah", "op_jumafter", "salawat"]
    },
    {
      "pts": [],
      "steps": [
        "ʿĪd al-Fiṭr: eat an odd number of dates before going out. ʿĪd al-Aḍḥā: eat after the prayer, from your sacrifice (al-Bukhārī 953; at-Tirmidhī 542).",
        "Go to the open prayer ground (ʿĪdgāh) (al-Bukhārī 956); women and girls also attend (al-Bukhārī 974). Saying the takbīr on the way is from the Companions (Companions’ practice).",
        "First rakʿah: the opening takbīr plus extra takbīrs to make seven, then al-Fātiḥah and a surah (al-Aʿlā) (Abū Dāwūd 1151; Muslim 878).",
        "Second rakʿah: five takbīrs after standing up, then al-Fātiḥah and a surah (al-Ghāshiyah) (Abū Dāwūd 1151; Muslim 878).",
        "After the prayer, listen to the khuṭbah. Return by a different route (al-Bukhārī 956, 986)."
      ],
      "links": [],
      "id": "eid",
      "n": "10",
      "t": "ʿĪd prayer",
      "ar": "",
      "what": "Two rakʿahs on ʿĪd al-Fiṭr and ʿĪd al-Aḍḥā, prayed before the khuṭbah, with no adhān or iqāmah (al-Bukhārī 956; Muslim 887).",
      "ev": ["op_takbirat", "op_eidsur", "op_eidfirst", "op_tamrat", "op_tariq"]
    },
    {
      "pts": ["Follow the funeral until the burial for a second qīrāṭ (al-Bukhārī 1325)."],
      "steps": [
        "1st takbīr: recite al-Fātiḥah (al-Bukhārī 1335; an-Nasāʾī 1989) and a short surah (an-Nasāʾī 1987 — ṣaḥīḥ). Raising the hands with the takbīrs is reported from Ibn ʿUmar raḍiya llāhu ʿanhumā (Companions’ practice).",
        "2nd takbīr: send ṣalāh on the Prophet ﷺ, as in the tashahhud (aṣ-Ṣalāt al-Ibrāhīmiyyah) (IslamQA 12363) — from the Sunnah described by the Companions.",
        "3rd takbīr: make duʿāʾ sincerely for the deceased — the duʿāʾ below (Abū Dāwūd 3199 — ḥasan; Muslim 963).",
        "4th takbīr: then the salām — “the Sunnah in the funeral prayer is to recite the Umm al-Qurʾān quietly after the first takbīr, then three takbīrs, and the salām at the end” (an-Nasāʾī 1989 — ṣaḥīḥ)."
      ],
      "links": [
        ["🕯️ Death & funeral duʿāʾ", "#dua-s-death"]
      ],
      "id": "janazah",
      "n": "11",
      "t": "Ṣalāt al-Janāzah — the funeral prayer",
      "ar": "",
      "what": "Prayed standing, with four takbīrs (al-Bukhārī 1334), no rukūʿ or sujūd — a communal obligation (Standing Committee — IslamQA 14040) with a great reward (al-Bukhārī 1325).",
      "ev": ["op_najashi", "op_janfat", "dt_jan1", "dt_jan2", "dt_jan3", "op_qirat", "dt_qabr"]
    },
    {
      "pts": [],
      "steps": [
        "Call “aṣ-ṣalātu jāmiʿah” — no adhān or iqāmah (al-Bukhārī 1045).",
        "Two rakʿahs, each with two standings, two recitations and two rukūʿ: recite al-Fātiḥah and a long surah aloud, a long rukūʿ, rise and recite again (shorter), a second rukūʿ, then rise and make two long sujūd (al-Bukhārī 1044, 1065).",
        "The second rakʿah is the same but shorter. Then the imam gives a khuṭbah (al-Bukhārī 1044).",
        "Make duʿāʾ, takbīr, istighfār and give charity until the eclipse ends (al-Bukhārī 1044, 1059)."
      ],
      "links": [],
      "id": "kusuf",
      "n": "12",
      "t": "Eclipse prayer (Kusūf / Khusūf)",
      "ar": "",
      "what": "When the sun or moon is eclipsed: pray, make duʿāʾ, say the takbīr and give charity until it clears (al-Bukhārī 1044, 1059).",
      "ev": ["op_kusuf", "op_kusufway", "op_jamiah"]
    },
    {
      "pts": [],
      "steps": [
        "Go out to the prayer ground in humility, without adornment (Abū Dāwūd 1165).",
        "The imam faces the qiblah and makes duʿāʾ, raising his hands high, and turns his cloak inside out (al-Bukhārī 1024, 1031).",
        "Pray two rakʿahs, reciting aloud, like the ʿĪd prayer (al-Bukhārī 1024; Abū Dāwūd 1165)."
      ],
      "links": [],
      "id": "istisqa",
      "n": "13",
      "t": "Rain prayer (Istisqāʾ)",
      "ar": "",
      "what": "When rain is withheld, go out humbly to ask Allah for rain (Abū Dāwūd 1165 — ḥasan).",
      "ev": [
        "op_istisqa", "na_ghayth", "na_aghithna", "na_isqi", "na_sayyib", "na_mutirna",
        "na_hawalayna"
      ]
    },
    {
      "pts": [],
      "steps": [
        "Ẓuhr, ʿAṣr and ʿIshāʾ: 2 rakʿahs each. Fajr stays 2 and Maghrib 3 (Muslim 686) (an-Nawawī, al-Majmūʿ 4/322 — IslamQA 244044) for Fajr and Maghrib, which are never shortened.",
        "Combine Ẓuhr with ʿAṣr and Maghrib with ʿIshāʾ, at the time of either, while travelling (al-Bukhārī 1107).",
        "Behind a resident imam, pray the full number with him (Muslim 688 — Ibn ʿAbbās raḍiya llāhu ʿanhumā: “That is the Sunnah of Abū l-Qāsim ﷺ”)."
      ],
      "links": [
        ["✈️ Travel duʿāʾ", "#dua-s-travel"]
      ],
      "id": "travel",
      "n": "14",
      "t": "The traveller’s prayer",
      "ar": "",
      "what": "On a journey the four-rakʿah prayers are shortened to two, and prayers may be combined (Muslim 686; al-Bukhārī 1107).",
      "ev": ["op_qasr", "op_jam", "tr_safar", "tr_rukub"]
    },
    {
      "pts": [],
      "steps": [
        "If you forget something (like the first tashahhud) or add something, or are unsure of the count — build on what you are sure of (al-Bukhārī 1230; Muslim 571).",
        "Make two sujūd, like those of the prayer, before or after the salām — both are reported from the Prophet ﷺ — then the salām (al-Bukhārī 1230, 1226)."
      ],
      "links": [],
      "id": "sahw",
      "n": "15",
      "t": "Sujūd as-Sahw — forgetting in prayer",
      "ar": "",
      "what": "Two prostrations to make up for adding, missing or doubting something in the prayer (Muslim 572).",
      "ev": ["op_sahw", "op_sahw2"]
    },
    {
      "pts": [],
      "steps": [
        "In each rakʿah: after al-Fātiḥah and a surah, 15 times; in rukūʿ 10; after rising 10; in the first sujūd 10; sitting between 10; second sujūd 10; then sitting before standing 10 (Abū Dāwūd 1297).",
        "Pray it once a day, a week, a month, a year — or once in a lifetime (Abū Dāwūd 1297)."
      ],
      "links": [],
      "id": "tasbih",
      "n": "16",
      "t": "Ṣalāt at-Tasbīḥ — scholars differ",
      "ar": "",
      "what": "Four rakʿahs with this dhikr said 75 times in each (300 in all). Abū Dāwūd 1297 is graded ṣaḥīḥ by al-Albānī and isnād ḥasan by Zubair ʿAlī Zaʾī in the data; some scholars, such as Ibn Taymiyyah, judged it weak. Pray it if you follow those who authenticate it; do not make it a fixed custom.",
      "ev": ["op_tasbih"]
    },
    {
      "pts": [
        "Ṣalāt al-Ḥājah (at-Tirmidhī 479) — graded very weak by al-Albānī and Aḥmad Shākir. For a need, make wuḍūʾ, pray any voluntary prayer and ask Allah.",
        "Six rakʿahs after Maghrib called “Awwābīn” (at-Tirmidhī 435) — very weak. The authentic “prayer of the awwābīn” is Ḍuḥā (Muslim 748).",
        "Special prayer on the night of 15 Shaʿbān (Shab-e-Barāʾat) — Ibn Mājah 1388 is graded very weak; no special prayer is proven for that night.",
        "Qaḍāʾ-e-ʿUmrī (making up a lifetime of missed prayers in one set prayer) — no hadith; a missed prayer is prayed when remembered (al-Bukhārī 597) (Standing Committee — IslamQA 157541; Fatāwā ad-Dīn al-Khāliṣ 1/201).",
        "Ṣalāt ar-Raghāʾib (first Friday night of Rajab) and set prayers for the Islamic new year or other dates — no basis in the Sunnah (at-Tibyān, ʿAbd as-Salām Rustamī p. 197; IslamQA 157541).",
        "Twenty rakʿahs of Tarāwīḥ as the Prophet’s ﷺ own practice — his practice was eleven (al-Bukhārī 1147)."
      ],
      "steps": [],
      "links": [],
      "id": "weak",
      "n": "ⓘ",
      "t": "Left out — weak or no basis",
      "ar": "",
      "what": "Commonly prayed, but not proven from the Prophet ﷺ — each item gives its reason.",
      "ev": []
    }
  ],
  "foot": "Arabic of every hadith is copied by program from the hadith data, with its grading. This is a summary — learn the detailed rulings from a scholar."
};
