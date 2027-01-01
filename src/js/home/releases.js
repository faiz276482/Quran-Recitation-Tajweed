/* 📣 What's new: one entry per release merged into main, newest first. Version X.Y.Z (owner's rule):
   X = a new change in the app's UI or functionality, Y = minor features, Z = bug fixes only.
   EVERY PR that reaches main adds its entry at the top and bumps the version by that rule.
   up = {"#older-section":["#new-page-inside", …]}: tags UPDATED and NEW, see new-tags.js. */
const RELEASES=[
 {v:"15.11.0",d:"2027-01-01",pr:73,t:"🕋 Ḥajj & ʿUmrah guide and savings, linked",up:{"#planner":[],"#dua-s-guides":[]},i:[
  "The Ḥajj & ʿUmrah guide now links to your Ḥajj savings and ʿUmrah savings in Deen & Duniya.",
  "Setting a new savings goal now has a link to the Ḥajj or ʿUmrah guide too."]},
 {v:"15.10.1",d:"2027-01-01",pr:71,t:"📤 Share a duʿāʾ in Urdu too",i:[
  "Fixed: a shared duʿāʾ had only Arabic and English. Its Urdu is now in the message and on the picture, also for the duʿāʾ from the Quran (with the translator’s name).",
  "Switch Arabic, English or Urdu off in the Share sheet to send only what you want. The picture changes at once: every choice is made ahead while the sheet is open, and removed from the phone’s memory when it is closed."]},
 {v:"15.10.0",d:"2027-01-01",pr:69,t:"🤲 44 more duʿāʾ from the Sunnah",i:[
  "36 Sunnah duʿāʾ that the app did not have yet, 23 of them in Sunnah Duas: well-being, an easy reckoning, faith that does not turn back, a spacious home, good character, refuge from debt, bad diseases and a hard heart, and more.",
  "The others stand where you need them: a debt as big as Mount Uḥud, lying down to sleep, leaving the masjid, visiting the sick, after a meal, strong wind, Ḥajj, the night prayer, forgiveness, and what to say by name for someone who brings charity.",
  "Every one is ṣaḥīḥ or ḥasan and names its hadith. On one of them (refuge from a bad spouse, child and friend) scholars differ, and its card tells both views.",
  "Two more well-known ones stay out because al-Albānī took his grade back; “Left out” says which.",
  "Fixed: Practise could not judge words that begin with “wa bil-” or “fa-wal-”, such as “wa bil-islām” in Morning or “fa-wallāhi” in hadith. It does now.",
  "Fixed: among the Names of Allah, al-Wāsiʿ had lost its first letter. It stands again as in al-Baqarah 2:115. al-Qawiyy stood with an added “la-” (“surely”); it is now taken from Hūd 11:66.",
  "Eight others of Ḥiṣn al-Muslim were missing because the app had no hadith for them. They are found in the three new books, with a ṣaḥīḥ or ḥasan grade from al-Albānī.",
  "New in Morning: said once, and the Prophet ﷺ guarantees to take you by the hand into Paradise (at-Targhīb wa-t-Tarhīb 972). Before, the app had only the wording for three times, which al-Albānī graded weak.",
  "New: turning over in bed at night, hearing thunder, fearing someone in power (two duʿāʾ), being praised, being ill, and when doubt comes into your heart.",
  "Each card names its hadith and grade, and a tap opens it. Five come from Companions, not from the Prophet ﷺ himself, and their cards say so.",
  "Three well-known ones stay out, because al-Albānī graded them weak as well: two he took back, one most likely. “Left out” now explains it, with the book.",
  "Fixed: “Protection of Īmān” under Duʿāʾ opened the guide Pillars of Īmān. It shows its duʿāʾ again."]},
 {v:"15.9.2",d:"2027-01-01",pr:68,t:"🔎 The duʿāʾ search finds what you type",i:[
  "Fixed: “adhan” found nothing, because the search wanted the exact letters of “adhān”. Now adhan, azan, azaan and adhaan all find it, and so do wudu and wuzu, ramadan and ramzan.",
  "Search duʿāʾ in English, Urdu or Arabic, with or without vowel marks, or in Urdu written with English letters, such as “sone ki dua” or “ghar se nikalne ki dua”.",
  "It now also finds the duʿāʾ from the Quran and whole sections, and shows the best match first. If no duʿāʾ has all your words, it shows the closest.",
  "The search inside a section and in the Tasbīḥ list works the same way.",
  "Adhān & Masjid now stands on the first tab of Duʿāʾ, after After Salah."]},
 {v:"15.9.1",d:"2027-01-01",pr:66,t:"📖 al-Adab al-Mufrad: the translation checked against a published one",i:[
  "The 🤖 English and Urdu of al-Adab al-Mufrad were compared with a published English translation, hadith by hadith (1,235 of 1,322), and every difference was settled from the Arabic.",
  "13 hadith are put right, above all the Urdu of 695, where a “not” too many turned the sense round. 26 have a new or clearer translator's note where the Arabic can be read in two ways.",
  "No scholar has checked the translation yet."]},
 {v:"15.9.0",d:"2027-01-01",pr:57,t:"📖 Three new hadith books, and al-Albānī's numbers",up:{"#hadith":["#hadith-adab","#hadith-mundhiri","#hadith-suyuti","#hadith-targhib","#hadith-jami","#hadith-sahihah"]},i:[
  "New book in the hadith library: al-Adab al-Mufrad, Imam al-Bukhārī's book on manners. All 1,322 hadith, with the numbers scholars cite.",
  "It also holds weak reports, so every hadith shows al-Albānī's grade. Where he graded only a part of it, the card says so and shows his own words.",
  "It has an English and an Urdu translation written by AI from the Arabic and read a second time by AI. They are marked 🤖, and no scholar has checked them. The English leaves out the chain of narrators. Each card also links to a published translation. The Arabic has no vowel marks. Your phone’s voice can read it aloud, but it adds the vowels itself and can get one wrong; Practise is left out.",
  "Search all books finds the hadith of all three new books, in Arabic, English and Urdu. When the same hadith is also in al-Bukhārī, Muslim or another book with its own chains, that card comes first and the new book is listed under it. Look at the grade: many hadith in the new books are weak. The search index is new, so phones that use this search download it once more (about 83 MB).",
  "Search all books puts the hadith you mean first more often, in all four ways of typing. It now also understands single Roman Urdu words like “gheebat” or “kalonji”, and words with a small spelling mistake.",
  "Where the app cites al-Adab al-Mufrad by its number, a tap now opens the hadith.",
  "Second new book: at-Targhīb wa-t-Tarhīb by al-Mundhirī, over 5,700 hadith that encourage good and warn against evil. It also holds weak and fabricated reports, so look at the grade first: most hadith show al-Albānī's grade and his number, with a link to read his entry online. The rest say that they are not graded here.",
  "at-Targhīb wa-t-Tarhīb has a 🤖 English and Urdu translation, written by AI from the Arabic and read a second time by AI. No scholar has checked it yet.",
  "Third new book: al-Jāmiʿ aṣ-Ṣaghīr by as-Suyūṭī with his additions, over 14,500 short hadith in the order of the alphabet. al-Albānī's Ṣaḥīḥ al-Jāmiʿ is made from this book. It also holds weak and fabricated reports, so nearly every hadith shows al-Albānī's grade and his number, with a link. The letters that name the source books are explained on each card.",
  "al-Jāmiʿ aṣ-Ṣaghīr has a 🤖 English and Urdu translation of every hadith, written by AI from the Arabic. No scholar has checked it yet.",
  "More than 4,000 hadith in the other books now show their number in al-Albānī's Ṣaḥīḥ at-Targhīb, Ṣaḥīḥ al-Jāmiʿ or aṣ-Ṣaḥīḥah, with a link. If his grade there differs from the one on the card, the card says so.",
  "“Search al-Albānī's books”, at the end of the hadith library, searches three of his own books live on Dorar.net: Ṣaḥīḥ at-Targhīb wa t-Tarhīb, Ṣaḥīḥ al-Jāmiʿ and aṣ-Ṣaḥīḥah. Type Arabic words, and you see the hadith from that one book with his number and grade.",
  "Search all books can now also say where to look in aṣ-Ṣaḥīḥah: up to six of al-Albānī's numbers that may fit your words, with links to an English and Urdu translation (tohed.com) and to the Arabic. The app holds no text of that book. It can be wrong, so read the entry itself.",
  "These three are look-ups, not books in the app: their text is protected, so none of it is saved, they need internet, and Dorar may not have every hadith.",
  "Hadith for offline now holds the three new books too, about 24 MB more. The card shows how much is left to save, and “✓ saved” when everything is on the phone; before, it always said 115 MB."]},
 {v:"15.8.0",d:"2026-12-31",pr:61,t:"Ḥajj and ʿUmrah savings for the family",up:{"#planner":[]},i:[
  "Choose “Only me” or “With family”: give how many are going and the cost for one, and the app works out the total.",
  "“Debts come first”, with its hadith and scholars, now shows while you set a goal, not only after saving it.",
  "Fixed: the list of months (or later years) was drawn as a very large box. It now opens as the app’s usual list."]},
 {v:"15.7.0",d:"2026-12-31",pr:60,t:"🗓️ Your year, Ḥajj and ʿUmrah savings, and My week",up:{"#planner":["#planner-hajj","#planner-umrah","#planner-week"]},i:[
  "Deen & Duniya has a third tab, Year: what is coming up (Ramaḍān, the ʿĪds, the days of Ḥajj, your zakat dates and yearly tasks), your goals, and the twelve months with their Hijri months.",
  "Ḥajj savings and ʿUmrah savings, each with its own goal: choose when and how much, note what you put aside, and see how much a month gets you there. A reminder is optional. It is only a note on your phone; the app holds no money.",
  "The hadith and the scholars’ answers on Ḥajj and ʿUmrah, debts, loans and zakāh on savings stand on the same page.",
  "My week, on the Day page and in the Year: your prayers and the Deen and Duniya tasks you ticked, side by side. It is not a score."]},
 {v:"15.6.0",d:"2026-12-30",pr:59,t:"📜 Tafsīr Aḥsan al-Bayān",i:[
  "New: Tafsīr Aḥsan al-Bayān by Hafiz Salahuddin Yusuf, in Urdu. It is now the first tafsīr under “History & scholars’ notes”, followed by al-Mukhtaṣar / as-Saʿdī and Ibn Kathīr.",
  "Its text was compared āyah by āyah with a second copy, and copying mistakes were corrected. Where this tafsīr has no note on an āyah, the app says so and offers the next one.",
  "If you read in English, al-Mukhtaṣar still opens first, because Aḥsan al-Bayān is in Urdu.",
  "The Urdu Ibn Kathīr now links to the printed edition reviewed by Hafiz Zubair ʿAlī Zaʾī (book scans)."]},
 {v:"15.5.0",d:"2026-12-30",pr:59,t:"🕌 Your own masjid",up:{"#mosque-finder":[],"#planner":[]},i:[
  "Mosque Finder: tap ⋯ on a masjid’s card and choose “Make this my masjid”. It then stands first in the list.",
  "The Deen & Duniya planner plans your day around the jamāʿat times of your masjid, and shows its name at the top of the day. Only confirmed times, or times you noted yourself, are used.",
  "You can also choose it in the planner’s ⚙. It is one choice for both, and a masjid you had already chosen in the planner is kept."]},
 {v:"15.4.0",d:"2026-12-30",pr:58,t:"🎙 The checker follows more of the tajweed rules",i:[
  "The checker now marks a long madd held too short: 4–5 counts before a hamza (munfaṣil and muttaṣil), 6 counts for madd lāzim. It was never checked before.",
  "Fixed: a missing qalqalah was never marked. The checker now marks a ق ط ب ج د that should bounce and does not.",
  "Fixed: a nūn said clearly where it should be hidden (ikhfāʾ) was often passed as right, above all between two words. Most of these are now marked.",
  "Fixed: a right stop in the middle of an āyah, with its bounce or its h, was sometimes marked wrong.",
  "Clearer words for a mistake: a mīm hidden before ب, a nūn that must be clear, and the silent l of al-.",
  "The tajweed notes now name every word a rule stands on, also in long āyāt, and the rules inside the opening letters of a sūrah. 40 long madds that had no colour have it now.",
  "It is still a learning aid and can be wrong: tap a word to compare with the qari, and confirm with your teacher."]},
 {v:"15.3.0",d:"2026-12-29",pr:56,t:"🌙 The life of the Prophet ﷺ, and Islamic medicine",up:{"#dua-s-guides":["#dua-s-seerah","#dua-s-medicine"]},i:[
  "New guide in All Islamic guides: the life of the Prophet ﷺ in order, from his birth to his passing, in 26 chapters. The battles each have their own chapter, with an overview first. Every chapter opens with its story, and small numbers in it lead to the points with their sources.",
  "New guide in All Islamic guides: Islamic medicine. Healing is from Allah, seeking treatment, patience, visiting the sick, honey, black seed, cupping, Zamzam, fever, epidemics, ruqyah, the evil eye and more, in 19 chapters.",
  "In both, every hadith is ṣaḥīḥ or ḥasan: al-Bukhārī, Muslim, the four Sunan and other books such as the Musnad of Aḥmad. Tap the reference to read it. The last chapter names well-known stories and sayings that are weak or false.",
  "In Islamic medicine, points marked ⚠️ say who can be harmed by a remedy, such as honey for a baby under one year, with the medical page they come from. The guide does not replace a doctor.",
  "All guides, How to pray, the Zakat rules and the duʿāʾ notes now say raḍiya llāhu ʿanhu, or its right form, after a Companion's name."]},
 {v:"15.2.0",d:"2026-12-28",pr:55,t:"🔊 Duʿāʾ and hadith in the player, share a guide",i:[
  "Duʿāʾ, hadith and the Quran duʿāʾ now play in the same player as the Quran: a seek bar, Pause and Resume, 5 seconds back and forward, speed (the natural Arabic voice too, at the same pitch) and the 🌙 sleep timer, which stops at the end of the duʿāʾ, hadith or āyah being read. Your phone's lock screen shows it too.",
  "Practise: “Listen first” now marks each word on the practise screen in green while it is read, with the player on top. The same for hadith.",
  "Before Sleep: “The last two āyāt of al-Baqarah” now shows both āyāt, 285 and 286. Before, only the last one was shown.",
  "The three Quls and al-Kāfirūn now read as one passage each: the whole Arabic, then the whole transliteration, then the whole meaning.",
  "Practise: a clear ✕ Exit at the top, and your phone's Back button now closes practise. Both bring you back to the same duʿāʾ or hadith. Its ⚙ now also has the Arabic voice and the real recording for Listen first.",
  "Fixed: the natural Arabic voice could not be chosen when it was not downloaded yet; the voice list showed it as chosen already. Choosing it now downloads it, and if that fails the app says so.",
  "Fixed: Practise, From memory, showed you the next word before you said it. It now stays hidden until it is heard, with only a dashed line under its place. Hint is there before you tap Recite too: it shows one word for a moment.",
  "Fixed: two duʿāʾ could sound at once, and Play all could go on over the one you tapped or over the practise page. What you tap now always plays alone.",
  "Fixed: Play all skipped duʿāʾ one after another if you had never chosen an Arabic voice. It now waits for your choice, then plays.",
  "Read along in the Quran now shows the tajweed colours and the stop signs, like the reader. Right, unsure and wrong show as a bar under the word. Tajweed colours in the reader's ⚙ switches them off here too.",
  "All Islamic guides now also lists Namaz and Zakat. A tap opens How to pray, or the Zakat rules, directly.",
  "While a duʿāʾ or hadith is read in a card, the card scrolls by itself so the words being read stay in sight, also on the last two āyāt of al-Baqarah and in practise.",
  "Share a guide: a share button at the top of every guide, of How to pray and the Zakat rules, and of All Islamic guides. It sends the link with a picture of the page: its title, what it is about and its chapters."]},
 {v:"15.1.0",d:"2026-12-27",pr:54,t:"💧 Three new guides",up:{"#dua-s-guides":["#dua-s-purify","#dua-s-iman","#dua-s-tawbah"],"#quran":[]},i:[
  "💧 Purification: wuḍūʾ and ghusl step by step, tayammum, wiping over socks, what breaks wuḍūʾ, menstruation.",
  "🌟 Pillars of Īmān: Allah, the angels, the books, the messengers, the grave, the Last Day and the decree.",
  "🤲 Tawbah & major sins: how to repent, and what to stay away from.",
  "▶ While the Quran plays, only the player stays at the bottom, and the words being read always stay in sight. ■ brings the other buttons back.",
  "Fixed: the phone kept showing the player in its notifications after the recitation had ended. Its clock now runs, and you can drag its bar.",
  "Tags: a section that got something says UPDATED, and the new thing inside it says NEW, until you open it.",
  "Every hadith in them is from al-Bukhārī or Muslim, or graded ṣaḥīḥ or ḥasan by al-Albānī. Find them in All Islamic guides.",
  "Rulings now name the scholar, Ahl-e-Hadith scholars first; tap a name to read his answer. Corrected in the older guides: a woman's shroud is three cloths, three ṭalāqs at once count as one, ʿaqīqah on the seventh day, a girl's head is shaved too, and the adhān in a baby's ear is not proven."]},
 {v:"15.0.0",d:"2026-12-26",pr:51,t:"📚 Guides as cards, and four new guides",up:{"#dua-s-guides":["#dua-s-virasat","#dua-s-janazah","#dua-s-nikah","#dua-s-newborn"]},i:[
  "Every guide now opens as cards: chapter, then its topics, then one swipe card for each. Prefer the old list? Tap List at the top. The app remembers your choice.",
  "The app remembers where you stopped, and marks what you have read.",
  "⚖️ New: Inheritance. Who gets how much and why, with a calculator. For hard families it gives no number and sends you to a scholar.",
  "💍 New: Nikāḥ. 🤍 New: Janāzah. 🍼 New: A new baby. Each line with its āyah or hadith.",
  "📚 Home has a new place for them: All Islamic guides. Pillars, Hajj & Umrah, Ramaḍān & ʿĪd and Bidʿah & Shirk moved in there too.",
  "🖼️ Share now makes a picture too: an āyah with its tajweed colours, a page of the Muṣḥaf, a hadith, a duʿāʾ or anything else, with the text under it. A long hadith becomes several pictures. You see them first. You can also save it, or share only the text.",
  "Cards or List is now your choice for duʿāʾ, hadith, the Namaz guide and the Zakat rules too. The app remembers it.",
  "Fixed: sharing a duʿāʾ from the Quran that has several āyāt sent only the first one.",
  "Counting duʿāʾ: a short buzz at each tap and a long one when the count is full. Then the next card comes by itself. You can switch that off in ⚙ of the duʿāʾ or Namaz page.",
  "Al-Ikhlāṣ, al-Falaq and an-Nās now stand on the card itself, one after the other, with transliteration and meaning.",
  "Namaz → After is now the same list as After Salah in Duʿāʾ & Dhikr, with search, Play all and ticks."]},
 {v:"14.0.0",d:"2026-12-26",pr:50,t:"🎨 A new look for the whole app",i:[
  "Every page has a clean new look, in light and dark: bigger text, colour icons, simple rows, and the settings behind one ⚙ at the top.",
  "Home: a green prayer card tells you the next prayer. 📍 Set your place from Home. Switch things on or off, or move them.",
  "☀️🌙 Light or dark: a sun and moon switch in the Home ⚙ changes the whole app. Until you touch it, the app follows your phone.",
  "Quran: the main buttons are now at the bottom of the reader. ⋯ beside a sūrah plays it, saves it or adds it to a collection.",
  "Tajweed colours are now on all Quran text in the app. Hadith numbers in the sūrah notes are links to the hadith.",
  "Hadith: one hadith on a card. Swipe, or use Before and Next at the bottom; tap the middle to go to a number.",
  "Quran: in Āyah by āyah, swipe left and right to go from one āyah to the next. On all swipe cards the open one stands out, the others are smaller and faded.",
  "Duʿāʾ: swipe from one duʿāʾ to the next, with a counter at the bottom of every one. Morning and evening adhkār remember what you have said, and start again for the next time.",
  "Reciting from memory has new screens: a wave while it listens, each word appears when it was heard, and after the check it is green, yellow or red. You see what to do next at the bottom. If many words come out wrong, the app offers a surer check of the same recording.",
  "Muṣḥaf: one page at a time is now the default (two pages is in its ⚙), and pages open faster.",
  "Namaz: learn the prayer in 20 cards, one step at a time, or choose a step.",
  "Full sūrah: “Tajweed in this āyah” (colours and notes) now opens under each āyah, like in the single āyah.",
  "Reciting in Full sūrah: how it checks and ✕ Exit stay at the top of the screen. The āyah you are reading stays in sight and stands out; the others are faded.",
  "Tajweed: stop signs and letter notes are easy to find. ⋯ More → “Tajweed in this āyah”, or “Colours” above a Muṣḥaf page. Every sign of the IndoPak script now has its meaning.",
  "Fixed: “Loading surah…” kept flickering when the installed app was opened for the first time. Saving for offline is now silent; “Use offline” on Home shows how far it is.",
  "Fixed: in the IndoPak script about 3,000 āyāt had a wrong note “Saktah: pause on this word”. Now only the eight places that have the sign show it.",
  "Fixed: in al-Baqarah 2:245 and al-Aʿrāf 7:69 the coloured text showed one extra small sīn after a word and called it a pause. It is gone.",
  "Tajweed notes: every āyah now names all its rules (before, at most five; about 1,360 āyāt have more now). Wrong notes and colours corrected in 3:13, 3:155, 3:166, 5:27, 8:41, 8:44, 34:16 and 75:27.",
  "Settings, questions, notes, scholars’ notes, sharing, Zakat amounts, backup and more now open as clear sheets. Hadith has its own text size in ⚙.",
  "Downloads: the checker, the natural voice and the meaning search now show their full size from the start, and say when they are getting ready. The model runner is no longer downloaded twice.",
  "Mosque Finder: the reward for adding a missing masjid or a correct jamāʿat time, with the hadith.",
  "“A learning aid, not a teacher” is folded; open it and the app remembers that.",
  "Tasbīḥ: a new “Big circle” counter in ⚙. Hifz, khatm, planner, Zakat, Mosque Finder, calendars and Storage are easier to read.",
  "Bookmarks: one sign everywhere (it was a star in some places), and buttons to show only Quran, hadith, duʿāʾ, pages or notes.",
  "“A learning aid, not a teacher” links to the teachers page, with Al-Bayaan Academy recommended there."]},
 {v:"13.0.0",d:"2026-12-25",pr:49,t:"🗓️ Deen & Duniya planner",i:["New on the home screen: Deen & Duniya. Plan your day around the five prayers: put any task, like “Go to office” or “Read a book”, after Fajr, after Dhuhr and so on. As the prayer times move through the year, the tasks move with them.","A long task, like office, stops for each prayer and goes on after it. If a clock time falls on a prayer, the app offers to put the task after it.","Repeat a task every day, on some days, monthly or yearly (also by the Hijri date). Change or skip a single day.","Choose your masjid in ⚙ and the day follows its jamāʿat times. Your khatm and hifz parts show by themselves.","Month: Hijri and English dates together, and one tap for the Monday and Thursday fasts, the white days and charity.","🪙 Zakat dates: each kind of wealth has its own date. If you paid zakat six months ago and then inherited money, the inheritance gets its own Hijri year from the day you received it, or you can choose to pay it early with the rest. Savings, gold, trade goods, animals and harvest too, each with the ruling and its source.","Tasbīḥ counter: a search box in the dhikr list (English, Urdu, Arabic, or typed like “subhanallah”).","🌱 While you add a task, the app suggests the sunnah of that time: tahajjud, Ḍuḥā, witr, morning and evening adhkār, al-Mulk before sleep, al-Kahf on Friday. It also tells you when tomorrow is a sunnah fast. Each one shows its hadith with the grading and what the Salafi scholars say; where they differ, it says so. You can switch the suggestions off in ⚙.","Not finished yesterday? The app asks: move to today, I did it, or let it go.","🔔 Reminders for any task, and 📅 Add to Google Calendar (or a calendar file for any other calendar app). The app cannot change your calendar, so when you delete or change a task that you sent there, it reminds you to do the same in the calendar."]},
 {v:"12.1.1",d:"2026-12-25",pr:48,t:"Another missing masjid added",i:["Mosque Finder: Masjid-e-Umar Farooq (1 Tanti Bagan Road, Kolkata) was missing from the list and is now in it."]},
 {v:"12.1.0",d:"2026-12-25",pr:46,t:"Any minutes for Maghrib, and a missing masjid added",i:["Mosque Finder → Jamāʿat times: for Maghrib you can now choose “Other minutes” and type how many minutes after sunset (0 to 30). It also shows what clock time that is today.","Mosque Finder: Bado Jame Masjid (Tanti Bagh, Kolkata) was missing from the list and is now in it. If yours is missing, tap “Suggest a missing masjid”."]},
 {v:"12.0.1",d:"2026-12-25",pr:45,t:"Hadith search: better order and better Roman Urdu",i:["Hadith search: when your words stand together in a hadith, word for word, it no longer stays below much weaker results.","Roman Urdu: everyday words are read correctly now: wo, usne, uske, usko, maine, zakat, sood, gussa, gareeb and more.","Roman Urdu: small spelling slips are understood, like “nijaad” for najaat or “jhooth” for jhoot. The app tells you when it corrected a word (“nijaad” read as نجات), and one tap switches to the other reading.","The Quran search reads Roman Urdu the same way."]},
 {v:"12.0.0",d:"2026-12-25",pr:44,t:"📖 Khatm and hifz plans, audio with the screen off, a new player",i:["Continue reading: a new card on the home screen takes you back to the sūrah and āyah where you stopped.","Khatm plan: finish the whole Quran by a date, by pages or juz a day, or in Ramaḍān. It shows today’s part, and if you miss a day it shares the rest over the days left. You can split each day over the five prayers.","“✓ Read up to here” saves your place at the end of a page, at the end of a section or on any āyah, in all three reading views. Turning pages never counts by itself. You can also type the page you reached in a printed Madani muṣḥaf.","Optional daily reminder, off until you turn it on.","Muṣḥaf: tap an āyah, then 📖 Meaning, to see its translation, notes and tafsīr. “← Back to Muṣḥaf” brings you back to that āyah.","🔊 Recitation goes on when you leave the app or turn the screen off: the next āyah, the whole sūrah and whole collections. Your phone’s lock screen shows the āyah with Pause and Next.","A tidier player at the bottom: a big Pause button, the seek bar, 5 seconds back and forward, speed, and a 🌙 sleep timer (after 1 āyah or 10–60 minutes; it always finishes the āyah first).","⤓ Save audio: keep your qari’s recitation of a section or a whole sūrah on your phone and play it without internet. Delete it on the sūrah page or in Storage. If another qari’s audio is saved, the app asks whether to keep both.","🧠 Hifz revision plan (Quran page): add what you know by heart (a whole sūrah, up to where you stopped, or one āyah such as Āyat al-Kursī), see what to revise today and which āyāt to learn next, before and after it, and practise the words the recitation checker found wrong. What you know well comes back later, what is weak comes back sooner.","🕋 Qaḍāʾ prayers counter (Namaz → Attendance) and 🌙 missed fasts counter (Ramaḍān guide and calendar), with the evidence. Prayers left on purpose are not counted: the page shows what the Sunnah gives instead, repentance and voluntary prayers.","🎓 Scholars: on every hadith and in both meaning searches, a Google search kept to Salafi / Ahl-e-Hadith scholars’ sites.","Every link inside the app now has a way back: “← Back to …” returns you to the exact place you came from.","Buttons now look the same across the reader, and nothing sits under the Netlify badge any more."]},
 {v:"11.4.1",d:"2026-12-25",pr:43,t:"The Quran font is now inside the app",i:["Fixed: if the Quran font could not load (weak or no internet), some letters could be missing on screen in the coloured text. The font now comes with the app, so every letter shows. The Quran text itself was always complete."]},
 {v:"11.4.0",d:"2026-12-24",pr:42,t:"Pinch to resize the Muṣḥaf text",i:["Muṣḥaf: pinch out with two fingers for bigger Arabic, pinch in for smaller (70–200 %). The size is remembered.","The Muṣḥaf now has its own text size: changing it does not change Āyah by āyah or Full surah.","Fixed: making the text bigger in Muṣḥaf → ⚙ cut off the bottom of the page. Now the page grows with it.","Arabic text size is now the first choice in ⚙ (Āyah by āyah, Full surah and Muṣḥaf)."]},
 {v:"11.3.0",d:"2026-12-24",pr:41,t:"Better Pause and Resume, one loading sign everywhere",i:["The bottom player now works with your phone’s Urdu voice: Pause, Resume (it carries on from the same place), Stop, the seek bar and speed.","Pausing while an āyah is still loading now really pauses it.","If your qari’s recording can’t load, al-ʿAfāsī plays and the app tells you. If nothing can load, it says why instead of stopping silently.","Every page and download now shows the same loading sign. The checking card has a progress bar for long recordings.","✨ Find an āyah by its meaning: ▶ Listen highlights the words as they are read.","🎯 Practise this word: ▶ Your recording plays what the microphone captured, and the app shows the sounds the checker heard. The words to say stay on the screen, each new try replaces the old result, and a word that joins to the one before it may be said joined or on its own. The practice sheet for duʿāʾ and hadith has both for the whole recording.","Any download can be stopped midway: tap ■ Stop on the download bar or in Storage. It asks first. Storage cards are also tidier. A stopped High checker goes back to Standard, a stopped Arabic voice to your phone’s voice.","Opening a sūrah or the Zakat calculator from a link for the first time no longer shows this What’s new board.","Many copies in the app’s code were joined into one, so all screens behave the same."]},
 {v:"11.2.0",d:"2026-12-23",pr:38,t:"Translation audio in the Muṣḥaf, smoother page turns",i:["Muṣḥaf → ⚙ → Listen plays: Qari, Translation, or Qari + translation (English or Urdu; Urdu as a recording or in your phone’s voice). The āyah stays highlighted while its translation plays.","This choice is shared with Āyah by āyah and Full surah.","Going back a page is fixed: in One page the open page now lifts off the earlier one, instead of folding over with its own text on the back.","Swiping a page no longer jumps when the fold starts or when you let go."]},
 {v:"11.1.0",d:"2026-12-23",pr:37,t:"Delete your votes for one masjid",i:["Mosque Finder → Jamāʿat times: ✕ beside “✓ Your vote” removes your vote for that prayer.","“🗑 Delete my votes for this masjid” removes all of yours there. If nobody else gave that time, it disappears for everyone; a time that is already confirmed stays."]},
 {v:"11.0.1",d:"2026-12-23",pr:36,t:"Your own jamāʿat vote is clearer",i:["Mosque Finder: a time you added or voted for now just says “✓ Your vote”, with no button. It always counted as one vote; tapping again never added another.","Votes end after 60 days. In the last two weeks “↻ Still right? Renew” appears, so you can keep yours."]},
 {v:"11.0.0",d:"2026-12-23",pr:35,t:"👥 Jamāʿat times shared by everyone",i:["Mosque Finder: add your masjid’s jamāʿat times and everyone sees them. No account is needed. Tick all the times that are right and send your votes together.","Each time you add counts as one vote. When 3 people agree, on at least 2 different days, it is marked ✓ Confirmed; until then it says Unconfirmed.","See a wrong time? Add the right one and people can vote for it. As soon as one person gives another time, the confirmed one is marked ⚠ Contested; 5 people are needed to replace it.","Votes are possible only in the installed app (add it to your home screen); in the browser you can see all times.","You must be within 1 km of the masjid to add or confirm a time. Your phone checks this itself; your location is not sent.","Some masjids pray Jumuʿah twice: you can add a second Jumuʿah time, for everyone or only for yourself. It needs 5 votes to be confirmed. Until then the app warns you not to rely on it, and anyone can report a false one: enough reports remove it.","The masjid list loads by itself as you scroll, and changing the distance is instant.","The times are saved on your phone, so they also show offline, and only changes are downloaded: at most once an hour, plus two ↻ Refresh taps an hour.","You can still note times only for yourself, and delete your votes whenever you like."]},
 {v:"10.1.0",d:"2026-12-22",pr:33,t:"The app is now called Quran Tajweed Reader",i:["One name everywhere: Quran Tajweed Reader. Nothing else changes: the web address, your bookmarks, settings and old backup files all stay the same.","Share this app: the message now has the new name and also mentions hadith, prayer times and Mosque Finder.","If the app is installed on your phone, the name under its icon can take a few days to change, or you can remove it and install it again (export a backup first, from Storage & data)."]},
 {v:"10.0.0",d:"2026-12-22",pr:32,t:"📍 Mosque Finder",i:["New on the home screen: Mosque Finder lists the masjids near you (or near any city you search), nearest first, with distance and Directions. Choose 1, 3, 5 or 10 km.","Note the jamāʿat times from your masjid’s board and the app shows the next jamāʿat with a countdown. Maghrib follows the sunset by itself. The times stay on your phone and go into your Backup.","The list of about 125,000 masjids worldwide is the app’s own: your location is not sent to a map service, and the areas you open work offline. Some masjids may be missing or marked “Location not confirmed”: use ⋯ → Report a mistake to correct one, or suggest a missing one, for everyone (no account needed). The app never guesses a jamāʿat time."]},
 {v:"9.1.0",d:"2026-12-21",pr:31,t:"🔊 Āyah search: listen to the translation too",i:["Find an āyah by its meaning: a new “⚙ Listen & translation” button at the top sets what ▶ Listen plays (qari, translation, or qari then translation), the translation language (English or Urdu), the Urdu translation and its audio, and the qari. They are the same settings as the Quran reader’s.","Each result now shows the Urdu translation you chose (Junagarhi or Jalandhry) and names it under the text."]},
 {v:"9.0.1",d:"2026-12-21",pr:30,t:"📜 Find an āyah by typing its Arabic",i:["Find an āyah by its meaning: type an āyah in Arabic and it now comes first with 🎯 100% “📜 Exact āyah”. Āyāt that hold your Arabic word for word come right after it.","Arabic typed on a phone keyboard (plain alif, or an Urdu keyboard’s ی ک ہ) now matches the Qurʾān’s own script, so Arabic searches find the āyah more often."]},
 {v:"9.0.0",d:"2026-12-21",pr:29,t:"✨ Find an āyah by its meaning",i:["New: on the Quran list, “✨ Find an āyah by its meaning”. Type what you remember of an āyah (English, Urdu, Roman Urdu or Arabic) and the app lists the āyāt whose meaning is closest, each with its Arabic, English and Urdu, ▶ Listen, the āyāt before and after, and Open in reader.","It compares your words with the Arabic, the two translations and the al-Mukhtaṣar tafsīr of every āyah, on your phone. It uses the same search model as the hadith search, so only a small extra index (about 11 MB) downloads the first time.","The Urdu translation of the Qurʾān is now Maulana Muhammad Junagarhi’s, the translation the Ahl-e-Hadith use (it replaces Jalandhry online and Maududi offline). It is built in, so it also works offline.","New in the reader’s ⚙ Settings: “Urdu translation” (Junagarhi or Jalandhry) and “Urdu translation audio” (the recording, which reads Jalandhry’s wording, or your phone’s voice reading the Urdu shown on screen).","It finds āyāt by meaning, so always read the āyah itself: in tests it put the right āyah first for 536 of 600 searches (most misses were searches that describe an āyah in very different words, or stories told in several sūrahs).","Āyāt with the same words (for example 26:109, 127, 145, 164 and 180) come as one card that lists the others.","The 🎯 score is stricter for āyāt, so a saying that is not in the Qurʾān rarely looks “very close”; read the āyah before quoting it.","🗄️ Storage & data: new “⤓ Download everything” button saves all the app needs to work without internet in one go, including the hadith in Arabic, English and Urdu. Saved hadith are listed by language, so you can delete the Urdu (or English, or Arabic) alone. Anything you delete there can be downloaded again from its card (now also the model runner, the adhan sound and other saved files). The Qurʾān search index is listed with the hadith one, and the two search histories can be deleted apart."]},
 {v:"8.2.0",d:"2026-12-21",pr:26,t:"✨ Smart hadith search: Bukhārī and Muslim first",i:["New option “Bukhārī and Muslim first”: when the same hadith is in several books, its copy in Ṣaḥīḥ al-Bukhārī is shown first, then Ṣaḥīḥ Muslim, then Abū Dāwūd and at-Tirmidhī when graded ṣaḥīḥ, and the list of other places follows the same order. With it off, the closest wording comes first, as before.","The box with the same hadith in other books is easier to see, with a “Tap to read them” button.","Smart search leaves out the chain of narrators in more of al-Bukhārī's Urdu (6,843 of 7,019 hadith, up from 6,039) when it compares meanings.","The search index downloads once more (about 49 MB) the next time you search."]},
 {v:"8.1.0",d:"2026-12-21",pr:25,t:"🕌 Namaz: P for period days, and an after-prayer fix",i:[
  "Tap counters and the Tasbīḥ now share one count: open the Tasbīḥ from a duʿāʾ card and it carries on from the card’s count; come back and the card shows the Tasbīḥ count.",
  "Prayer attendance: long-press a prayer circle to mark it P (period or bleeding after childbirth) — for one prayer, the rest of the day or the whole day. A woman does not pray then and does not make those prayers up (al-Bukhārī 306, 321; Abū Dāwūd 311), so P prayers are left out of your % and never break your streak. Tap a P to remove it.",
  "Namaz → After prayer: “Lā ilāha illā llāhu … yuḥyī wa yumītu …” now has its ×10 tap counter and the “Count it in the Tasbīḥ counter” link, and says what it is for: after Fajr (at-Tirmidhī 3474) and after Maghrib (at-Tirmidhī 3534)."]},
 {v:"8.0.0",d:"2026-12-20",pr:24,t:"📖 Muṣḥaf: read the Quran like a printed page",i:[
  "A third reading mode next to Āyah by āyah and Full surah: the surah on real Madani muṣḥaf pages, Arabic only — no translation, transliteration or history.",
  "Pages look like a printed muṣḥaf: framed page, a ruled line under every line, surah header and Bismillāh, juz and page number.",
  "Turn pages right-to-left like a real muṣḥaf, with a real page curl that follows your finger from the corner: swipe right (or drag the left corner) for the next page, left for the previous one. ‹ Next page sits on the left. Scrolling up and down never turns a page, and a short drag springs back.",
  "Page turn (Settings): Two pages — one page in focus; the other page of the open spread slides in, and turning beyond it zooms out to show both pages while the leaf folds — or One page.",
  "Pages turn into the next or previous surah too.",
  "Each page is only as tall as its own text, so short pages leave no empty space below.",
  "Night mode: Arabic everywhere in the app now uses the Muṣḥaf's gentler colours (warm off-white text, calmer tajweed colours).",
  "🔖 Bookmark a page (listed in Home → Bookmarks) and 📤 share a link that opens that page.",
  "🎨 Tajweed colour key folded away above the pages.",
  "‹ Next surah / Previous surah › buttons; turning past the last page carries on into the next surah.",
  "Tap an āyah and a floating ▶ Play button appears right there, so you need not scroll back up.",
  "▶ plays the chosen qari from any āyah you tap; pages turn by themselves, and Focus dims the other āyāt and follows each word.",
  "Easy on the eyes at night: a warm dark page with soft text and calmer tajweed colours.",
  "Settings: script, qari, page turn (two pages / one page), focus, tajweed colours and text size.",
  "Text size controls (Arabic, and transliteration / translation) in the settings of every Quran view.",
  "Tasbīḥ: ⚙ Settings now let you choose the voice (Arabic, Urdu, English) and the qari.",
  "Also fixed: the version chip squeezed the home screen title; the smart hadith search’s “Ignore narrator names” option is laid out clearly."]},
 {v:"7.1.0",d:"2026-12-20",pr:23,t:"What’s new board and duʿāʾ section bookmarks",i:[
  "The app now has a version number, shown at the top of the home screen next to ⚙. Tap it to see what changed in every release.",
  "After an update, this window opens once by itself so you can see what’s new.",
  "“☆ Bookmark this section” at the top of every duʿāʾ section and guide (Salah, Morning, How to pray …). Tap again to remove.",
  "★ Saved lists your sections first, then single duʿāʾ; saved sections also show a ★ on their card.",
  "Home → Bookmarks lists them too, and Backup keeps them."]},
 {v:"7.0.0",d:"2026-12-19",pr:21,t:"🗄️ Storage & data",i:[
  "A new page, opened from a home banner, shows how much space each download takes: recitation checker models, natural voice, smart search, saved hadith, Quran text, adhan sound and the app itself.",
  "Download or delete each one, whole or a part at a time. Whatever you delete goes back to its default choice.",
  "Delete one kind of your own data at a time (bookmarks, collections, scores, attendance, Tasbīḥ, Zakat, search history, place, settings).",
  "Backup (export / import / copy) is on this page too; importing now keeps a collection’s items and groups.",
  "“Reset the whole app” returns the app to how it was when first opened (asks first).",
  "Fixed: the smart search download now shows its progress like the recitation checker does."]},
 {v:"6.0.0",d:"2026-12-19",pr:20,t:"✨ Smart hadith search",i:[
  "Find a hadith by its meaning: type what you remember in English, Urdu (also Roman Urdu) or Arabic.",
  "Results are the normal hadith cards with their gradings, sorted by a 🎯 match score; the same hadith in other books is grouped under “📚 also in”.",
  "Runs on your phone (one-time download), so it also works offline. Search history with edit and delete."]},
 {v:"5.1.0",d:"2026-12-15",pr:18,t:"Smoother dragging",i:[
  "When you drag collection items or home tiles, the lifted item follows your finger and the others slide into place."]},
 {v:"5.0.1",d:"2026-12-15",pr:17,t:"Fix: text selected while dragging",i:[
  "A long press to drag a collection item or home tile no longer selects text on phones."]},
 {v:"5.0.0",d:"2026-12-15",pr:16,t:"📁 Collections you can play",i:[
  "▶ Play a whole collection in the floating player (pause, stop, speed); each item can repeat 1–99 times; drag to reorder.",
  "Add single āyāt or āyah ranges, not just whole surahs; put items into groups that repeat as a block.",
  "Bismillāh is recited before each surah (never doubled before al-Fātiḥah, none before at-Tawbah).",
  "Removing an item, group or collection asks first."]},
 {v:"4.6.0",d:"2026-12-15",pr:15,t:"Next / previous surah in full view",i:[
  "Buttons under the āyah list in the full-surah view open the previous or next surah."]},
 {v:"4.5.0",d:"2026-12-15",pr:14,t:"Separate transliteration and colour key",i:[
  "In the reader’s ⚙ settings, transliteration and the colour legend / tajweed notes now have their own switches."]},
 {v:"4.4.0",d:"2026-12-15",pr:13,t:"Āyah jump in every surah",i:[
  "The “Āyah # / Go” row now shows in short surahs too."]},
 {v:"4.3.0",d:"2026-12-15",pr:12,t:"New Quran reader layout",i:[
  "Top bar with the mode switch and one ⚙ Settings sheet for both views.",
  "Playback speed 0.5×–2× and a new seek bar in the floating player; the playing āyah stays clear of the player.",
  "Full view: Listen / Practise and icons on each āyah; notes open inside the card.",
  "Long-press an icon to see what it does.",
  "Fixed: a word in 4:45 lost a letter while playing; “Practise this word” cut quiet words short."]},
 {v:"4.2.2",d:"2026-12-15",pr:11,t:"Fix: Dorar link shown twice",i:[
  "Cards like Muwaṭṭaʾ 1389 showed “Search on Dorar” twice; now once."]},
 {v:"4.2.1",d:"2026-12-15",pr:9,t:"Fix: attendance percentage",i:[
  "The 30-day attendance % no longer drops while the current prayer’s time is still running."]},
 {v:"4.2.0",d:"2026-12-15",pr:8,t:"Disputed hadith gradings checked",i:[
  "93 of 95 hadith where sources disagree on the grading were checked against al-Albānī’s own books and Dorar; cards show what was found and never claim one scholar is right."]},
 {v:"4.1.0",d:"2026-12-14",pr:7,t:"Safer AI translations and Resync",i:[
  "Every AI-written Urdu translation had a second review; AI text is now hidden until you tap to show it.",
  "Shared hadith carry a warning above each kind of translation.",
  "Duʿāʾ citations fixed; Muslim numbers shown as commonly cited.",
  "Offline: “Resync” updates hadith you already saved."]},
 {v:"4.0.0",d:"2026-12-13",pr:6,t:"Hadith in English and Urdu together",i:[
  "English and Urdu show together under the Arabic, each can be hidden.",
  "AI-written Urdu (labelled 🤖) where the data has none; missing Arabic filled from another source with a note.",
  "⚠ Cautions and Google / Dorar links on doubtful gradings.",
  "Attendance: mark a prayer as qaḍāʾ (one tap after its time, double tap = on time)."]},
 {v:"3.0.0",d:"2026-12-10",pr:5,t:"Tasbīḥ, calendars, attendance and your own home screen",i:[
  "New tools: Tasbīḥ counter, Hijri calendar and converter, Ramaḍān calendar.",
  "Namaz: night times (sunset, thirds, midnight), city search, ✅ prayer attendance with streaks.",
  "Home screen: date and weather, today’s prayers, ʿĪd and Ramaḍān greetings; reorder or hide anything with ⚙."]},
 {v:"2.0.0",d:"2026-12-08",pr:4,t:"New recitation checker controls and offline use",i:[
  "One set of checker controls everywhere: Standard / High accuracy, One go / Double run, ↻ Re-check the last recording, ■ Stop.",
  "🎯 Practise a wrong word again on its own or with its neighbours.",
  "Installed app: the Quran text saves for offline use, and hadith can be saved too (📥 Use offline).",
  "“⚖ Scholars differ” notes with Dorar links on duʿāʾ cards."]},
 {v:"1.1.0",d:"2026-12-07",pr:3,t:"🧠 Practise duʿāʾ and hadith",i:[
  "Practise on duʿāʾ and hadith cards: read along or recite from memory, with live word marking and a check.",
  "Read along in hifz practice; start from any āyah; play from a chosen āyah.",
  "Fixed: long checks were slow, the Listen button sat too low, the install button always showed."]},
 {v:"1.0.0",d:"2026-12-06",pr:1,t:"Quran Tajweed Reader — first release",i:[
  "Quran: all 114 surahs in Madani or Indo-Pak script with colour-coded tajweed, transliteration, English and Urdu meanings and tafsīr.",
  "Listen to 12+ qāris with each word highlighted as it is recited.",
  "Recite from memory: the recitation checker runs on your phone — after each āyah (every word marked with tajweed notes) or live, word by word (hifz practice); Standard or High accuracy; recordings never leave the phone.",
  "Hadith: al-Bukhārī, Muslim, Abū Dāwūd, at-Tirmidhī, an-Nasāʾī, Ibn Mājah and more, with gradings, read-aloud, bookmarks and notes.",
  "Duʿāʾ & Dhikr: morning and evening adhkār, daily duʿāʾ, Feelings, Names of Allah — authentic only, weak ones listed apart with their gradings.",
  "Namaz: prayer times, how to pray step by step, joining late, adhkār after prayer, and the other prayers (janāzah, ʿĪd, eclipse, istisqāʾ, Sunnah prayers).",
  "Guides: Pillars of Islam, Ḥajj & ʿUmrah, Ramaḍān & ʿĪd, Bidʿah & Shirk.",
  "Zakat calculator following Shaykh Dil Muhammad Salafi’s lessons, with other scholars’ views as options.",
  "Qibla compass, bookmarks, collections, backup and restore, share, installable app.",
  "“Report an issue” link; the app’s own code is under the Apache-2.0 licence (Quran, hadith and duʿāʾ sources keep their own terms)."]}];
