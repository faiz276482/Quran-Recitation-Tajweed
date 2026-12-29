/* THE GUIDE OF ISLAMIC MEDICINE (owner, 2026-12-29): illness, treatment and healing in the Qurʾān and Sunnah. Same format and the same rules as guide-faith.js (test t147 checks every number and grading).
   HEALTH TEXT: it says what the texts say, never a dose, never a cure of our own; a remedy that can harm someone has a “⚠️” point with the medical page that was opened. Plan and sources: review/medicine-guide-plan.md */
const MEDICINE=[
  {
    "id": "medicine",
    "em": "🌿",
    "t": "Islamic medicine",
    "s": "Illness and healing in the Qurʾān and Sunnah",
    "at": "Health and healing",
    "ev": ["“When I am ill, it is He who cures me”", "ash-Shuʿarāʾ 26:80"],
    "top": ["q:md_cures"],
    "intro": "Allah sends the illness and He sends the cure (al-Bukhārī 5678). This guide tells what the Qurʾān and authentic hadith say about illness, treatment and healing. It does not replace a doctor. Do not stop or delay a medicine that was prescribed for you, and in an emergency get medical help first. Seeking treatment is itself from the Sunnah. Each chapter opens with its story. The small numbers in it lead to the points below, where the sources stand.",
    "foot": "Written for this app from the Qurʾān and from hadith that are ṣaḥīḥ or ḥasan: al-Bukhārī, Muslim, the four Sunan, and other books such as the Musnad of Aḥmad and al-Adab al-Mufrad. Al-Albānī’s grading is followed; where none of his was found, the scholar who graded it is named. Where Zubair ʿAlī Zaʾī graded one differently, both are named. A hadith of the first six books opens in the app with its gradings; one from another book opens the page that shows its grading. Hadith are told in short, not word for word. The points marked ⚠️ are not from a religious text: they come from the medical page that is linked. The app gives no doses and no cures of its own. Ask a doctor about your health, and a scholar about rulings. Magic and how it is treated are not in this guide.",
    "secs": [
      {
        "id": "first",
        "em": "🩺",
        "t": "Before you read",
        "what": "What this guide is, and what it is not.",
        "story": [
          "This guide tells what the Qurʾān and the Sunnah say about illness and healing. It does not take the place of a doctor: the Prophet ﷺ himself sent a doctor to a sick Companion {{It does not replace a doctor}}. In an emergency, medical help comes first {{In an emergency, help comes first}}. A man once died because people answered him without knowing, and the Prophet ﷺ said that the cure for not knowing is to ask {{Ask those who know}}. A remedy has to fit the illness {{A remedy must fit the illness}}, and some can do harm; the ⚠️ points say to whom {{How to use the ⚠️ points}}. With that in mind, begin where every healing begins: with Allah."
        ],
        "titles": [
          "It does not replace a doctor", "In an emergency, help comes first",
          "Ask those who know", "A remedy must fit the illness", "How to use the ⚠️ points"
        ],
        "pts": [
          "The Prophet ﷺ sent a doctor to Ubayy ibn Kaʿb raḍiya llāhu ʿanhu when he was ill (Muslim 2207). Do the same: ask a doctor, and do not stop or change a prescribed medicine because of something you read here.",
          "Call for medical help at once when life may be in danger, and make duʿāʾ while you wait. The Prophet ﷺ said that there should be no harming and no returning of harm (Ibn Mājah 2341 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī), and Allah says: “Do not kill yourselves” (an-Nisāʾ 4:29).",
          "A man with a head wound was told by his companions that he must bathe. He did, and he died. The Prophet ﷺ was angry with them and said that the cure for not knowing is to ask (Abū Dāwūd 336 — ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "The Prophet ﷺ said that when the right remedy meets the illness, it is cured by Allah’s permission (Muslim 2204). So a remedy named in a hadith is true, but it is not for every person, every illness or every amount.",
          "Some remedies can harm some people, for example a baby, a pregnant woman or someone who takes blood thinners. The points marked ⚠️ say so and link the medical page. Whoever treats people without knowing medicine is answerable for the harm (Ibn Mājah 3466 — ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī)."
        ],
        "ev": ["q:md_kill"],
        "links": []
      },
      {
        "id": "cure",
        "em": "🌿",
        "t": "Healing is from Allah",
        "what": "Every illness has a cure, and the One who cures is Allah.",
        "story": [
          "When Ibrāhīm, peace be upon him, was ill, he knew who cures him {{He is the One who cures}}. The Prophet ﷺ said that Allah created no disease without a treatment {{No illness without a cure}}. Some people know it and some do not {{Some know it, some do not}}, and it works by the permission of Allah {{By Allah’s permission}}. Only old age has no remedy {{Except old age}}. So we ask Allah first, because only He removes harm {{Only He removes harm}}, and we turn to the Qurʾān, which He called a healing {{The Qurʾān is a healing}}. Does that mean sitting still and waiting? The next chapter gives the answer."
        ],
        "titles": [
          "He is the One who cures", "No illness without a cure", "Some know it, some do not",
          "By Allah’s permission", "Except old age", "Only He removes harm",
          "The Qurʾān is a healing"
        ],
        "pts": [
          "Ibrāhīm, peace be upon him, said about his Lord: “And when I am ill, it is He who cures me” (ash-Shuʿarāʾ 26:80).",
          "The Prophet ﷺ said that Allah created no disease without also creating its treatment (al-Bukhārī 5678).",
          "The Prophet ﷺ said that Allah sent down the illness and its cure: those who know it know it, and others do not ([[Musnad Aḥmad 1/377|https://en.tohed.com/hadith/silsilah-sahihah/1617]] — ṣaḥīḥ per al-Albānī). So a cure that is not known yet is no reason to lose hope.",
          "The Prophet ﷺ said that there is a remedy for every illness, and that when the remedy meets the illness, it is cured by the permission of Allah (Muslim 2204). The medicine is the means, the cure is from Him.",
          "Desert Arabs asked the Prophet ﷺ about treatment. He told them to treat themselves, because Allah made a remedy for every disease except one: old age (Abū Dāwūd 3855 — ṣaḥīḥ).",
          "If Allah touches you with harm, no one can remove it except Him (al-Anʿām 6:17). So ask Him first, and thank Him when you are well.",
          "Allah calls the Qurʾān a healing and a mercy for the believers (al-Isrāʾ 17:82), and a healing for what is in the hearts (Yūnus 10:57)."
        ],
        "ev": ["q:md_cures", "q:md_quran"],
        "links": [
          ["🍯 Ruqyah & illness: the duʿāʾ", "#dua-s-ruqyah"]
        ]
      },
      {
        "id": "treat",
        "em": "💊",
        "t": "Seeking treatment",
        "what": "Taking medicine and trusting Allah go together.",
        "story": [
          "It does not. When people asked the Prophet ﷺ whether they should use medicine, he said yes {{“Treat yourselves”}}, and that does not spoil your trust in Allah {{It does not spoil your trust}}. He was treated himself {{The Prophet ﷺ was treated too}}, and he said to treat the sick with charity as well {{Give charity for the sick}}. But go to someone who knows medicine {{Go to someone who knows medicine}}. Women treated the wounded on his campaigns {{Women treating the wounded}}, and care before an illness comes is allowed too {{Protection before illness}}. Some illnesses stay a while, even with treatment. For those days there is patience."
        ],
        "titles": [
          "“Treat yourselves”", "It does not spoil your trust", "When it becomes a duty",
          "The Prophet ﷺ was treated too", "Give charity for the sick",
          "Go to someone who knows medicine", "Women treating the wounded",
          "A woman and a male doctor", "Protection before illness"
        ],
        "pts": [
          "When people asked the Prophet ﷺ whether they should use medicine, he said yes, and told the servants of Allah to use remedies (at-Tirmidhī 2038 — ṣaḥīḥ). Taking medicine is a Sunnah and recommended ([[Shaykh Ghulām Muṣṭafā Ẓahīr Amanpūrī|https://en.tohed.com/threads/prophetic-medicine.293/]]).",
          "Whoever relies on Allah, He is enough for him (aṭ-Ṭalāq 65:3). Using a remedy does not go against that. Ibn al-Qayyim said that being helpless is not trust in Allah ([[IslamQA 2438|https://islamqa.info/en/answers/2438]]).",
          "Most scholars call treatment allowed, and some call it recommended. Some say that it is a duty when it is certain to help, such as closing a wound ([[IslamQA 2438|https://islamqa.info/en/answers/2438]]).",
          "The Prophet ﷺ had himself cupped, paid the man who did it, and used medicine through the nose (al-Bukhārī 5691).",
          "The Prophet ﷺ said to treat your sick with charity ([[Ṣaḥīḥ al-Jāmiʿ 3358|https://en.tohed.com/hadith/sahih-al-jami-al-saghir/chapter/2784/sub/77978/]] — ḥasan per al-Albānī). Charity goes together with the doctor’s treatment, not in its place.",
          "The Prophet ﷺ said that whoever treats people without being known for medicine is responsible for the harm (Ibn Mājah 3466 — ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī). So look for a trained doctor, and be careful with healers who promise everything.",
          "Ar-Rubayyiʿ bint Muʿawwidh raḍiya llāhu ʿanhā said that the women went on expeditions with the Prophet ﷺ, gave people water and brought the wounded back to Madīnah (al-Bukhārī 5679).",
          "A Muslim woman goes to a woman doctor if there is one. If not, a man may treat her: he looks only at what he needs to, and she is not alone with him (Shaykh Muḥammad Ṣāliḥ al-Munajjid, [[IslamQA 2152|https://islamqa.info/en/answers/2152]]).",
          "Shaykh Ibn Bāz allowed vaccination when an illness is feared. His proof is the hadith of the seven dates, which protect before the harm comes ([[IslamQA 20276|https://islamqa.info/en/answers/20276]])."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "patience",
        "em": "🤲",
        "t": "Patience in illness",
        "what": "What a Muslim gains from pain, and what he may say.",
        "story": [
          "Not even the prick of a thorn is lost: for every hurt Allah wipes away some of the sins of a Muslim {{Even a thorn}}, and they fall like leaves from a tree {{Like leaves from a tree}}. The prophets were tested the hardest {{The prophets were tested most}}. One woman was given the choice between a cure and Paradise, and chose to be patient {{The woman with seizures}}. Being patient does not mean being silent: the Prophet ﷺ himself said “Oh, my head!” {{You may say that it hurts}}. He only forbade wishing for death {{Do not wish for death}}. And whoever lies ill can still worship."
        ],
        "titles": [
          "Even a thorn", "Like leaves from a tree", "The prophets were tested most",
          "Good in every case", "The woman with seizures", "Who loses his sight",
          "Do not curse the fever", "You may say that it hurts", "Do not wish for death"
        ],
        "pts": [
          "The Prophet ﷺ said that no tiredness, illness, worry, sadness or hurt touches a Muslim, not even the prick of a thorn, without Allah wiping away some of his sins for it (al-Bukhārī 5641).",
          "Ibn Masʿūd raḍiya llāhu ʿanhu visited the Prophet ﷺ when he had a high fever. The Prophet ﷺ said that the sins of a Muslim who is harmed fall away like the leaves of a tree (al-Bukhārī 5647).",
          "The Prophet ﷺ said that the prophets are tested the hardest, then those nearest to them. Each person is tested according to his religion (at-Tirmidhī 2398 — ḥasan ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī). So illness is no sign that Allah hates you.",
          "The Prophet ﷺ wondered at the believer: when he is glad he thanks Allah, when he is harmed he is patient, and both are good for him (Muslim 2999).",
          "A woman who had seizures asked the Prophet ﷺ for duʿāʾ. He gave her the choice: patience and Paradise, or a duʿāʾ for a cure. She chose patience, and asked only that her body would not be uncovered. He made duʿāʾ for that (al-Bukhārī 5652).",
          "Allah says, in the words of the Prophet ﷺ from Him, that He gives Paradise to a servant who loses his two eyes and is patient (al-Bukhārī 5653).",
          "Umm as-Sāʾib raḍiya llāhu ʿanhā said of her fever: may Allah not bless it. The Prophet ﷺ told her not to curse it, because it takes away sins as the furnace takes the dirt out of iron (Muslim 2575).",
          "ʿĀʾishah raḍiya llāhu ʿanhā said “Oh, my head!”, and the Prophet ﷺ answered that he too could say “Oh, my head!” (al-Bukhārī 5666). Ayyūb, peace be upon him, called to his Lord: “Harm has touched me, and You are the most merciful of the merciful” (al-Anbiyāʾ 21:83).",
          "The Prophet ﷺ forbade wishing for death because of a harm. Whoever feels he must say something asks Allah to let him live as long as life is better for him, and to let him die when death is better for him (al-Bukhārī 5671). If such thoughts come to you, talk to someone today; the button below has numbers to call."
        ],
        "ev": ["q:md_patient", "q:md_ayyub"],
        "links": [
          ["🌧️ When you feel hopeless", "#dua-s-emohopeless"]
        ]
      },
      {
        "id": "worship",
        "em": "🧎",
        "t": "Worship when you are ill",
        "what": "Allah made it easy for the sick.",
        "story": [
          "Someone who falls ill still gets the reward of what he used to do when he was healthy {{Your good deeds are still written}}. He prays as he can: standing, sitting or on his side {{Pray as you can}}, as the Prophet ﷺ prayed sitting when he was ill {{The Prophet ﷺ prayed sitting}}. If he may not use water, clean earth takes its place {{If water harms you}}, and the fasts of Ramaḍān can wait {{Fasting}}. Allah made it easy for him. The people around him have a duty too: to visit him."
        ],
        "titles": [
          "Your good deeds are still written", "Pray as you can", "The Prophet ﷺ prayed sitting",
          "If water harms you", "Fasting"
        ],
        "pts": [
          "The Prophet ﷺ said that a servant who falls ill or travels gets the reward of what he used to do at home when he was healthy (al-Bukhārī 2996).",
          "ʿImrān ibn Ḥuṣayn raḍiya llāhu ʿanhu asked the Prophet ﷺ about prayer in his illness. He said: pray standing; if you cannot, sitting; if you cannot, on your side (al-Bukhārī 1117).",
          "When the Prophet ﷺ was ill he led the people in prayer sitting (al-Bukhārī 5658).",
          "Allah lets the ill person use clean earth in place of water, and says that He does not want to make things hard for you (al-Māʾidah 5:6). How it is done: [[Tayammum|purify/tayammum]].",
          "Whoever is ill in Ramaḍān makes up the days later: Allah wants ease for you and not hardship (al-Baqarah 2:185). The details: [[Illness, pregnancy, travel|ramguide/excused]]."
        ],
        "ev": ["q:md_ease"],
        "links": [
          ["🕌 How to pray", "#namaz-pray"]
        ]
      },
      {
        "id": "visit",
        "em": "💐",
        "t": "Visiting the sick",
        "what": "A right of every Muslim, and a great reward.",
        "story": [
          "Visiting the sick is a right of every Muslim {{It is a right}}. Whoever goes is among the fruits of Paradise {{In the gardens of Paradise}}, settles in mercy {{Into mercy}}, and seventy thousand angels pray for him {{Seventy thousand angels}}. Bring words of hope {{Words of hope}}, ask Allah to cure him {{Ask Allah to cure him}} and say only what is good {{Say only what is good}}. The Prophet ﷺ visited a Jewish boy who was ill, and called him to Islam {{Your neighbour who is not a Muslim}}. Do not force food on the sick {{Do not force food on him}}. When you leave, you may think of your own health, which many people waste."
        ],
        "titles": [
          "It is a right", "In the gardens of Paradise", "Into mercy", "Seventy thousand angels",
          "“You would have found Me with him”", "Words of hope", "Ask Allah to cure him",
          "Say only what is good", "Your neighbour who is not a Muslim",
          "Do not force food on him", "⚠️ When a child will not eat"
        ],
        "pts": [
          "The Prophet ﷺ counted visiting the sick among the five rights of a Muslim over a Muslim (al-Bukhārī 1240).",
          "The Prophet ﷺ said that whoever visits the sick is among the fruits of Paradise until he returns (Muslim 2568).",
          "The Prophet ﷺ said that whoever visits a sick person goes into mercy, and when he sits down he settles in it ([[al-Adab al-Mufrad 522|https://en.tohed.com/hadith/sahih-al-adab-al-mufrad/chapter/957/sub/27379/]] — ṣaḥīḥ per al-Albānī).",
          "ʿAlī raḍiya llāhu ʿanhu heard from the Prophet ﷺ that seventy thousand angels pray for a Muslim who visits a sick Muslim in the morning until the evening, and for one who visits in the evening until the morning (at-Tirmidhī 969 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "The Prophet ﷺ told that Allah will say on the Last Day: My servant was ill and you did not visit him. If you had visited him, you would have found Me with him (Muslim 2569).",
          "When the Prophet ﷺ visited someone ill, he said that there is no harm, and that it is a purification if Allah wills (al-Bukhārī 5656).",
          "The Prophet ﷺ taught to say seven times by a sick person whose time has not come: I ask Allah the Mighty, Lord of the mighty Throne, to cure you (Abū Dāwūd 3106 — ṣaḥīḥ per al-Albānī, isnād ḥasan per Zubair ʿAlī Zaʾī).",
          "The Prophet ﷺ said that the angels say āmīn to what you say beside a sick or dying person (Muslim 919).",
          "A Jewish boy who served the Prophet ﷺ fell ill. The Prophet ﷺ visited him and called him to Islam, and the boy accepted (al-Bukhārī 5657).",
          "The Prophet ﷺ said not to force your sick to eat and drink, for Allah feeds them (Ibn Mājah 3444 — ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "A child with a fever who does not want to eat, or does not seem well in himself, needs medical advice ([[NHS|https://www.nhs.uk/symptoms/fever-in-children/]])."
        ],
        "ev": [],
        "links": [
          ["🤲 Duʿāʾ for the sick", "#dua-s-ruqyah"],
          ["🕊️ When death is near", "#dua-s-janazah/dying"]
        ]
      },
      {
        "id": "health",
        "em": "🥗",
        "t": "Keeping healthy",
        "what": "Eating, resting and cleanliness in the Sunnah.",
        "story": [
          "Health is one of the two blessings that many people lose out on {{A blessing many waste}}. The Prophet ﷺ told a Companion who fasted every day that his body has a right over him {{Your body has a right}}. Eat and drink, Allah says, but not too much {{Eat and drink, but not too much}}: a third for food, a third for drink and a third for breath {{A third, a third, a third}}. Wash your hands {{Clean hands}}, cover food and drink {{Cover food and drink}} and keep shared places clean {{Keep shared places clean}}. Then be eager for what benefits you, and ask Allah for help {{Be strong, and ask Allah for help}}. One small habit that he kept until his last illness has a chapter of its own."
        ],
        "titles": [
          "A blessing many waste", "Your body has a right", "Eat and drink, but not too much",
          "A third, a third, a third", "Gentle food after an illness", "Clean hands",
          "Cover food and drink", "Keep shared places clean", "Be strong, and ask Allah for help"
        ],
        "pts": [
          "The Prophet ﷺ said that many people lose out on two blessings: health and free time (al-Bukhārī 6412).",
          "ʿAbdullāh ibn ʿAmr raḍiya llāhu ʿanhumā fasted every day and prayed all night. The Prophet ﷺ told him to do less, because his body has a right over him (al-Bukhārī 1975).",
          "Allah says: “Eat and drink, but be not excessive” (al-Aʿrāf 7:31).",
          "The Prophet ﷺ said that no one fills a worse vessel than his stomach. A few mouthfuls that keep his back straight are enough. If he must have more, then a third for food, a third for drink and a third for breath (at-Tirmidhī 2380 — ṣaḥīḥ).",
          "ʿAlī raḍiya llāhu ʿanhu had just recovered and reached for some dates. The Prophet ﷺ stopped him, and told him to eat a dish of greens and barley, which was better for him (Ibn Mājah 3442 — ḥasan).",
          "The Prophet ﷺ told us to wash our hands three times on waking before putting them in a vessel (Muslim 278), and warned whoever sleeps with grease on his hand (Abū Dāwūd 3852 — ṣaḥīḥ).",
          "The Prophet ﷺ told us to cover the vessels and tie the waterskins at night (Muslim 2012), and not to breathe into the vessel when drinking (al-Bukhārī 5630).",
          "The Prophet ﷺ warned against relieving oneself at watering places, on the road and in the shade (Abū Dāwūd 26 — ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī). He called cleanliness half of faith (Muslim 223).",
          "The Prophet ﷺ said that the strong believer is better and dearer to Allah than the weak believer, and that there is good in both. Be eager for what benefits you, and ask Allah for help (Muslim 2664)."
        ],
        "ev": ["q:md_excess"],
        "links": [
          ["💧 Purification", "#dua-s-purify"]
        ]
      },
      {
        "id": "siwak",
        "em": "🪥",
        "t": "The siwāk",
        "what": "The tooth stick: clean for the mouth, pleasing to the Lord.",
        "story": [
          "The siwāk cleans the mouth and pleases the Lord {{Pleasing to your Lord}}. The Prophet ﷺ used it when he got up at night {{At night}} and when he came home {{On coming home}}, and would have ordered it for every prayer if that were not hard for his people {{For every prayer}}. It was with him until his last illness {{Until his last day}}. After these daily habits come the remedies that the Qurʾān and the Sunnah name. The first of them comes from a bee."
        ],
        "titles": [
          "Pleasing to your Lord", "For every prayer", "At night", "On coming home",
          "Part of the fiṭrah", "Rinse after milk", "Until his last day"
        ],
        "pts": [
          "The Prophet ﷺ said that the siwāk cleans the mouth and pleases the Lord (an-Nasāʾī 5 — ṣaḥīḥ).",
          "The Prophet ﷺ said that he would have ordered it for every prayer if that were not hard for his people (al-Bukhārī 887).",
          "The Prophet ﷺ cleaned his mouth with the siwāk whenever he got up at night (al-Bukhārī 245).",
          "ʿĀʾishah raḍiya llāhu ʿanhā said that the siwāk was the first thing the Prophet ﷺ used when he came home (Muslim 253).",
          "The Prophet ﷺ counted the siwāk among the ten acts of the fiṭrah, with clipping the moustache, cutting the nails and washing the finger joints (Muslim 261).",
          "The Prophet ﷺ drank milk, rinsed his mouth and said that it has fat in it (al-Bukhārī 211).",
          "ʿĀʾishah raḍiya llāhu ʿanhā softened a siwāk for the Prophet ﷺ in his last illness, and he cleaned his teeth with it while he leaned on her chest (al-Bukhārī 890)."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "honey",
        "em": "🍯",
        "t": "Honey",
        "what": "“In it there is healing for people.”",
        "story": [
          "Allah says that there is healing for people in what comes from the bee {{Healing from the bee}}, and the Prophet ﷺ named honey among three things that heal {{One of three}}. He told a man to give it to his brother with an ill stomach, again and again, until he recovered {{The man with the ill stomach}}. He loved it himself {{The Prophet ﷺ loved it}}. But never give it to a baby under one year {{⚠️ Never for a baby under one year}}. The next remedy is as small as a seed."
        ],
        "titles": [
          "Healing from the bee", "One of three", "The man with the ill stomach",
          "The Prophet ﷺ loved it", "⚠️ Never for a baby under one year"
        ],
        "pts": [
          "Allah inspired the bee, and from its belly comes a drink of different colours in which there is healing for people (an-Naḥl 16:68–69).",
          "The Prophet ﷺ said that healing is in three: a drink of honey, cupping, and cautery with fire. But he forbade his people cautery (al-Bukhārī 5680).",
          "A man said that his brother’s stomach was ill. The Prophet ﷺ told him to give him honey. He came back and said that it had only got worse, and each time the answer was the same. In the end the Prophet ﷺ said that Allah has told the truth and your brother’s stomach has lied. He gave him honey again and he recovered (Muslim 2217).",
          "ʿĀʾishah raḍiya llāhu ʿanhā said that the Prophet ﷺ loved sweet things and honey (al-Bukhārī 5682).",
          "Do not give a baby honey before the first birthday. It can hold spores that cause infant botulism, a serious illness ([[California Department of Public Health|https://www.cdph.ca.gov/Programs/cls/idld/ibtpp/Pages/When-to-Avoid-Honey.aspx]])."
        ],
        "ev": ["q:md_bees"],
        "links": []
      },
      {
        "id": "blackseed",
        "em": "⚫",
        "t": "Black seed",
        "what": "Al-ḥabbah as-sawdāʾ, kalonji.",
        "story": [
          "The Prophet ﷺ said that in the black seed there is healing for every disease except death {{A healing for every disease but death}}, and the first Muslims used it {{How it was used early on}}. Scholars explained what “every disease” means: what can be treated with it, in the right way {{What “every disease” means}}. Some people should ask a doctor before they take it {{⚠️ Who should ask a doctor first}}. The next remedy is not something to eat."
        ],
        "titles": [
          "A healing for every disease but death", "How it was used early on",
          "What “every disease” means", "⚠️ Who should ask a doctor first"
        ],
        "pts": [
          "The Prophet ﷺ said that in the black seed there is healing for every disease except death (al-Bukhārī 5688; Muslim 2215).",
          "Ghālib ibn Abjar fell ill on a journey. Ibn Abī ʿAtīq told his friends to treat him with black seed, because ʿĀʾishah raḍiya llāhu ʿanhā had told him this hadith (al-Bukhārī 5687).",
          "Ibn Ḥajar and al-Khaṭṭābī said: every disease that can be treated with it. Others, such as al-Karmānī, kept the words general, but with the right mixture and conditions. Ibn Bāz said that many people see no benefit because a condition is missing, and the healing is in Allah’s hand ([[IslamQA 154257|https://islamqa.info/en/answers/154257]]).",
          "Amounts larger than in food are likely unsafe in pregnancy. Black seed can slow blood clotting and lower blood sugar and blood pressure. Ask a doctor first if you take blood thinners or medicine for diabetes or blood pressure, if you bleed easily, or if you have an operation soon ([[MedlinePlus|https://medlineplus.gov/druginfo/natural/901.html]])."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "cupping",
        "em": "🩸",
        "t": "Cupping (ḥijāmah)",
        "what": "Among the best of remedies.",
        "story": [
          "The Prophet ﷺ called cupping one of the best remedies {{Among the best remedies}}. He was cupped for a headache {{For a headache}} and paid the man who did it {{Paying for it}}. Scholars differ on whether any day is better than another {{The 17th, 19th and 21st}}. Today it needs clean tools and trained hands {{⚠️ Clean tools, trained hands}}, and some people should not have it done without a doctor {{⚠️ Who should not do it without a doctor}}. From here the guide goes to the table, and to the foods that he named."
        ],
        "titles": [
          "Among the best remedies", "For a headache", "Where on the body", "Women too",
          "Paying for it", "The 17th, 19th and 21st", "Days of the week",
          "⚠️ Clean tools, trained hands", "⚠️ Who should not do it without a doctor"
        ],
        "pts": [
          "The Prophet ﷺ said that cupping is among the best remedies you use (al-Bukhārī 5696), and that there is healing in it (al-Bukhārī 5697).",
          "The Prophet ﷺ was cupped on his head for a headache on one side while he was in iḥrām (al-Bukhārī 5701).",
          "The Prophet ﷺ was cupped on the top of his head and between his shoulders (Abū Dāwūd 3859 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī), and above the thigh for a bruise (Abū Dāwūd 3863 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "Umm Salamah raḍiya llāhu ʿanhā asked the Prophet ﷺ if she could be cupped, and he told Abū Ṭaybah raḍiya llāhu ʿanhu to do it. The narrator thought that he was her brother by nursing or a boy not yet grown (Muslim 2206).",
          "The Prophet ﷺ was cupped and paid the man who did it (al-Bukhārī 5691).",
          "The Prophet ﷺ said that whoever is cupped on the 17th, 19th and 21st of the lunar month will have a cure from every disease (Abū Dāwūd 3861 — ḥasan). Many scholars, among them Ibn Ḥajar, held that no hadith about the days is ṣaḥīḥ. Ibn al-Qayyim said that it helps at any time when it is needed ([[IslamQA 128170|https://islamqa.info/en/answers/128170]]).",
          "One hadith praises Thursday, Monday and Tuesday and warns against the other days (Ibn Mājah 3487 — ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī). Imām Mālik avoided no day, and an-Nawawī said that nothing is proven that forbids a day ([[IslamQA 128170|https://islamqa.info/en/answers/128170]]).",
          "Cupping can leave burns, scars and infections. Tools used on more than one person without sterilising can pass on hepatitis B and C. In rare cases people became anaemic after repeated wet cupping, or bled inside the skull after cupping on the scalp ([[NCCIH|https://nccih.nih.gov/news/cupping]]).",
          "Someone who takes blood thinners, has a bleeding or clotting disorder, is pregnant, menstruating, elderly or under 18 should stay away from cupping unless a doctor agrees ([[WebMD|https://www.webmd.com/balance/guide/cupping-therapy?src=RSS_BLOGGER]])."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "foods",
        "em": "🌴",
        "t": "Foods the Prophet ﷺ named",
        "what": "ʿAjwah, talbīnah, olive oil, truffles, milk.",
        "story": [
          "The Prophet ﷺ spoke of seven ʿajwah dates in the morning {{Seven ʿajwah dates}}, of talbīnah, which soothes a sad heart {{Talbīnah for a sad heart}}, of olive oil from a blessed tree {{Olive oil}}, of truffles {{Truffles}} and of cow’s milk {{Cow’s milk}}. They are food first. Someone with coeliac disease should not eat barley {{⚠️ Barley has gluten}}, and nothing home-made belongs in the eye {{⚠️ Your eyes}}. One drink stands apart from all of them, and it comes from beside the Kaʿbah."
        ],
        "titles": [
          "Seven ʿajwah dates", "Which dates?", "Talbīnah for a sad heart", "⚠️ Barley has gluten",
          "Olive oil", "Truffles", "⚠️ Your eyes", "Cow’s milk"
        ],
        "pts": [
          "The Prophet ﷺ said that whoever eats seven ʿajwah dates in the morning will not be harmed by poison or magic that day (al-Bukhārī 5769). He also said that there is healing in the ʿajwah of al-ʿĀliyah, the upper part of Madīnah (Muslim 2048).",
          "Scholars differ: only the ʿajwah of Madīnah, all dates of Madīnah, or any dates ([[Dr Raza ʿAbdullāh Pasha|https://en.tohed.com/threads/protection-from-poison-and-magic-through-%CA%BFajwah-dates.8635]]). Whoever has swallowed poison needs emergency help at once: the hadith is about dates eaten before.",
          "ʿĀʾishah raḍiya llāhu ʿanhā had talbīnah cooked for the sick and the grieving. She heard the Prophet ﷺ say that it soothes the heart of the sick and takes away some of the sadness (al-Bukhārī 5417). It is a thin soup of barley flour with its bran (Ibn al-Qayyim, [[IslamQA 60311|https://islamqa.info/en/answers/60311]]).",
          "Barley contains gluten, so talbīnah is not for someone with coeliac disease ([[NHS|https://www.nhs.uk/conditions/coeliac-disease/]]).",
          "The Prophet ﷺ told us to eat olive oil and rub it on, because it is from a blessed tree (Ibn Mājah 3319 — ṣaḥīḥ). The Qurʾān too calls the olive a blessed tree (an-Nūr 24:35).",
          "The Prophet ﷺ said that truffles are a kind of manna, and that their water is a cure for the eye (al-Bukhārī 5708).",
          "Do not put home-made drops or anything not made for the eye into your eyes: it can cause infection and even loss of sight ([[American Academy of Ophthalmology|https://aao.org/eye-health/news/academy-warns-about-improper-use-of-products-in]]). Ask an eye doctor.",
          "The Prophet ﷺ said to take cow’s milk, because cows eat from every plant, and called it a cure ([[al-Ḥākim 8224|https://surahquran.com/Hadith-66220.html]] — ṣaḥīḥ per al-Albānī). It is a good food, and not a reason to leave the medicine you were given."
        ],
        "ev": ["q:md_olive"],
        "links": []
      },
      {
        "id": "zamzam",
        "em": "💧",
        "t": "Zamzam",
        "what": "Blessed water that is also food.",
        "story": [
          "Abū Dharr raḍiya llāhu ʿanhu lived for thirty days on Zamzam alone, and the Prophet ﷺ told him that it is blessed {{Blessed, and it is food}}. He also called it a cure for illness {{“A cure for illness”}}. Whether it is “for whatever it is drunk for” is a hadith on which scholars differ {{For whatever it is drunk}}. ʿĀʾishah raḍiya llāhu ʿanhā carried it home with her, and said that he had carried it too {{Taking it home}}. Some other remedies are less well known today."
        ],
        "titles": [
          "Blessed, and it is food", "“A cure for illness”", "For whatever it is drunk",
          "Taking it home", "Sitting or standing"
        ],
        "pts": [
          "Abū Dharr raḍiya llāhu ʿanhu lived for thirty days in Makkah on Zamzam alone. The Prophet ﷺ told him that it is blessed and that it is food (Muslim 2473).",
          "The Prophet ﷺ also called Zamzam a cure for illness ([[Ṣaḥīḥ at-Targhīb 1162|https://surahquran.com/Hadith-87551.html]] — ṣaḥīḥ per al-Albānī).",
          "“The water of Zamzam is for whatever it is drunk for” (Ibn Mājah 3062 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī). [[Shaykh Ghulām Muṣṭafā Ẓahīr Amanpūrī|https://en.tohed.com/threads/prophetic-medicine.293/]] also calls all its chains weak. By the rule of this app al-Albānī’s grading is followed.",
          "ʿĀʾishah raḍiya llāhu ʿanhā used to carry Zamzam water with her, and said that the Prophet ﷺ carried it (at-Tirmidhī 963 — ṣaḥīḥ).",
          "Ibn ʿAbbās raḍiya llāhu ʿanhumā gave the Prophet ﷺ Zamzam and he drank it standing (al-Bukhārī 1637). Sitting is better, and standing is allowed ([[Aḥkām wa Masāʾil|https://en.tohed.com/threads/virtue-of-drinking-zamzam-water-with-intention-and-in-a-seated-position.8704]])."
        ],
        "ev": [],
        "links": [
          ["🕋 Ḥajj & ʿUmrah", "#dua-s-hajjguide"]
        ]
      },
      {
        "id": "remedies",
        "em": "🧪",
        "t": "More remedies in the hadith",
        "what": "Costus, senna, henna, kohl, ash, cautery and camel’s milk.",
        "story": [
          "The Prophet ﷺ named costus {{Indian costus}}, senna {{Senna}}, henna for a wound {{Henna}} and ithmid for the eyes {{Kohl of antimony (ithmid)}}. Fāṭimah raḍiya llāhu ʿanhā stopped the bleeding of his wound at Uḥud with the ash of a mat {{Stopping the blood}}. He did not like cautery, though he used it when it was needed {{Cautery, the last choice}}. For several of these there is a warning beside them, because what is sold today can be harmful: read those on costus {{⚠️ Costus powder}}, senna {{⚠️ Senna is a strong laxative}}, kohl {{⚠️ Lead in kohl and surma}} and camel’s milk {{⚠️ Raw camel’s milk and urine}} before you try anything. One illness has its own chapter, because he spoke of it often."
        ],
        "titles": [
          "Indian costus", "⚠️ Costus powder", "Senna", "⚠️ Senna is a strong laxative", "Henna",
          "Stopping the blood", "⚠️ A wound today", "Kohl of antimony (ithmid)",
          "⚠️ Lead in kohl and surma", "Cautery, the last choice", "Fat of a sheep’s tail",
          "Camel’s milk and urine", "⚠️ Raw camel’s milk and urine"
        ],
        "pts": [
          "The Prophet ﷺ told people to use Indian costus (al-ʿūd al-hindī, qusṭ), because there are seven cures in it (al-Bukhārī 5692). He told the mothers not to press their children’s sore throats with a finger, and to use costus instead (al-Bukhārī 5713).",
          "A review of studies on costus asks for proper trials to confirm that it is safe ([[Heliyon 2024|https://pmc.ncbi.nlm.nih.gov/articles/PMC11422592]]). Herbs with similar names have also been mixed up with plants that damage the kidneys ([[FDA|https://www.accessdata.fda.gov/cms_ia/importalert_141.html]]). Ask a doctor or pharmacist before you take it, and before you give it to a child.",
          "The Prophet ﷺ recommended senna and sannūt, and said that there is healing in them for every disease except death (Ibn Mājah 3457 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī).",
          "It is not for children under 12 unless a doctor prescribes it, nor for people with a blocked bowel, Crohn’s disease, or heart or kidney problems. Ask a doctor in pregnancy ([[NHS|https://www.nhs.uk/medicines/senna/who-can-and-cannot-take-senna/]]).",
          "Salmā raḍiya llāhu ʿanhā, who served the Prophet ﷺ, said that he put henna on every wound or thorn prick (Ibn Mājah 3502 — ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī), and told people with pain in their legs to dye them with it (Abū Dāwūd 3858 — ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "At Uḥud Fāṭimah raḍiya llāhu ʿanhā washed the blood from the face of the Prophet ﷺ. When water did not stop it, she burnt a mat and put the ash on the wound, and the bleeding stopped (al-Bukhārī 5722).",
          "Press on it with a clean cloth. When the bleeding has stopped, rinse it with clean water and cover it. Call for emergency help if the bleeding does not stop ([[NHS|https://www.nhs.uk/common-health-questions/accidents-first-aid-and-treatments/how-do-i-clean-a-wound/]]).",
          "The Prophet ﷺ called ithmid the best kohl: it clears the sight and makes the lashes grow (Ibn Mājah 3497 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī).",
          "Kohl, kajal and surma on sale often contain a lot of lead, which is most dangerous for children ([[FDA|https://www.fda.gov/cosmetics/products/kohl-kajal-al-kahal-surma-tiro-tozali-or-kwalli-any-name-beware-lead-poisoning]]).",
          "The Prophet ﷺ said that he does not like to be cauterised (al-Bukhārī 5704), but he cauterised the wound of Saʿd ibn Muʿādh raḍiya llāhu ʿanhu himself (Muslim 2208). So it is allowed when nothing else helps, and better left otherwise ([[Shaykh Ghulām Muṣṭafā Ẓahīr Amanpūrī|https://en.tohed.com/threads/prophetic-medicine.293/]]).",
          "The Prophet ﷺ named the melted fat of the tail of a desert sheep as the cure for sciatica (Ibn Mājah 3463 — ṣaḥīḥ).",
          "People from ʿUkl and ʿUraynah became ill in Madīnah. The Prophet ﷺ told them to drink the milk and urine of camels, and they recovered (al-Bukhārī 5686).",
          "They can carry the MERS virus. People with diabetes, kidney failure, lung disease or weak immunity should not drink them raw. Cooking or pasteurising destroys the virus in milk ([[WHO|https://www.who.int/news/item/26-01-2018-update-on-mers-cov-transmission-from-animals-to-humans-and-interim-recommendations-for-at-risk-groups]])."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "fever",
        "em": "🌡️",
        "t": "Fever",
        "what": "“Cool it with water.”",
        "story": [
          "The Prophet ﷺ said to cool fever with water {{Cool it with water}}, and Asmāʾ raḍiya llāhu ʿanhā did so with the women who were brought to her {{How Asmāʾ did it}}. Fever also takes away sins {{It washes sins away}}. For a child, ask your doctor: today’s advice is not to undress or sponge him {{⚠️ A child with fever}}, and some signs mean that help is needed fast {{⚠️ When to get help fast}}. One sick person is a matter for a family. When a whole land falls ill, the Sunnah has a rule for that as well."
        ],
        "titles": [
          "Cool it with water", "How Asmāʾ did it", "With Zamzam", "It washes sins away",
          "⚠️ A child with fever", "⚠️ When to get help fast"
        ],
        "pts": [
          "The Prophet ﷺ said that fever is from the heat of Hell, so cool it with water (al-Bukhārī 5725).",
          "When a woman with fever was brought to Asmāʾ bint Abī Bakr raḍiya llāhu ʿanhumā, she made duʿāʾ for her and poured water inside the neck of her dress. She said that the Prophet ﷺ told them to cool it with water (al-Bukhārī 5724).",
          "Ibn ʿAbbās raḍiya llāhu ʿanhumā told a man with fever in Makkah to cool it with Zamzam water (al-Bukhārī 3261).",
          "The Prophet ﷺ said that fever takes away the sins of people as the furnace takes the dirt out of iron (Muslim 2575).",
          "Doctors today advise not to undress or sponge a child to bring a fever down. The hadith does not say how or for whom water is used, so ask your doctor about your child ([[NHS|https://www.nhs.uk/symptoms/fever-in-children/]]).",
          "Get medical advice urgently for a baby under 3 months with 38 °C or more, a baby of 3 to 6 months with 39 °C or more, or a fever of 5 days or longer. Call an ambulance for trouble breathing, a stiff neck, a rash that does not fade under a glass, a first seizure, blue or grey skin, or a child who is hard to wake ([[NHS|https://www.nhs.uk/symptoms/fever-in-children/]])."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "plague",
        "em": "😷",
        "t": "Epidemics and contagion",
        "what": "Stay out, stay in, and trust Allah.",
        "story": [
          "Do not enter a land where there is plague, and do not leave it, said the Prophet ﷺ {{Do not enter, do not leave}}. So ʿUmar raḍiya llāhu ʿanhu turned back from Syria: from the decree of Allah to the decree of Allah {{From Allah’s decree to Allah’s decree}}. The ill are kept from the healthy {{Keep the sick from the healthy}}, and still no illness spreads by its own power, only if Allah wills {{How both fit together}}. Whoever stays patiently has a reward like that of a martyr {{The reward of a martyr}}. In fear people reach for anything that promises a cure, so the next chapter tells what is not one."
        ],
        "titles": [
          "Do not enter, do not leave", "From Allah’s decree to Allah’s decree",
          "Keep the sick from the healthy", "“No contagion”", "How both fit together",
          "Those who care for the sick", "The reward of a martyr"
        ],
        "pts": [
          "The Prophet ﷺ said: if you hear of plague in a land, do not enter it. If it breaks out where you are, do not leave (al-Bukhārī 5728).",
          "ʿUmar raḍiya llāhu ʿanhu turned back from Syria because of plague. Abū ʿUbaydah raḍiya llāhu ʿanhu asked if he was running from the decree of Allah. He said: yes, from the decree of Allah to the decree of Allah. Then ʿAbd ar-Raḥmān ibn ʿAwf raḍiya llāhu ʿanhu told him that the Prophet ﷺ had said not to enter such a land (al-Bukhārī 5729).",
          "The Prophet ﷺ said that the ill should not be brought to the healthy (Muslim 2221). He told a man with leprosy who came to give his pledge that it was accepted and he could go back (Muslim 2231).",
          "The Prophet ﷺ also said that there is no contagion, and to run from the leper as from a lion (al-Bukhārī 5707). A bedouin asked about camels that catch mange from another camel. He asked: who gave it to the first one? (al-Bukhārī 5717)",
          "The people before Islam believed that illness spreads by its own power. The hadith denies that: it spreads only if Allah wills. And we are told to stay away from what causes illness (Ibn ʿUthaymīn, [[IslamQA 300907|https://islamqa.info/en/answers/300907]]).",
          "There is no blame on a doctor who mixes with patients who can infect him, as long as he takes every medical precaution ([[IslamQA 300907|https://islamqa.info/en/answers/300907]]).",
          "The Prophet ﷺ said that whoever stays patiently in his land during plague, knowing that only what Allah has written will reach him, has a reward like that of a martyr (al-Bukhārī 5734). A Muslim who dies of plague is a martyr (al-Bukhārī 5732)."
        ],
        "ev": [],
        "links": []
      },
      {
        "id": "haram",
        "em": "🚫",
        "t": "What is not a medicine",
        "what": "Allah did not put the cure in what He forbade.",
        "story": [
          "Someone told the Prophet ﷺ that he made wine only as medicine. It is not a medicine, he said, but a disease {{Wine is a disease}}. He forbade foul medicine {{Foul and poisonous things}}, and Allah created lawful medicine for every disease {{Forbidden substances}}. About medicine with a little alcohol in it scholars differ {{Medicine with some alcohol in it}}, so ask, and do not stop a treatment on your own {{Do not stop it on your own}}. Whoever is forced by need has no sin on him {{Forced by need}}. There is also a healing with no medicine in it at all: words."
        ],
        "titles": [
          "Wine is a disease", "Foul and poisonous things", "Frogs", "Forbidden substances",
          "Medicine with some alcohol in it", "Do not stop it on your own", "Forced by need",
          "What the Prophet ﷺ allowed"
        ],
        "pts": [
          "Ṭāriq ibn Suwayd raḍiya llāhu ʿanhu said that he made wine only as medicine. The Prophet ﷺ said that it is not a medicine but a disease (Muslim 1984).",
          "The Prophet ﷺ forbade foul medicine (Abū Dāwūd 3870 — ṣaḥīḥ per al-Albānī, isnād ḥasan per Zubair ʿAlī Zaʾī). In one narration it is explained as poison (at-Tirmidhī 2045 — ṣaḥīḥ).",
          "A doctor asked the Prophet ﷺ about using frogs in medicine, and he forbade killing them (Abū Dāwūd 3871 — ṣaḥīḥ per al-Albānī, ḥasan per Zubair ʿAlī Zaʾī).",
          "Using forbidden things as medicine is not right, for Allah created lawful medicine for every disease ([[Shaykh Mubashir Aḥmad Rabbānī|https://en.tohed.com/threads/is-it-permissible-to-use-haram-substances-in-medicine-islamic-verdict.12269]]).",
          "Scholars differ. The Fatāwā ʿUlamāʾ-e-Ḥadīth do not allow it, whether it intoxicates or not ([[Tohed|https://en.tohed.com/threads/is-it-permissible-to-use-alcohol-based-medicines-in-islam.4691]]). Ibn ʿUthaymīn saw no harm when the alcohol only preserves the medicine and has no effect that intoxicates ([[IslamQA 40530|https://islamqa.info/en/answers/40530]]).",
          "If your medicine has something doubtful in it, ask your doctor or pharmacist for another one, and ask a scholar about your case. Go on with the treatment until you have an answer: ask, for that is the cure for not knowing (Abū Dāwūd 336 — ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "Whoever is forced, without wanting it and without going too far, has no sin on him (al-Baqarah 2:173). Whether your illness is such a case is for a scholar who has heard it from you and your doctor.",
          "The Prophet ﷺ let az-Zubayr and ʿAbd ar-Raḥmān raḍiya llāhu ʿanhumā wear silk because of an itch (al-Bukhārī 5839), and told ʿArfajah raḍiya llāhu ʿanhu to wear a nose of gold when his silver one went bad (Abū Dāwūd 4232 — ḥasan). Silk and gold are otherwise forbidden for the men of this Ummah (an-Nasāʾī 5148 — ṣaḥīḥ)."
        ],
        "ev": ["q:md_forced"],
        "links": []
      },
      {
        "id": "ruqyah",
        "em": "📖",
        "t": "Ruqyah",
        "what": "Reciting the Qurʾān and the duʿāʾ of the Prophet ﷺ over the sick.",
        "story": [
          "Ruqyah is reciting over the sick, and it is allowed as long as there is no shirk in it {{What is allowed}}. A Companion recited al-Fātiḥah over a man who had been stung, and he was cured {{Al-Fātiḥah}}. The Prophet ﷺ recited the last sūrahs over himself {{The last sūrahs}}, and Jibrīl recited over him {{What Jibrīl recited}}. Amulets {{No amulets}} and fortune-tellers {{No fortune-tellers}} have no place in it, and it goes together with the doctor {{Together with medicine}}. People often ask for ruqyah because of one thing: the eye."
        ],
        "titles": [
          "What is allowed", "Al-Fātiḥah", "The last sūrahs", "A hand on the pain",
          "The right hand, and this duʿāʾ", "What Jibrīl recited", "Better not to ask others",
          "A fee", "No amulets", "No fortune-tellers", "Together with medicine"
        ],
        "pts": [
          "The Prophet ﷺ said that there is no harm in ruqyah as long as there is no shirk in it (Muslim 2200).",
          "The chief of a tribe was stung. One of the Companions raḍiya llāhu ʿanhum recited al-Fātiḥah over him and he was cured. The Prophet ﷺ smiled and asked how he knew that it is a ruqyah (al-Bukhārī 5736).",
          "When the Prophet ﷺ was ill he recited al-Falaq and an-Nās over himself and blew lightly. When he became too weak, ʿĀʾishah raḍiya llāhu ʿanhā recited them and wiped him with his own hand (al-Bukhārī 5735).",
          "ʿUthmān ibn Abī l-ʿĀṣ raḍiya llāhu ʿanhu had pain in his body. The Prophet ﷺ told him to put his hand on the place, say Bismillāh three times, and seven times ask Allah’s protection from what he feels and fears (Muslim 2202).",
          "The Prophet ﷺ wiped the sick with his right hand and asked the Lord of the people to take away the harm and heal: there is no healing but His, a healing that leaves no illness behind (al-Bukhārī 5743).",
          "When the Prophet ﷺ was ill, Jibrīl, peace be upon him, recited over him in the name of Allah, against everything that harms and every envious eye (Muslim 2186).",
          "Seventy thousand enter Paradise without reckoning: they do not ask for ruqyah, do not believe in omens, are not cauterised, and rely on their Lord (al-Bukhārī 5705). So recite over yourself first. You need nobody for it.",
          "Some Companions raḍiya llāhu ʿanhum took sheep for a ruqyah with al-Fātiḥah. The Prophet ﷺ said that the Book of Allah has the most right to a wage (al-Bukhārī 5737).",
          "The Prophet ﷺ called spells with shirk, amulets and love charms shirk (Abū Dāwūd 3883 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī). Whoever hangs something on himself is left to it (at-Tirmidhī 2072 — ḥasan per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī). He said that whoever hangs an amulet has committed shirk ([[Musnad Aḥmad 4/156|https://en.tohed.com/hadith/silsilah-sahihah/3122]] — ṣaḥīḥ per al-Albānī). An amulet with āyāt is also not allowed, by the stronger view ([[Fatāwā ʿUlamāʾ-e-Ḥadīth|https://en.tohed.com/ruling-on-wearing-amulets-and-quranic-verse-tawidh/]]). More: [[Minor shirk|shirk/minor]].",
          "The Prophet ﷺ said that whoever asks a fortune-teller about something, his prayer is not accepted for forty nights (Muslim 2230). Undoing magic with magic (an-nushrah) he called the work of Shayṭān (Abū Dāwūd 3868 — ṣaḥīḥ per al-Albānī, isnād ḥasan per Zubair ʿAlī Zaʾī).",
          "Ruqyah does not take the place of the doctor. The Prophet ﷺ did both: he recited over the sick (al-Bukhārī 5743), and he sent a doctor (Muslim 2207)."
        ],
        "ev": ["q:md_quran"],
        "links": [
          ["🍯 Ruqyah: the duʿāʾ to read", "#dua-s-ruqyah"]
        ]
      },
      {
        "id": "eye",
        "em": "👁️",
        "t": "The evil eye",
        "what": "It is real, and only Allah protects from it.",
        "story": [
          "The evil eye is real {{It is real}}. Whoever sees something he likes should ask Allah to bless it {{Pray for blessing}}. The Prophet ﷺ asked Allah’s protection for his grandsons {{Protecting children}}, and kept to the two sūrahs of refuge {{The two sūrahs of refuge}}. When the eye has touched someone, there is ruqyah {{Ruqyah for it}} and washing {{Washing}}. But do not live in fear of it, and do not blame every illness on it {{Do not live in fear of it}}. So the guide ends where it began: Allah alone cures. What is often said about health and is not proven stands in the last chapter."
        ],
        "titles": [
          "It is real", "Pray for blessing", "“Mā shāʾa llāh”", "Protecting children",
          "The two sūrahs of refuge", "Ruqyah for it", "Washing", "Do not live in fear of it"
        ],
        "pts": [
          "The Prophet ﷺ said that the evil eye is real (al-Bukhārī 5740). If anything could outrun the decree, it would be the eye (Muslim 2188). He also said that, after the decree of Allah, most of the deaths among his people are from the eye ([[aṭ-Ṭayālisī 1760|https://en.tohed.com/hadith/silsilah-sahihah/1733]] — ḥasan per al-Albānī).",
          "ʿĀmir ibn Rabīʿah raḍiya llāhu ʿanhu admired the skin of Sahl ibn Ḥunayf raḍiya llāhu ʿanhu, and Sahl fell to the ground. The Prophet ﷺ asked why anyone would kill his brother: if he sees something he likes, let him pray for blessing for him (Ibn Mājah 3509 — ṣaḥīḥ).",
          "The words proven in the Sunnah are a duʿāʾ for blessing, such as “bāraka llāhu laka”. The hadith that “mā shāʾa llāh, lā quwwata illā billāh” protects from harm is weak. Some scholars still recommend saying it, because of al-Kahf 18:39 ([[IslamQA 130786|https://islamqa.info/en/answers/130786]]).",
          "The Prophet ﷺ asked Allah’s protection for al-Ḥasan and al-Ḥusayn raḍiya llāhu ʿanhumā with His perfect words from every devil, every poisonous creature and every envious eye. Ibrāhīm, peace be upon him, did the same for his sons (al-Bukhārī 3371).",
          "The Prophet ﷺ used to seek refuge from the jinn and the eye of people. When al-Falaq and an-Nās came down, he used them and left the rest (at-Tirmidhī 2058 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī).",
          "The Prophet ﷺ saw a girl with a dark mark on her face. He said that the eye was on her, and that a ruqyah should be recited (al-Bukhārī 5739).",
          "If you are asked to wash because of the eye, then wash (Muslim 2188). The one whose eye it was made wuḍūʾ, and the one who was harmed washed with that water (Abū Dāwūd 3880 — ṣaḥīḥ per al-Albānī, ḍaʿīf per Zubair ʿAlī Zaʾī; Ibn Mājah 3509 — ṣaḥīḥ).",
          "A Muslim should not let suspicion and fear of the eye take over until it makes him ill (Shaykh ʿAbd al-Karīm al-Khuḍayr, [[IslamQA 89604|https://islamqa.info/en/answers/89604]]). Not every illness is the eye: see a doctor too, and do not accuse people."
        ],
        "ev": ["q:md_falaq"],
        "links": [
          ["🤲 Protection for children", "#dua-s-ruqyah"]
        ]
      },
      {
        "id": "left",
        "em": "ⓘ",
        "t": "Sayings left out",
        "what": "Well known, but weak, made up or not a hadith.",
        "titles": [
          "“The stomach is the house of disease”", "“We do not eat until we are hungry”",
          "“Fast and you will be healthy”", "Salt before food cures seventy diseases",
          "“What a believer leaves in his cup is a cure”", "Honey on three mornings a month",
          "“Take the two cures: honey and the Qurʾān”", "“The best medicine is the Qurʾān”",
          "No cupping on Tuesday", "“Do not treat yourselves with what is forbidden”"
        ],
        "pts": [
          "This is not a hadith. It is a saying of doctors, first of al-Ḥārith ibn Kaladah ([[Islamweb 7372|https://www.islamweb.net/en/printfatwa.php?id=7372]]).",
          "It is told of a doctor sent by al-Muqawqis, with no chain. Al-Albānī said that it has no basis ([[Islamweb 378094|https://islamweb.net/en/printfatwa.php?id=378094]]). What is ṣaḥīḥ is the hadith of the three thirds; see [[Keeping healthy|medicine/health]].",
          "The chain is weak ([[Tohed|https://en.tohed.com/threads/hadith-%E2%80%9Cfast-and-you-will-become-healthy%E2%80%9D-a-weak-narration.10512]]).",
          "Made up, said Ibn al-Jawzī, Ibn al-Qayyim, as-Suyūṭī and others ([[Islamweb 123097|https://www.islamweb.net/en/fatwa/123097/salt-saves-from-70-diseases]]).",
          "It has no basis ([[al-Albānī, Silsilah Ḍaʿīfah 78, at Tohed|https://en.tohed.com/hadith/majmua-daeef/chapter/505/sub/17774/]]).",
          "The hadith that no great trouble will touch whoever eats honey on three mornings each month is weak (Ibn Mājah 3450 — ḍaʿīf).",
          "As a hadith of the Prophet ﷺ this is weak (Ibn Mājah 3452 — ḍaʿīf per Zubair ʿAlī Zaʾī). Al-Albānī grades it ṣaḥīḥ only as the words of Ibn Masʿūd raḍiya llāhu ʿanhu.",
          "Weak in both places (Ibn Mājah 3501 — ḍaʿīf; Ibn Mājah 3533 — ḍaʿīf per al-Albānī). That the Qurʾān is a healing is in the Qurʾān itself (al-Isrāʾ 17:82).",
          "The hadith that Tuesday has an hour in which blood does not stop is weak (Abū Dāwūd 3862 — ḍaʿīf).",
          "With this wording the hadith is weak (Abū Dāwūd 3874 — ḍaʿīf). The meaning stands in ṣaḥīḥ hadith; see [[What is not a medicine|medicine/haram]]."
        ],
        "ev": [],
        "links": []
      }
    ]
  }
];
