/* THE SĪRAH GUIDE (owner, 2026-12-28): the life of the Prophet ﷺ in order. Same format and the same rules as guide-faith.js (test t147 checks every number and grading).
   What rests only on a weak chain or on the books of sīrah is not told here; the best known of it is named in the last chapter. Plan and sources: review/seerah-guide-plan.md */
const SEERAH=[
  {
    "id": "seerah",
    "em": "🌙",
    "t": "Life of the Prophet ﷺ",
    "s": "The Sīrah in order, from birth to passing",
    "at": "The Prophet ﷺ",
    "ev": ["“An excellent example”", "al-Aḥzāb 33:21"],
    "top": ["q:sr_example"],
    "intro": "Allah calls the Messenger ﷺ an excellent example for whoever hopes in Allah and the Last Day (al-Aḥzāb 33:21). This guide tells his life in order, only from the Qurʾān and authentic hadith. Each chapter opens with its story. The small numbers in it lead to the points below, where the sources stand.",
    "foot": "Written for this app from the Qurʾān and from hadith that are ṣaḥīḥ or ḥasan: al-Bukhārī, Muslim, the four Sunan, and other books such as the Musnad of Aḥmad and al-Adab al-Mufrad. Al-Albānī’s grading is followed; where none of his was found, the scholar who graded it is named. Where Zubair ʿAlī Zaʾī graded one differently, both are named. A hadith of the first six books opens in the app with its gradings; one from another book opens the page that shows its grading. Hadith are told in short, not word for word. The years of the battles come from the books of sīrah, not from a hadith. Many well-known stories are missing on purpose: see the last chapter.",
    "secs": [
      {
        "id": "early",
        "em": "🌱",
        "t": "His family and early life",
        "what": "From his birth in Makkah to the years before revelation.",
        "story": [
          "Long before the Prophet ﷺ was born, Ibrāhīm, peace be upon him, asked Allah to send the people of Makkah a messenger from among themselves, and ʿĪsā, peace be upon him, gave the good news of one whose name would be Aḥmad {{Foretold by ʿĪsā}}. From the children of Ismāʿīl Allah chose Kinānah, then Quraysh, then Banū Hāshim, and from Banū Hāshim He chose Muḥammad ﷺ {{A chosen family}}.",
          "His mother saw as if a light came out of her and lit up the palaces of Syria {{The light his mother saw}}. He was born on a Monday {{Born on a Monday}} in the Year of the Elephant, though nobody can say the date for certain {{The date of his birth}}. He grew up as an orphan, and Allah gave him shelter {{An orphan}}. One day, while he was playing with other boys, Jibrīl came, opened his chest, washed his heart with Zamzam water and put it back {{His heart was washed}}.",
          "He looked after sheep for the people of Makkah for a small wage, as every prophet had been a shepherd {{A shepherd}}. It is also told that he went to Syria with his uncle Abū Ṭālib, and that a monk there knew him by the seal of prophethood; scholars differ about this story {{The monk in Syria}}. With his uncles he saw clans of Quraysh make a pact to stand by each other, and he never wanted to break it {{A pact to help one another}}.",
          "When Quraysh rebuilt the Kaʿbah, he carried stones with them {{Carrying stones for the Kaʿbah}}. Then the clans quarrelled over who would put the Black Stone in its place, and agreed that the first man to come in would decide. In came the one they called “the trustworthy”. He laid the stone on a cloth, let a man of each clan lift it, and set it in place himself {{He settles the quarrel over the Black Stone}}. This was the man to whom, when he was forty, revelation came."
        ],
        "titles": [
          "A chosen family", "His names", "Foretold by ʿĪsā", "The light his mother saw",
          "Born on a Monday", "The date of his birth", "An orphan", "His heart was washed",
          "A shepherd", "The monk in Syria", "A pact to help one another",
          "Carrying stones for the Kaʿbah", "He settles the quarrel over the Black Stone"
        ],
        "pts": [
          "Allah chose Kinānah from the children of Ismāʿīl, Quraysh from Kinānah and Banū Hāshim from Quraysh, and He chose the Prophet ﷺ from Banū Hāshim (Muslim 2276).",
          "The Prophet ﷺ said that he has five names: Muḥammad, Aḥmad, al-Māḥī (by whom Allah wipes out disbelief), al-Ḥāshir (the first to be raised on the Last Day) and al-ʿĀqib, the last (al-Bukhārī 3532).",
          "ʿĪsā, peace be upon him, gave the good news of a messenger after him whose name is Aḥmad (aṣ-Ṣaff 61:6). Long before that, Ibrāhīm, peace be upon him, had asked Allah to send the people of Makkah a messenger from among themselves (al-Baqarah 2:129).",
          "The Prophet ﷺ said that his matter began with the duʿāʾ of Ibrāhīm and the good news of ʿĪsā, peace be upon them, and that his mother saw as if a light came out of her that lit up the palaces of Syria ([[Musnad Aḥmad 22315|https://surahquran.com/Hadith-66108.html]] — ṣaḥīḥ per al-Albānī).",
          "When the Prophet ﷺ was asked about fasting on Monday, he said that he was born on that day and that revelation came to him on it (Muslim 1162).",
          "The Prophet ﷺ was born in the Year of the Elephant, and Rabīʿ al-Awwal is the month most often named. Nobody can say the date for certain: scholars mention the 2nd, the 8th, the 10th and the 12th, among others ([[IslamQA 147601|https://islamqa.info/en/answers/147601]]).",
          "The Prophet ﷺ grew up as an orphan, and Allah gave him shelter, guided him and made him free of need (aḍ-Ḍuḥā 93:6–8).",
          "When the Prophet ﷺ was a boy playing with other boys, Jibrīl came, opened his chest, took out his heart, washed it with Zamzam water and put it back. Anas raḍiya llāhu ʿanhu said that he used to see the mark of it on his chest (Muslim 162).",
          "The Prophet ﷺ looked after sheep for the people of Makkah for a small wage. He said that every prophet Allah sent had been a shepherd (al-Bukhārī 2262).",
          "As a boy the Prophet ﷺ went to Syria with his uncle Abū Ṭālib. A monk, known as Baḥīrā, took his hand and said that Allah would send him as a mercy to the worlds. He knew him by the seal of prophethood below his shoulder blade, and urged Abū Ṭālib to take him home (at-Tirmidhī 3620 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī). Al-Albānī rejected only the mention of Bilāl raḍiya llāhu ʿanhu in it ([[Tohed|https://en.tohed.com/hadith/tirmidhi/3620]]). Adh-Dhahabī rejected the whole story ([[Dorar|https://dorar.net/h/vWVvETcK]]).",
          "As a boy the Prophet ﷺ was with his uncles at a pact between clans of Quraysh to stand by each other. He said later that he would not break it even for red camels, the most prized of their wealth ([[al-Adab al-Mufrad 567|https://en.tohed.com/hadith/sahih-al-adab-al-mufrad/441]] — ṣaḥīḥ per al-Albānī).",
          "When Quraysh rebuilt the Kaʿbah, the Prophet ﷺ carried stones with them. His uncle al-ʿAbbās raḍiya llāhu ʿanhu told him to put his waist-wrap on his shoulder under the stones. He did, and fell down unconscious. He was never seen uncovered after that (al-Bukhārī 364).",
          "The clans of Quraysh quarrelled over who would put the Black Stone in its place, and agreed that the first man to come in would decide. It was the Prophet ﷺ, whom they called “the trustworthy”. He laid the stone on a cloth, let a man of each clan lift a side, and then set it in place himself ([[al-Ḥākim 1704|https://dorar.net/h/3XfkJU5p]] — ṣaḥīḥ per al-Ḥākim). ʿAlī raḍiya llāhu ʿanhu told of it too ([[al-Bayhaqī, Dalāʾil 2/55|https://shamela.ws/book/47/5058]] — ḥasan per Shaykh Ḍiyāʾ ar-Raḥmān al-Aʿẓamī)."
        ],
        "ev": ["q:sr_orphan"],
        "links": []
      },
      {
        "id": "revelation",
        "em": "📖",
        "t": "The first revelation",
        "what": "How the Qurʾān began to come down.",
        "story": [
          "It began with dreams. Whatever the Prophet ﷺ saw in his sleep came true, as clear as the break of day {{Dreams that came true}}. He came to love being alone. He would stay in the cave of Ḥirāʾ for many nights and worship there, and then go home to Khadījah raḍiya llāhu ʿanhā for more food {{Alone in the cave of Ḥirāʾ}}.",
          "He was forty years old {{Forty years old}} when the angel came to him in the cave. “Read!”, the angel said. He answered that he could not read. Three times the angel pressed him hard, and then he recited the first āyāt of Sūrah al-ʿAlaq {{“Read!”}}. This was the beginning of the Qurʾān, which was sent down in the month of Ramaḍān {{When it began}}.",
          "He came home trembling and asked to be covered. Khadījah told him that Allah would never disgrace him: he kept family ties, helped the poor and the weak, and stood by those in trouble {{Khadījah’s words}}. She took him to her cousin Waraqah, an old blind man. Waraqah said that this was the angel Allah had sent to Mūsā, and that his people would drive him out {{Waraqah knew the signs}}.",
          "Then revelation stopped for a time. When it came again, he saw the same angel sitting between the sky and the earth, and the command came: arise and warn {{“Arise and warn”}}. Khadījah, whose words had been the first to comfort him, was later given greetings from her Lord and the good news of a house in Paradise {{Greetings for Khadījah}}. And he arose, and began to call people."
        ],
        "titles": [
          "Dreams that came true", "Alone in the cave of Ḥirāʾ", "Forty years old", "“Read!”",
          "Khadījah’s words", "Waraqah knew the signs", "“Arise and warn”", "When it began",
          "Greetings for Khadījah"
        ],
        "pts": [
          "Revelation to the Prophet ﷺ began with good dreams. Whatever he saw in his sleep came true, as clear as the break of day (al-Bukhārī 3).",
          "The Prophet ﷺ came to love being alone. He would stay in the cave of Ḥirāʾ and worship there for many nights, then go back to Khadījah raḍiya llāhu ʿanhā for more food (al-Bukhārī 3).",
          "The Prophet ﷺ was forty years old when revelation came to him (al-Bukhārī 3851).",
          "The angel came to the Prophet ﷺ in the cave and said “Read!”. He answered that he could not read. The angel pressed him hard three times, then recited the first āyāt of Sūrah al-ʿAlaq (al-Bukhārī 3; al-ʿAlaq 96:1–5).",
          "The Prophet ﷺ came home trembling and asked to be covered. Khadījah raḍiya llāhu ʿanhā told him that Allah would never disgrace him: he kept family ties, helped the poor and the weak, was generous to guests and stood by those in trouble (al-Bukhārī 3).",
          "Khadījah raḍiya llāhu ʿanhā took the Prophet ﷺ to her cousin Waraqah, an old blind man who had become a Christian. Waraqah said that this was the angel Allah had sent to Mūsā, and that his people would drive him out. Waraqah died soon after (al-Bukhārī 3).",
          "Revelation stopped for a time. Then the Prophet ﷺ saw the same angel sitting on a chair between the sky and the earth, and the first āyāt of al-Muddaththir came: arise and warn. After that revelation came often (al-Bukhārī 4; al-Muddaththir 74:1–5).",
          "The Qurʾān was sent down in the month of Ramaḍān (al-Baqarah 2:185), and the Prophet ﷺ said that it first came to him on a Monday (Muslim 1162).",
          "Jibrīl once told the Prophet ﷺ to give Khadījah raḍiya llāhu ʿanhā greetings from her Lord and from himself, and the good news of a house in Paradise with no noise and no tiredness in it (al-Bukhārī 3820)."
        ],
        "ev": ["q:sr_iqra"],
        "links": []
      },
      {
        "id": "call",
        "em": "📣",
        "t": "The call in Makkah",
        "what": "From a few believers to an open call.",
        "story": [
          "At first very few believed. ʿAmmār raḍiya llāhu ʿanhu remembered a time when only five slaves, two women and Abū Bakr raḍiya llāhu ʿanhu were with the Prophet ﷺ {{The first few}}. Some came to Makkah to find him. ʿAmr ibn ʿAbasah raḍiya llāhu ʿanhu asked what Allah had sent him with, and heard: to join family ties, to break the idols and to worship Allah alone {{What he was sent with}}. Abū Dharr raḍiya llāhu ʿanhu did not dare to ask for him openly, until ʿAlī raḍiya llāhu ʿanhu brought him {{Abū Dharr finds him}}.",
          "Then Allah told him to warn his nearest kin. He climbed aṣ-Ṣafā and called the clans of Quraysh. They said that they had only ever known him to tell the truth. But when he warned them of a severe punishment, his own uncle Abū Lahab cursed him {{“Warn your nearest kin”}}. Allah ordered him to proclaim the message openly and to turn away from those who worship others with Him {{Proclaim it openly}}.",
          "They wished that he would soften, so that they would soften too. The answer was clear: to you your religion, and to me mine {{No meeting halfway}}. They asked for a sign, and he showed them the moon split in two {{The moon was split}}. Those who still denied him did not stop at words, and the next chapter tells what he and his Companions had to bear."
        ],
        "titles": [
          "The first few", "What he was sent with", "Abū Dharr finds him",
          "“Warn your nearest kin”", "Proclaim it openly", "No meeting halfway",
          "The moon was split"
        ],
        "pts": [
          "The Muslims were very few at first. ʿAmmār raḍiya llāhu ʿanhu saw the Prophet ﷺ at a time when only five slaves, two women and Abū Bakr raḍiya llāhu ʿanhu were with him (al-Bukhārī 3660).",
          "ʿAmr ibn ʿAbasah raḍiya llāhu ʿanhu came to Makkah and asked the Prophet ﷺ what Allah had sent him with. He said: to join family ties, to break the idols, and that Allah alone be worshipped, with nothing beside Him (Muslim 832).",
          "Abū Dharr raḍiya llāhu ʿanhu came to Makkah looking for the Prophet ﷺ and did not dare to ask openly. ʿAlī raḍiya llāhu ʿanhu brought him to the Prophet ﷺ, and he became Muslim. He then called out the shahādah at the Kaʿbah, and the people beat him until al-ʿAbbās raḍiya llāhu ʿanhu saved him (al-Bukhārī 3861).",
          "When Allah told the Prophet ﷺ to warn his nearest kin (ash-Shuʿarāʾ 26:214), he climbed aṣ-Ṣafā and called the clans of Quraysh. They said that they had only ever known him to tell the truth. He warned them of a severe punishment, and his uncle Abū Lahab cursed him. Then Sūrah al-Masad came down (al-Bukhārī 4770).",
          "Allah ordered the Prophet ﷺ to proclaim what he was commanded, and to turn away from those who worship others with Allah (al-Ḥijr 15:94).",
          "Those who denied the Prophet ﷺ wished that he would soften, so that they would soften too (al-Qalam 68:9). The answer in the Qurʾān is clear: to you your religion, and to me mine (al-Kāfirūn 109:1–6).",
          "The people of Makkah asked the Prophet ﷺ for a sign, and he showed them the moon split in two (al-Bukhārī 3637; al-Qamar 54:1)."
        ],
        "ev": ["q:sr_warn"],
        "links": []
      },
      {
        "id": "harm",
        "em": "🛡️",
        "t": "Patience under harm",
        "what": "What the Prophet ﷺ and the first Muslims went through.",
        "story": [
          "The Prophet ﷺ was not left in peace even in prayer. While he was in sujūd at the Kaʿbah, a man of Quraysh put the insides of a slaughtered camel on his back, and he stayed down until his daughter Fāṭimah raḍiya llāhu ʿanhā came and took it off {{Filth on his back in prayer}}. Another time a man twisted a cloth around his neck and choked him, until Abū Bakr raḍiya llāhu ʿanhu pushed the man away: would you kill someone because he says “My Lord is Allah”? {{Abū Bakr stands up for him}} Abū Jahl swore to step on his neck, but turned back in fear from a ditch of fire that he saw between them {{Abū Jahl’s threat}}.",
          "Those who had no clan to protect them were tortured in the burning sun: ʿAmmār, his mother Sumayyah, Ṣuhayb and Bilāl raḍiya llāhu ʿanhum. Bilāl was led through the streets of Makkah, and he kept saying “Aḥad, Aḥad”: Allah is One {{“Aḥad, Aḥad”}}. Khabbāb raḍiya llāhu ʿanhu asked the Prophet ﷺ to pray for help. He told him about believers before them who were sawn in two and did not leave their religion. Allah would complete this matter, “but you are in a hurry” {{“But you are in a hurry”}}.",
          "He asked Allah to strengthen Islam with the one He loved more, Abū Jahl or ʿUmar raḍiya llāhu ʿanhu, and it was ʿUmar. From then on, said Ibn Masʿūd raḍiya llāhu ʿanhu, they were strong {{ʿUmar becomes Muslim}}. Some of the Muslims left Makkah to look for a safe land."
        ],
        "titles": [
          "Filth on his back in prayer", "Abū Bakr stands up for him", "Abū Jahl’s threat",
          "“Aḥad, Aḥad”", "“But you are in a hurry”", "ʿUmar becomes Muslim"
        ],
        "pts": [
          "While the Prophet ﷺ was in sujūd at the Kaʿbah, a man of Quraysh put the insides of a slaughtered camel on his back while the others laughed. He stayed in sujūd until his daughter Fāṭimah raḍiya llāhu ʿanhā came and took it off (al-Bukhārī 240).",
          "ʿUqbah ibn Abī Muʿayṭ twisted a cloth around the neck of the Prophet ﷺ while he prayed, and choked him hard. Abū Bakr raḍiya llāhu ʿanhu pushed him away and said: would you kill a man because he says “My Lord is Allah”? (al-Bukhārī 3856)",
          "Abū Jahl swore to step on the neck of the Prophet ﷺ while he prayed. When he came near, he turned back in fear: he had seen a ditch of fire between them. The Prophet ﷺ said that the angels would have torn him to pieces if he had come closer (Muslim 2797).",
          "Those with no clan to protect them were tortured in the burning sun, among them ʿAmmār, his mother Sumayyah, Ṣuhayb and Bilāl raḍiya llāhu ʿanhum. Bilāl was handed to children who led him through the streets of Makkah, and he kept saying “Aḥad, Aḥad”: Allah is One (Ibn Mājah 150 — ḥasan).",
          "Khabbāb raḍiya llāhu ʿanhu asked the Prophet ﷺ to pray for help. He said that believers before them had been sawn in two and did not leave their religion. Allah would complete this matter, until a rider could go from Ṣanʿāʾ to Ḥaḍramawt fearing only Allah: “but you are in a hurry” (al-Bukhārī 3612).",
          "The Prophet ﷺ asked Allah to strengthen Islam with the one He loved more of two men, Abū Jahl or ʿUmar raḍiya llāhu ʿanhu, and it was ʿUmar (at-Tirmidhī 3681 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī). Ibn Masʿūd raḍiya llāhu ʿanhu said: we have been strong since ʿUmar became Muslim (al-Bukhārī 3684)."
        ],
        "ev": ["q:sr_enough"],
        "links": []
      },
      {
        "id": "losses",
        "em": "🕊️",
        "t": "Abyssinia, the boycott and the losses",
        "what": "The hardest years in Makkah.",
        "story": [
          "Some of the Muslims left their homes for Abyssinia {{A safe land}}. Quraysh sent two men after them with gifts for its king, the Najāshī. Then Jaʿfar raḍiya llāhu ʿanhu told the king how they had lived in ignorance and what the Prophet ﷺ had taught them, and recited from Sūrah Maryam. The Najāshī wept, sent the gifts back and let them stay {{Jaʿfar speaks before the king}}. He died as a Muslim, and the Prophet ﷺ prayed the funeral prayer for him {{The king who believed}}.",
          "In Makkah the Prophet ﷺ once recited Sūrah an-Najm and went down in sujūd, and even the idol worshippers went down with him {{The whole gathering bowed down}}. But Quraysh and Kinānah swore a pact against his clan: no marriage and no trade with them until they handed him over {{Shut out by a pact}}.",
          "Then came two losses. Abū Ṭālib, the uncle who had protected him, died on the religion of his fathers, though the Prophet ﷺ begged him to say “lā ilāha illā Allāh” {{Abū Ṭālib dies}}. And Khadījah raḍiya llāhu ʿanhā died, three years before the Hijrah {{Khadījah dies}}.",
          "He went on calling people. His hardest day, he said later, was when he offered Islam to Ibn ʿAbd Yālayl and was turned away. The angel of the mountains offered to crush the people of Makkah, and he said no: he hoped that their children would worship Allah alone {{His hardest day}}. Once a group of jinn heard him recite in Fajr, and believed {{Jinn listen to the Qurʾān}}. And one night Allah took him on a journey like no other."
        ],
        "titles": [
          "A safe land", "Jaʿfar speaks before the king", "The king who believed",
          "The whole gathering bowed down", "Shut out by a pact", "Abū Ṭālib dies",
          "Khadījah dies", "His hardest day", "Jinn listen to the Qurʾān"
        ],
        "pts": [
          "Some of the Muslims left their homes for Abyssinia. Jaʿfar ibn Abī Ṭālib raḍiya llāhu ʿanhu was living there under the Najāshī, its king, when the ship of Abū Mūsā raḍiya llāhu ʿanhu was carried to that coast (al-Bukhārī 3876).",
          "Quraysh sent two men with gifts to the Najāshī and asked him to hand the Muslims over. Jaʿfar raḍiya llāhu ʿanhu told him how they had lived in ignorance and what the Prophet ﷺ had taught them, and recited from Sūrah Maryam. The Najāshī wept, sent the gifts back and let them stay in safety ([[Musnad Aḥmad 1740|https://dorar.net/hadith/sharh/209427]] — ḥasan per Shaykh Muqbil al-Wādiʿī).",
          "The Najāshī died as a Muslim. On the day he died the Prophet ﷺ told his Companions, lined them up and prayed the funeral prayer for him (al-Bukhārī 1245, 3877).",
          "The Prophet ﷺ recited Sūrah an-Najm and went down in sujūd, and the Muslims and the idol worshippers there went down with him (al-Bukhārī 4862), all but one man (al-Bukhārī 4863). The story that he praised their idols first is false: see “Stories left out”.",
          "Quraysh and Kinānah swore a pact against Banū Hāshim and Banū l-Muṭṭalib: no marriage and no trade with them until they handed over the Prophet ﷺ (al-Bukhārī 1590).",
          "Abū Ṭālib had protected his nephew. The Prophet ﷺ begged him on his deathbed to say “lā ilāha illā Allāh”, but he died on the religion of his fathers (al-Bukhārī 3884). Guidance is in Allah’s hand alone (al-Qaṣaṣ 28:56).",
          "Khadījah raḍiya llāhu ʿanhā died three years before the Hijrah of the Prophet ﷺ to Madīnah (al-Bukhārī 3896).",
          "The Prophet ﷺ told ʿĀʾishah raḍiya llāhu ʿanhā that his hardest day was when he offered Islam to Ibn ʿAbd Yālayl and was turned away. The angel of the mountains offered to crush the people of Makkah. He said no: he hoped that their children would worship Allah alone (al-Bukhārī 3231).",
          "Once, while the Prophet ﷺ was leading his Companions in Fajr on the way to the market of ʿUkāẓ, a group of jinn heard the Qurʾān and believed. Allah told him of it in Sūrah al-Jinn (al-Bukhārī 773; al-Jinn 72:1–2)."
        ],
        "ev": ["q:sr_guide"],
        "links": []
      },
      {
        "id": "isra",
        "em": "🌌",
        "t": "The Night Journey",
        "what": "Al-Isrāʾ to Jerusalem and al-Miʿrāj to the heavens.",
        "story": [
          "One night Allah took His servant from al-Masjid al-Ḥarām in Makkah to al-Masjid al-Aqṣā in Jerusalem, to show him some of His signs {{From Makkah to Jerusalem}}. The Prophet ﷺ rode al-Burāq, an animal whose step reached as far as it could see. In Jerusalem he prayed {{Al-Burāq}}, and when the time of prayer came, he led the prophets {{He led the prophets in prayer}}.",
          "Then he was taken up through the seven heavens, and in each of them prophets greeted him, from Ādam in the first to Ibrāhīm in the seventh {{Through the seven heavens}}. Allah made fifty prayers a day a duty. Mūsā told him to go back and ask for less, again and again, until there were five, with the reward of fifty {{Fifty prayers became five}}. He did not see his Lord: “Light, how could I see Him?”, he said {{Did he see his Lord?}}.",
          "Quraysh called it a lie. So he stood beside the Kaʿbah, Allah showed him Jerusalem, and he described it to them while he looked at it {{Quraysh did not believe it}}. Nobody knows for certain which night it was {{Which night it was}}. Quraysh still stood in his way, and he looked for other people who would take him in."
        ],
        "titles": [
          "From Makkah to Jerusalem", "Al-Burāq", "He led the prophets in prayer",
          "Through the seven heavens", "Fifty prayers became five", "Did he see his Lord?",
          "Quraysh did not believe it", "Which night it was"
        ],
        "pts": [
          "Allah took His servant by night from al-Masjid al-Ḥarām to al-Masjid al-Aqṣā, to show him some of His signs (al-Isrāʾ 17:1).",
          "The Prophet ﷺ rode al-Burāq, a white animal larger than a donkey and smaller than a mule, whose step reached as far as it could see. In Jerusalem he prayed two rakʿahs. Jibrīl offered him wine and milk, and he chose the milk (Muslim 162).",
          "The Prophet ﷺ saw Mūsā, ʿĪsā and Ibrāhīm standing in prayer. When the time of prayer came, he led them (Muslim 172).",
          "The Prophet ﷺ was taken up and greeted by Ādam in the first heaven, ʿĪsā and Yaḥyā in the second, Yūsuf in the third, Idrīs in the fourth, Hārūn in the fifth, Mūsā in the sixth and Ibrāhīm in the seventh (al-Bukhārī 3207).",
          "Allah made fifty prayers a day a duty. Mūsā told the Prophet ﷺ to go back and ask for less, again and again, until there were five, with the reward of fifty (al-Bukhārī 349).",
          "Abū Dharr raḍiya llāhu ʿanhu asked the Prophet ﷺ whether he had seen his Lord. He said: “Light, how could I see Him?” (Muslim 178). ʿĀʾishah raḍiya llāhu ʿanhā also said that he did not see his Lord (Muslim 177).",
          "Quraysh called it a lie. The Prophet ﷺ stood in al-Ḥijr beside the Kaʿbah, Allah showed him Jerusalem, and he described it to them while he looked at it (al-Bukhārī 3886).",
          "The night and even the month are not known. Reports name Rabīʿ al-Awwal, Rajab, Shawwāl and Dhū l-Qaʿdah, and nothing proves the 27th of Rajab ([[Shaykh Muḥammad Munīr Qamar|https://en.tohed.com/is-the-27th-of-rajab-really-laylat-al-miraj-a-scholarly-review/]])."
        ],
        "ev": ["q:sr_isra"],
        "links": []
      },
      {
        "id": "aqabah",
        "em": "🤝",
        "t": "The pledges of al-ʿAqabah",
        "what": "How Islam reached the people of Madīnah.",
        "story": [
          "When people gathered for Ḥajj, the Prophet ﷺ went to them and asked for a man who would take him to his people, because Quraysh had stopped him from conveying the words of his Lord {{Looking for a people to protect him}}. The answer came from Madīnah. Its two tribes, the Aws and the Khazraj, had fought the battle of Buʿāth, and their leaders were killed or wounded. ʿĀʾishah raḍiya llāhu ʿanhā said that Allah had prepared them for Islam in this way {{A city worn out by war}}.",
          "Men of Madīnah pledged to him to worship nothing with Allah, not to steal, not to commit zinā and not to kill their children {{What they pledged}}. Then came the night of al-ʿAqabah. Kaʿb ibn Mālik raḍiya llāhu ʿanhu was there, and he would not have traded that night even for Badr {{The night of al-ʿAqabah}}. Jābir raḍiya llāhu ʿanhu told what they promised: to obey in good times and bad, and to protect the Prophet ﷺ as they protect themselves, their wives and their children. For that they would have Paradise {{“Protect me as you protect your own”}}.",
          "Muṣʿab ibn ʿUmayr and Ibn Umm Maktūm raḍiya llāhu ʿanhumā were the first to come to Madīnah, and they taught its people the Qurʾān {{The first teachers}}. Now there was a city that had promised to protect him, and only the journey was left."
        ],
        "titles": [
          "Looking for a people to protect him", "A city worn out by war", "What they pledged",
          "The night of al-ʿAqabah", "“Protect me as you protect your own”", "The first teachers"
        ],
        "pts": [
          "The Prophet ﷺ went to the people gathered for Ḥajj and asked: is there a man who will take me to his people? Quraysh have stopped me from conveying the words of my Lord (Abū Dāwūd 4734 — ṣaḥīḥ).",
          "The Aws and Khazraj of Madīnah had fought the battle of Buʿāth, and their leaders were killed or wounded. ʿĀʾishah raḍiya llāhu ʿanhā said that Allah brought that day before His Messenger ﷺ came, so that they would enter Islam (al-Bukhārī 3777).",
          "Men of Madīnah pledged to the Prophet ﷺ: to worship nothing with Allah, not to steal, not to commit zinā, not to kill their children, not to slander, and not to disobey him in what is right (al-Bukhārī 18).",
          "Kaʿb ibn Mālik raḍiya llāhu ʿanhu was with the Prophet ﷺ on the night of al-ʿAqabah, when they gave their pledge for Islam. He said that he would not trade that night for Badr, though people speak more of Badr (al-Bukhārī 3889).",
          "Jābir raḍiya llāhu ʿanhu told what they pledged to the Prophet ﷺ: to obey in good times and bad, to spend, to call to what is right, to fear nobody’s blame for Allah’s sake, and to protect him as they protect themselves, their wives and their children. For that they would have Paradise ([[Musnad Aḥmad 14456|https://dorar.net/h/fKWxZFdi]] — ṣaḥīḥ per al-Albānī).",
          "The first to come to Madīnah were Muṣʿab ibn ʿUmayr and Ibn Umm Maktūm raḍiya llāhu ʿanhumā, who taught the people the Qurʾān. Bilāl, Saʿd, ʿAmmār and ʿUmar raḍiya llāhu ʿanhum came after them, and then the Prophet ﷺ himself (al-Bukhārī 3925)."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "hijrah",
        "em": "🐫",
        "t": "The Hijrah",
        "what": "The journey from Makkah to Madīnah.",
        "story": [
          "In a dream the Prophet ﷺ was shown a land of date palms between two stony tracts, and the Muslims began to leave for Madīnah {{A land of date palms}}. The disbelievers planned to hold him, to kill him or to drive him out, and Allah planned too {{The plot against him}}. Abū Bakr raḍiya llāhu ʿanhu wanted to leave as well, but was told to wait. For four months he fed two camels, until one day at noon the Prophet ﷺ came and told him that they would go together {{Abū Bakr waits for him}}.",
          "His daughter Asmāʾ raḍiya llāhu ʿanhā tore a piece from her belt to tie their food bag {{Asmāʾ and her belt}}. They hid in a cave of Mount Thawr for three nights. ʿAbdullāh raḍiya llāhu ʿanhu, his son, brought them news every evening, and ʿĀmir ibn Fuhayrah raḍiya llāhu ʿanhu brought them milk {{Three nights in the cave}}. One look down, and the searchers would have seen them. “What do you think of two when Allah is the third of them?”, the Prophet ﷺ said {{“Allah is the third of them”}}.",
          "He loved Makkah, and told the city that he would not have left it if he had not been driven out {{His love for Makkah}}. Quraysh offered a reward for the two of them, dead or alive. Surāqah raḍiya llāhu ʿanhu rode after them, but his horse’s legs sank into the ground, and in the end he told others to stop looking {{Surāqah gives chase}}.",
          "In Madīnah the Muslims went out every morning to wait for him. He came on a Monday in Rabīʿ al-Awwal {{He arrives}}. He had called people in Makkah for thirteen years, and he would live ten more in Madīnah. The Companions counted their years from his arrival {{The years are counted from here}}."
        ],
        "titles": [
          "A land of date palms", "The plot against him", "Abū Bakr waits for him",
          "Asmāʾ and her belt", "Three nights in the cave", "“Allah is the third of them”",
          "His love for Makkah", "Surāqah gives chase", "He arrives",
          "The years are counted from here"
        ],
        "pts": [
          "The Prophet ﷺ was shown the place of his Hijrah in a dream: a land of date palms between two stony tracts. The Muslims began to leave for Madīnah (al-Bukhārī 3905).",
          "The disbelievers planned to hold the Prophet ﷺ, to kill him or to drive him out. They planned, and Allah planned, and Allah is the best of planners (al-Anfāl 8:30).",
          "Abū Bakr raḍiya llāhu ʿanhu wanted to leave, but the Prophet ﷺ told him to wait, as he hoped to be given leave himself. Abū Bakr fed two camels for four months. One day at noon the Prophet ﷺ came and told him that they would go together (al-Bukhārī 3905).",
          "Asmāʾ, the daughter of Abū Bakr raḍiya llāhu ʿanhumā, tore a piece from her belt to tie the food bag for the Prophet ﷺ and her father. So she was called “she of the two belts” (al-Bukhārī 3905).",
          "The Prophet ﷺ and Abū Bakr raḍiya llāhu ʿanhu hid in a cave of Mount Thawr for three nights. ʿAbdullāh, Abū Bakr’s son, and ʿĀmir ibn Fuhayrah raḍiya llāhu ʿanhumā helped them: ʿAbdullāh brought the news of Quraysh every evening, and ʿĀmir brought them milk from his sheep (al-Bukhārī 3905).",
          "In the cave Abū Bakr raḍiya llāhu ʿanhu said that they would be seen if one of the searchers looked down at his feet. The Prophet ﷺ answered: what do you think of two when Allah is the third of them? (al-Bukhārī 3653; at-Tawbah 9:40)",
          "The Prophet ﷺ said to Makkah: you are the best of Allah’s earth and the dearest of it to Allah, and I would not have left you if I had not been driven out (at-Tirmidhī 3925 — ṣaḥīḥ).",
          "Quraysh offered a reward for the Prophet ﷺ and Abū Bakr raḍiya llāhu ʿanhu, dead or alive. Surāqah raḍiya llāhu ʿanhu rode after them, but his horse’s legs sank into the ground. He asked them for safety, was given it in writing, and told others to stop looking (al-Bukhārī 3906).",
          "The Muslims of Madīnah went out every morning to wait for the Prophet ﷺ. He came on a Monday in Rabīʿ al-Awwal and stopped first with Banū ʿAmr ibn ʿAwf (al-Bukhārī 3906).",
          "The Prophet ﷺ had spent thirteen years in Makkah after revelation came, and he lived ten more in Madīnah (al-Bukhārī 3851). The Companions counted the years from his arrival in Madīnah (al-Bukhārī 3934)."
        ],
        "ev": ["q:sr_cave"],
        "links": []
      },
      {
        "id": "madinah",
        "em": "🕌",
        "t": "A new life in Madīnah",
        "what": "The masjid, the brotherhood, the adhān and the qiblah.",
        "story": [
          "Al-Barāʾ raḍiya llāhu ʿanhu never saw the people of Madīnah as happy with anything as they were with the coming of the Prophet ﷺ {{The city was full of joy}}. He stayed fourteen nights in the upper part of the city and founded a masjid there {{First days in Qubāʾ}}. “Spread the salām, feed people, and pray while people sleep”, he told them {{His first words}}. Then he lived in the house of Abū Ayyūb raḍiya llāhu ʿanhu, who could not bear to walk above his head {{A guest of Abū Ayyūb}}.",
          "His masjid was built where his camel knelt down. He paid the two orphans who owned the land, and carried bricks with his Companions {{Building the masjid}}. ʿAbdullāh ibn Salām raḍiya llāhu ʿanhu, the best of the Jews in their own words, asked him three things that only a prophet could know, and believed {{A scholar of the Jews believes}}.",
          "He made the people of Makkah and Madīnah brothers, two by two. Saʿd ibn ar-Rabīʿ raḍiya llāhu ʿanhu offered his new brother half of his wealth, and ʿAbd ar-Raḥmān ibn ʿAwf raḍiya llāhu ʿanhu asked only for the way to the market {{Brothers}}. ʿAbdullāh ibn Zayd raḍiya llāhu ʿanhu was taught the words of the adhān in a dream, and Bilāl raḍiya llāhu ʿanhu called them out {{The adhān}}. After sixteen or seventeen months Allah turned the Muslims in prayer from Jerusalem to the Kaʿbah {{The qiblah changes}}. The Muslims had a city, a masjid and a qiblah. But the fighting with Quraysh was still to come."
        ],
        "titles": [
          "The city was full of joy", "First days in Qubāʾ", "His first words",
          "A guest of Abū Ayyūb", "Building the masjid", "A scholar of the Jews believes",
          "Brothers", "The adhān", "The qiblah changes"
        ],
        "pts": [
          "Al-Barāʾ raḍiya llāhu ʿanhu said that he never saw the people of Madīnah as happy with anything as they were with the coming of the Prophet ﷺ (al-Bukhārī 3925). Anas raḍiya llāhu ʿanhu said that everything in the city was lit up on that day (at-Tirmidhī 3618 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī).",
          "The Prophet ﷺ stayed fourteen nights with Banū ʿAmr ibn ʿAwf in the upper part of Madīnah (al-Bukhārī 3932). There he founded the masjid that was built on taqwā (al-Bukhārī 3906).",
          "The first words ʿAbdullāh ibn Salām raḍiya llāhu ʿanhu heard from the Prophet ﷺ were: spread the salām, feed people, and pray while people sleep, and you will enter Paradise in peace (at-Tirmidhī 2485 — ṣaḥīḥ).",
          "The Prophet ﷺ lived in the house of Abū Ayyūb raḍiya llāhu ʿanhu, on the lower floor. Abū Ayyūb could not bear to walk above his head, so the Prophet ﷺ moved to the upper floor (Muslim 2053).",
          "The masjid was built where the camel of the Prophet ﷺ knelt down, on land of two orphans. They wanted to give it, but he would only take it for a price. He carried bricks with his Companions (al-Bukhārī 3906).",
          "ʿAbdullāh ibn Salām raḍiya llāhu ʿanhu asked the Prophet ﷺ three things that only a prophet could know, and became Muslim when he heard the answers. His people called him the best of them, until he told them that he believed (al-Bukhārī 3329).",
          "The Prophet ﷺ made the people of Makkah and Madīnah brothers, two by two. Saʿd ibn ar-Rabīʿ raḍiya llāhu ʿanhu offered ʿAbd ar-Raḥmān ibn ʿAwf raḍiya llāhu ʿanhu half of his wealth. ʿAbd ar-Raḥmān thanked him and asked only for the way to the market (al-Bukhārī 3781). Allah praised the people of Madīnah for this love (al-Ḥashr 59:9).",
          "ʿAbdullāh ibn Zayd raḍiya llāhu ʿanhu was taught the words of the adhān in a dream. The Prophet ﷺ said that it was a true dream, and told him to teach them to Bilāl raḍiya llāhu ʿanhu, whose voice was stronger (Abū Dāwūd 499 — ḥasan).",
          "The Prophet ﷺ prayed towards Jerusalem for sixteen or seventeen months in Madīnah and wished for the Kaʿbah (al-Bukhārī 40). Then Allah turned him towards al-Masjid al-Ḥarām (al-Baqarah 2:144)."
        ],
        "ev": ["q:sr_ansar"],
        "links": []
      },
      {
        "id": "battles",
        "em": "⚔️",
        "t": "The battles: why and how",
        "what": "What to know before the chapters on each battle.",
        "story": [
          "In Makkah some Companions had asked for leave to fight, and the Prophet ﷺ told them that he had been ordered to forgive {{Told to hold back in Makkah}}. In Madīnah that changed. Those who were being fought were given leave to fight back, because they had been driven from their homes only for saying “Our Lord is Allah” {{Leave to fight back}}.",
          "It was leave with limits. The Muslims were to fight those who fought them, and not to go beyond that {{Not beyond the limits}}. Women and children were not to be killed {{Women and children}}. Nobody should wish for a battle, but when it came they had to be patient {{Do not wish for it}}. And only the one who fights so that Allah’s word is the highest is on His path {{Only for Allah’s word}}.",
          "The Prophet ﷺ went out on nineteen campaigns and fought in eight of them {{How many there were}}. The great ones began with Badr, in the 2nd year after the Hijrah, and ended with Tabūk in the 9th {{In which year}}. Each has its own chapter {{Find a battle}}, and the first of them started with a caravan."
        ],
        "titles": [
          "Told to hold back in Makkah", "Leave to fight back", "Not beyond the limits",
          "Women and children", "Do not wish for it", "Only for Allah’s word",
          "How many there were", "In which year", "Find a battle"
        ],
        "pts": [
          "In Makkah some Companions asked the Prophet ﷺ for leave to fight. He said that he had been ordered to forgive, and that they should not fight (an-Nasāʾī 3086 — ṣaḥīḥ; an-Nisāʾ 4:77).",
          "Those who were being fought were given leave to fight back, because they had been wronged and driven from their homes only for saying “Our Lord is Allah” (al-Ḥajj 22:39–40).",
          "Allah told the Muslims to fight those who fight them and not to go beyond the limits, because He does not love those who do (al-Baqarah 2:190).",
          "A woman was found killed in one of the battles, and the Prophet ﷺ forbade the killing of women and children (al-Bukhārī 3015).",
          "The Prophet ﷺ said: do not wish to meet the enemy, and ask Allah for safety; but when you meet them, be patient (al-Bukhārī 2966).",
          "A man may fight for spoils, for fame or to be seen. The Prophet ﷺ said that only the one who fights so that Allah’s word is the highest is on Allah’s path (al-Bukhārī 2810).",
          "Zayd ibn Arqam raḍiya llāhu ʿanhu said that the Prophet ﷺ went out on nineteen campaigns (al-Bukhārī 3949). Buraydah raḍiya llāhu ʿanhu said the same, and that he fought in eight of them (Muslim 1814).",
          "Badr was in the 2nd year after the Hijrah, Uḥud in the 3rd, Banū n-Naḍīr in the 4th, the Trench and Banū l-Muṣṭaliq in the 5th, al-Ḥudaybiyah in the 6th, Khaybar in the 7th, Ḥunayn and aṭ-Ṭāʾif in the 8th and Tabūk in the 9th ([[IslamQA 11575|https://islamqa.info/en/answers/11575]]). These dates come from the books of sīrah, and for some battles they differ.",
          "Each has its own chapter: [[Badr|seerah/badr]], [[Uḥud|seerah/uhud]], [[Banū n-Naḍīr|seerah/betrayed]], [[the Trench|seerah/trench]], [[Banū Qurayẓah|seerah/qurayzah]], [[Banū l-Muṣṭaliq|seerah/mustaliq]], [[Khaybar|seerah/khaybar]], [[Muʾtah|seerah/mutah]], [[Makkah|seerah/makkah]], [[Ḥunayn and aṭ-Ṭāʾif|seerah/hunayn]] and [[Tabūk|seerah/tabuk]]."
        ],
        "ev": ["q:sr_leave"],
        "links": []
      },
      {
        "id": "badr",
        "em": "🌟",
        "t": "Badr",
        "what": "The first great battle, won by a small army.",
        "story": [
          "The Prophet ﷺ had not set out for a battle. He had gone out for a caravan of Quraysh {{Why: a caravan of Quraysh}}. But in Makkah Abū Jahl called the men out to protect it, and pressed even those who did not want to go {{Abū Jahl calls Makkah out}}. So a little more than three hundred Muslims came to face about a thousand men {{How many they were}}. Three of them had to share one camel, and the Prophet ﷺ wanted his turn to walk like the others {{Three men to a camel}}.",
          "He asked his Companions what they thought. Al-Miqdād raḍiya llāhu ʿanhu said that they would fight on his right and on his left, in front of him and behind him {{“We will not say what Mūsā’s people said”}}. Saʿd ibn ʿUbādah raḍiya llāhu ʿanhu said that they would ride into the sea if he ordered it {{“Into the sea, if you order us”}}. Then he put his hand on the ground, here and there, and showed where the men of Quraysh would fall {{He showed where they would fall}}. Allah sent the believers sleep to calm them, and rain {{Sleep and rain}}.",
          "Three men of each side faced each other {{Three against three}}. The Prophet ﷺ raised his hands and begged Allah for what He had promised, until his cloak fell from his shoulders and Abū Bakr raḍiya llāhu ʿanhu put it back {{The duʿāʾ of the Prophet ﷺ}}. Jibrīl came, armed for battle {{Angels came down}}. ʿUmayr ibn al-Ḥumām raḍiya llāhu ʿanhu threw away the dates he was eating, because finishing them would take too long, and fought until he was killed {{ʿUmayr throws his dates away}}. Two young men of Madīnah found Abū Jahl and struck him down {{Two young men and Abū Jahl}}.",
          "When it was over, seventy men of Quraysh were dead and seventy were captives {{How it ended}}. The Prophet ﷺ stood at the well where their chiefs lay, and asked them if they had found the promise of their Lord to be true {{He spoke to the dead of Quraysh}}. The captives were let go for a ransom, and Allah corrected that choice {{The captives}}. ʿUthmān raḍiya llāhu ʿanhu, who had stayed with his sick wife, was given the reward of a man who had fought there {{ʿUthmān stayed behind}}.",
          "The Qurʾān told the believers that it was not they who had killed the enemy, but Allah {{What the Qurʾān says of it}}. Quraysh had lost seventy men on that day, and they wanted a day of their own."
        ],
        "titles": [
          "Why: a caravan of Quraysh", "Abū Jahl calls Makkah out", "How many they were",
          "Three men to a camel", "“We will not say what Mūsā’s people said”",
          "“Into the sea, if you order us”", "He showed where they would fall", "Sleep and rain",
          "Three against three", "The duʿāʾ of the Prophet ﷺ", "Angels came down",
          "ʿUmayr throws his dates away", "Two young men and Abū Jahl", "How it ended",
          "He spoke to the dead of Quraysh", "The captives", "ʿUthmān stayed behind",
          "What the Qurʾān says of it"
        ],
        "pts": [
          "The Prophet ﷺ had gone out for a caravan of Quraysh, and Allah brought the two sides together without an appointment. So nobody who missed Badr was blamed (al-Bukhārī 3951).",
          "Abū Jahl told the men of Makkah to go out and protect their caravan. Umayyah ibn Khalaf did not want to go, as he had heard that the Prophet ﷺ had said he would be killed. Abū Jahl kept pressing him until he went, and he was killed at Badr (al-Bukhārī 3950).",
          "ʿUmar raḍiya llāhu ʿanhu counted three hundred and nineteen Muslims and a thousand enemies (Muslim 1763). Al-Barāʾ raḍiya llāhu ʿanhu said that they were a little more than three hundred and ten, as many as those who crossed the river with Ṭālūt (al-Bukhārī 3958).",
          "On the way to Badr three men shared one camel. ʿAlī and Abū Lubābah raḍiya llāhu ʿanhumā shared one with the Prophet ﷺ and offered to walk in his place. He said that they were not stronger than he was, and that he needed the reward as much as they did ([[Musnad Aḥmad 3901|https://dorar.net/h/22geahE3]] — ḥasan per al-Albānī).",
          "Al-Miqdād raḍiya llāhu ʿanhu told the Prophet ﷺ: we will not say as the people of Mūsā said, “Go, you and your Lord, and fight”. We will fight on your right, on your left, in front of you and behind you. The face of the Prophet ﷺ lit up with joy (al-Bukhārī 3952).",
          "The Prophet ﷺ asked his Companions what they thought. Saʿd ibn ʿUbādah raḍiya llāhu ʿanhu answered for the people of Madīnah: if you ordered us to ride our horses into the sea, we would do it (Muslim 1779).",
          "Before the battle the Prophet ﷺ put his hand on the ground here and there, and named who would fall in each place. Not one of them fell anywhere else (Muslim 1779).",
          "Allah sent the believers sleep to calm them, and rain to clean them and make their feet firm (al-Anfāl 8:11).",
          "ʿAlī, Ḥamzah and ʿUbaydah ibn al-Ḥārith raḍiya llāhu ʿanhum faced three men of Quraysh: Shaybah, ʿUtbah and al-Walīd. The āyah about two sides who dispute over their Lord came down about these six (al-Bukhārī 3966; al-Ḥajj 22:19).",
          "The Prophet ﷺ faced the qiblah with raised hands and begged Allah for what He had promised, until his cloak fell from his shoulders. Abū Bakr raḍiya llāhu ʿanhu put it back and said: this is enough, your Lord will keep His promise (Muslim 1763).",
          "The Prophet ﷺ said on the day of Badr: this is Jibrīl, holding the head of his horse, armed for battle (al-Bukhārī 3995). Allah reminded the Muslims that He helped them at Badr when they were weak (Āl ʿImrān 3:123).",
          "The Prophet ﷺ called them to a Paradise as wide as the heavens and the earth. ʿUmayr ibn al-Ḥumām raḍiya llāhu ʿanhu was eating dates. He said that it would be a long life if he stayed to finish them, threw them away and fought until he was killed (Muslim 1901).",
          "Two young men of Madīnah asked ʿAbd ar-Raḥmān ibn ʿAwf raḍiya llāhu ʿanhu to show them Abū Jahl, because he used to insult the Prophet ﷺ. They ran at him and struck him down (al-Bukhārī 3141).",
          "Seventy men of Quraysh were killed at Badr and seventy were captured (Muslim 1763).",
          "Twenty-four chiefs of Quraysh were thrown into a well at Badr. The Prophet ﷺ called them by name: have you found what your Lord promised you to be true? He told ʿUmar raḍiya llāhu ʿanhu that they heard him as well as the living did (al-Bukhārī 3976).",
          "The Prophet ﷺ asked his Companions about the captives and took the advice of Abū Bakr raḍiya llāhu ʿanhu to let them go for a ransom. Then Allah sent down āyāt that corrected this choice (Muslim 1763; al-Anfāl 8:67–69).",
          "The wife of ʿUthmān raḍiya llāhu ʿanhu, a daughter of the Prophet ﷺ, was ill. The Prophet ﷺ told him to stay with her, and gave him the reward and the share of a man who fought at Badr (al-Bukhārī 3130).",
          "Sūrah al-Anfāl speaks of Badr. It tells the believers that they did not kill the enemy, but Allah did (al-Anfāl 8:17), and calls that day the Day of the Criterion, when the two armies met (al-Anfāl 8:41)."
        ],
        "ev": ["q:sr_badr", "q:sr_anfal"],
        "links": []
      },
      {
        "id": "uhud",
        "em": "⛰️",
        "t": "Uḥud",
        "what": "A victory that was lost, and what it taught.",
        "story": [
          "It was to be their day for the day of Badr {{Why: revenge for Badr}}. The Prophet ﷺ had seen in a dream that he moved a sword and its blade broke {{A dream of a broken sword}}. On the way out some of those with him turned back, and two clans of Madīnah nearly lost heart too {{Some turned back}}.",
          "He placed fifty archers and told them not to leave their place, whatever they saw. At first the enemy fled. Then most of the archers went for the spoils, and the battle turned against the Muslims {{The archers}}. In the confusion they struck at each other. Ḥudhayfah raḍiya llāhu ʿanhu saw his own father killed by Muslims, and said: may Allah forgive you {{Killed by his own side}}.",
          "At one time only nine men were left with the Prophet ﷺ, and seven of them were killed one after another {{Only a few around him}}. His face was wounded and his front tooth was broken {{The Prophet ﷺ is wounded}}. Ṭalḥah raḍiya llāhu ʿanhu knelt so that he could climb up on a rock {{Ṭalḥah kneels for him}}. ʿĀʾishah and Umm Sulaym raḍiya llāhu ʿanhumā hurried with water for the wounded {{Water for the wounded}}.",
          "His uncle Ḥamzah raḍiya llāhu ʿanhu was killed with a spear {{Ḥamzah}}. Muṣʿab raḍiya llāhu ʿanhu, who had taught the people of Madīnah the Qurʾān, left one sheet that was too short to cover him {{Muṣʿab ibn ʿUmayr}}. Anas ibn an-Naḍr raḍiya llāhu ʿanhu went forward alone, and only his sister knew him, by his fingertips {{Anas ibn an-Naḍr}}. Seventy of the people of Madīnah were martyred {{Seventy martyrs}}.",
          "Allah sent the believers a sleep that calmed them {{A sleep that calmed them}}. Abū Sufyān raḍiya llāhu ʿanhu, an enemy then, praised the idols, and the Prophet ﷺ told his Companions to answer: Allah is our Helper, and you have no helper {{“Allah is our Helper”}}. Hurt as they were, seventy men went out again after the enemy {{They went out again, hurt}}.",
          "The Qurʾān told them why it had happened: they had lost heart, disagreed and disobeyed, and Allah had forgiven them {{Why they lost, and His pardon}}. It told them that Muḥammad ﷺ is only a messenger {{Only a messenger}}, and that the martyrs are alive with their Lord {{The martyrs are alive}}. Eight years later he still prayed for the martyrs of Uḥud {{He prayed for them years later}}. But not all who were killed in these years fell in battle."
        ],
        "titles": [
          "Why: revenge for Badr", "A dream of a broken sword", "Some turned back", "The archers",
          "Killed by his own side", "Only a few around him", "The Prophet ﷺ is wounded",
          "Ṭalḥah kneels for him", "Water for the wounded", "Ḥamzah", "Muṣʿab ibn ʿUmayr",
          "Anas ibn an-Naḍr", "A sleep that calmed them", "“Allah is our Helper”",
          "Seventy martyrs", "They went out again, hurt", "He prayed for them years later",
          "Only a messenger", "Why they lost, and His pardon", "The martyrs are alive"
        ],
        "pts": [
          "Quraysh had lost seventy men at Badr. When Uḥud was over, Abū Sufyān raḍiya llāhu ʿanhu, their leader then, called out to the Prophet ﷺ and his Companions that this day was for the day of Badr (al-Bukhārī 3039).",
          "The Prophet ﷺ saw in a dream that he moved a sword and its blade broke: that was what the believers suffered at Uḥud. He moved it again and it was better than before: that was the victory Allah gave later (al-Bukhārī 4081).",
          "When the Prophet ﷺ set out for Uḥud, some of those who had gone out with him turned back (al-Bukhārī 4050). Two clans of Madīnah nearly lost heart too, but Allah was their protector (al-Bukhārī 4051; Āl ʿImrān 3:122).",
          "The Prophet ﷺ placed fifty archers and told them not to leave their place, even if they saw birds snatching the others. When the enemy fled, most of them left it for the spoils, and the battle turned against the Muslims (al-Bukhārī 3039).",
          "In the confusion the Muslims struck at each other. Ḥudhayfah raḍiya llāhu ʿanhu saw them attack his father, al-Yamān raḍiya llāhu ʿanhu, and shouted “my father!”, but they did not stop until he was dead. He said: may Allah forgive you (al-Bukhārī 4065).",
          "At one time only nine men were left with the Prophet ﷺ, seven of Madīnah and two of Quraysh, and the seven were killed one after another (Muslim 1789). Abū Ṭalḥah raḍiya llāhu ʿanhu covered him with his shield (al-Bukhārī 4064).",
          "The Prophet ﷺ was wounded in the face, his front tooth was broken and his helmet was crushed on his head. Fāṭimah raḍiya llāhu ʿanhā washed the blood while ʿAlī raḍiya llāhu ʿanhu poured water. When it did not stop, she burned a mat and put its ashes on the wound (al-Bukhārī 4075).",
          "At Uḥud the Prophet ﷺ wore two coats of mail and could not get up onto a rock. Ṭalḥah raḍiya llāhu ʿanhu knelt so that he could climb up on him. The Prophet ﷺ said that Paradise was now certain for Ṭalḥah (at-Tirmidhī 1692 — ḥasan).",
          "ʿĀʾishah and Umm Sulaym raḍiya llāhu ʿanhumā hurried with water skins on their backs, poured water into people’s mouths, and went back to fill them again (al-Bukhārī 2880).",
          "Waḥshī raḍiya llāhu ʿanhu, a slave who was promised his freedom for it, killed Ḥamzah raḍiya llāhu ʿanhu, the uncle of the Prophet ﷺ, with a spear. Waḥshī later became Muslim, and the Prophet ﷺ asked him to keep his face out of his sight (al-Bukhārī 4072).",
          "Muṣʿab raḍiya llāhu ʿanhu was martyred at Uḥud and left only one sheet. When they covered his head, his feet showed. The Prophet ﷺ told them to cover his head and to put some grass over his feet (al-Bukhārī 4047).",
          "Anas ibn an-Naḍr raḍiya llāhu ʿanhu had missed Badr. At Uḥud he said that he smelled Paradise, and went forward alone. They found more than eighty wounds on him, and only his sister knew him, by his fingertips (al-Bukhārī 2805).",
          "Sleep came over some of the believers in the battle. Abū Ṭalḥah raḍiya llāhu ʿanhu said that his sword fell from his hand again and again (al-Bukhārī 4068). Allah sent it down as safety after grief (Āl ʿImrān 3:154).",
          "Abū Sufyān raḍiya llāhu ʿanhu, an enemy then, praised the idols of Makkah. The Prophet ﷺ told his Companions to answer: Allah is higher and greater; Allah is our Helper, and you have no helper (al-Bukhārī 4043).",
          "Seventy of the people of Madīnah were martyred on the day of Uḥud (al-Bukhārī 4078). The Prophet ﷺ had them buried in their blood, two in one cloth, and put first the one who knew more Qurʾān (al-Bukhārī 4079).",
          "The Prophet ﷺ feared that the enemy would come back and asked who would go after them. Seventy men answered, among them Abū Bakr and az-Zubayr raḍiya llāhu ʿanhumā (al-Bukhārī 4077; Āl ʿImrān 3:172).",
          "Eight years later the Prophet ﷺ prayed for the martyrs of Uḥud, like someone saying goodbye to the living and the dead. He said that he did not fear shirk for his Companions, but that they would compete for this world (al-Bukhārī 4042, 1344).",
          "Allah told the Muslims that Muḥammad ﷺ is only a messenger, and that messengers passed away before him: if he died or was killed, would you turn back? (Āl ʿImrān 3:144)",
          "Allah told the believers that He had kept His promise, until they lost heart, disagreed and disobeyed; and that He has forgiven them (Āl ʿImrān 3:152, 3:155).",
          "Allah says that those killed in His path are not dead: they are alive with their Lord and provided for (Āl ʿImrān 3:169). The Prophet ﷺ said that their souls are in green birds that go where they like in Paradise (Muslim 1887)."
        ],
        "ev": ["q:sr_uhud", "q:sr_alive"],
        "links": []
      },
      {
        "id": "betrayed",
        "em": "📜",
        "t": "Betrayed, and Banū n-Naḍīr",
        "what": "Two groups killed by treachery, and a tribe that broke its treaty.",
        "story": [
          "Ten men whom the Prophet ﷺ had sent out were betrayed on their way. One of them, Khubayb raḍiya llāhu ʿanhu, was sold in Makkah to be killed, and asked only for time to pray two rakʿahs {{Khubayb’s two rakʿahs}}. Seventy men known as “the reciters” were sent to tribes that had asked for help, and those tribes killed them at the well of Maʿūnah. He made duʿāʾ against them in Fajr for a month {{The seventy reciters}}.",
          "There was treachery inside Madīnah too. Quraysh wrote to its Jews and told them to fight him. Banū n-Naḍīr asked him to come and talk, and planned to betray him {{Why: Banū n-Naḍīr’s plan}}. He besieged them {{The siege}}. They thought that their forts would protect them from Allah {{What the Qurʾān says of it}}, but they had to leave, with what their camels could carry, even the doors of their houses {{How it ended}}. Banū Qaynuqāʿ, another tribe, were sent away as well {{Banū Qaynuqāʿ}}.",
          "Banū Qurayẓah were allowed to stay {{How it ended}}. We will meet them again, after the hardest siege that Madīnah went through."
        ],
        "titles": [
          "Khubayb’s two rakʿahs", "The seventy reciters", "Why: Banū n-Naḍīr’s plan", "The siege",
          "How it ended", "Banū Qaynuqāʿ", "What the Qurʾān says of it"
        ],
        "pts": [
          "Ten men sent out by the Prophet ﷺ were betrayed on their way. Khubayb raḍiya llāhu ʿanhu was sold in Makkah to be killed. He asked for time to pray two rakʿahs first, and became the first to leave this Sunnah for whoever is put to death (al-Bukhārī 4086).",
          "The Prophet ﷺ sent seventy men known as “the reciters” to tribes that had asked for help, and they were killed by treachery at the well of Maʿūnah. He made duʿāʾ against those tribes in Fajr for a month (al-Bukhārī 4088, 4090).",
          "Quraysh wrote to the Jews of Madīnah and told them to fight the Prophet ﷺ. Banū n-Naḍīr asked him to come and talk, and planned to betray him (Abū Dāwūd 3004 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "The Prophet ﷺ besieged Banū n-Naḍīr and had some of their palm trees cut and burned. Allah said that it was with His leave (al-Bukhārī 4031; al-Ḥashr 59:5).",
          "Banū n-Naḍīr left Madīnah with what their camels could carry, even the doors of their houses (Abū Dāwūd 3004 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī). Banū Qurayẓah were allowed to stay then (al-Bukhārī 4028).",
          "The Prophet ﷺ also sent Banū Qaynuqāʿ out of Madīnah, the tribe of ʿAbdullāh ibn Salām raḍiya llāhu ʿanhu (al-Bukhārī 4028).",
          "Sūrah al-Ḥashr tells how Banū n-Naḍīr thought that their forts would protect them from Allah, and how He threw fear into their hearts (al-Ḥashr 59:2)."
        ],
        "ev": ["q:sr_hashr"],
        "links": []
      },
      {
        "id": "trench",
        "em": "🌬️",
        "t": "The Trench",
        "what": "Madīnah under siege by many tribes.",
        "story": [
          "This time Quraysh did not come alone: other tribes joined them against Madīnah. The Muslims dug a trench around the city, with only a handful of barley to eat {{Who came, and what they met}}. The Prophet ﷺ carried earth with them until the dust covered his belly {{The Prophet ﷺ dug with them}}. When a rock stopped the digging, he broke it with three blows, and said that the cities of Kisrā and Caesar were shown to him {{The rock}}. Jābir raḍiya llāhu ʿanhu cooked enough for a few, and a thousand ate from it {{A thousand fed from one pot}}.",
          "Then the armies came, from above and from below, and hearts reached the throats. The hypocrites said that the promise was only a deception {{Hearts reached the throats}}. The believers said that this was what Allah and His Messenger had promised, and their faith grew {{The believers’ faith grew}}. The fighting kept the Prophet ﷺ from ʿAṣr until the sun had set {{ʿAṣr after sunset}}, and he asked Allah to defeat the tribes and shake them {{His duʿāʾ against them}}.",
          "When he asked who would bring news of the enemy, az-Zubayr raḍiya llāhu ʿanhu said “I will”, three times {{Az-Zubayr, his helper}}. On a night of strong wind and bitter cold Ḥudhayfah raḍiya llāhu ʿanhu went to look at their camp {{Ḥudhayfah in the night}}. Allah drove the armies away with a wind and with soldiers that nobody saw {{How it ended}}. They went back in their rage, with nothing gained {{What the Qurʾān says of it}}. From now on, the Prophet ﷺ said, we go to them, and they will not come to us {{How it ended}}. He went home and put down his weapons, but not for long."
        ],
        "titles": [
          "Who came, and what they met", "The Prophet ﷺ dug with them", "The rock",
          "A thousand fed from one pot", "Hearts reached the throats", "The believers’ faith grew",
          "ʿAṣr after sunset", "His duʿāʾ against them", "Az-Zubayr, his helper",
          "Ḥudhayfah in the night", "How it ended", "What the Qurʾān says of it"
        ],
        "pts": [
          "Quraysh and other tribes came together against Madīnah, so this day is also called al-Aḥzāb, “the groups” (al-Aḥzāb 33:22). The Muslims dug a trench around the city, with only a handful of barley to eat (al-Bukhārī 4100).",
          "The Prophet ﷺ carried earth with his Companions until the dust covered his belly (al-Bukhārī 4104).",
          "A rock stopped the digging. The Prophet ﷺ broke it with three blows, and said that the cities of Kisrā, of Caesar and of Abyssinia were shown to him (an-Nasāʾī 3176 — ḥasan).",
          "Jābir raḍiya llāhu ʿanhu saw that the Prophet ﷺ was hungry and had a small animal and some barley cooked, enough for a few. The Prophet ﷺ called everyone who was digging. A thousand ate, and the pot was still full (al-Bukhārī 4102).",
          "The enemy came from above and from below, and hearts reached the throats (al-Aḥzāb 33:10–11). The hypocrites said that the promise was only a deception, and some asked to go home (al-Aḥzāb 33:12–13).",
          "When the believers saw the armies, they said that this was what Allah and His Messenger had promised, and it only added to their faith (al-Aḥzāb 33:22).",
          "The fighting kept the Prophet ﷺ from praying ʿAṣr until the sun had set. He made wuḍūʾ and prayed ʿAṣr, and Maghrib after it (al-Bukhārī 4112).",
          "The Prophet ﷺ asked Allah, who sent down the Book and is swift in reckoning, to defeat the tribes and shake them (al-Bukhārī 2933).",
          "The Prophet ﷺ asked three times who would bring news of the enemy, and each time az-Zubayr raḍiya llāhu ʿanhu said “I will”. He said that every prophet has a special helper, and his is az-Zubayr (al-Bukhārī 4113).",
          "On a night of strong wind and bitter cold the Prophet ﷺ sent Ḥudhayfah raḍiya llāhu ʿanhu to look at the enemy camp. He felt warm as if in a bath until he came back, and the Prophet ﷺ covered him with his own cloak (Muslim 1788).",
          "Allah drove the armies away with a wind and with soldiers that nobody saw (al-Aḥzāb 33:9). The Prophet ﷺ said: from now on we go to them, and they will not come to us (al-Bukhārī 4110).",
          "Allah turned the disbelievers back in their rage with nothing gained, and spared the believers from fighting (al-Aḥzāb 33:25)."
        ],
        "ev": ["q:sr_trench"],
        "links": []
      },
      {
        "id": "qurayzah",
        "em": "🏰",
        "t": "Banū Qurayẓah",
        "what": "What followed the Trench at once.",
        "story": [
          "The Prophet ﷺ had just put down his weapons and washed when Jibrīl came. The angels had not put theirs down yet, he said, and pointed to Banū Qurayẓah {{Jibrīl had not put down his arms}}. They had been allowed to stay in Madīnah, until they fought him as well {{Why: they broke their treaty}}. He told his Companions to pray ʿAṣr only there. Some prayed on the way and some waited until they arrived, and he blamed neither {{ʿAṣr at Banū Qurayẓah}}.",
          "Allah brought them down from their forts {{What the Qurʾān says of it}}. After a siege they agreed to be judged by Saʿd ibn Muʿādh raḍiya llāhu ʿanhu. He ruled that their fighting men be killed and their women and children taken captive, and the Prophet ﷺ said that this was Allah’s judgement {{How it ended: Saʿd’s judgement}}.",
          "Saʿd had been wounded at the Trench, and he died of that wound. The Throne of the Most Merciful shook at his death {{The Throne shook for Saʿd}}. The next chapter tells of a short campaign, and of trials that came from the hypocrites."
        ],
        "titles": [
          "Why: they broke their treaty", "Jibrīl had not put down his arms",
          "ʿAṣr at Banū Qurayẓah", "How it ended: Saʿd’s judgement", "The Throne shook for Saʿd",
          "What the Qurʾān says of it"
        ],
        "pts": [
          "Banū Qurayẓah had been allowed to stay in Madīnah, until they fought the Prophet ﷺ as well (al-Bukhārī 4028).",
          "The Prophet ﷺ had come back from the Trench, put down his weapons and washed. Jibrīl came and said that the angels had not put theirs down yet, and pointed to Banū Qurayẓah (al-Bukhārī 4117).",
          "The Prophet ﷺ told his Companions to pray ʿAṣr only at Banū Qurayẓah. Some prayed on the way, as they took it to mean “hurry”, and some waited until they arrived. He did not blame either of them (al-Bukhārī 4119).",
          "After a siege Banū Qurayẓah agreed to be judged by Saʿd ibn Muʿādh raḍiya llāhu ʿanhu. He ruled that their fighting men be killed and their women and children taken captive. The Prophet ﷺ said that this was Allah’s judgement (al-Bukhārī 4121, 4122). They were four hundred men (at-Tirmidhī 1582 — ṣaḥīḥ).",
          "Saʿd ibn Muʿādh raḍiya llāhu ʿanhu died of the wound he had from the Trench (al-Bukhārī 4122). The Prophet ﷺ said that the Throne of the Most Merciful shook at his death (al-Bukhārī 3803).",
          "Allah brought down from their forts those People of the Book who had helped the enemy, and threw fear into their hearts (al-Aḥzāb 33:26–27)."
        ],
        "ev": ["q:sr_forts"],
        "links": []
      },
      {
        "id": "mustaliq",
        "em": "🗣️",
        "t": "Banū l-Muṣṭaliq and the slander",
        "what": "A short battle, and two trials that hypocrites caused.",
        "story": [
          "The battle itself was short. The Prophet ﷺ came upon Banū l-Muṣṭaliq while their animals were drinking, and those who did not fight were taken captive {{The battle}}. Among them was Juwayriyah raḍiya llāhu ʿanhā. He paid for her freedom and married her. When people heard it, they freed her relatives, a hundred families {{Juwayriyah and her people}}.",
          "Other trials came from the hypocrites. On a campaign Ibn Ubayy said that the mighty would drive the weak out of Madīnah. He denied it on oath, and Allah showed who had told the truth {{What Ibn Ubayy said}}. ʿUmar raḍiya llāhu ʿanhu wanted to kill him. The Prophet ﷺ said: leave him, so that people do not say that Muḥammad kills his Companions {{“Leave him”}}.",
          "Hypocrites also slandered his wife ʿĀʾishah raḍiya llāhu ʿanhā, and people talked about it for a month, until Allah declared her innocent in the Qurʾān {{The slander against ʿĀʾishah}}. The next journey in this story was not for a battle at all, but for ʿUmrah."
        ],
        "titles": [
          "The battle", "Juwayriyah and her people", "What Ibn Ubayy said", "“Leave him”",
          "The slander against ʿĀʾishah"
        ],
        "pts": [
          "The Prophet ﷺ came upon Banū l-Muṣṭaliq by surprise while their animals were drinking. Their fighting men were killed and the others taken captive (al-Bukhārī 2541).",
          "The Prophet ﷺ paid for the freedom of Juwayriyah raḍiya llāhu ʿanhā, one of the captives, and married her. When people heard it, they freed her relatives, a hundred families. ʿĀʾishah raḍiya llāhu ʿanhā said that she knew no woman who brought more blessing to her people (Abū Dāwūd 3931 — ḥasan).",
          "On a campaign the hypocrite Ibn Ubayy said that the mighty would drive the weak out of Madīnah. Zayd ibn Arqam raḍiya llāhu ʿanhu told of it, Ibn Ubayy denied it on oath, and Allah showed that Zayd had told the truth (al-Bukhārī 4900; al-Munāfiqūn 63:8).",
          "ʿUmar raḍiya llāhu ʿanhu wanted to kill Ibn Ubayy. The Prophet ﷺ said: leave him, so that people do not say that Muḥammad kills his Companions (al-Bukhārī 4905).",
          "After one of the campaigns of the Prophet ﷺ, hypocrites slandered ʿĀʾishah raḍiya llāhu ʿanhā, his wife, and people talked about it for a month. Then Allah declared her innocent in Sūrah an-Nūr (al-Bukhārī 4141; an-Nūr 24:11)."
        ],
        "ev": ["q:sr_ifk"],
        "links": []
      },
      {
        "id": "hudaybiyah",
        "em": "🌳",
        "t": "The peace of al-Ḥudaybiyah",
        "what": "No battle, and yet a clear victory.",
        "story": [
          "Fourteen hundred Companions set out with the Prophet ﷺ for ʿUmrah, and Quraysh stopped them at al-Ḥudaybiyah. There was no water left except in one small vessel. He put his hand in it, and water flowed from between his fingers until all had drunk {{Fourteen hundred, only for ʿUmrah}}. Under a tree they gave him their pledge, and Allah was pleased with them {{The pledge under the tree}}.",
          "Then came a peace with hard terms. The Muslims were to go back that year, and to return anyone who came to them from Quraysh. ʿUmar raḍiya llāhu ʿanhu found it hard {{The terms of the peace}}. The Companions were so sad that nobody got up to slaughter and shave. Umm Salamah raḍiya llāhu ʿanhā told the Prophet ﷺ to go out and do it himself without a word. He did, and all of them followed {{Umm Salamah’s advice}}. And Allah called this day a clear victory {{“A clear victory”}}.",
          "The Prophet ﷺ wrote to Kisrā, to Caesar and to every ruler, and called them to Allah {{Letters to the kings}}. Heraclius asked Abū Sufyān raḍiya llāhu ʿanhu, still an enemy then, about him, and heard that he never lied and never broke his word {{Heraclius asks about him}}. To those who had given the pledge under the tree, Allah had also promised a victory soon."
        ],
        "titles": [
          "Fourteen hundred, only for ʿUmrah", "The pledge under the tree",
          "The terms of the peace", "Umm Salamah’s advice", "“A clear victory”",
          "Letters to the kings", "Heraclius asks about him"
        ],
        "pts": [
          "The Prophet ﷺ set out with fourteen hundred Companions for ʿUmrah, and Quraysh stopped them at al-Ḥudaybiyah (al-Bukhārī 4154, 4252). There was no water left except in one small vessel. He put his hand in it, and water flowed from between his fingers until all had drunk and made wuḍūʾ (al-Bukhārī 4152).",
          "The Companions gave the Prophet ﷺ their pledge under a tree, and Allah said that He was pleased with them (al-Fatḥ 48:18).",
          "Quraysh would not have “the Messenger of Allah” written, so the Prophet ﷺ himself wiped it out (Muslim 1783). The Muslims were to go back that year, and to return anyone who came to them from Quraysh. ʿUmar raḍiya llāhu ʿanhu found it hard, but the Prophet ﷺ said that he was Allah’s Messenger and would not disobey Him (al-Bukhārī 2731).",
          "The Companions were so sad that nobody got up to slaughter and shave. Umm Salamah raḍiya llāhu ʿanhā told the Prophet ﷺ to go out and do it himself without a word. He did, and all of them followed (al-Bukhārī 2731).",
          "Allah called al-Ḥudaybiyah a clear victory for the Prophet ﷺ (al-Bukhārī 4172; al-Fatḥ 48:1).",
          "The Prophet ﷺ wrote to Kisrā, to Caesar, to the Najāshī of that time and to every ruler, and called them to Allah (Muslim 1774). He had a silver ring made to seal the letters, with “Muḥammad, the Messenger of Allah” on it (al-Bukhārī 65). Kisrā tore up his letter (al-Bukhārī 4424).",
          "Heraclius asked Abū Sufyān raḍiya llāhu ʿanhu, still an enemy then, about the Prophet ﷺ. Abū Sufyān had to say that he never lied and never broke his word. Heraclius said that he would wash his feet if he were with him, but he kept his throne and did not follow him (al-Bukhārī 7)."
        ],
        "ev": ["q:sr_tree"],
        "links": []
      },
      {
        "id": "khaybar",
        "em": "🌴",
        "t": "Khaybar and after",
        "what": "The forts of Khaybar, the prayer of fear and the ʿUmrah.",
        "story": [
          "The victory promised at al-Ḥudaybiyah {{Promised at al-Ḥudaybiyah}} came at Khaybar. The Prophet ﷺ arrived at night and waited for the morning, and the people came out with their baskets and spades and saw the army {{At dawn}}. He gave the flag to ʿAlī raḍiya llāhu ʿanhu, a man who loves Allah and His Messenger and whom they love, and told him to call the people to Islam first {{The flag at Khaybar}}. ʿĀmir ibn al-Akwaʿ raḍiya llāhu ʿanhu was killed when his own sword turned back on him, and he has a double reward {{ʿĀmir’s reward}}.",
          "When it was over, the people of Khaybar stayed and worked the land for half of what it grew {{How it ended}}. Ṣafiyyah raḍiya llāhu ʿanhā was among the captives; the Prophet ﷺ freed her and married her {{Ṣafiyyah}}. The meat of donkeys was forbidden there {{Donkey meat forbidden}}. A woman of Khaybar gave him a poisoned sheep. He did not let her be killed {{The poisoned sheep}}, though he still felt the pain of that food in [[his last illness|seerah/passing]].",
          "Jaʿfar raḍiya llāhu ʿanhu and the Muslims of Abyssinia came when Khaybar had just been taken, with the reward of two Hijrahs {{Jaʿfar comes home}}. At Dhāt ar-Riqāʿ the Muslims wrapped their torn feet in rags, and prayed in two groups while one of them faced the enemy {{Dhāt ar-Riqāʿ: prayer in fear}}. On a campaign towards Najd a man stood before the Prophet ﷺ with his own sword in his hand, and asked who would save him now. “Allah”, he said, and he did not punish the man {{“Who will save you from me?”}}.",
          "A year after al-Ḥudaybiyah he entered Makkah for ʿUmrah, as agreed, stayed three days and left {{The ʿUmrah a year later}}. Jaʿfar was home at last. But at Muʾtah he would be given a flag to carry."
        ],
        "titles": [
          "Promised at al-Ḥudaybiyah", "At dawn", "The flag at Khaybar", "ʿĀmir’s reward",
          "Ṣafiyyah", "How it ended", "The poisoned sheep", "Donkey meat forbidden",
          "Jaʿfar comes home", "Dhāt ar-Riqāʿ: prayer in fear", "“Who will save you from me?”",
          "The ʿUmrah a year later"
        ],
        "pts": [
          "Allah was pleased with those who gave the pledge under the tree, and promised them a victory soon and many spoils (al-Fatḥ 48:18–20).",
          "The Prophet ﷺ reached Khaybar at night and waited for the morning. He would hold back if he heard the adhān. The people came out with their baskets and spades and saw the army (al-Bukhārī 610).",
          "At Khaybar the Prophet ﷺ promised the flag to a man who loves Allah and His Messenger, and whom Allah and His Messenger love. He gave it to ʿAlī raḍiya llāhu ʿanhu, whose sore eyes were healed at once, and told him to call the people to Islam first (al-Bukhārī 4210).",
          "ʿĀmir ibn al-Akwaʿ raḍiya llāhu ʿanhu was killed when his own sword turned back on him. People said that his deeds were lost. The Prophet ﷺ said that they were wrong, and that he has a double reward (al-Bukhārī 4196).",
          "Ṣafiyyah raḍiya llāhu ʿanhā was among the captives of Khaybar. The Prophet ﷺ freed her and married her, and her freedom was her mahr (al-Bukhārī 371, 4200).",
          "The Prophet ﷺ let the people of Khaybar work the land for half of what it grew (al-Bukhārī 2328).",
          "A Jewish woman of Khaybar gave the Prophet ﷺ a poisoned sheep, and he ate from it. When he was asked whether she should be killed, he said no (al-Bukhārī 2617).",
          "At Khaybar the Prophet ﷺ had it called out that the meat of donkeys is forbidden, and the pots were turned over while it was still cooking (al-Bukhārī 4199).",
          "Jaʿfar raḍiya llāhu ʿanhu and the Muslims of Abyssinia came to the Prophet ﷺ when Khaybar had just been taken. He told them that they had the reward of two Hijrahs (al-Bukhārī 4230, 4231).",
          "On this campaign the Muslims wrapped their torn feet in rags (al-Bukhārī 4128). They prayed in two groups behind the Prophet ﷺ, one praying while the other faced the enemy (al-Bukhārī 4129). Abū Mūsā raḍiya llāhu ʿanhu was there, and he came to Madīnah when Khaybar had just been taken (al-Bukhārī 4230), so it is told here, though many books of sīrah place it earlier.",
          "On a campaign towards Najd a man took the sword of the Prophet ﷺ, which hung on a tree while he rested, and asked who would save him now. The Prophet ﷺ said: Allah. He did not punish the man (al-Bukhārī 4135, 4136).",
          "A year after al-Ḥudaybiyah the Prophet ﷺ entered Makkah for ʿUmrah as agreed, stayed three days and left (al-Bukhārī 4252)."
        ],
        "ev": ["q:sr_spoils"],
        "links": []
      },
      {
        "id": "mutah",
        "em": "🚩",
        "t": "Muʾtah",
        "what": "Three commanders martyred, one after another.",
        "story": [
          "The Prophet ﷺ sent an army to Muʾtah and named three commanders, one to follow the other: Zayd ibn Ḥārithah, Jaʿfar and ʿAbdullāh ibn Rawāḥah raḍiya llāhu ʿanhum {{Three commanders named}}. Before any news came, he told the people with tears in his eyes that all three had been martyred with the flag, and that Khālid raḍiya llāhu ʿanhu had taken it and was given victory {{The news before the messenger}}.",
          "They found dozens of wounds on Jaʿfar, and not one of them was in his back {{Wounds only in front}}. Nine swords broke in Khālid’s hand on that day {{Nine swords broke}}. When the news of the three came, the Prophet ﷺ sat down in the masjid, and the grief could be seen on him {{The Prophet ﷺ grieved}}. He also said that he saw Jaʿfar flying in Paradise with the angels {{Jaʿfar with the angels}}. After Muʾtah, the road led to Makkah."
        ],
        "titles": [
          "Three commanders named", "The news before the messenger", "Wounds only in front",
          "Nine swords broke", "The Prophet ﷺ grieved", "Jaʿfar with the angels"
        ],
        "pts": [
          "The Prophet ﷺ put Zayd ibn Ḥārithah raḍiya llāhu ʿanhu in command. If he was martyred, Jaʿfar raḍiya llāhu ʿanhu was to follow, and then ʿAbdullāh ibn Rawāḥah raḍiya llāhu ʿanhu (al-Bukhārī 4261). We found no ṣaḥīḥ or ḥasan hadith that says why the army was sent; see [[Stories left out|seerah/left]].",
          "Before any news came from Muʾtah, the Prophet ﷺ told the people with tears in his eyes that Zayd, then Jaʿfar, then ʿAbdullāh ibn Rawāḥah raḍiya llāhu ʿanhum had been martyred with the flag, and that Khālid raḍiya llāhu ʿanhu had taken it and was given victory (al-Bukhārī 1246).",
          "Ibn ʿUmar raḍiya llāhu ʿanhumā found more than ninety wounds on Jaʿfar raḍiya llāhu ʿanhu (al-Bukhārī 4261). In another report he counted fifty, and not one of them was in his back (al-Bukhārī 4260).",
          "Khālid ibn al-Walīd raḍiya llāhu ʿanhu said that nine swords broke in his hand on the day of Muʾtah (al-Bukhārī 4265).",
          "When the news of the three came, the Prophet ﷺ sat down in the masjid, and the grief could be seen on him (al-Bukhārī 1299).",
          "The Prophet ﷺ said that he saw Jaʿfar raḍiya llāhu ʿanhu flying in Paradise with the angels (at-Tirmidhī 3763 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī)."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "makkah",
        "em": "🕋",
        "t": "Makkah is opened",
        "what": "He came back to the city that had driven him out.",
        "story": [
          "Allah asked the believers why they would not fight people who had broken their oaths and had wanted to drive out the Messenger {{Why: broken oaths}}. Ḥāṭib raḍiya llāhu ʿanhu wrote to warn the people of Makkah, but Allah told the Prophet ﷺ of the letter {{Ḥāṭib’s letter}}. In Ramaḍān, eight and a half years after the Hijrah, he left Madīnah with ten thousand men {{Ten thousand in Ramaḍān}}.",
          "Abū Sufyān raḍiya llāhu ʿanhu, who had been their enemy at Uḥud, came out to look for news and became Muslim {{Abū Sufyān sees the army}}. There was little fighting {{Little fighting}}. The Prophet ﷺ entered the city that had driven him out, reciting Sūrah al-Fatḥ aloud {{He enters Makkah}}. He struck the three hundred and sixty idols around the Kaʿbah and recited: truth has come and falsehood has vanished {{The idols fall}}. Then he went into the Kaʿbah and prayed {{He prayed inside the Kaʿbah}}.",
          "He gave safety to all but six people {{Safety for the people}}. ʿIkrimah raḍiya llāhu ʿanhu, the son of Abū Jahl, was one of the six. He fled by sea, and came back and became Muslim {{ʿIkrimah comes back}}. The man whom Umm Hāniʾ raḍiya llāhu ʿanhā had sheltered was safe too {{Umm Hāniʾ’s guest}}.",
          "The people of Madīnah feared that he would now stay in his own city. He told them that he would live with them and die with them, and they wept {{“I will live and die with you”}}. Makkah is sacred until the Last Day, he said {{A sacred city}}. Many tribes had waited to see how this would end, and now they hurried to Islam {{Tribes enter Islam}}. Hawāzin did not. They gathered to fight."
        ],
        "titles": [
          "Why: broken oaths", "Ḥāṭib’s letter", "Ten thousand in Ramaḍān",
          "Abū Sufyān sees the army", "Little fighting", "He enters Makkah", "The idols fall",
          "He prayed inside the Kaʿbah", "Safety for the people", "ʿIkrimah comes back",
          "Umm Hāniʾ’s guest", "“I will live and die with you”", "A sacred city",
          "Tribes enter Islam"
        ],
        "pts": [
          "Allah asked the believers why they would not fight people who had broken their oaths, had wanted to drive out the Messenger and had attacked first (at-Tawbah 9:13).",
          "Ḥāṭib raḍiya llāhu ʿanhu wrote to warn the people of Makkah, and the Prophet ﷺ was told of the letter by Allah. ʿUmar raḍiya llāhu ʿanhu wanted to kill Ḥāṭib. The Prophet ﷺ said that Ḥāṭib had told the truth about his reason, and that he had fought at Badr (al-Bukhārī 4274).",
          "The Prophet ﷺ left Madīnah with ten thousand men in Ramaḍān, eight and a half years after the Hijrah. They fasted until they came near Makkah, then broke their fast (al-Bukhārī 4276).",
          "Abū Sufyān raḍiya llāhu ʿanhu came out to look for news and became Muslim. Al-ʿAbbās raḍiya llāhu ʿanhu stood with him while the army passed, tribe by tribe (al-Bukhārī 4280). The Prophet ﷺ said that whoever entered Abū Sufyān’s house would be safe (Muslim 1780).",
          "The Prophet ﷺ sent az-Zubayr raḍiya llāhu ʿanhu on one side and Khālid raḍiya llāhu ʿanhu on the other. Quraysh sent out their followers to fight, and nobody could stand against the Muslims (Muslim 1780).",
          "The Prophet ﷺ entered Makkah with a helmet on his head (al-Bukhārī 4286). He was seen on his camel that day, reciting Sūrah al-Fatḥ aloud in a long, quivering voice (al-Bukhārī 4281).",
          "Three hundred and sixty idols stood around the Kaʿbah. The Prophet ﷺ struck them with a stick and recited: truth has come and falsehood has vanished (al-Bukhārī 4287; al-Isrāʾ 17:81).",
          "The Prophet ﷺ went into the Kaʿbah with Usāmah, Bilāl and ʿUthmān ibn Ṭalḥah raḍiya llāhu ʿanhum, stayed there a long time and prayed (al-Bukhārī 4289).",
          "The Prophet ﷺ gave safety to everyone except four men and two women (an-Nasāʾī 4067 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī).",
          "ʿIkrimah raḍiya llāhu ʿanhu, the son of Abū Jahl, was one of the four. He fled by sea. In a storm he promised Allah to go to the Prophet ﷺ if he was saved, and he came and became Muslim (an-Nasāʾī 4067 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī).",
          "Umm Hāniʾ raḍiya llāhu ʿanhā had given a man shelter, and her brother wanted to kill him. The Prophet ﷺ said: we give shelter to whom you gave shelter (al-Bukhārī 357).",
          "The people of Madīnah feared that the Prophet ﷺ would now stay in his own city. He told them that he had made Hijrah to Allah and to them: he would live with them and die with them. They wept (Muslim 1780).",
          "The Prophet ﷺ said that Makkah is sacred until the Last Day, and that there is no Hijrah from it any more, but jihād and intention remain (al-Bukhārī 1834). He stayed nineteen days (al-Bukhārī 4298).",
          "Many Arab tribes had waited to see whether the Prophet ﷺ would win over his people. After Makkah was opened, they hurried to Islam (al-Bukhārī 4302). Sūrah an-Naṣr spoke of it, and Ibn ʿAbbās raḍiya llāhu ʿanhumā understood from it that his life was coming to its end (al-Bukhārī 4294; an-Naṣr 110:1–3)."
        ],
        "ev": ["q:sr_truth", "q:sr_nasr"],
        "links": []
      },
      {
        "id": "hunayn",
        "em": "🏹",
        "t": "Ḥunayn and aṭ-Ṭāʾif",
        "what": "Just after Makkah was opened.",
        "story": [
          "Hawāzin, Ghaṭafān and others came with their families and their animals {{Why: Hawāzin gathered}}. The Prophet ﷺ smiled when he heard how much they had brought: tomorrow it will be spoils for the Muslims, if Allah wills {{“Spoils for the Muslims tomorrow”}}. The Muslims were pleased with their numbers, but it did not help them. Many fell back under the arrows, while he stayed on his white mule and called out that he was the Prophet {{Ḥunayn: numbers did not help}}.",
          "Al-ʿAbbās raḍiya llāhu ʿanhu, who had a loud voice, called the people of the pledge, and they turned back at once {{They came back at the call}}. The Prophet ﷺ threw a handful of dust towards the enemy, and they fled {{A handful of dust}}. Allah had sent down His calm, and armies that they did not see {{What the Qurʾān says of it}}. Abū ʿĀmir raḍiya llāhu ʿanhu went after those who fled to Awṭās and was martyred there {{Awṭās}}.",
          "The people of Hawāzin came back as Muslims, and were given their families back {{Captives set free}}. When the spoils went to people new in Islam, the Muslims of Madīnah felt hurt. He told them: others go home with sheep and camels, and you go home with the Prophet {{“You go home with the Prophet ﷺ”}}. He besieged aṭ-Ṭāʾif but did not take it {{The siege of aṭ-Ṭāʾif}}. Its people came to Islam [[later|seerah/delegations]]. One great march was still ahead: a long way, in great heat."
        ],
        "titles": [
          "Why: Hawāzin gathered", "“Spoils for the Muslims tomorrow”",
          "Ḥunayn: numbers did not help", "They came back at the call", "A handful of dust",
          "Awṭās", "Captives set free", "“You go home with the Prophet ﷺ”",
          "The siege of aṭ-Ṭāʾif", "What the Qurʾān says of it"
        ],
        "pts": [
          "Hawāzin, Ghaṭafān and others came to fight the Prophet ﷺ with their families and animals. He had ten thousand men with him, and the people of Makkah whom he had set free (al-Bukhārī 4337).",
          "When the Prophet ﷺ heard how much Hawāzin had brought, he smiled and said: tomorrow it will be spoils for the Muslims, if Allah wills. Anas ibn Abī Marthad raḍiya llāhu ʿanhu kept watch on his horse that night (Abū Dāwūd 2501 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī).",
          "On the day of Ḥunayn the Muslims were pleased with their numbers, but it did not help them (at-Tawbah 9:25–26). Many fell back under the arrows of Hawāzin. The Prophet ﷺ stayed on his white mule and called out that he was the Prophet, it was no lie (al-Bukhārī 4315).",
          "Al-ʿAbbās raḍiya llāhu ʿanhu had a loud voice. The Prophet ﷺ told him to call the people of the pledge, and they turned back to him at once (Muslim 1775).",
          "The Prophet ﷺ got down from his mule and threw a handful of dust towards the enemy. It filled the eyes of every one of them, and they turned and fled (Muslim 1777).",
          "The Prophet ﷺ sent Abū ʿĀmir raḍiya llāhu ʿanhu after those who fled to Awṭās. Allah defeated them, but Abū ʿĀmir was hit by an arrow and died. The Prophet ﷺ raised his hands and asked Allah to forgive him (al-Bukhārī 4323).",
          "The people of Hawāzin came as Muslims and asked for their families and their wealth. The Prophet ﷺ let them choose one of the two. They chose their families, and he and his Companions gave the captives back (al-Bukhārī 4318).",
          "The Prophet ﷺ gave the spoils of Ḥunayn to people new in Islam, and the Muslims of Madīnah felt hurt. He told them: others go home with sheep and camels, and you go home with the Prophet. If it were not for the Hijrah, I would have been one of you (al-Bukhārī 4330).",
          "The Prophet ﷺ besieged aṭ-Ṭāʾif but did not take it, and in the end he went back with his Companions (al-Bukhārī 4325).",
          "Allah reminded the believers that the earth closed in on them on the day of Ḥunayn, and that He then sent down His calm and armies that they did not see (at-Tawbah 9:25–26)."
        ],
        "ev": ["q:sr_hunayn"],
        "links": []
      },
      {
        "id": "tabuk",
        "em": "🏜️",
        "t": "Tabūk",
        "what": "A long march in the heat.",
        "story": [
          "For Tabūk the Prophet ﷺ told the people openly where they were going, because the heat was great, the way was long and the enemies were many {{Far away and very hot}}. It was a time of hardship. ʿUthmān raḍiya llāhu ʿanhu poured a thousand dinars into his lap for the army {{The army of hardship}}. Some went away in tears because they had nothing to ride {{Those who wept}}. Others were glad to stay at home: do not go out in the heat, they said {{Those who made excuses}}. ʿAlī raḍiya llāhu ʿanhu was left in charge in Madīnah {{ʿAlī in his place}}.",
          "On the way they passed the homes of Thamūd, and he covered his head and rode fast {{Past the homes of Thamūd}}. When the food ran out, he asked Allah to bless the little that was left, and they ate their fill {{A little food was enough}}. At Tabūk the strong wind came that he had warned of, and the king of Aylah sent him gifts {{How it ended}}. On the way back he said that some people in Madīnah had been with them in every valley, because only a true excuse had held them back {{With them, though at home}}.",
          "Kaʿb ibn Mālik raḍiya llāhu ʿanhu had no excuse, and he said so. Nobody spoke to him and two others for fifty nights, until Allah accepted their repentance {{Kaʿb told the truth}}. Allah also accepted the repentance of all who had followed the Prophet ﷺ in that hour of hardship {{What the Qurʾān says of it}}. The next chapter is about those who came to him, from all sides."
        ],
        "titles": [
          "Far away and very hot", "The army of hardship", "Those who wept",
          "Those who made excuses", "ʿAlī in his place", "Past the homes of Thamūd",
          "A little food was enough", "How it ended", "With them, though at home",
          "Kaʿb told the truth", "What the Qurʾān says of it"
        ],
        "pts": [
          "For Tabūk the Prophet ﷺ told the people openly where they were going, because of the great heat, the long way and the many enemies (al-Bukhārī 4418). More than ten thousand went with him (Muslim 2769).",
          "When the army for Tabūk was being prepared, a time of great hardship, ʿUthmān raḍiya llāhu ʿanhu poured a thousand dinars into the lap of the Prophet ﷺ. He turned them over in his hand and said: nothing ʿUthmān does after today will harm him (at-Tirmidhī 3701 — ḥasan).",
          "Some came to the Prophet ﷺ for an animal to ride, and he had none. They went away in tears because they had nothing to spend (at-Tawbah 9:92).",
          "Others were glad to stay at home and said: do not go out in the heat. Allah answered that the fire of Hell is hotter (at-Tawbah 9:81).",
          "The Prophet ﷺ left ʿAlī raḍiya llāhu ʿanhu in charge in Madīnah when he went to Tabūk. He told him that he was to him as Hārūn was to Mūsā, but that there is no prophet after him (al-Bukhārī 4416).",
          "When the Prophet ﷺ passed al-Ḥijr, where Thamūd had lived, he covered his head and rode fast. He told his Companions not to enter such places except weeping (al-Bukhārī 4419).",
          "Food ran out on the march. The Prophet ﷺ had what was left put on a mat and asked Allah to bless it. They filled every vessel in the army, ate their fill, and some was left (Muslim 27).",
          "At Tabūk the Prophet ﷺ warned of a strong wind that night, and it came. The king of Aylah wrote to him and sent him a white mule and a garment as gifts (al-Bukhārī 1481). No hadith in this guide tells of fighting there.",
          "On the way back the Prophet ﷺ said that some people in Madīnah had been with them in every valley they crossed: a true excuse had held them back (al-Bukhārī 4423).",
          "Kaʿb ibn Mālik raḍiya llāhu ʿanhu stayed behind from Tabūk without an excuse and told the Prophet ﷺ the truth. Nobody spoke to him and two others for fifty nights. Then Allah accepted their repentance, and the Prophet ﷺ called it the best day of Kaʿb’s life (al-Bukhārī 4418; at-Tawbah 9:118).",
          "Allah accepted the repentance of the Prophet ﷺ and of those who followed him in the hour of hardship (at-Tawbah 9:117). He told him never to stand in the masjid that hypocrites had built to do harm (at-Tawbah 9:107–108)."
        ],
        "ev": ["q:sr_three"],
        "links": []
      },
      {
        "id": "delegations",
        "em": "🐎",
        "t": "The delegations",
        "what": "People came to Islam from all sides.",
        "story": [
          "Thumāmah raḍiya llāhu ʿanhu, a chief of Banū Ḥanīfah, was held in the masjid for three days and then set free. He came back and became Muslim: no face had been more hated to him than that of the Prophet ﷺ, and now none was dearer {{Thumāmah}}. Thaqīf came, the people of aṭ-Ṭāʾif, which he had once besieged {{Thaqīf}}. The leaders of Najrān came, feared that he was a prophet, and asked for a trustworthy man to go home with them {{The people of Najrān}}.",
          "He sent Muʿādh raḍiya llāhu ʿanhu to Yemen to call its people step by step {{Muʿādh is sent to Yemen}}. And he sent Abū Bakr raḍiya llāhu ʿanhu to lead the pilgrims, and it was announced that no idol worshipper may make Ḥajj after that year {{Abū Bakr leads the Ḥajj}}. In the year that followed he set out for Ḥajj himself."
        ],
        "titles": [
          "Thumāmah", "Thaqīf", "The people of Najrān", "Abū Bakr leads the Ḥajj",
          "Muʿādh is sent to Yemen"
        ],
        "pts": [
          "Thumāmah raḍiya llāhu ʿanhu, a chief of Banū Ḥanīfah, was held in the masjid for three days. The Prophet ﷺ spoke with him each day and then set him free. He washed, came back and became Muslim: no face had been more hated to him, and now none was dearer (al-Bukhārī 4372).",
          "Thaqīf, the people of aṭ-Ṭāʾif, came to Islam on the condition that they would not have to give zakāh or go out to fight. The Prophet ﷺ said that they would do both once they were Muslims (Abū Dāwūd 3025 — ṣaḥīḥ per al-Albānī, isnād ḥasan per Zubair ʿAlī Zaʾī).",
          "Two leaders of Najrān came to the Prophet ﷺ to call down Allah’s curse on whoever was lying, but drew back, because they feared that he was a prophet. They asked for a trustworthy man, and he sent Abū ʿUbaydah raḍiya llāhu ʿanhu with them (al-Bukhārī 4380).",
          "In the year before his own Ḥajj the Prophet ﷺ sent Abū Bakr raḍiya llāhu ʿanhu to lead the pilgrims. It was announced at Minā that no idol worshipper may make Ḥajj after that year, and that nobody may go around the Kaʿbah naked (al-Bukhārī 369).",
          "The Prophet ﷺ sent Muʿādh raḍiya llāhu ʿanhu to Yemen and told him to call the people step by step: first the shahādah, then the five prayers, then zakāh, and to fear the duʿāʾ of the wronged (al-Bukhārī 4347)."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "farewell",
        "em": "🐪",
        "t": "The Farewell Ḥajj",
        "what": "His only Ḥajj after the Hijrah, in the tenth year.",
        "story": [
          "It was the only Ḥajj that the Prophet ﷺ made after the Hijrah {{One Ḥajj, four ʿUmrahs}}. When it was announced, crowds came to Madīnah, all of them wanting to do as he did {{Everyone wanted to follow him}}. He told them to learn their rites from him, because he did not know whether he would make Ḥajj again {{“Learn your rites”}}.",
          "At ʿArafah he said that life and property are sacred, ended the blood feuds, told the men to fear Allah about women, and left them the Book of Allah to hold on to {{What he said at ʿArafah}}. In the report of Ibn ʿAbbās raḍiya llāhu ʿanhumā he left them the Book and his Sunnah {{The Book and the Sunnah}}. Your Lord is one and your father is one, he said, and no Arab is better than a non-Arab, except by taqwā {{No Arab above a non-Arab}}.",
          "The people bore witness that he had conveyed the message. He raised his finger to the sky and said: O Allah, bear witness {{“Have I conveyed it?”}}. While he stood at ʿArafah, on a Friday, the āyah came down: “This day I have perfected your religion for you” {{“This day I have perfected your religion”}}. He went back to Madīnah, and it was the last journey that this guide tells of."
        ],
        "titles": [
          "One Ḥajj, four ʿUmrahs", "Everyone wanted to follow him", "“Learn your rites”",
          "What he said at ʿArafah", "The Book and the Sunnah", "No Arab above a non-Arab",
          "“Have I conveyed it?”", "“This day I have perfected your religion”"
        ],
        "pts": [
          "The Prophet ﷺ made only one Ḥajj after the Hijrah (al-Bukhārī 4404) and four ʿUmrahs (al-Bukhārī 1778).",
          "In the tenth year it was announced that the Prophet ﷺ would go for Ḥajj. Crowds came to Madīnah, all of them wanting to do as he did (Muslim 1218).",
          "The Prophet ﷺ told the people to learn their rites from him: he did not know whether he would make Ḥajj again after that one (Muslim 1297).",
          "At ʿArafah the Prophet ﷺ said that life and property are sacred, and ended the blood feuds and the interest of the time before Islam. He told the men to fear Allah about women, and said that they would not go astray if they held on to the Book of Allah (Muslim 1218).",
          "Ibn ʿAbbās raḍiya llāhu ʿanhumā said that the Prophet ﷺ told the people in the Farewell Ḥajj that he was leaving them something with which they would never go astray: the Book of Allah and the Sunnah of His Prophet ([[al-Ḥākim 318|https://en.tohed.com/hadith/sahih-al-targhib-wat-tarhib/40/]] — ṣaḥīḥ per al-Albānī). Some scholars say that the words about the Sunnah are ṣaḥīḥ, but were not said in that sermon ([[IslamQA 209483|https://islamqa.info/ar/answers/209483]]).",
          "The Prophet ﷺ said: your Lord is one and your father is one. No Arab is better than a non-Arab, nor a man of one colour better than a man of another, except by taqwā ([[al-Bayhaqī, Shuʿab al-Īmān 5137|https://dorar.net/h/ZPLhpN7x]] — ṣaḥīḥ per al-Albānī). Another narration tells that he said it at Minā, in the days after the ʿĪd ([[Musnad Aḥmad 23489|https://dorar.net/h/W4hEINA8]] — ṣaḥīḥ per Ibn Taymiyyah).",
          "At ʿArafah the people bore witness that the Prophet ﷺ had conveyed the message. He raised his finger to the sky and said three times: O Allah, bear witness (Muslim 1218). At Minā he told those present to pass it on to those who were absent (al-Bukhārī 1741).",
          "ʿUmar raḍiya llāhu ʿanhu said that the āyah “This day I have perfected your religion for you” came down to the Prophet ﷺ while he stood at ʿArafah on a Friday (al-Bukhārī 45; al-Māʾidah 5:3)."
        ],
        "ev": ["q:sr_perfect"],
        "links": [
          ["Ḥajj & ʿUmrah, step by step", "#dua-s-hajjguide"]
        ]
      },
      {
        "id": "passing",
        "em": "🤍",
        "t": "His illness and passing",
        "what": "The last days in the room of ʿĀʾishah raḍiya llāhu ʿanhā.",
        "story": [
          "In a sermon the Prophet ﷺ said that Allah had let a servant choose between this world and what is with Him, and that he chose what is with Allah. Abū Bakr raḍiya llāhu ʿanhu wept, because he understood who the servant was {{A servant given a choice}}. When the illness grew worse, the Prophet ﷺ asked to be cared for in the room of ʿĀʾishah raḍiya llāhu ʿanhā {{In ʿĀʾishah’s room}}. He still felt the pain of the food he had eaten at Khaybar {{The pain of Khaybar}}.",
          "When he was too ill to come out, he ordered that Abū Bakr lead the people in prayer {{Abū Bakr leads the prayer}}. He warned them not to make graves places of worship, and kept repeating: the prayer, and those in your hands {{What he warned of}}. He whispered to Fāṭimah raḍiya llāhu ʿanhā that he would die of this illness, and she wept. Then he whispered that she would be the first of his family to follow him, and she smiled {{What he told Fāṭimah}}.",
          "On Monday, during Fajr, he lifted the curtain, looked at the rows behind Abū Bakr and smiled {{His last smile}}. Later he leaned against ʿĀʾishah and cleaned his teeth with a siwāk that she had softened for him. Then he raised his finger, said “with the highest companions”, and passed away {{The last moments}}.",
          "ʿUmar raḍiya llāhu ʿanhu could not believe it. Abū Bakr told the people: whoever worshipped Muḥammad, Muḥammad has died; whoever worshipped Allah, Allah is alive and never dies {{“Allah is alive and never dies”}}. The Prophet ﷺ was sixty-three years old {{His age and the day}}. He was buried where his bed had been {{Washing, shroud and burial}}. He left no money: only his mule, his weapons and a piece of land that he had given as charity {{What he left}}. What those who lived with him remembered is in the next chapter."
        ],
        "titles": [
          "A servant given a choice", "In ʿĀʾishah’s room", "The pain of Khaybar",
          "Abū Bakr leads the prayer", "What he warned of", "What he told Fāṭimah",
          "His last smile", "The last moments", "“Allah is alive and never dies”",
          "His age and the day", "Washing, shroud and burial", "What he left"
        ],
        "pts": [
          "The Prophet ﷺ said in a sermon that Allah had let a servant choose between this world and what is with Him, and that he chose what is with Allah. Abū Bakr raḍiya llāhu ʿanhu wept: he understood that the servant was the Prophet ﷺ himself (al-Bukhārī 466).",
          "When the illness of the Prophet ﷺ grew worse, he asked his wives for leave to be cared for in the room of ʿĀʾishah raḍiya llāhu ʿanhā. He came there between two men, his feet dragging on the ground (al-Bukhārī 4442).",
          "In his last illness the Prophet ﷺ told ʿĀʾishah raḍiya llāhu ʿanhā that he still felt the pain of the food he had eaten at Khaybar (al-Bukhārī 4428).",
          "When he was too ill to come out, the Prophet ﷺ ordered that Abū Bakr raḍiya llāhu ʿanhu lead the people in prayer. He repeated it when ʿĀʾishah raḍiya llāhu ʿanhā said that Abū Bakr was too soft-hearted (al-Bukhārī 678).",
          "In his last moments the Prophet ﷺ cursed those who made the graves of their prophets places of worship, to warn his people (al-Bukhārī 435). He kept repeating: “the prayer, and those in your hands” (Ibn Mājah 1625 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "The Prophet ﷺ whispered to Fāṭimah raḍiya llāhu ʿanhā that he would die of this illness, and she wept. Then he whispered that she would be the first of his family to follow him, and she smiled (al-Bukhārī 4433).",
          "On Monday, during Fajr, the Prophet ﷺ lifted the curtain and looked at the rows behind Abū Bakr raḍiya llāhu ʿanhu. He smiled, told them to finish their prayer and let the curtain fall. He died that day (al-Bukhārī 680).",
          "The Prophet ﷺ leaned against ʿĀʾishah raḍiya llāhu ʿanhā. She softened a siwāk for him and he used it (al-Bukhārī 4449). Then he raised his finger and said: “with the highest companions”, and passed away (al-Bukhārī 4438).",
          "ʿUmar raḍiya llāhu ʿanhu could not believe it. Abū Bakr raḍiya llāhu ʿanhu kissed the face of the Prophet ﷺ, then told the people: whoever worshipped Muḥammad, Muḥammad has died; whoever worshipped Allah, Allah is alive and never dies (al-Bukhārī 3668). Then he recited: “Muḥammad is only a messenger” (Āl ʿImrān 3:144).",
          "The Prophet ﷺ was sixty-three years old (al-Bukhārī 4466). He died on a Monday (al-Bukhārī 1387) in Rabīʿ al-Awwal of the eleventh year. Most scholars say the 12th, and others say the 1st or the 2nd ([[IslamQA 147601|https://islamqa.info/en/answers/147601]]).",
          "The Prophet ﷺ was washed in his clothes (Abū Dāwūd 3141 — ḥasan), shrouded in three white cloths (al-Bukhārī 1264), and buried where his bed had been, because prophets are buried where they die (at-Tirmidhī 1018 — ṣaḥīḥ).",
          "The Prophet ﷺ left no money and no slaves: only his white mule, his weapons and a piece of land that he had given as charity (al-Bukhārī 2739). His armour was pledged for some barley (al-Bukhārī 2916)."
        ],
        "ev": ["q:sr_mortal", "q:sr_uhud"],
        "links": []
      },
      {
        "id": "character",
        "em": "🌹",
        "t": "What he was like",
        "what": "His looks, his manners and his home.",
        "story": [
          "The Prophet ﷺ had the most handsome face {{His looks}}. But when people asked ʿĀʾishah raḍiya llāhu ʿanhā about his character, she said that it was the Qurʾān {{His character was the Qurʾān}}. He said himself that he was sent to perfect good character {{Sent to perfect good character}}, and Allah calls him a mercy to all the worlds {{A mercy}}.",
          "Anas raḍiya llāhu ʿanhu served him for ten years and never once heard “uf” from him {{He never said “uf”}}. He never took revenge for himself {{Never for himself}}, and he was the most generous of people {{The most generous}}. At home he helped with the work, mended his sandals and sewed his clothes {{At home}}. Any slave girl of Madīnah could take him by the hand and lead him where she needed him {{Anyone could take his hand}}.",
          "When his little son Ibrāhīm died in his arms he wept, and said only what pleases his Lord {{When his son Ibrāhīm died}}. He compared the prophets to a beautiful house with one brick missing. He is that brick, and the last of the prophets {{The last brick}}. That is the end of the story as this guide can prove it. What is often told and cannot be proved stands in the chapter after this one."
        ],
        "titles": [
          "His looks", "His character was the Qurʾān", "Sent to perfect good character", "A mercy",
          "He never said “uf”", "Never for himself", "The most generous", "At home",
          "Anyone could take his hand", "When his son Ibrāhīm died", "The last brick"
        ],
        "pts": [
          "The Prophet ﷺ had the most handsome face, and was neither very tall nor short (al-Bukhārī 3549). He had fewer than twenty white hairs when he died (al-Bukhārī 3547).",
          "When ʿĀʾishah raḍiya llāhu ʿanhā was asked about the character of the Prophet ﷺ, she said that it was the Qurʾān (Muslim 746). Allah says that he is of a great character (al-Qalam 68:4).",
          "The Prophet ﷺ said that he was sent to perfect good character ([[al-Adab al-Mufrad 273|https://en.tohed.com/hadith/sahih-al-adab-al-mufrad/207]] — ṣaḥīḥ per al-Albānī).",
          "Allah sent the Prophet ﷺ only as a mercy to all the worlds (al-Anbiyāʾ 21:107).",
          "Anas raḍiya llāhu ʿanhu served the Prophet ﷺ for ten years. He never once said “uf” to him, or “why did you do that?” (al-Bukhārī 6038).",
          "The Prophet ﷺ chose the easier of two things, as long as it was no sin. He never took revenge for himself, only when Allah’s limits were broken (al-Bukhārī 3560).",
          "The Prophet ﷺ was the most generous of people, and most of all in Ramaḍān, when Jibrīl came every night to go through the Qurʾān with him (al-Bukhārī 6).",
          "ʿĀʾishah raḍiya llāhu ʿanhā said that the Prophet ﷺ helped his family with the work at home, and went out when it was time to pray (al-Bukhārī 676). He mended his own sandals and sewed his own clothes ([[Musnad Aḥmad 25341|https://dorar.net/h/T7EjTAdc]] — ṣaḥīḥ per al-Albānī).",
          "Any slave girl of Madīnah could take the Prophet ﷺ by the hand and lead him wherever she needed him (al-Bukhārī 6072).",
          "The Prophet ﷺ held his little son Ibrāhīm as he died, and wept: the eyes shed tears and the heart grieves, and we say only what pleases our Lord (al-Bukhārī 1303). The sun was eclipsed that day. He told the people that it is not eclipsed for anyone’s death or life (al-Bukhārī 1043).",
          "The Prophet ﷺ compared the prophets to a beautiful house with one brick missing. He is that brick, and the last of the prophets (al-Bukhārī 3535)."
        ],
        "ev": ["q:sr_mercy", "q:sr_character"],
        "links": []
      },
      {
        "id": "left",
        "em": "ⓘ",
        "t": "Stories left out",
        "what": "Well known, but weak, false or not proven.",
        "titles": [
          "ʿUmar, his sister and Sūrah Ṭā-Hā", "The spider’s web and the doves",
          "“Ṭalaʿa l-badru ʿalaynā”", "The woman who threw rubbish", "Hind and Ḥamzah’s liver",
          "Praise for the idols", "The duʿāʾ of aṭ-Ṭāʾif", "How old Khadījah was",
          "Salmān and the trench", "The market of Banū Qaynuqāʿ", "The envoy killed before Muʾtah",
          "Khuzāʿah’s call for help", "“Go, you are free”"
        ],
        "pts": [
          "The story that ʿUmar raḍiya llāhu ʿanhu struck his sister and then became Muslim on reading Sūrah Ṭā-Hā: all its chains are weak or very weak ([[Abū l-Asjad Ṣiddīq Raḍā|https://en.tohed.com/the-fabricated-story-of-sayyiduna-umar-farooqs-acceptance-of-islam/]]).",
          "The spider’s web at the cave of Thawr: Ibn Kathīr and Ibn Ḥajar called its chain ḥasan. Al-Albānī called it weak, and said that no ṣaḥīḥ hadith mentions the spider or the doves ([[IslamQA 27224|https://islamqa.info/en/answers/27224]]).",
          "The song “Ṭalaʿa l-badru ʿalaynā” at the arrival of the Prophet ﷺ in Madīnah is not established: its chain is badly broken ([[Shaykh Zubair ʿAlī Zaʾī|https://en.tohed.com/the-famous-fabricated-story-of-talaal-badru-alayna/]]). That the people were full of joy is ṣaḥīḥ (al-Bukhārī 3925).",
          "The old woman who threw rubbish on the Prophet ﷺ every day until she fell ill: this story is made up, and no hadith book has a chain for it ([[Shaykh Zubair ʿAlī Zaʾī|https://en.tohed.com/the-story-of-the-woman-who-threw-garbage-on-the-prophet-pbuh/]]).",
          "The report that Hind raḍiya llāhu ʿanhā chewed the liver of Ḥamzah raḍiya llāhu ʿanhu at Uḥud has a broken, weak chain ([[Ḥāfiẓ Muḥammad Anwar Zāhid|https://en.tohed.com/threads/the-mutilation-of-hamzah%E2%80%99s-body-and-liver-chewing-by-hind-in-uhud.3946/latest]]). How Ḥamzah was martyred is in al-Bukhārī 4072.",
          "The claim that the Prophet ﷺ praised the idols while reciting Sūrah an-Najm is false: Ibn Kathīr found no connected chain for it ([[Tohed|https://en.tohed.com/debunking-the-satanic-verses-allegation-against-the-prophet/]]).",
          "The duʿāʾ “To You I complain of my weakness”, told of the Prophet ﷺ at aṭ-Ṭāʾif: some scholars graded its chain weak ([[Islamweb 190579|https://g1.islamweb.net/en/printfatwa.php?id=190579]]). What he said about that day himself is in al-Bukhārī 3231.",
          "That Khadījah raḍiya llāhu ʿanhā was forty when she married the Prophet ﷺ comes from al-Wāqidī, whose reports scholars have abandoned. Twenty-eight comes from Ibn Isḥāq without a chain ([[Muḥammad al-ʿAwshan|https://shamela.ws/book/97932/17]]). So this guide gives no age.",
          "That Salmān raḍiya llāhu ʿanhu gave the idea to dig the trench has no connected chain, and Abū Maʿshar, from whom it comes, is weak ([[Muḥammad al-ʿAwshan|https://usul.ai/en/t/what-is-commonly-narrated-yet-unsubstantiated-in-the-prophetic-biography/161]]). The trench itself is in al-Bukhārī 4100.",
          "The story of a Muslim woman shamed in the market of Banū Qaynuqāʿ, told as the reason why they were sent away: al-Albānī called its chain clearly weak ([[Muḥammad al-ʿAwshan|https://shamela.ws/book/97932/132]]).",
          "That an envoy of the Prophet ﷺ was killed, and that this was the reason for Muʾtah, is told only by al-Wāqidī, whose reports scholars have abandoned ([[Muḥammad al-ʿAwshan|https://shamela.ws/book/97932/182]]).",
          "That ʿAmr ibn Sālim raḍiya llāhu ʿanhu came to the Prophet ﷺ in verse after Banū Bakr and Quraysh attacked Khuzāʿah, before Makkah was opened: Ibn Ḥajar said that the story has a broken chain, and that only some of the verses have a connected, ḥasan one ([[Fatḥ al-Bārī 7/592, at Dorar|https://dorar.net/h/0sDeu9WZ]]).",
          "Al-Albānī graded the words “Go, you are free” weak as they are told of the day of Makkah ([[IslamQA 290672|https://islamqa.info/ar/answers/290672]]). That the Prophet ﷺ gave the people safety is ṣaḥīḥ, and those he let go are called “the freed ones” in al-Bukhārī 4337."
        ],
        "ev": [],
        "links": []
      }
    ]
  }
];
