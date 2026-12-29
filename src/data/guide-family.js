/* FOUR GUIDES (owner, 2026-12-26): Inheritance, Janāzah, Nikāḥ, A new baby. Plain JSON, like the other guides, with the card titles beside the points (titles[i] belongs to pts[i]) and an emoji for each chapter.
   Every hadith number was read in the hadith data before it was written here (test t147 checks that each one exists and that its grading is the one named). */
const FAMILY=[
  {
    "id": "virasat",
    "em": "⚖️",
    "t": "Inheritance",
    "s": "Mīrāth: Allah set the shares Himself",
    "ev": ["The āyāt of inheritance", "an-Nisāʾ 4:11–12 and 4:176"],
    "top": ["q:ih_11", "q:ih_12", "q:ih_176"],
    "intro": "Allah gave every heir a fixed right in the Qurʾān itself (an-Nisāʾ 4:11–12, 4:176) and called these shares His limits (an-Nisāʾ 4:13). This guide shows who gets what, in which order, and why.",
    "foot": "Written for this app from the Qurʾān and from hadith checked in its own data; the reference opens the hadith with its gradings. Where a line says “scholars’ ruling” it is not the wording of a hadith. This is a summary — ask a scholar about your own case. Before you divide what someone really left, let a scholar check the result.",
    "secs": [
      {
        "id": "first",
        "em": "🧾",
        "t": "First: costs, debts, will",
        "what": "Three things are paid before anyone gets a share.",
        "titles": [
          "1. The burial", "2. His debts", "Why debts before the will", "3. His will",
          "4. Then the shares"
        ],
        "pts": [
          "Pay for the washing, the shroud and the burial from what he left (scholars’ ruling — IslamQA 44039, 140167).",
          "Then pay every debt, before any will and before any share. The āyah puts the shares “after any bequest or debt” (an-Nisāʾ 4:11). The believer’s soul is held back by his debt until it is paid for him (at-Tirmidhī 1078 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī).",
          "The āyah names the will first, but the Prophet ﷺ judged that the debt is paid before the will (at-Tirmidhī 2122). Scholars differ on this chain: ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī. The scholars’ ruling is the same: debt first (IslamQA 200127).",
          "Then carry out his will, up to one third of what is left (al-Bukhārī 2742).",
          "Only what remains now is divided among the heirs (IslamQA 200127)."
        ],
        "ev": [],
        "links": [
          ["The debt before the will (at-Tirmidhī 2122)", "#hadith-tirmidhi-2122"],
          ["One third, and one third is much (al-Bukhārī 2742)", "#hadith-bukhari-2742"]
        ]
      },
      {
        "id": "shares",
        "em": "👨‍👩‍👧‍👦",
        "t": "The shares",
        "what": "What each heir gets, and when it changes. “Child” here means a son or a daughter of the one who died, also from another marriage.",
        "titles": [
          "Husband", "Wife", "Son", "Daughter", "Mother", "Father", "Brothers and sisters",
          "Brothers and sisters by the mother"
        ],
        "pts": [
          "1/2 if she left no child, 1/4 if she left a child (an-Nisāʾ 4:12).",
          "1/4 if he left no child, 1/8 if he left a child (an-Nisāʾ 4:12). If he had more than one wife, they share this one part equally (scholars’ ruling).",
          "A son gets twice the part of a daughter (an-Nisāʾ 4:11). Sons and daughters together take what is left after the husband or wife and the parents (al-Bukhārī 6732).",
          "With a brother: half of his part. Without a brother: one daughter gets 1/2; two or more share 2/3 (an-Nisāʾ 4:11). That two daughters also get 2/3 is what the Prophet ﷺ gave the two daughters of Saʿd b. ar-Rabīʿ raḍiya llāhu ʿanhu (at-Tirmidhī 2092 — ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "1/6 if he left a child, or if he had two or more brothers or sisters; otherwise 1/3 (an-Nisāʾ 4:11).",
          "1/6 if he left a son. If he left only daughters: 1/6, and then what is left. If he left no child: all that is left (an-Nisāʾ 4:11; al-Bukhārī 6732; IslamQA 83065).",
          "From the same father and mother: they get nothing if there is a son or the father. Otherwise one sister gets 1/2, two or more share 2/3, and with a brother they take what is left, a brother twice a sister (an-Nisāʾ 4:176). A sister beside a daughter takes what is left (al-Bukhārī 6734, 6736).",
          "Only if there is no child and no father: one gets 1/6; two or more share 1/3, men and women alike (an-Nisāʾ 4:12; IslamQA 160948)."
        ],
        "ev": ["q:ih_11", "q:ih_12", "q:ih_176"],
        "links": [
          ["⚖️ Try it in the calculator", "#dua-s-virasat/calc"]
        ]
      },
      {
        "id": "will",
        "em": "📜",
        "t": "The will",
        "what": "What a will is for, and its limits.",
        "titles": [
          "Write it down", "At most one third", "Leave your heirs well off", "Never to an heir",
          "Do no harm by it", "Gifts while you live"
        ],
        "pts": [
          "A Muslim who has something to will should not let two nights pass without having it written and with him (al-Bukhārī 2738).",
          "“One third, and one third is much” (al-Bukhārī 2742).",
          "It is better to leave your heirs with wealth than poor and begging from people (al-Bukhārī 2742).",
          "Allah has given each one his right, so there is no bequest for an heir (Abū Dāwūd 2870 — ḥasan ṣaḥīḥ per al-Albānī, ṣaḥīḥ per Zubair ʿAlī Zaʾī).",
          "A will or a debt must not be used to harm the heirs (an-Nisāʾ 4:12).",
          "Be just between your children: the Prophet ﷺ did not accept a gift that was given to one son only, and the father took it back (al-Bukhārī 2587)."
        ],
        "ev": [],
        "links": [
          ["The will is written (al-Bukhārī 2738)", "#hadith-bukhari-2738"],
          ["No bequest for an heir (Abū Dāwūd 2870)", "#hadith-abudawud-2870"]
        ]
      },
      {
        "id": "left",
        "em": "➕",
        "t": "More or less than the whole",
        "what": "When something is left over, and when the shares are too many.",
        "titles": [
          "To the nearest man", "No such relative", "The shares are more than the whole",
          "Father, mother, and husband or wife"
        ],
        "pts": [
          "Give the shares to those who own them; what remains goes to the nearest male relative (al-Bukhārī 6732).",
          "Then what is left goes back to the heirs, each by the size of his share, but not to the husband or wife (scholars’ ruling: reported from ʿUmar, ʿAlī, Ibn Masʿūd and Ibn ʿAbbās raḍiya llāhu ʿanhum — IslamQA 160948, 184914). Others said it goes to the public treasury.",
          "Then everyone’s part becomes smaller in the same measure (called ʿawl). A husband, a mother and two sisters: 3, 1 and 4 parts of 8 (scholars’ ruling — IslamQA 109214).",
          "With no child and not two brothers or sisters: first the husband or wife, then the mother gets 1/3 of what remains, and the father the rest. This is the judgement of ʿUmar raḍiya llāhu ʿanhu and the view of most scholars; Ibn ʿAbbās raḍiya llāhu ʿanhumā gave her 1/3 of all (IslamQA 169748, 566119)."
        ],
        "ev": [],
        "links": [
          ["What remains, to the nearest man (al-Bukhārī 6732)", "#hadith-bukhari-6732"]
        ]
      },
      {
        "id": "who",
        "em": "🚫",
        "t": "Who does not inherit",
        "what": "Near to him, but no share.",
        "titles": [
          "Another religion", "The one who killed him", "Adopted and step-children",
          "The kind word for the others"
        ],
        "pts": [
          "A Muslim does not inherit from a disbeliever, nor a disbeliever from a Muslim (al-Bukhārī 6764).",
          "The killer does not inherit (at-Tirmidhī 2109 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī).",
          "Allah did not make adopted children sons (al-Aḥzāb 33:4–5), so they have no share; a step-child neither (scholars’ ruling). You may leave them something in your will, within one third.",
          "Relatives, orphans and poor people who are there when it is divided: give them something and speak kindly to them (an-Nisāʾ 4:8)."
        ],
        "ev": ["q:ih_8"],
        "links": [
          ["Two religions (al-Bukhārī 6764)", "#hadith-bukhari-6764"]
        ]
      },
      {
        "id": "wrong",
        "em": "❌",
        "t": "Mistakes to avoid",
        "what": "Common wrongs, and what Allah said about them.",
        "titles": [
          "Leaving out daughters and sisters", "Pressing her to give it up",
          "Taking what belongs to orphans", "Keeping land that is not yours",
          "Passing Allah’s limits"
        ],
        "pts": [
          "Women have a share in what parents and relatives leave, little or much: a share made obligatory (an-Nisāʾ 4:7).",
          "Do not take each other’s wealth wrongly (an-Nisāʾ 4:29). What a sister gives up from shame or pressure was not given gladly. What was spent on her wedding does not replace her share either (scholars’ ruling).",
          "Those who eat the wealth of orphans unjustly eat fire into their bellies (an-Nisāʾ 4:10).",
          "Whoever wrongly takes a hand-span of land will carry seven earths around his neck (Muslim 1610).",
          "After the shares Allah promises Gardens to the one who obeys, and warns the one who passes His limits of the Fire (an-Nisāʾ 4:13–14)."
        ],
        "ev": ["q:ih_7", "q:ih_10", "q:ih_13"],
        "links": [
          ["A hand-span of land (Muslim 1610)", "#hadith-muslim-4132"]
        ]
      }
    ]
  },
  {
    "id": "janazah",
    "em": "🤍",
    "t": "Janāzah",
    "s": "From the deathbed to the grave",
    "ev": ["“To Allah we belong, and to Him we return”", "al-Baqarah 2:156, Āl ʿImrān 3:185"],
    "top": ["q:jz_156", "q:jz_185"],
    "intro": "Following the funeral is one of the rights of a Muslim over a Muslim (al-Bukhārī 1240). Whoever stays until the burial has a reward like two huge mountains (al-Bukhārī 1325).",
    "foot": "Written for this app from the Qurʾān and from hadith checked in its own data; the reference opens the hadith with its gradings. Where a line says “scholars’ ruling” it is not the wording of a hadith. This is a summary — ask a scholar about your own case.",
    "secs": [
      {
        "id": "dying",
        "em": "🛏️",
        "t": "When someone is dying",
        "what": "What to do beside him, and in the first minutes after.",
        "titles": [
          "Remind him of the Shahādah", "The best last words", "Close his eyes", "Say only good",
          "Cover him", "Ask about his debts"
        ],
        "pts": [
          "Gently prompt the dying to say “Lā ilāha illā Allāh” (Muslim 916).",
          "Whoever’s last words are “Lā ilāha illā Allāh” enters Paradise (Abū Dāwūd 3116 — ṣaḥīḥ per al-Albānī; isnād ḥasan per Zubair ʿAlī Zaʾī).",
          "The Prophet ﷺ closed the eyes of Abū Salamah raḍiya llāhu ʿanhu and said that the sight follows the soul (Muslim 920).",
          "Say only good words then, for the angels say āmīn to what you say (Abū Dāwūd 3118 — ṣaḥīḥ).",
          "When the Prophet ﷺ died he was covered with a cloth; Abū Bakr raḍiya llāhu ʿanhu uncovered his face, kissed him and wept (al-Bukhārī 1241).",
          "Pay them soon: the believer’s soul is held back by his debt (at-Tirmidhī 1078). See [[First: costs, debts, will|virasat/first]]."
        ],
        "ev": [],
        "links": [
          ["Prompt the dying (Muslim 916)", "#hadith-muslim-2123"],
          ["🤲 Duʿāʾ at a death", "#dua-s-death"]
        ]
      },
      {
        "id": "wash",
        "em": "💧",
        "t": "Washing",
        "what": "Gently, covered, and an odd number of times.",
        "titles": [
          "Who washes", "How", "From the right", "How many times", "Be gentle",
          "If he cannot be washed", "The martyr and the pilgrim"
        ],
        "pts": [
          "Men wash a man and women a woman; husband and wife may wash each other (scholars’ ruling). ʿĀʾishah raḍiya llāhu ʿanhā said that only his wives would have washed the Prophet ﷺ, had she known then what she knew later (Ibn Mājah 1464 — ṣaḥīḥ per al-Albānī; isnād ḥasan per Zubair ʿAlī Zaʾī).",
          "Keep him covered from the navel to the knee. Clean the private parts with a cloth over the hand, then give him wuḍūʾ, then wash the head and the body (IslamQA 201085).",
          "Begin with the right side and with the parts washed in wuḍūʾ (al-Bukhārī 1255).",
          "Three times, five, or more if needed, with water and lote leaves (sidr), and camphor in the last one (al-Bukhārī 1253).",
          "Breaking the bone of the dead is like breaking it while he lives (Abū Dāwūd 3207 — ṣaḥīḥ).",
          "Then tayammum is made for him (scholars’ ruling — IslamQA 154635).",
          "The martyrs of Uḥud were buried in their blood, without washing (al-Bukhārī 1343). One who dies in iḥrām is washed with water and sidr and shrouded in two cloths, without perfume and with his head uncovered (al-Bukhārī 1265)."
        ],
        "ev": [],
        "links": [
          ["Three, five or more (al-Bukhārī 1253)", "#hadith-bukhari-1253"]
        ]
      },
      {
        "id": "shroud",
        "em": "🤍",
        "t": "The shroud",
        "what": "Simple, clean and white.",
        "titles": ["For a man", "For a woman", "One cloth is enough", "Who pays"],
        "pts": [
          "The Prophet ﷺ was shrouded in three white cotton cloths, without a shirt or a turban (al-Bukhārī 1264).",
          "Three cloths, the same as for a man: the hadith of five cloths for a woman is weak (Abū Dāwūd 3157 — ḍaʿīf). [[Al-Albānī allowed no more than three|https://en.tohed.com/threads/5501/]].",
          "One cloth that covers the whole body is enough for a man or a woman (scholars’ ruling — IslamQA 98409).",
          "It comes from what he left, before his debts. If he left nothing, from the one who had to support him (scholars’ ruling — IslamQA 44039)."
        ],
        "ev": [],
        "links": [
          ["Three white cloths (al-Bukhārī 1264)", "#hadith-bukhari-1264"]
        ]
      },
      {
        "id": "prayer",
        "em": "🧎",
        "t": "The prayer",
        "what": "Four takbīrs, standing. The full way is in “More prayers”.",
        "titles": ["Four takbīrs", "If you missed it", "Someone who died far away", "For a baby"],
        "pts": [
          "The Prophet ﷺ lined them up and made four takbīrs (al-Bukhārī 1333). Step by step: [[The funeral prayer|prayers/janazah]].",
          "The Prophet ﷺ prayed at the grave of the one who used to sweep the masjid, when he learnt of the death later (Muslim 956).",
          "The Prophet ﷺ prayed for the Negus, who had died in another land (Muslim 953). So the prayer for someone who died far away is valid; some say only when nobody prayed over him there ([[Shaykh Mubashir Aḥmad Rabbānī|https://en.tohed.com/threads/3571/]]).",
          "The miscarried child is prayed over, and forgiveness and mercy are asked for his parents (Abū Dāwūd 3180 — ṣaḥīḥ). From four months on, when the soul was breathed into him ([[al-Albānī, Aḥkām al-Janāʾiz p. 81|https://en.tohed.com/funeral-prayer-for-a-stillborn-child/]])."
        ],
        "ev": [],
        "links": [
          ["Four takbīrs (al-Bukhārī 1333)", "#hadith-bukhari-1333"]
        ]
      },
      {
        "id": "bury",
        "em": "⚰️",
        "t": "Carrying and burying",
        "what": "Without delay.",
        "titles": ["Do not delay", "Walk with it", "The grave", "Laying him down", "Keep it level"],
        "pts": [
          "Hurry with the janāzah: a good person you bring to good, and otherwise it is a burden you put down (al-Bukhārī 1315).",
          "Those who walk may go behind it, in front, to the right or to the left, close to it; one who rides goes behind (Abū Dāwūd 3180 — ṣaḥīḥ).",
          "A niche in the side of the grave, closed with bricks, as was done for the Prophet ﷺ (Muslim 966).",
          "Say “In the name of Allah, and upon the Sunnah of the Messenger of Allah” (Abū Dāwūd 3213 — ṣaḥīḥ). He is laid on his right side, facing the qiblah (scholars’ ruling).",
          "The Companions levelled the grave, as the Prophet ﷺ had ordered (Muslim 968)."
        ],
        "ev": [],
        "links": [
          ["Do not delay (al-Bukhārī 1315)", "#hadith-bukhari-1315"]
        ]
      },
      {
        "id": "after",
        "em": "🤲",
        "t": "At the grave, and after",
        "what": "What helps him now.",
        "titles": [
          "Stay a while and ask", "Three things go on", "Charity for him",
          "Ḥajj and fasts he owed", "Visit the graves"
        ],
        "pts": [
          "After the burial the Prophet ﷺ stood there and said: “Ask forgiveness for your brother and ask that he be made firm, for now he is being questioned” (Abū Dāwūd 3221 — ṣaḥīḥ per al-Albānī; isnād ḥasan per Zubair ʿAlī Zaʾī).",
          "Lasting charity, knowledge that people use, and a righteous child who prays for him (Muslim 1631).",
          "A man asked whether he may give charity for his mother who died suddenly. The Prophet ﷺ said yes (al-Bukhārī 2760).",
          "His family may make the Ḥajj he had vowed (al-Bukhārī 1852). For fasts he owed see [[Qaḍāʾ, kaffārah and fidyah|ramguide/kaffarah]].",
          "“I had forbidden you to visit graves; now visit them” (Muslim 977). The Prophet ﷺ taught what to say there (Muslim 975)."
        ],
        "ev": [],
        "links": [
          ["Three things go on (Muslim 1631)", "#hadith-muslim-4223"],
          ["🤲 Duʿāʾ for the dead and at the graves", "#dua-s-death"]
        ]
      },
      {
        "id": "grief",
        "em": "🥀",
        "t": "Grief",
        "what": "Tears are mercy.",
        "titles": [
          "You may cry", "What not to do", "Patience at the first blow", "What to say",
          "Cook for the family", "Speak well of the dead"
        ],
        "pts": [
          "The Prophet ﷺ wept for his son Ibrāhīm: the eyes shed tears and the heart grieves, and we say only what pleases our Lord (al-Bukhārī 1303).",
          "Slapping the cheeks, tearing the clothes and the cries of the days of ignorance are not from us (al-Bukhārī 1294).",
          "Patience is at the first blow (Muslim 926).",
          "“We belong to Allah and to Him we return. O Allah, reward me in my affliction and give me something better in its place” (Muslim 918).",
          "“Prepare food for the family of Jaʿfar, for something has come upon them that keeps them busy” (Abū Dāwūd 3132 — ḥasan).",
          "Do not insult the dead; they have reached what they sent ahead (al-Bukhārī 1393)."
        ],
        "ev": ["q:jz_156"],
        "links": [
          ["The tears of the Prophet ﷺ (al-Bukhārī 1303)", "#hadith-bukhari-1303"]
        ]
      },
      {
        "id": "widow",
        "em": "📿",
        "t": "The widow’s waiting time",
        "what": "Her ʿiddah after his death.",
        "titles": ["Four months and ten days", "If she is pregnant", "Mourning", "Her share"],
        "pts": [
          "This is her waiting time (al-Baqarah 2:234).",
          "Then it ends with the birth (aṭ-Ṭalāq 65:4; scholars’ ruling).",
          "No woman mourns more than three days, except four months and ten days for her husband. In that time she uses no kohl, perfume or dyed clothes (al-Bukhārī 5342, 5334).",
          "She inherits from him: [[Wife|virasat/shares]]."
        ],
        "ev": ["q:jz_234"],
        "links": [
          ["How she mourns (al-Bukhārī 5342)", "#hadith-bukhari-5342"]
        ]
      },
      {
        "id": "left",
        "em": "ⓘ",
        "t": "Left out: no basis",
        "what": "Things people do that were not taught.",
        "titles": [
          "Third, tenth, fortieth day", "A feast at the family’s house", "Building over the grave",
          "Praying towards graves"
        ],
        "pts": [
          "Set gatherings and paid recitation for the dead have no basis. See [[Around graves and the dead|bidah/graves]].",
          "The Companions counted gathering at the family’s house and preparing food there as wailing (Ibn Mājah 1612 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī). The Sunnah is the other way round: others cook for them.",
          "The Prophet ﷺ forbade plastering graves, sitting on them and building over them (Muslim 970).",
          "Do not sit on graves and do not pray towards them (Muslim 972)."
        ],
        "ev": [],
        "links": []
      }
    ]
  },
  {
    "id": "nikah",
    "em": "💍",
    "t": "Nikāḥ",
    "s": "Before, on the day, and after",
    "ev": ["Among His signs", "ar-Rūm 30:21"],
    "top": ["q:nk_21"],
    "intro": "“Whoever among you can marry, should marry”: it helps to lower the gaze and guard oneself (al-Bukhārī 5066). This guide goes from choosing to living together.",
    "foot": "Written for this app from the Qurʾān and from hadith checked in its own data; the reference opens the hadith with its gradings. Where a line says “scholars’ ruling” it is not the wording of a hadith. This is a summary — ask a scholar about your own case. Questions of ṭalāq: go to a scholar first, before you say or do anything.",
    "secs": [
      {
        "id": "choose",
        "em": "🔎",
        "t": "Whom to choose",
        "what": "Religion and character first.",
        "titles": [
          "For him: her religion", "For her: his religion and character", "Look at each other",
          "Not over another’s proposal", "Whom you may not marry", "Pray istikhārah"
        ],
        "pts": [
          "A woman is married for four things: wealth, family, beauty and religion. Choose the one with religion (al-Bukhārī 5090).",
          "When a man comes whose religion and character please you, marry her to him (at-Tirmidhī 1084 — ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "The Prophet ﷺ asked a man who wanted to marry: “Did you look at her?” (Muslim 1424). See also Abū Dāwūd 2082 — ḥasan.",
          "Do not ask for a woman to whom your brother has already proposed (al-Bukhārī 5142).",
          "The list stands in an-Nisāʾ 4:22–24. Also not a woman together with her aunt (al-Bukhārī 5109), and not one who worships others beside Allah (al-Baqarah 2:221).",
          "Two rakʿahs and its duʿāʾ: [[Ṣalāt al-Istikhārah|prayers/istikharah]]."
        ],
        "ev": ["q:nk_22"],
        "links": [
          ["Choose the one with religion (al-Bukhārī 5090)", "#hadith-bukhari-5090"]
        ]
      },
      {
        "id": "consent",
        "em": "🙋‍♀️",
        "t": "She must agree",
        "what": "No one is married against her will.",
        "titles": ["Ask her", "Against her will", "Both say yes"],
        "pts": [
          "A woman who was married before is asked for her word, a virgin for her permission; her silence is permission (al-Bukhārī 5136).",
          "Khansāʾ’s father married her off and she disliked it. The Prophet ﷺ undid that marriage (al-Bukhārī 5138).",
          "The Prophet ﷺ asked the man and the woman, each one, and married them when both said yes (Abū Dāwūd 2117 — ṣaḥīḥ)."
        ],
        "ev": [],
        "links": [
          ["Her permission (al-Bukhārī 5136)", "#hadith-bukhari-5136"]
        ]
      },
      {
        "id": "wali",
        "em": "👴",
        "t": "Her guardian (walī)",
        "what": "He gives her in marriage.",
        "titles": ["No nikāḥ without him", "If she marries without him", "Who he is", "If she has none"],
        "pts": [
          "There is no marriage without a guardian (Abū Dāwūd 2085 — ṣaḥīḥ).",
          "Her marriage is void: the Prophet ﷺ said it three times (Abū Dāwūd 2083 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī).",
          "Her father, then her father’s father, then the next nearest men of her father’s side (scholars’ ruling — IslamQA 151270).",
          "The ruler is the guardian of the one who has none (Ibn Mājah 1880 — ṣaḥīḥ). Where there is no Muslim ruler, ask a trusted scholar or imam."
        ],
        "ev": [],
        "links": [
          ["No marriage without a guardian (Abū Dāwūd 2085)", "#hadith-abudawud-2085"]
        ]
      },
      {
        "id": "mahr",
        "em": "💰",
        "t": "Mahr",
        "what": "Her right, from him to her.",
        "titles": ["Give it gladly", "It can be small", "Do not go to extremes", "Do not take it back"],
        "pts": [
          "“Give the women their mahr as a gift” (an-Nisāʾ 4:4). It is hers, not her family’s.",
          "“Look for something, even an iron ring” (al-Bukhārī 5087).",
          "ʿUmar raḍiya llāhu ʿanhu said: do not go to extremes with the mahr; if it were an honour, the Prophet ﷺ would have been the first to do so (Abū Dāwūd 2106 — ḥasan ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī).",
          "Not even if it was a great amount (an-Nisāʾ 4:20–21)."
        ],
        "ev": ["q:nk_4"],
        "links": [
          ["Even an iron ring (al-Bukhārī 5087)", "#hadith-bukhari-5087"]
        ]
      },
      {
        "id": "day",
        "em": "📝",
        "t": "The nikāḥ itself",
        "what": "What makes it valid, and what belongs to it.",
        "titles": [
          "Offer and acceptance", "Two witnesses", "The khuṭbah", "Make it known",
          "Conditions you agreed on", "No joking with it", "Forbidden kinds", "Congratulate them"
        ],
        "pts": [
          "The guardian says that he gives her in marriage, the man says that he accepts (IslamQA 2127).",
          "Two upright Muslim men witness it (scholars’ ruling — IslamQA 124678; the hadith “no marriage except with a guardian and two upright witnesses”, al-Bayhaqī, ṣaḥīḥ per al-Albānī, is not in this app’s hadith data).",
          "The opening words the Prophet ﷺ taught for a need (Abū Dāwūd 2118 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī). They are Sunnah, not a condition (scholars’ ruling).",
          "The difference between the lawful and the unlawful is the duff and the voice (at-Tirmidhī 1088 — ḥasan).",
          "The conditions with most right to be kept are those of the marriage (al-Bukhārī 5151).",
          "Marriage, divorce and taking back are serious, also when said as a joke (Abū Dāwūd 2194 — ḥasan).",
          "Temporary marriage (mutʿah) (Muslim 1407), and shighār: two men swapping daughters without mahr (al-Bukhārī 5112).",
          "With the duʿāʾ the Prophet ﷺ said (Abū Dāwūd 2130 — ṣaḥīḥ). The link is on the last card."
        ],
        "ev": [],
        "links": [
          ["🤲 Duʿāʾ for marriage", "#dua-s-marriage"]
        ]
      },
      {
        "id": "walimah",
        "em": "🍽️",
        "t": "Walīmah",
        "what": "The meal after the wedding, from the husband.",
        "titles": ["Even one sheep", "Simple is fine", "Invite the poor too", "Accept the invitation"],
        "pts": [
          "“Give a walīmah, even with one sheep” (al-Bukhārī 5155).",
          "For his marriage with Zaynab raḍiya llāhu ʿanhā a simple dish of dates and butter was served, and many people ate (al-Bukhārī 5163).",
          "The worst food is that of a walīmah to which the rich are invited and the poor are not (al-Bukhārī 5177).",
          "Whoever refuses it has disobeyed Allah and His Messenger (al-Bukhārī 5177)."
        ],
        "ev": [],
        "links": [
          ["Even one sheep (al-Bukhārī 5155)", "#hadith-bukhari-5155"]
        ]
      },
      {
        "id": "life",
        "em": "🏠",
        "t": "Living together",
        "what": "In kindness, both ways.",
        "titles": [
          "Live with them in kindness", "The best of you", "What she has a right to",
          "Both have rights", "Keep it private", "What stays forbidden"
        ],
        "pts": [
          "And if you dislike them: perhaps you dislike a thing in which Allah has put much good (an-Nisāʾ 4:19).",
          "The best of you are the best to their women (at-Tirmidhī 1162 — ḥasan ṣaḥīḥ per al-Albānī; isnād ḥasan per Zubair ʿAlī Zaʾī).",
          "Feed her when you eat, clothe her when you clothe yourself, do not strike the face, do not insult her, and do not leave her except in the house (Abū Dāwūd 2142 — ḥasan ṣaḥīḥ per al-Albānī; isnād ṣaḥīḥ per Zubair ʿAlī Zaʾī).",
          "They have rights like those they owe, in kindness (al-Baqarah 2:228).",
          "Among the worst people on the Day of Resurrection is the man who spreads the secret between him and his wife (Muslim 1437).",
          "Relations during her menses (al-Baqarah 2:222), and in the back passage (Abū Dāwūd 2162 — ḥasan)."
        ],
        "ev": ["q:nk_19", "q:nk_21"],
        "links": [
          ["The best to their women (at-Tirmidhī 1162)", "#hadith-tirmidhi-1162"]
        ]
      },
      {
        "id": "break",
        "em": "🧩",
        "t": "When it does not work",
        "what": "Slowly, and with a scholar.",
        "titles": [
          "Two people to make peace", "Ask before you say it", "When ṭalāq is said",
          "Twice he may take her back", "Three at once count as one", "Khulʿ",
          "Not without a reason", "Her waiting time"
        ],
        "pts": [
          "One from his family and one from hers. If they want peace, Allah brings them together (an-Nisāʾ 4:35).",
          "Ṭalāq said in anger or as a joke can count (Abū Dāwūd 2194). Go to a scholar first.",
          "Once, when she is pure and he has not touched her since, not during her menses (aṭ-Ṭalāq 65:1; al-Bukhārī 5251).",
          "Ṭalāq with the right to return is twice; then keep her in kindness or let her go well (al-Baqarah 2:229).",
          "In the time of the Prophet ﷺ, Abū Bakr raḍiya llāhu ʿanhu and the first years of ʿUmar raḍiya llāhu ʿanhu, three at once counted as one; then ʿUmar counted it as three (Muslim 1472). So three at once count as one, and he may take her back in her waiting time ([[the view of the Ahl-e-Hadith|https://en.tohed.com/threads/11490/]]); the four schools of law count three. Go to a scholar before you decide anything.",
          "She may ask to leave and give back the mahr, as the wife of Thābit b. Qays raḍiya llāhu ʿanhu did (al-Bukhārī 5273).",
          "A woman who asks for divorce without a strong reason: the scent of Paradise is forbidden to her (Abū Dāwūd 2226 — ṣaḥīḥ).",
          "Three cycles (al-Baqarah 2:228); if she is pregnant, until the birth (aṭ-Ṭalāq 65:4)."
        ],
        "ev": ["q:nk_35", "q:nk_229"],
        "links": []
      },
      {
        "id": "wrong",
        "em": "❌",
        "t": "Mistakes to avoid",
        "what": "Customs that turn it round.",
        "titles": [
          "Asking for a dowry", "Waste", "Leaving out her guardian",
          "Telling her what she must accept"
        ],
        "pts": [
          "Allah made the man give the mahr (an-Nisāʾ 4:4). Asking money or goods from the bride’s family turns this round, and wealth taken by pressure is not lawful (an-Nisāʾ 4:29). It is [[not allowed in the sharīʿah|https://en.tohed.com/threads/969/]].",
          "Do not spend wastefully: those who waste are brothers of the devils (al-Isrāʾ 17:26–27).",
          "A secret marriage without her guardian is void (Abū Dāwūd 2083).",
          "Without her permission it is not done (al-Bukhārī 5136)."
        ],
        "ev": ["q:nk_4"],
        "links": []
      }
    ]
  },
  {
    "id": "newborn",
    "em": "🍼",
    "t": "A new baby",
    "s": "The first days, from the Sunnah",
    "ev": ["He gives daughters, He gives sons", "ash-Shūrā 42:49–50"],
    "top": ["q:nb_49"],
    "intro": "Every child is a gift from Allah (ash-Shūrā 42:49) and is born upon the fiṭrah (al-Bukhārī 1385). What the Prophet ﷺ taught for the first days, with its evidence.",
    "foot": "Written for this app from the Qurʾān and from hadith checked in its own data; the reference opens the hadith with its gradings. Where a line says “scholars’ ruling” it is not the wording of a hadith. This is a summary — ask a scholar about your own case.",
    "secs": [
      {
        "id": "first",
        "em": "🌴",
        "t": "The first day",
        "what": "A date, a duʿāʾ, and joy for a girl as for a boy.",
        "titles": ["Be glad, girl or boy", "Taḥnīk", "Adhān in his ear", "Ask protection for him"],
        "pts": [
          "Allah blames those whose face darkens at the news of a girl (an-Naḥl 16:58–59).",
          "Abū Mūsā raḍiya llāhu ʿanhu brought his newborn son: the Prophet ﷺ rubbed a chewed date in his mouth and asked blessing for him (al-Bukhārī 5467).",
          "It is not proven. Abū Rāfiʿ raḍiya llāhu ʿanhu said that he saw the Prophet ﷺ say the adhān in the ear of al-Ḥasan raḍiya llāhu ʿanhu (at-Tirmidhī 1514), but the chain is weak: ḍaʿīf per Zubair ʿAlī Zaʾī, and [[al-Albānī, who called it ḥasan in one book, called it weak in another|https://en.tohed.com/threads/13192/]]. The iqāmah in the other ear has no proof at all.",
          "The Prophet ﷺ asked Allah’s protection for al-Ḥasan and al-Ḥusayn raḍiya llāhu ʿanhumā with the words of Ibrāhīm (al-Bukhārī 3371)."
        ],
        "ev": ["q:nb_49"],
        "links": [
          ["Taḥnīk (al-Bukhārī 5467)", "#hadith-bukhari-5467"],
          ["🤲 Duʿāʾ for children", "#dua-s-marriage"]
        ]
      },
      {
        "id": "name",
        "em": "🏷️",
        "t": "The name",
        "what": "A good name is his right.",
        "titles": ["When", "The names Allah loves most", "Names of prophets", "A bad name is changed"],
        "pts": [
          "On the first day (al-Bukhārī 5467) or on the seventh (Abū Dāwūd 2838 — ṣaḥīḥ).",
          "ʿAbdullāh and ʿAbd ar-Raḥmān (Muslim 2132).",
          "The Prophet ﷺ named the son of Abū Mūsā raḍiya llāhu ʿanhu Ibrāhīm (al-Bukhārī 5467).",
          "The Prophet ﷺ changed ʿĀṣiyah (disobedient) to Jamīlah (beautiful) (Muslim 2139)."
        ],
        "ev": [],
        "links": [
          ["The best names (Muslim 2132)", "#hadith-muslim-5587"]
        ]
      },
      {
        "id": "aqiqah",
        "em": "🐑",
        "t": "ʿAqīqah",
        "what": "The sacrifice for the child.",
        "titles": [
          "What it is", "How many", "If you can only give one", "When", "If you missed the day",
          "The meat"
        ],
        "pts": [
          "A sacrifice for the newborn (al-Bukhārī 5472). It is a strong Sunnah, not an obligation (IslamQA 175537).",
          "For a boy two sheep, for a girl one; male or female animals are both fine (at-Tirmidhī 1516 — ṣaḥīḥ per al-Albānī; isnād ḥasan per Zubair ʿAlī Zaʾī).",
          "The Prophet ﷺ sacrificed one ram each for al-Ḥasan and al-Ḥusayn raḍiya llāhu ʿanhumā (Abū Dāwūd 2841 — ṣaḥīḥ); in another report two rams each (an-Nasāʾī 4219 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "On the seventh day (Abū Dāwūd 2838 — ṣaḥīḥ). The day of birth counts: born on Saturday, the seventh day is Friday (IslamQA 171377).",
          "The hadith of the fourteenth and twenty-first day is weak. The Sunnah is the seventh day; done later it is a making up ([[Shaykh Fārūq Rafīʿ|https://en.tohed.com/threads/13744/]]). Others say: only the seventh ([[Shaykh Ghulām Muṣṭafā Ẓahīr Amanpūrī|https://en.tohed.com/threads/300/]]).",
          "Eat from it, give some away, or cook it and share it with family, neighbours and the poor (scholars’ ruling — IslamQA 32554)."
        ],
        "ev": [],
        "links": [
          ["Two for a boy, one for a girl (at-Tirmidhī 1516)", "#hadith-tirmidhi-1516"]
        ]
      },
      {
        "id": "seventh",
        "em": "7️⃣",
        "t": "The seventh day",
        "what": "Sacrifice, shave, name.",
        "titles": ["All three on one day", "Silver for his hair", "A girl’s head", "Circumcision"],
        "pts": [
          "The sacrifice is made, his head is shaved and he is named (Abū Dāwūd 2838 — ṣaḥīḥ).",
          "The Prophet ﷺ told Fāṭimah raḍiya llāhu ʿanhā to give the weight of the hair in silver as charity (at-Tirmidhī 1519). Scholars differ on the chain: ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī.",
          "A girl’s head is shaved on the seventh day too, like a boy’s ([[Shaykh Khiḍr Ḥayāt|https://en.tohed.com/threads/5506/]]). Others say: only a boy’s (IslamQA 59869).",
          "It is part of the fiṭrah (al-Bukhārī 5889). It has no fixed day: before the seventh or later, as is good for the child (IslamQA 1165)."
        ],
        "ev": [],
        "links": [
          ["The seventh day (Abū Dāwūd 2838)", "#hadith-abudawud-2838"]
        ]
      },
      {
        "id": "nursing",
        "em": "🤱",
        "t": "Nursing",
        "what": "The mother’s work, the father’s duty.",
        "titles": ["Up to two full years", "The father provides", "Weaning earlier", "Fasting while nursing"],
        "pts": [
          "For whoever wants to complete the nursing (al-Baqarah 2:233).",
          "Her food and clothing are on him, in kindness (al-Baqarah 2:233).",
          "No blame if both agree after talking it over (al-Baqarah 2:233).",
          "See [[Illness, pregnancy, nursing, travel and old age|ramguide/excused]]."
        ],
        "ev": ["q:nb_233"],
        "links": []
      },
      {
        "id": "raise",
        "em": "🌱",
        "t": "As the child grows",
        "what": "A few first things.",
        "titles": [
          "Born upon the fiṭrah", "Kiss them", "Daughters are a shield", "Teach manners early",
          "Prayer from seven", "Be just between them"
        ],
        "pts": [
          "Every child is born upon the fiṭrah; the parents lead him (al-Bukhārī 1385).",
          "A man said he had ten children and never kissed one. The Prophet ﷺ said: whoever shows no mercy is shown no mercy (al-Bukhārī 5997).",
          "Whoever is given daughters and is good to them: they will be a shield for him from the Fire (al-Bukhārī 1418).",
          "“Boy, say Allah’s name, eat with your right hand, and eat what is near you” (al-Bukhārī 5376).",
          "Tell them to pray at seven years (Abū Dāwūd 495 — ḥasan ṣaḥīḥ per al-Albānī, ṣaḥīḥ per Zubair ʿAlī Zaʾī).",
          "Fear Allah and be just to your children (al-Bukhārī 2587)."
        ],
        "ev": [],
        "links": [
          ["Mercy to children (al-Bukhārī 5997)", "#hadith-bukhari-5997"]
        ]
      },
      {
        "id": "left",
        "em": "ⓘ",
        "t": "Left out: no basis",
        "what": "Customs that were not taught.",
        "titles": ["Blood on the head", "Amulets and black threads", "“Bāraka-llāhu laka fi l-mawhūbi laka…”"],
        "pts": [
          "That was the time before Islam; Islam replaced it (Abū Dāwūd 2843 — ḥasan ṣaḥīḥ per al-Albānī; isnād ḥasan per Zubair ʿAlī Zaʾī).",
          "Amulets are shirk (Abū Dāwūd 3883 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī). Say the Prophet’s ﷺ duʿāʾ for protection instead.",
          "These words of congratulation are from al-Ḥasan al-Baṣrī, not from the Prophet ﷺ. They may be said, but not as his Sunnah."
        ],
        "ev": [],
        "links": []
      }
    ]
  }
];