const APP_V=RELEASES[0].v;
function relCmp(a,b){const x=a.split(".").map(Number),y=b.split(".").map(Number);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]-y[i];return 0}
function relKind(r,i){const n=RELEASES[i+1];if(!n)return "";const a=r.v.split("."),b=n.v.split(".");return a[0]!==b[0]?"Major":a[1]!==b[1]?"Feature":"Fix"}
/* a big sheet over the home screen (What's new, Customize home): title, Done button (#done), closes on Done, outside tap or Esc */
function hmSheet(id,label,title,done,html){return popUp(id,label,`<div class="hmbox"><div class="hmhd"><b>${title}</b><button type="button" class="lkgo" id="${done}">Done</button></div>${html}</div>`,{cls:"hmsheet",close:"#"+done})}
function relOpen(){const seen=store.get("rel-seen");
  hmSheet("relSheet","What’s new","📣 What’s new","relDone",`
   <p class="small rlhow">Version ${APP_V} · newest first. Tap a version to read it. X.Y.Z: X = a change in how the app looks or works, Y = small new features, Z = fixes.</p>
   ${RELEASES.map((r,i)=>{const nw=seen&&relCmp(r.v,seen)>0,k=relKind(r,i);return `<details class="rlv${nw||(!seen&&i===0)?" new":""}"${nw||i===0?" open":""}><summary><h3>v${r.v}${i===0?` <span class="lktag on">Latest</span>`:nw?` <span class="lktag on">New</span>`:""}${k?` <span class="lktag">${k}</span>`:""} <small>${new Date(r.d+"T12:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}</small></h3><p>${escH(r.t)}</p></summary><ul>${r.i.map(x=>`<li>${escH(x)}</li>`).join("")}</ul></details>`}).join("")}`);
  store.set("rel-seen",APP_V);relChip()}
function relChip(){const b=$("hmVer");if(!b)return;$("hmVerN").textContent=APP_V;b.classList.toggle("new",store.get("rel-seen")!==APP_V)}
/* first launch of a new release: open the board once. A brand-new visitor (only start-up keys) is not shown the history. */
function relAuto(){const seen=store.get("rel-seen");if(seen===APP_V||navigator.webdriver)return;   /* not in automated test browsers (t109 turns webdriver off) */
  if(!seen&&!hmOld()){store.set("rel-seen",APP_V);relChip();return}
  if(document.querySelector(".hmsheet"))return setTimeout(relAuto,1500);relOpen()}
$("hmVer").addEventListener("click",relOpen);relChip();if(!hmOld())relAuto();   /* new visitor: marked now, even if they leave at once */
addEventListener("load",()=>setTimeout(relAuto,1800));
function hmOpen(){const sh=hmSheet("hmSheet","Home screen","Home screen","hmDone",`${thSwitch()}<div class="hmloc"><span class="lki">${icn("pin")}</span><span id="hmLocT"></span><button type="button" class="lksec" data-place>Change</button></div><button type="button" class="lkgo" id="hmTiles">${icn("grip",18,3)} Move things on the Home screen</button><p class="hmn">Or do it here: hold the dots and drag, or use the arrows. Switch off what you do not need.</p><ul class="hmlist" id="hmL"></ul><ul class="hmlist" id="hmW"></ul><button type="button" id="hmReset">Back to the first layout</button>`);
  hmFill(hmCfg());thBind(sh);$("hmLocT").innerHTML=hmLocHTML();
  sh.addEventListener("click",e=>{const t=e.target.closest("button")||e.target;   /* an icon inside the button may be what was tapped */
    if(t.id==="hmReset"){store.set("home-cfg",null);hmFill(hmCfg());homeApply();try{homeWidgets()}catch(e){}return}
    const li=t.closest&&t.closest("li");if(!li)return;
    if(t.classList.contains("hmu")&&li.previousElementSibling){li.parentNode.insertBefore(li,li.previousElementSibling);hmSave()}
    else if(t.classList.contains("hmd")&&li.nextElementSibling){li.parentNode.insertBefore(li.nextElementSibling,li);hmSave()}});
  sh.addEventListener("change",e=>{const li=e.target.closest("li");if(li){li.classList.toggle("hmoff",!e.target.checked);hmSave()}});
  let drag=null;
  sh.addEventListener("pointerdown",e=>{const h=e.target.closest&&e.target.closest(".hmh");if(!h)return;drag=h.closest("li");dragOn(true);drag.classList.add("hmdrag");try{h.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault()});
  sh.addEventListener("pointermove",e=>{if(!drag)return;const ul=drag.parentNode,o=[...ul.children].find(l=>l!==drag&&(r=>e.clientY>=r.top&&e.clientY<=r.bottom)(l.getBoundingClientRect()));
    if(o){const r=o.getBoundingClientRect(),after=e.clientY>r.top+r.height/2;ul.insertBefore(drag,after?o.nextSibling:o)}
    const bx=sh.firstElementChild,br=bx.getBoundingClientRect();if(e.clientY<br.top+50)bx.scrollTop-=14;else if(e.clientY>br.bottom-50)bx.scrollTop+=14});
  const end=()=>{if(!drag)return;dragOn(false);drag.classList.remove("hmdrag");drag=null;hmSave()};
  sh.addEventListener("pointerup",end);sh.addEventListener("pointercancel",end)}
