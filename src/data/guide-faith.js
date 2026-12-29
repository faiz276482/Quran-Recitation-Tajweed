/* THREE GUIDES (owner, 2026-12-27): Purification, Pillars of Īmān, Tawbah & major sins. Same format as guide-family.js; "at" = the heading of “All Islamic guides” it stands under.
   Owner's rule: only ṣaḥīḥ or ḥasan hadith, from al-Bukhārī, Muslim, or graded so by al-Albānī. If he says ṣaḥīḥ / ḥasan and another scholar says ḍaʿīf, his grading is followed and both are shown (test t147 checks every one). */
const FAITH=[
  {
    "id": "purify",
    "em": "💧",
    "t": "Purification",
    "s": "Wuḍūʾ, ghusl, tayammum, menstruation",
    "at": "Worship",
    "ev": ["Wash, or take clean earth", "al-Māʾidah 5:6"],
    "top": ["q:pu_6"],
    "intro": "No prayer is accepted without purification (Muslim 225). This guide shows what makes clean, what breaks it, and what to do when there is no water.",
    "foot": "Written for this app from the Qurʾān and from hadith checked in its own data: only hadith of al-Bukhārī and Muslim, or graded ṣaḥīḥ or ḥasan by al-Albānī. Where Zubair ʿAlī Zaʾī graded one differently, both are named. The reference opens the hadith with its gradings. Where a line says “scholars’ ruling” it is not the wording of a hadith. This is a summary — ask a scholar about your own case.",
    "secs": [
      {
        "id": "water",
        "em": "🚰",
        "t": "Water and what is impure",
        "what": "Which water cleans, and what must be washed off.",
        "titles": [
          "Water is pure", "Sea water", "Standing water", "Urine on the floor or on clothes",
          "A baby’s urine", "Menstrual blood on clothes", "Semen on clothes",
          "A dog licked the bowl", "A cat drank from it", "Dirt under your shoes", "Leather"
        ],
        "pts": [
          "“Water is pure and nothing makes it impure” (Abū Dāwūd 67 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī). If an impurity changes its taste, colour or smell, it is not pure any more: [[all scholars agree, says Ibn al-Mundhir|https://en.tohed.com/threads/6312/]].",
          "“Its water is pure, and what dies in it is lawful” (Abū Dāwūd 83 — ṣaḥīḥ).",
          "Do not urinate in still water and then wash in it (al-Bukhārī 239).",
          "Pour water over the spot. That is what the Prophet ﷺ told them to do when a man urinated in the masjid (al-Bukhārī 220).",
          "Urine of a baby girl is washed off; that of a baby boy is only sprinkled with water (an-Nasāʾī 304 — ṣaḥīḥ), as long as he does not eat food yet (al-Bukhārī 223).",
          "Rub the blood off, scrub the place with water, then you may pray in those clothes (al-Bukhārī 227).",
          "ʿĀʾishah raḍiya llāhu ʿanhā scraped it off his clothes, and the Prophet ﷺ prayed in them (Muslim 288).",
          "If a dog licks your bowl, throw away what is in it and wash it seven times (Muslim 279).",
          "What a cat has drunk from is not impure; cats go round among you (Abū Dāwūd 75 — ḥasan per al-Albānī, ṣaḥīḥ per Zubair ʿAlī Zaʾī).",
          "The earth makes it clean when you walk on (Abū Dāwūd 385 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "When a hide is tanned, it is pure (Muslim 366)."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "toilet",
        "em": "🚻",
        "t": "In the toilet",
        "what": "The manners the Prophet ﷺ taught.",
        "titles": [
          "Before you go in", "When you come out", "Not towards the qiblah",
          "Clean with the left hand", "Water, or three stones", "Guard yourself from drops",
          "Not on a path or in the shade", "No salām there"
        ],
        "pts": [
          "Before you go into the toilet, say Bismillāh: it is a screen from the jinn (at-Tirmidhī 606 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī). Then the duʿāʾ for entering (al-Bukhārī 142).",
          "When you come out, say “Ghufrānak”: I ask You for forgiveness (Abū Dāwūd 30 — ṣaḥīḥ).",
          "When you relieve yourself in the open, do not face the qiblah and do not turn your back to it (al-Bukhārī 144). Ibn ʿUmar raḍiya llāhu ʿanhumā once saw the Prophet ﷺ facing Jerusalem on a house roof (al-Bukhārī 145). So al-Bukhārī wrote over this chapter: except behind a building or a wall.",
          "Clean your private parts with the left hand. Do not touch or clean them with the right (al-Bukhārī 153).",
          "Afterwards the Prophet ﷺ cleaned himself with water (al-Bukhārī 150). If you use stones: not fewer than three, and no dung or bone (Muslim 262). Toilet paper alone: only when you need it ([[Shaykh Ghulām Muṣṭafā Ẓahīr Amanpūrī|https://en.tohed.com/threads/9649/]]).",
          "Keep urine off your body and clothes. Two people were being punished in their graves; one of them did not guard himself from it (al-Bukhārī 216).",
          "Do not relieve yourself where people walk, or in the shade where they rest: both make people curse (Muslim 269).",
          "Do not greet someone who is relieving himself, and do not answer a greeting there. A man greeted the Prophet ﷺ while he was urinating; he did not answer (Muslim 370)."
        ],
        "ev": [],
        "links": [
          ["Duʿāʾ for the toilet and wuḍūʾ", "#dua-s-lavwudu"]
        ]
      },
      {
        "id": "fitrah",
        "em": "🪥",
        "t": "Keep your body clean",
        "what": "The fiṭrah: what every prophet’s way holds.",
        "titles": [
          "Five things", "More of it", "Not more than forty days", "The siwāk",
          "Siwāk at every prayer"
        ],
        "pts": [
          "Circumcision, shaving the private parts, cutting the nails, plucking the armpits and trimming the moustache (al-Bukhārī 5889).",
          "Also from the fiṭrah: letting the beard grow, the tooth-stick, rinsing the nose and washing the finger joints (Muslim 261).",
          "Do not leave nails and hair longer than forty nights (Muslim 258).",
          "“It cleans the mouth and pleases the Lord” (an-Nasāʾī 5 — ṣaḥīḥ).",
          "If it were not hard for people, the Prophet ﷺ would have ordered it for every prayer (al-Bukhārī 887)."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "wudu",
        "em": "💧",
        "t": "Wuḍūʾ step by step",
        "what": "As ʿUthmān raḍiya llāhu ʿanhu showed it: al-Bukhārī 159, Muslim 226.",
        "titles": [
          "1. Intend it", "2. Say Bismillāh", "3. Hands, three times", "4. Mouth and nose",
          "5. Face, three times", "6. Arms, three times", "7. Wipe the head, once",
          "8. Feet, three times", "9. The duʿāʾ after it"
        ],
        "pts": [
          "Deeds are by intentions (al-Bukhārī 1). The intention is in the heart. To say it aloud is a bidʿah ([[Shaykh Ghulām Muṣṭafā Ẓahīr Amanpūrī|https://en.tohed.com/threads/10881/]]).",
          "“There is no wuḍūʾ for the one who does not mention Allah’s name over it” (Abū Dāwūd 101 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī).",
          "Wash both hands up to the wrists (al-Bukhārī 159). Go between the fingers (at-Tirmidhī 38 — ṣaḥīḥ).",
          "Rinse the mouth, draw water into the nose and blow it out (al-Bukhārī 164). Do it well, but not when you fast (Abū Dāwūd 142 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī).",
          "From hairline to chin and from ear to ear. The Prophet ﷺ took a handful of water and passed it through his beard (Abū Dāwūd 145 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "The right arm up to and with the elbow, then the left (al-Bukhārī 159). “Begin with the right” (Abū Dāwūd 4141 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "Wipe with wet hands from the front of the head to the back and back again (Ibn Mājah 434 — ṣaḥīḥ). Wipe the ears too, inside and outside (at-Tirmidhī 36 — ḥasan per al-Albānī, ṣaḥīḥ per Zubair ʿAlī Zaʾī).",
          "The right foot up to and with the ankle, then the left (al-Bukhārī 159). Rub between the toes (Abū Dāwūd 148 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī).",
          "Whoever says the testimony of faith after wuḍūʾ: the eight gates of Paradise open for him (Muslim 234)."
        ],
        "ev": ["q:pu_6"],
        "links": [
          ["Wuḍūʾ in the Namaz guide, with the duʿāʾ", "#namaz-pray/wudu"]
        ]
      },
      {
        "id": "wuduknow",
        "em": "☝️",
        "t": "Good to know about wuḍūʾ",
        "what": "Small things that people ask.",
        "titles": [
          "Once, twice or three times", "No dry spot", "The heels", "Do not waste water",
          "It washes sins away", "When it is hard", "Touching the Muṣḥaf"
        ],
        "pts": [
          "The Prophet ﷺ washed each part once (al-Bukhārī 157), twice (al-Bukhārī 158) and three times (al-Bukhārī 159). More than three is wrong (Abū Dāwūd 135 — ḥasan).",
          "A man left a spot as big as a nail dry on his foot. The Prophet ﷺ said: go back and make your wuḍūʾ well (Muslim 243). So take off nail polish and anything that keeps water away ([[Shaykh Mubashir Aḥmad Rabbānī|https://en.tohed.com/wudu-with-nail-polish/]]).",
          "“Woe to the heels from the Fire”: wash them fully (al-Bukhārī 165).",
          "One mudd, about two full hands, was enough for his wuḍūʾ ﷺ (al-Bukhārī 201).",
          "The sins of eyes, hands and feet leave with the water (Muslim 244).",
          "Good wuḍūʾ when it is hard, many steps to the masjid and waiting for the next prayer raise your rank (Muslim 251).",
          "Have wuḍūʾ when you hold the Muṣḥaf. From memory you may recite without ([[Shaykh Ghulām Muṣṭafā Ẓahīr Amanpūrī|https://islamicurdubooks.com/artical_detail.php?wzid=1276]]; Ibn Bāz — IslamQA 10672)."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "breaks",
        "em": "💨",
        "t": "What breaks wuḍūʾ",
        "what": "And what does not.",
        "titles": [
          "Urine, stool and wind", "Madhy", "Deep sleep", "Fainting or losing the mind",
          "Camel meat", "Touching the private part", "Touching your wife", "Only a doubt",
          "If it keeps coming out"
        ],
        "pts": [
          "After urine, stool or wind no prayer is accepted until you make wuḍūʾ (al-Bukhārī 135).",
          "Madhy is the thin fluid that comes with desire. It breaks wuḍūʾ but needs no ghusl: wash the private part and make wuḍūʾ (al-Bukhārī 269).",
          "“Whoever sleeps should make wuḍūʾ” (Abū Dāwūd 203 — ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī). The Prophet ﷺ named sleep together with urine and stool (at-Tirmidhī 96 — ḥasan). Dozing while sitting did not break the Companions’ wuḍūʾ (Muslim 376).",
          "Who faints or loses his mind makes wuḍūʾ again, as after deep sleep (scholars’ ruling — IslamQA 14321).",
          "Make wuḍūʾ after eating camel meat; after mutton it is your choice (Muslim 360).",
          "“Whoever touches his private part should make wuḍūʾ” (Abū Dāwūd 181 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī). That is when nothing is between ([[the view of the Ahl-e-Hadith|https://en.tohed.com/threads/4917/]]). Another hadith says: it is only a part of you (Abū Dāwūd 182 — ṣaḥīḥ).",
          "The Prophet ﷺ kissed one of his wives and prayed without a new wuḍūʾ (an-Nasāʾī 170 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī). It breaks only if something comes out ([[Shaykh Ibn ʿUthaymīn|https://en.tohed.com/threads/8304/]]).",
          "If you only think that wind came out, do not leave the prayer until you hear a sound or notice a smell (al-Bukhārī 137).",
          "Drops or wind that do not stop: make wuḍūʾ for each prayer and pray ([[Shaykh Mubashir Aḥmad Rabbānī|https://en.tohed.com/threads/571/]]). The Prophet ﷺ told a woman with constant bleeding: wuḍūʾ for every prayer (al-Bukhārī 228)."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "socks",
        "em": "🧦",
        "t": "Wiping over socks",
        "what": "Instead of washing the feet.",
        "titles": [
          "Put them on with wuḍūʾ", "How long", "When it starts", "How", "Not for ghusl",
          "Ordinary socks", "The turban", "A bandage"
        ],
        "pts": [
          "You may wipe only if you put the socks on after wuḍūʾ. When a Companion wanted to take them off for him, the Prophet ﷺ said: leave them, I put them on when my feet were clean (al-Bukhārī 206).",
          "You may wipe for one day and night at home, three days and nights on a journey (Muslim 276).",
          "The time runs from the first time you wipe after wuḍūʾ was broken ([[Shaykh Ibn ʿUthaymīn|https://en.tohed.com/threads/6059/]]).",
          "Pass your wet hand over the top of the sock, not under it (Abū Dāwūd 162 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "The socks must come off when ghusl is due (at-Tirmidhī 96 — ḥasan).",
          "The Prophet ﷺ wiped over his stockings and shoes (Abū Dāwūd 159 — ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "The Prophet ﷺ also wiped over his turban (al-Bukhārī 205).",
          "Wash what is around it and wipe over the bandage: [[the words of Ibn ʿUmar raḍiya llāhu ʿanhumā, ṣaḥīḥ per al-Bayhaqī|https://en.tohed.com/threads/6062/]] (not in this app’s hadith data)."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "ghusldue",
        "em": "🚿",
        "t": "When ghusl is due",
        "what": "The bath of the whole body.",
        "titles": [
          "After intercourse", "After a wet dream", "After menstruation",
          "When someone accepts Islam", "For Friday", "When someone dies"
        ],
        "pts": [
          "After intercourse ghusl is due (al-Bukhārī 291), even if nothing came out (Muslim 348).",
          "After a wet dream ghusl is due, for a man and for a woman, if there is fluid (al-Bukhārī 282). A dream without a trace needs none (same hadith).",
          "When the bleeding has ended, she bathes and prays (al-Bukhārī 320). The same after childbirth bleeding ([[Shaykh Ghulām Muṣṭafā Ẓahīr Amanpūrī|https://en.tohed.com/threads/2088/]]).",
          "The Prophet ﷺ told Qays raḍiya llāhu ʿanhu to bathe with water and sidr (Abū Dāwūd 355 — ṣaḥīḥ).",
          "Whoever comes to Jumuʿah should bathe (al-Bukhārī 877). See [[Jumuʿah|prayers/jumuah]].",
          "The living wash him (al-Bukhārī 1253). See [[Washing the body|janazah/wash]]."
        ],
        "ev": ["q:pu_43"],
        "links": []
      },
      {
        "id": "ghuslhow",
        "em": "🛁",
        "t": "Ghusl step by step",
        "what": "As ʿĀʾishah and Maymūnah raḍiya llāhu ʿanhumā saw it.",
        "titles": [
          "1. Intend it", "2. Hands, then private parts", "3. Wuḍūʾ", "4. The head",
          "5. The whole body", "Tight braids", "After menstruation", "How much water"
        ],
        "pts": [
          "Intend in the heart to become clean (al-Bukhārī 1).",
          "Wash both hands, then the private parts with the left hand (al-Bukhārī 257).",
          "Make the same wuḍūʾ as for the prayer (al-Bukhārī 248). You may leave the feet for the end (al-Bukhārī 249).",
          "Wet the roots of the hair with your fingers, then pour water over the head three times (al-Bukhārī 248).",
          "Pour water over the whole body, so that it reaches every part (al-Bukhārī 248).",
          "A woman with tight braids does not have to open them after intercourse: three handfuls on the head are enough (Muslim 330).",
          "After the bath she wipes the places of blood with something scented with musk (al-Bukhārī 314).",
          "One ṣāʿ up to five mudd, about four to five double handfuls, was enough for the Prophet ﷺ (al-Bukhārī 201)."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "junub",
        "em": "🛏️",
        "t": "While you still need ghusl",
        "what": "What you may do, and what must wait.",
        "titles": [
          "You are not impure", "Before sleep", "Before coming together again", "Prayer waits",
          "Dhikr does not wait"
        ],
        "pts": [
          "“A believer never becomes impure” (al-Bukhārī 283). You may go out, greet and work.",
          "If you sleep before the bath, first wash the private parts and make wuḍūʾ (al-Bukhārī 288).",
          "If you come to your wife again, make wuḍūʾ in between (Muslim 308).",
          "Do not come near the prayer until you have bathed (an-Nisāʾ 4:43).",
          "The Prophet ﷺ remembered Allah at all times (Muslim 373)."
        ],
        "ev": ["q:pu_43"],
        "links": []
      },
      {
        "id": "tayammum",
        "em": "🏜️",
        "t": "Tayammum",
        "what": "Clean earth when there is no water.",
        "titles": [
          "A gift to this ummah", "When", "How", "Also instead of ghusl", "With a wound",
          "In dangerous cold", "For as long as it takes", "Water found after the prayer"
        ],
        "pts": [
          "The earth was made for me a place of prayer and a means of purification (al-Bukhārī 335). It came down on a journey, when they had no water (al-Bukhārī 334).",
          "You may use tayammum when there is no water, or when you are ill and it would harm you (al-Māʾidah 5:6).",
          "Strike the earth once with your hands, blow off the dust, wipe your face and your hands (al-Bukhārī 338).",
          "The Prophet ﷺ told a man who needed ghusl and had no water: use clean earth, it is enough for you (al-Bukhārī 344).",
          "A man with a head wound was told he must bathe, and he died. The Prophet ﷺ said that they had killed him: why did they not ask? Asking cures not knowing (Abū Dāwūd 336 — ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "ʿAmr raḍiya llāhu ʿanhu feared he would die from the cold water, so he made tayammum and led the prayer. The Prophet ﷺ laughed and said nothing against it (Abū Dāwūd 334 — ṣaḥīḥ).",
          "Tayammum is enough as long as there is no water, even for ten years. When you find water, use it (Abū Dāwūd 332 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī).",
          "If you find water after you have prayed, the prayer counts and you need not repeat it (Abū Dāwūd 338 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī)."
        ],
        "ev": ["q:pu_6"],
        "links": []
      },
      {
        "id": "menses",
        "em": "🌸",
        "t": "Menstruation",
        "what": "What stops, and what goes on.",
        "titles": [
          "No prayer, no fast", "The prayers are not made up", "No ṭawāf", "Husband and wife",
          "If they did it anyway", "She is not impure", "Reciting the Qurʾān",
          "Yellow or brown after it ended"
        ],
        "pts": [
          "In her period she does not pray and does not fast (al-Bukhārī 304). See [[Fasting and menstruation|ramguide/menses]].",
          "ʿĀʾishah raḍiya llāhu ʿanhā said that they were not told to make up the prayers they had missed (al-Bukhārī 321).",
          "In her period she does everything of Ḥajj except the ṭawāf (al-Bukhārī 305).",
          "In her period everything is lawful for the couple except intercourse (Muslim 302; al-Baqarah 2:222). After the bleeding has ended and she has bathed, that is lawful again (al-Baqarah 2:222).",
          "If they had intercourse in her period, he repents and gives one dīnār or half a dīnār in charity (Abū Dāwūd 264 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "ʿĀʾishah raḍiya llāhu ʿanhā combed his hair ﷺ in her period (al-Bukhārī 295), and he recited the Qurʾān leaning on her lap (al-Bukhārī 297).",
          "She may recite from memory: no ṣaḥīḥ hadith forbids it. She does not touch the Muṣḥaf itself ([[the ruling and its proof|https://en.tohed.com/threads/7272/]]; the same in IslamQA 2564).",
          "Yellow or brown fluid counts for nothing once she is clean (Abū Dāwūd 307 — ṣaḥīḥ)."
        ],
        "ev": ["q:pu_222"],
        "links": [
          ["Fasts to make up", "#dua-s-ramguide/menses"]
        ]
      },
      {
        "id": "bleeding",
        "em": "🩸",
        "t": "Other bleeding",
        "what": "After childbirth, or bleeding that does not stop.",
        "titles": [
          "After childbirth", "Bleeding that does not stop", "How to know which it is",
          "Wuḍūʾ for every prayer", "Joining prayers makes it easier", "She may still worship"
        ],
        "pts": [
          "After childbirth women waited up to forty days without praying (Abū Dāwūd 311 — ḥasan). If it ends earlier, she bathes and prays. Bleeding after forty days no longer counts as this ([[Shaykh Ghulām Muṣṭafā Ẓahīr Amanpūrī|https://en.tohed.com/threads/2088/]]).",
          "Bleeding that does not stop is from a vein; it is not menstruation. She leaves the prayer only for the days of her period, then bathes and prays (al-Bukhārī 306).",
          "The blood of the period is dark and is recognised (Abū Dāwūd 286 — ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "The Prophet ﷺ told a woman whose bleeding did not stop to make wuḍūʾ for every prayer (al-Bukhārī 228).",
          "A woman with this bleeding may join: one ghusl for Ẓuhr with ʿAṣr, one for Maghrib with ʿIshāʾ, one for Fajr (Abū Dāwūd 294 — ṣaḥīḥ).",
          "One of his wives ﷺ made iʿtikāf while she had this bleeding (al-Bukhārī 309)."
        ],
        "ev": [],
        "links": []
      }
    ]
  },
  {
    "id": "iman",
    "em": "🌟",
    "t": "Pillars of Īmān",
    "s": "Allah, angels, books, messengers, the Last Day, the decree",
    "at": "Belief",
    "ev": ["What we believe", "al-Baqarah 2:285"],
    "top": ["q:im_285"],
    "intro": "Jibrīl asked the Prophet ﷺ: what is īmān? “That you believe in Allah, His angels, His books, His messengers and the Last Day, and in the decree, the good of it and the bad” (Muslim 8).",
    "foot": "Written for this app from the Qurʾān and from hadith checked in its own data: only hadith of al-Bukhārī and Muslim, or graded ṣaḥīḥ or ḥasan by al-Albānī. Where Zubair ʿAlī Zaʾī graded one differently, both are named. The reference opens the hadith with its gradings. Where a line says “scholars’ ruling” it is not the wording of a hadith. This is a summary — ask a scholar about your own case.",
    "secs": [
      {
        "id": "allah",
        "em": "☝️",
        "t": "Allah",
        "what": "One in what He does, in our worship, and in His names.",
        "titles": [
          "Everyone is born knowing it", "Ask for a firm heart", "Nothing made itself",
          "One in what He does", "One in our worship", "One in His names", "Nothing is like Him",
          "He is above the heavens", "He is near to who calls", "When a bad thought comes"
        ],
        "pts": [
          "Every child is born on the fiṭrah (al-Bukhārī 1385).",
          "“O Turner of hearts, keep my heart firm on Your religion”: the Prophet ﷺ said it often (at-Tirmidhī 2140 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "“Were they created from nothing, or are they the creators?” (aṭ-Ṭūr 52:35).",
          "Allah alone creates, owns and commands (al-Aʿrāf 7:54).",
          "That we worship Allah alone is what every messenger called to (an-Naḥl 16:36), and what Muʿādh raḍiya llāhu ʿanhu was told to teach first (al-Bukhārī 7372). See [[Tawḥīd|shirk/tawhid]].",
          "Allah has ninety-nine names; who keeps them enters Paradise (al-Bukhārī 2736).",
          "Nothing is like Allah, and He hears and sees (ash-Shūrā 42:11). We say of Him what He and His Messenger ﷺ said, without likening Him to anything.",
          "“Where is Allah?” She said: in the heaven. The Prophet ﷺ said: she is a believer (Muslim 537). He rose over the Throne (Ṭā Hā 20:5).",
          "Every night in its last third Allah says: who is calling Me, that I may answer him? (al-Bukhārī 1145)",
          "“Who created Allah?” Say: I believe in Allah (Muslim 134), and leave it. That such thoughts hurt you is a sign of clear faith (Muslim 132)."
        ],
        "ev": ["q:im_shura11"],
        "links": [
          ["The names of Allah", "#dua-s-names"]
        ]
      },
      {
        "id": "angels",
        "em": "🕊️",
        "t": "The angels",
        "what": "Honoured servants we do not see.",
        "titles": [
          "Made of light", "They never disobey", "How many", "Jibrīl", "Those who write",
          "Day and night they change", "They look for dhikr", "What hurts us hurts them"
        ],
        "pts": [
          "The angels were created from light (Muslim 2996).",
          "The angels do what they are told (at-Taḥrīm 66:6), and they do not tire of praising Him (al-Anbiyāʾ 21:20).",
          "Every day seventy thousand angels pray in the Bayt al-Maʿmūr and never come back to it (al-Bukhārī 3207).",
          "Jibrīl brought the revelation (al-Baqarah 2:97). The Prophet ﷺ saw him with six hundred wings (al-Bukhārī 3232).",
          "Angels write what we say: no word is said without a watcher beside it (Qāf 50:18).",
          "The angels of the day and of the night meet at Fajr and at ʿAṣr, and tell Allah: we left them praying (al-Bukhārī 555).",
          "Some angels go round the roads to find people who remember Allah (al-Bukhārī 6408).",
          "What hurts people hurts the angels too. So do not come to the masjid with the smell of onion or leek (Muslim 564)."
        ],
        "ev": ["q:im_fatir1"],
        "links": []
      },
      {
        "id": "books",
        "em": "📜",
        "t": "The books",
        "what": "Allah spoke to us through His messengers.",
        "titles": [
          "We believe in all of them", "Those we know by name", "The Qurʾān stands over them",
          "Allah Himself keeps it", "What others tell from theirs", "His greatest miracle",
          "What it asks of us"
        ],
        "pts": [
          "We believe in what was sent to Ibrāhīm, Mūsā, ʿĪsā and the prophets (al-Baqarah 2:136).",
          "The Tawrāt and the Injīl (Āl ʿImrān 3:3), the Zabūr of Dāwūd (an-Nisāʾ 4:163), the pages of Ibrāhīm and Mūsā (al-Aʿlā 87:19).",
          "The Qurʾān confirms the books before it and judges over them (al-Māʾidah 5:48).",
          "“We sent down the Reminder and We guard it” (al-Ḥijr 15:9).",
          "When Jews or Christians tell you something from their books, do not call it true and do not call it false; say: we believe in Allah and what was sent to us (al-Bukhārī 4485).",
          "The Prophet ﷺ said: every prophet was given signs; mine is the revelation (al-Bukhārī 4981).",
          "The best of you learn the Qurʾān and teach it (al-Bukhārī 5027). It will speak for those who read it (Muslim 804)."
        ],
        "ev": ["q:im_hijr9"],
        "links": []
      },
      {
        "id": "messengers",
        "em": "🕌",
        "t": "The messengers",
        "what": "Men who were sent with one message.",
        "titles": [
          "To every people", "Some are named, some not", "One religion", "We make no difference",
          "Muḥammad ﷺ is the last", "Sent to all people", "Love him more", "But do not go too far"
        ],
        "pts": [
          "Allah sent a messenger to every people: “Worship Allah and keep away from false gods” (an-Naḥl 16:36).",
          "Allah told us about some of them, and about others He did not (an-Nisāʾ 4:164).",
          "The prophets are like brothers: their religion is one (al-Bukhārī 3443).",
          "We believe in all of them (al-Baqarah 2:285).",
          "Muḥammad ﷺ is the seal of the prophets (al-Aḥzāb 33:40), the last brick of the house (al-Bukhārī 3535).",
          "The Prophet ﷺ said: every prophet was sent to his people, I to all mankind (al-Bukhārī 335). Whoever hears of him and does not believe in him is among the people of the Fire (Muslim 153).",
          "Love the Prophet ﷺ more than your father, your child and all people (al-Bukhārī 15), and follow him (Āl ʿImrān 3:31).",
          "Do not praise the Prophet ﷺ as Christians praised ʿĪsā. He said: “I am only a slave. Say: the slave of Allah and His Messenger” (al-Bukhārī 3445)."
        ],
        "ev": ["q:im_nisa164"],
        "links": []
      },
      {
        "id": "grave",
        "em": "⚰️",
        "t": "The grave",
        "what": "The first part of the next life.",
        "titles": ["Two angels come", "The believer answers", "Morning and evening", "It is real"],
        "pts": [
          "In the grave two angels ask the dead about this man, Muḥammad ﷺ (al-Bukhārī 1374), about his Lord and his religion (Abū Dāwūd 4753 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī).",
          "The believer answers, and he is shown the place in Paradise that he got instead of the Fire (al-Bukhārī 1374).",
          "Every morning and evening the dead person is shown his place in Paradise or the Fire, until Allah raises him (al-Bukhārī 1379).",
          "The Prophet ﷺ passed two graves and heard those in them being punished (al-Bukhārī 216). In every prayer we ask to be kept safe from it."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "lastday",
        "em": "⏳",
        "t": "The Last Day",
        "what": "When, how, and what comes first.",
        "titles": [
          "Only Allah knows when", "Ten great signs", "Raised again", "Allah speaks to each one",
          "What we are asked about", "The scale", "His pool ﷺ", "The bridge over the Fire",
          "His intercession ﷺ"
        ],
        "pts": [
          "Only Allah knows when the Hour comes. Not even Jibrīl or the Prophet ﷺ knew (al-Bukhārī 4777).",
          "Ten great signs come before the Hour. Among them: the Dajjāl, the smoke, the beast, ʿĪsā coming down, the sun rising from the west (Muslim 2901).",
          "People are raised barefoot, naked and uncircumcised, as we were first made (al-Bukhārī 3349).",
          "Allah will speak to each of us with no one in between (al-Bukhārī 6539). Save yourself, even with half a date (same hadith).",
          "Our life, our knowledge, our money: where it came from and where it went, and our body (at-Tirmidhī 2417 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "Deeds are weighed, and not a soul is wronged, even by a mustard seed (al-Anbiyāʾ 21:47). Two light sentences weigh heavy on it (al-Bukhārī 7563).",
          "The pool of the Prophet ﷺ is a month’s journey wide, whiter than milk; who drinks is never thirsty again (al-Bukhārī 6579).",
          "A bridge is laid over the Fire. Some cross it like the blink of an eye, some fall (al-Bukhārī 7439).",
          "The Prophet ﷺ will intercede for the one who said “lā ilāha illā-llāh” sincerely from his heart (al-Bukhārī 99)."
        ],
        "ev": ["q:im_zalzalah"],
        "links": [
          ["Two sentences that are heavy on the scale (al-Bukhārī 7563)", "#hadith-bukhari-7563"]
        ]
      },
      {
        "id": "paradise",
        "em": "🌿",
        "t": "Paradise and the Fire",
        "what": "Both are real and both are ready.",
        "titles": [
          "What no eye has seen", "The greatest gift", "By His mercy", "The Fire",
          "No believer stays in it for ever"
        ],
        "pts": [
          "Allah has prepared in Paradise what no eye has seen, no ear has heard and no heart has thought of (al-Bukhārī 3244).",
          "Nothing is dearer to the people of Paradise than to see Allah (Muslim 181; al-Qiyāmah 75:22–23).",
          "No one enters by his deeds alone, “not even I, unless Allah covers me with mercy” (Muslim 2816). So do good, and hope.",
          "Our fire is one part of seventy of it (al-Bukhārī 3265).",
          "Whoever said “lā ilāha illā-llāh” and had a grain of faith in his heart comes out (al-Bukhārī 44)."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "decree",
        "em": "🖋️",
        "t": "The decree (qadar)",
        "what": "Allah knows, wrote, willed and created everything.",
        "titles": [
          "He knows", "He wrote it", "He willed it", "He created it", "Then why do anything?",
          "Use the means", "When something hits you", "The believer always wins", "Ask Allah"
        ],
        "pts": [
          "Allah knows everything in the heavens and the earth (al-Ḥajj 22:70).",
          "Allah wrote everything fifty thousand years before He made the heavens and the earth (Muslim 2653).",
          "You do not will unless Allah wills (at-Takwīr 81:29).",
          "Allah is the Creator of all things (az-Zumar 39:62). These are the four parts of it (scholars’ ruling — IslamQA 49004).",
          "People asked the Prophet ﷺ: if all is written, why do deeds? He said: do deeds, each is helped to what he was created for (al-Bukhārī 4949). We choose, and we are asked about it.",
          "ʿUmar raḍiya llāhu ʿanhu turned back from the plague: “We flee from Allah’s decree to Allah’s decree” (al-Bukhārī 5729).",
          "What hit you could not have missed you (Abū Dāwūd 4700 — ṣaḥīḥ). Do not say “if only I had”; say: Allah decreed it, and He did what He willed (Muslim 2664).",
          "The believer is thankful in ease, patient in hardship: both are good for him (Muslim 2999).",
          "If all people wanted to harm you, they could only do what Allah wrote (at-Tirmidhī 2516 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī)."
        ],
        "ev": ["q:im_hadid22"],
        "links": []
      },
      {
        "id": "grows",
        "em": "📈",
        "t": "Īmān goes up and down",
        "what": "Feed it.",
        "titles": [
          "It grows", "Many branches", "Its sweetness", "Good character", "Want good for others",
          "A sin makes it weak"
        ],
        "pts": [
          "When believers hear Allah’s āyāt, their faith grows (al-Anfāl 8:2).",
          "Īmān has over seventy branches; modesty is one (Muslim 35). The highest is “lā ilāha illā-llāh” and the lowest is to take something harmful off the road (Muslim 35).",
          "You taste the sweetness of īmān when you love Allah and His Messenger most, love people for Allah, hate to go back to disbelief (al-Bukhārī 16).",
          "The best in faith is the best in character (Abū Dāwūd 4682 — ḥasan).",
          "No one truly believes until he wants for his brother what he wants for himself (al-Bukhārī 13).",
          "A sin makes īmān weak. But a sin below shirk and disbelief does not take him out of Islam: Allah forgives it for whom He wills (an-Nisāʾ 4:48). See [[How to repent|tawbah/how]]."
        ],
        "ev": ["q:im_anfal2"],
        "links": []
      }
    ]
  },
  {
    "id": "tawbah",
    "em": "🤲",
    "t": "Tawbah & major sins",
    "s": "The way back, and what to stay away from",
    "at": "Belief",
    "ev": ["Never lose hope", "az-Zumar 39:53"],
    "top": ["q:tw_zumar53"],
    "intro": "“My servants who have wronged yourselves, do not lose hope in Allah’s mercy; Allah forgives all sins” (az-Zumar 39:53).",
    "foot": "Written for this app from the Qurʾān and from hadith checked in its own data: only hadith of al-Bukhārī and Muslim, or graded ṣaḥīḥ or ḥasan by al-Albānī. Where Zubair ʿAlī Zaʾī graded one differently, both are named. The reference opens the hadith with its gradings. Where a line says “scholars’ ruling” it is not the wording of a hadith. This is a summary — ask a scholar about your own case.",
    "secs": [
      {
        "id": "open",
        "em": "🚪",
        "t": "The door is open",
        "what": "However much it was.",
        "titles": [
          "Allah is glad", "Even up to the clouds", "The man who killed ninety-nine", "We all sin",
          "You did it again", "Until when"
        ],
        "pts": [
          "Allah is more glad about your repentance than a man who finds his lost camel in the desert (al-Bukhārī 6309).",
          "If your sins reached the sky and you asked Me, I would forgive you (at-Tirmidhī 3540 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī).",
          "A man had killed ninety-nine people, and then one more. He set out to repent, died on the way, and was forgiven (al-Bukhārī 3470).",
          "Every son of Adam sins, and the best of them are those who repent (Ibn Mājah 4251 — ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī). If you did not sin, Allah would bring people who sin and ask Him, and He would forgive them (Muslim 2749).",
          "Repent again. A man sinned, asked, and sinned again, and each time Allah forgave him (Muslim 2758).",
          "Allah accepts repentance until the soul reaches the throat (at-Tirmidhī 3537 — ḥasan), and until the sun rises from the west (Muslim 2703). So do not wait (an-Nisāʾ 4:17–18)."
        ],
        "ev": ["q:tw_zumar53", "q:tw_nisa17"],
        "links": []
      },
      {
        "id": "how",
        "em": "🔁",
        "t": "How to repent",
        "what": "Four conditions, and what helps.",
        "titles": [
          "1. Stop now", "2. Be sorry", "3. Decide not to go back", "4. Give people their right",
          "Two rakʿahs", "The best words for it", "Every day"
        ],
        "pts": [
          "Leave the sin at once. Those whom Allah praises do not go on with it knowingly (Āl ʿImrān 3:135).",
          "“Regret is repentance” (Ibn Mājah 4252 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī).",
          "That makes it a sincere repentance (at-Taḥrīm 66:8). These are the conditions, with the next one (scholars’ ruling — IslamQA 13990).",
          "If you wronged someone. See the next chapter.",
          "After a sin make wuḍūʾ well, pray two rakʿahs and ask Allah to forgive you (Abū Dāwūd 1521 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī). See [[The prayer of repentance|prayers/tawbah]].",
          "Sayyid al-Istighfār. Who says it with certainty and dies that day or night is of the people of Paradise (al-Bukhārī 6306).",
          "The Prophet ﷺ asked forgiveness more than seventy times a day (al-Bukhārī 6307), and a hundred times (Muslim 2702)."
        ],
        "ev": ["q:tw_imran135", "q:tw_tahrim8"],
        "links": [
          ["Sayyid al-Istighfār", "#dua-me_sayyid"],
          ["All duʿāʾ of istighfār", "#dua-s-istighfar"]
        ]
      },
      {
        "id": "people",
        "em": "⚖️",
        "t": "When you wronged someone",
        "what": "This part you must settle here.",
        "titles": ["Today, not then", "Who is really bankrupt", "Money or things", "Can you not find him?"],
        "pts": [
          "If you wronged someone, settle it before a day when there is no money, only good deeds and bad deeds (al-Bukhārī 2449).",
          "The bankrupt one comes on that Day with prayer and fasting, but he insulted, stole and hit people; his good deeds are given to them (Muslim 2581).",
          "Give what you took back to its owner; on that Day it is paid with your good deeds (al-Bukhārī 2449).",
          "If you cannot find the owner, ask a scholar what to do with it."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "hide",
        "em": "🤫",
        "t": "Do not tell your sins",
        "what": "Allah covered you.",
        "titles": ["Do not uncover it", "Whom Allah covers here", "If you were wronged"],
        "pts": [
          "All my ummah is safe except those who make their sins known: Allah hid it at night and he tells it in the morning (al-Bukhārī 6069).",
          "Whom Allah covers in this world, He also covers on the Day of Resurrection (Muslim 2590).",
          "All this is about your own sins. The one who was wronged may speak about it (an-Nisāʾ 4:148). Tell someone who can help you."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "seven",
        "em": "🚫",
        "t": "The seven that destroy",
        "what": "“Keep away from the seven” (al-Bukhārī 2766).",
        "titles": [
          "1. Shirk", "2. Magic", "3. Killing", "4. Ribā", "5. Eating an orphan’s wealth",
          "6. Running from the battle", "7. Accusing chaste women"
        ],
        "pts": [
          "The one sin that is not forgiven to who dies on it (an-Nisāʾ 4:48). See [[Major shirk|shirk/major]].",
          "Do not do magic and do not learn it (al-Baqarah 2:102).",
          "Who kills one soul unjustly is as if he killed all people (al-Māʾidah 5:32).",
          "The Prophet ﷺ cursed who takes it, who pays it, who writes it and its two witnesses (Muslim 1598).",
          "Who eats the wealth of orphans unjustly eats fire (an-Nisāʾ 4:10).",
          "Who turns his back that day, except as a plan of war, comes back with Allah’s anger (al-Anfāl 8:16).",
          "Do not accuse a chaste woman; without four witnesses the accuser himself is punished (an-Nūr 24:4)."
        ],
        "ev": ["q:tw_furqan68"],
        "links": []
      },
      {
        "id": "major",
        "em": "⛔",
        "t": "Other major sins",
        "what": "There are more than seven.",
        "titles": [
          "Leaving the prayer", "Not paying zakāh", "Hurting your parents", "False witness",
          "A false oath", "Zinā", "Alcohol, drugs and gambling", "Stealing", "Cutting family ties",
          "Pride", "Cheating", "Oppression"
        ],
        "pts": [
          "Between a man and shirk and disbelief stands leaving the prayer (Muslim 82; at-Tirmidhī 2621 — ṣaḥīḥ).",
          "If someone does not pay his zakāh, his wealth becomes a snake around his neck (al-Bukhārī 1403).",
          "Hurting your parents is named beside shirk (al-Bukhārī 2654). Say not even “uff” to them (al-Isrāʾ 17:23).",
          "When the Prophet ﷺ named false witness, he sat up and kept repeating it (al-Bukhārī 2654).",
          "A false oath, sworn on purpose, is one of the biggest sins (al-Bukhārī 6675).",
          "Do not even go near zinā (al-Isrāʾ 17:32).",
          "Alcohol and gambling are filth from the work of Shayṭān (al-Māʾidah 5:90).",
          "A thief is not a believer while he steals (al-Bukhārī 2475).",
          "Who cuts the ties of kinship does not enter Paradise (al-Bukhārī 5984).",
          "No one enters Paradise with a mustard seed of pride in his heart (Muslim 91).",
          "“Who cheats is not of me” (Muslim 102).",
          "Oppression will be darkness on the Day of Resurrection (al-Bukhārī 2447)."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "tongue",
        "em": "👅",
        "t": "Sins of the tongue",
        "what": "Easy to say, heavy to carry.",
        "titles": ["Backbiting", "Carrying tales", "Insulting", "Calling someone a disbeliever"],
        "pts": [
          "Backbiting is to say of your brother what he would dislike, even if it is true (Muslim 2589). Like eating his flesh (al-Ḥujurāt 49:12).",
          "Who carries tales between people does not enter Paradise (Muslim 105).",
          "To insult a Muslim is wickedness (al-Bukhārī 48).",
          "If you call a Muslim a disbeliever and he is not one, it comes back on you (al-Bukhārī 6045)."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "small",
        "em": "🧹",
        "t": "Small sins, and what wipes them away",
        "what": "Do not think little of them.",
        "titles": [
          "They are not small", "Keep away from the major ones", "The five prayers",
          "From Friday to Friday", "Good after bad", "Hardship"
        ],
        "pts": [
          "Anas raḍiya llāhu ʿanhu: you do things thinner than a hair in your eyes; we counted them as things that destroy (al-Bukhārī 6492).",
          "If you keep away from the major sins, Allah wipes away the small ones (an-Nisāʾ 4:31).",
          "The five prayers are like a river at your door, five baths a day (al-Bukhārī 528).",
          "The five prayers, and one Friday to the next, wipe out what lies between, if you keep away from major sins (Muslim 233).",
          "A good deed wipes out a bad one (at-Tirmidhī 1987 — ḥasan; Hūd 11:114).",
          "Not even a thorn hurts a Muslim but Allah wipes out sins with it (al-Bukhārī 5641)."
        ],
        "ev": ["q:tw_hud114"],
        "links": []
      },
      {
        "id": "after",
        "em": "🌱",
        "t": "After repentance",
        "what": "How to stay on it.",
        "titles": [
          "Bad turns into good", "Change the place", "Keep away from the edge",
          "When you are alone", "Fear and hope"
        ],
        "pts": [
          "Allah changes bad deeds into good ones for who repents, believes and does good (al-Furqān 25:70).",
          "The man who killed was told: leave your land, go to people who worship Allah (al-Bukhārī 3470). Leave the friends, places and apps that pull you back.",
          "Who keeps away from doubtful things has kept his religion safe (al-Bukhārī 52).",
          "Allah gives shade on that Day to a man who was called to sin and said: I fear Allah (al-Bukhārī 660).",
          "A believer sees his sins like a mountain above him (al-Bukhārī 6308), and he never loses hope (az-Zumar 39:53)."
        ],
        "ev": [],
        "links": []
      }
    ]
  }
];
