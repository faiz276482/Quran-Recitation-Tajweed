/* The gradings of a hadith as pills: one for each scholar, in English and Urdu (owner, 2027-01-01). gradesOf("al-Albānī: Sahih · صحيح") = [{who, whoUr, en, ur, full, ar, c}].
   The words are those of the data. c = the colour, and it never says more than the words: only a plain grade has one (s ṣaḥīḥ, h ḥasan, w ḍaʿīf, x very weak and worse).
   Everything else is n, neutral: a grade of the chain only (isnād), of a saying that is not the Prophet's (mawqūf, maqṭūʿ), and an Arabic wording that says more than its short English. */
"use strict";
const gradesOf = (() => {
  const WHO = { "al-Albānī": "البانی", "Al-Albani": "البانی", "Abu Ghuddah": "ابو غدہ", "Zubair Ali Zai": "زبیر علی زئی", "Salim al-Hilali": "سلیم الہلالی", "Ahmad Muhammad Shakir": "احمد محمد شاکر", "Muhammad Fouad Abd al-Baqi": "محمد فؤاد عبد الباقی",
    "Shuaib Al Arnaut": "شعیب الارناؤوط", "Bashar Awad Maarouf": "بشار عواد معروف", "Muhammad Muhyi Al-Din Abdul Hamid": "محمد محی الدین عبد الحمید" };
  /* the English of the data: [colour, Urdu] */
  const EN = {
    "Sahih": ["s", "صحیح"], "Sahih Lighairihi": ["s", "صحیح لغیرہ"], "Sahih Hadith": ["s", "صحیح حدیث"], "Sahih - Agreed Upon": ["s", "صحیح، متفق علیہ"],
    "Hasan": ["h", "حسن"], "Hasan Lighairihi": ["h", "حسن لغیرہ"], "Hasan Sahih": ["h", "حسن صحیح"],
    "Daif": ["w", "ضعیف"], "Very Daif": ["x", "بہت ضعیف"], "Munkar": ["x", "منکر"], "Shadh": ["x", "شاذ"], "Mawdu": ["x", "موضوع (من گھڑت)"],
    "Shadh, Sahih": ["n", "شاذ، صحیح"], "Sahih Muslim": ["n", "صحیح مسلم"], "Sahih Bukhari": ["n", "صحیح بخاری"],
    "Isnaad Sahih": ["n", "سند صحیح"], "Isnaad Hasan": ["n", "سند حسن"], "Sahih Isnaad": ["n", "صحیح الاسناد"], "Hasan Isnaad": ["n", "حسن الاسناد"], "Daif Isnaad": ["n", "ضعیف الاسناد"],
    "Sahih Isnaad Mauquf": ["n", "صحیح الاسناد، موقوف"], "Hasan Isnaad Mauquf": ["n", "حسن الاسناد، موقوف"], "Daif Isnaad Mauquf": ["n", "ضعیف الاسناد، موقوف"], "Sahih Isnaad Maqtu": ["n", "صحیح الاسناد، مقطوع"],
    "Sahih Mauquf": ["n", "صحیح، موقوف"], "Sahih Muquf": ["n", "صحیح، موقوف"], "Hasan Mauquf": ["n", "حسن، موقوف"], "Daif Mauquf": ["n", "ضعیف، موقوف"], "Mauquf Sahih": ["n", "موقوف، صحیح"], "Mauquf Hasan": ["n", "موقوف، حسن"], "Mauquf Daif": ["n", "موقوف، ضعیف"],
    "Sahih Maqtu": ["n", "صحیح، مقطوع"], "Daif Maqtu": ["n", "ضعیف، مقطوع"], "Maqtu Sahih": ["n", "مقطوع، صحیح"], "Maqtu Hasan": ["n", "مقطوع، حسن"], "Maqtu Daif": ["n", "مقطوع، ضعیف"], "Maqtu Sahih Lighairihi": ["n", "مقطوع، صحیح لغیرہ"],
  };
  /* al-Albānī's own Arabic words: [English, Urdu] */
  const AR = {
    "صحيح": ["Sahih", "صحیح"], "صحيح لغيره": ["Sahih Lighairihi", "صحیح لغیرہ"], "حسن": ["Hasan", "حسن"], "حسن لغيره": ["Hasan Lighairihi", "حسن لغیرہ"], "حسن لغره": ["Hasan Lighairihi", "حسن لغیرہ"], "حسن صحيح": ["Hasan Sahih", "حسن صحیح"],
    "ضعيف": ["Daif", "ضعیف"], "ضعيف جدا": ["Very Daif", "بہت ضعیف"], "منكر": ["Munkar", "منکر"], "شاذ": ["Shadh", "شاذ"], "موضوع": ["Mawdu", "موضوع (من گھڑت)"],
    "صحيح موقوف": ["Sahih Mauquf", "صحیح، موقوف"], "ضعيف موقوف": ["Daif Mauquf", "ضعیف، موقوف"], "صحيح لغيره موقوف": ["Sahih Lighairihi Mauquf", "صحیح لغیرہ، موقوف"], "ضعيف مقطوع": ["Daif Maqtu", "ضعیف، مقطوع"],
    "ضعيف الإسناد موقوف": ["Daif Isnaad Mauquf", "ضعیف الاسناد، موقوف"], "ضعيف الإسناد موقوفا": ["Daif Isnaad Mauquf", "ضعیف الاسناد، موقوف"], "حسن الإسناد موقوفا": ["Hasan Isnaad Mauquf", "حسن الاسناد، موقوف"],
    "أثر ضعيف": ["a Daif report (athar)", "ضعیف اثر"], "معضل وضعيف": ["Mu‘dal and Daif", "معضل اور ضعیف"], "ضعيف معضل": ["Daif, Mu‘dal", "ضعیف، معضل"], "ضعيف بهذا التمام": ["Daif in this full wording", "اس پوری عبارت کے ساتھ ضعیف"],
    "حسن موقوفا وصح مرفوعا": ["Hasan as a Companion’s words (Mauquf), and authentic as the Prophet’s (Marfu)", "موقوفاً حسن، اور مرفوعاً صحیح ثابت ہے"],
    "صحيح الإسناد موقوفا وصح مرفوعا": ["Sahih Isnaad as a Companion’s words (Mauquf), and authentic as the Prophet’s (Marfu)", "موقوفاً صحیح الاسناد، اور مرفوعاً صحیح ثابت ہے"],
    "حسن الإسناد موقوفا لكن قوله (إن النطفة) ... الخ في حكم المرفوع وقد صح مرفوعا": ["Hasan Isnaad as a Companion’s words (Mauquf); but the words “the drop …” to the end count as the Prophet’s (Marfu), and they are authentic as his too", "موقوفاً حسن الاسناد؛ لیکن ان کا قول “إن النطفة …” آخر تک مرفوع کے حکم میں ہے، اور وہ مرفوعاً بھی صحیح ثابت ہے"],
    "حسن الإسناد والجملة الأخيرة منه صحت مرفوعة": ["Hasan Isnaad, and its last sentence is authentic as the Prophet’s words (Marfu)", "حسن الاسناد، اور اس کا آخری جملہ مرفوعاً صحیح ثابت ہے"],
    "صحيح الإسناد وجملة الصلاة في مراح الغنم ومسح رغامها وأنها من دواب الجنة صحيح مرفوعا": ["Sahih Isnaad, and the sentence on praying in the resting place of sheep, wiping their “ragham”, and that they are among the animals of the Garden is Sahih as the Prophet’s words (Marfu)", "صحیح الاسناد، اور بکریوں کے باڑے میں نماز، ان کا “رغام” پونچھنے اور ان کے جنت کے جانوروں میں سے ہونے کا جملہ مرفوعاً صحیح ہے"],
  };
  return gr => {
    const out = [];
    for (const p of gr.split(" · ")) { const m = p.match(/^([A-Za-zāīūʿʾḥṣḍṭẓ' -]+): (.+)$/); if (m) out.push({ who: m[1], en: m[2], ar: "" }); else if (out.length) out[out.length - 1].ar = p; else out.push({ who: "", en: p, ar: "" }) }
    return out.map(g => {
      const e = EN[g.en], parts = !g.ar ? [] : AR[g.ar] ? [g.ar] : g.ar.split("، "), L = parts.map(x => AR[x]), known = !!e && g.who in WHO && L.every(Boolean);
      if (!known) return { ...g, whoUr: WHO[g.who] || g.who, ur: "", full: "", c: "n", unknown: true };   /* never guessed: shown as it is, and npm test fails */
      const full = L.map(x => x[0]).join(", "), plain = !g.ar || full === g.en;
      return { ...g, whoUr: WHO[g.who], ur: g.ar ? L.map(x => x[1]).join("، ") : e[1], full: plain ? "" : full, ar: plain ? "" : g.ar, c: plain ? e[0] : "n" };
    });
  };
})();
