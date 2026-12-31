# ✨ Smart hadith search ("Find a hadith by its meaning") — working notes

INTERNAL notes (not copied by `build.sh`, not in `site/`). Branch `smart-hadith-search`, PR #20. Written 2026-12-19.

The user types what they remember of a hadith (English, Urdu, Roman Urdu or Arabic) and gets the app's own hadith cards,
closest first. Everything runs on the phone; nothing is uploaded. It only **ranks hadith already in the app**: it writes
no text, and every result is the normal `hCard` with its chain, gradings and warnings.

## What it is made of

| Part | Where | Notes |
|---|---|---|
| Model | multilingual-e5-small (MIT, intfloat), int8 ONNX from Xenova, pinned revision `761b726dd34fb83930e26aab4e9ac3899aa1fa78` | ~135 MB (~165 MB with the model runner), downloaded once from Hugging Face, cached in Cache `hsearch-v1` (cache-first). Runs in the inline worker `js-hsearch` with onnxruntime-web 1.31.1 (same runtime as the checker). |
| Tokenizer | JS port of the XLM-R sentencepiece Unigram tokenizer in the worker | per-character NFKC + exception table, base+mark composition, Metaspace Viterbi; 0 differences from Python `tokenizers` on 1,472 texts. |
| Index | `static/data/hadith-emb/<HSS_V>/` (now `20261231d`, ~93 MB with all files) | built by `scripts/make_hadith_emb.py`. A NEW folder name for every change (the service worker caches `/data/` by pathname). `HSS_V` in `src/index.html` must match. |
| Roman Urdu | `ru*` functions in `src/js/search/roman-urdu.js` = `scripts/roman_urdu.py` (keep both equal: `python3 scripts/roman_urdu.py --test <folder>`) | candidates come only from the app's own Urdu words (`ur-words.txt`). |
| UI | own page `#hadith-search` (`renderHadith` branch, `hssHTML` / `hssMount` / `hssRun` / `hssCard` / `hssMore`); library page shows one link row `hssLinkHTML` | shared full-screen card `#jov` with ■ Stop searching (`jovStopBtn`), 🧪 Experimental note `#hssExp`. |
| Tests | `tests/regression/t106.py` (49 checks) | downloads the model; slow. |

### Index files (one versioned folder)

- `ids.json` (hadith order), `ar.bin` / `en.bin` / `ur.bin` (int8 × 384 per hadith; zero row = no text), `scale.json`, `index.json`
- `len.bin` — short-text penalty 0.04 × max(0, 1 − length/150)
- `kw.txt` + `kw.bin` — keyword inverted index (varint); `kwm.txt` + `kwm.bin` — the same from the matn only (chain cut off), for “Ignore narrator names”
- `links.json` — cross-language word links (Dice ≥ 0.25, ≥ 4 co-occurrences, best 4) from the app's own translations
- `same.bin` — same-hadith pairs (meaning ≥ 0.93 AND rarity-weighted wording of the matn ≥ 0.45; isnād, common words and “same chain” stubs excluded)
- `chain.bin` — 885 entries that only give another chain for the hadith before them (“bi-hādhā l-isnād mithlahu” / “with the same chain”) → that hadith
- `ur-words.txt` — Urdu vocabulary for Roman Urdu

Corpus = hadith-api with the app's corrections applied (Arabic fill, `HB_ENPATCH` names, `HB_ENBAD` English left out, the
stray sentence in an-Nasāʾī 2398) plus the reviewed 🤖 AI translations (`HB_ENFIX`, `hadith-ai-ur`) where the source has
none or a wrong one (owner's decision). Arabic/Urdu meaning vectors leave out the leading isnād (`strip_isnad`); keywords and
cards keep the full text. Tashkeel/marks are stripped on both sides (Arabic top-10 went from 2/26 to 13/26 with this).

## How a search works

1. Roman Urdu is detected (`ruIsRoman`: everyday Roman-Urdu words) and converted to Urdu script (shown under the box; “search my words as typed” switches it off).
2. Query → embedding (“query: ” prefix, mean pooling, L2).
3. **Order** (`src/workers/hadith-search-order.js`, since 2027-01-01; see “A better order” below): 7 × closeness in meaning (average over the
   hadith's languages, minus what it has in common with every search) + share of the typed words found (word 1, root 0.6, linked word 1.6 × its
   strength; words no hadith has are read as the closest spelling or as Urdu) − short text − quoting collection − long text; then a hadith and its
   copies in other books add up. The Qurʾān search and aṣ-Ṣaḥīḥah keep the old one: best cosine − short-text penalty + 0.1 × keyword score.
4. Chain-only entries are never ranked alone; the same hadith in other books is grouped under the closest copy (📚 also in), chain-only entries under their hadith as “(another chain)”.
5. 60 results are kept and shown 10 at a time. Inside each ten the page adds 0.2 × the share of the typed words that stand in the hadith in the same order (`hssOrder`, `hssSort`).
6. **🎯 score** = the LOWER of a meaning part and a words part:
   - meaning = (cosine − this search's median cosine) mapped 0 → 0 %, 0.05 → 100 %
   - words = 100 × ((c − 0.1)/0.6)^1.5, c = idf-weighted share of the typed words the hadith has (word, root or linked word)
   - capped at 40 % when a typed word is in no hadith at all (the status line names it: “check the spelling”)
   - 📜 word for word (≥ 3 of the typed words, ≥ half of them, in the same order in the hadith's Arabic/English/Urdu) lifts it to 90 %
   - labels: **Same topic, very close** ≥ 75 · **Close topic** ≥ 50 · **Related** ≥ 25 · **Far**. It shows how close the TOPIC is, never that a hadith says the typed words, and nothing about authenticity (status line, tooltip and 🧪 note say so).
7. Each card lists “In it: … · Not in it: …” (the typed words found / not found).

Options: **Ignore narrator names (stricter)** (off by default, `hss-strict`; uses `kwm.*`, ~7 MB once; chain cut in 98 % of
Arabic, 82 % of English, 24 % of Urdu entries). **🕘 Search history** (`hss-hist`, last 50, in Backup): tap = search again,
✎ = copy into the box to edit, ✕ = delete one, 🗑 Clear history (asks first). Offline: works when the model and index are
saved; results whose chapter isn't saved show a note with a link to the home page's offline card.

## Test results (scripts and test sets kept outside the repo)

Each test search is a short description of a random hadith written from its text (the hadith itself counts as found if it or
the same hadith from another book is shown). Made-up claims are sayings no hadith in the app says.

| Set | Searches | First | Top 3 | Top 10 | Meant hadith 🎯 ≥ 50 |
|---|---|---|---|---|---|
| Test 1 (498 English + 50 Urdu) | 548 | 354 (65 %) | 464 (85 %) | 521 (95 %) | 90 % |
| Test 2 | 473 | 287 (61 %) | 391 (83 %) | 439 (93 %) | 87 % |
| Test 3 | 490 | 294 (60 %) | 389 (79 %) | 448 (91 %) | 84 % |
| Roman Urdu (converted) | 50 | 29 | 42 | 48 | — |

| Made-up claims | First result 🎯 ≥ 50 |
|---|---|
| 20 modern topics (“bitcoin price will rise”) | 0 |
| 100 hadith-like (set 1) | 25 |
| 100 hadith-like, close to real ones (set 2) | 41 |

Some “made-up” claims turned out to sit on a real hadith (e.g. “Tuesday is the day of blood” → Ibn Mājah 3487, a weak hadith
about cupping; “shave every forty days” → Tirmidhī 2758, forty nights for nails and hair).

**Conclusion:** finding a described hadith works well; telling a real saying from a made-up one that sits next to a real hadith
does not — a meaning model finds the closest topic. Stricter word rules were tried (most specific word required: real 87 → 63 %,
made-up 25 → 14; two most specific words: real 50 %, made-up 6), and they hurt real searches about as much as they help, so
the labels were renamed instead.

## Bigger model study (multilingual-e5-base, ~280 MB) — does NOT help

All hadith were embedded with e5-base (768 dims, ~66 min on 2 CPUs) and the same tests run with the same app settings:

| | Small (now): first / top 3 / top 10 | Base: first / top 3 / top 10 |
|---|---|---|
| Tests 1–3 + Roman Urdu (1,561 searches) | 964 / 1,286 / 1,456 | 962 / 1,292 / 1,457 |
| Made-up ≥ 50: modern 20 / set 1 / set 2 | 0 / 25 / 41 | 2 / 23 / 40 |

Meaning alone (keyword part off): base is no better in English (top 10: 994 vs 978 over tests 1–3 for small vs base) but better
for Urdu / Roman Urdu (Roman Urdu top 10: 17 → 26); in the real app the keyword match and Roman Urdu conversion already close
that gap. Base would cost ~145 MB more download, ~2× index (~95 MB) and ~3× the work per search on the phone. **Decision: keep
the small model, no model switch.** The e5-base index, the test sets and the study scripts are kept (not used) in
`archive/smart-search-study-2026-12-19/` in case this is revisited. (Settings were tuned on the small model; retuning might give base a little, not enough to
change this.)

## Urdu chain cut for al-Bukhārī (2026-12-21, index `20261221`)

Owner's report: “Amal ka daromadar niyato par hai” led with Nasāʾī 75 and put Bukhari 1 seventh in its “📚 also in” list.
Cause: al-Bukhārī's Urdu keeps the whole chain, and `strip_isnad` missed ~980 of them (narrators split by “‘” instead of “،”,
a first sentence ending in “۔”, starts like “ہم کو”, “اور لیث بن سعد نے کہا کہ مجھ سے”, “امام بخاری نے کہا”, “(دوسری سند)”; Bukhari 1's
Urdu starts “کو حمیدی نے”, the dataset lost its “ہم”). The other books' Urdu has no long chain (it starts at the Companion).
The cutter now cuts 6,843 of 7,019 al-Bukhārī entries (was 6,039); only `ur.bin` and `kwm.*` changed (ar/en/kw/same/chain
byte-identical; rebuilt with `--langs ur`). Bukhari 1's Urdu closeness to that search: 0.822 → 0.843.

| Set | old first / top 3 / top 10 | new first / top 3 / top 10 |
|---|---|---|
| Test 1 (548) | 354 / 464 / 520 | 353 / 459 / 521 |
| Test 2 (473) | 287 / 391 / 439 | 287 / 391 / 440 |
| Test 3 (490) | 294 / 390 / 448 | 295 / 388 / 446 |
| Roman Urdu (50) | 29 / 42 / 48 | 29 / 40 / 48 |
| Topic set (39, eval.py) | 32 first, 38 top 10 | 32 first, 38 top 10 |
| Made-up claims 🎯 ≥ 50 (20 / 70 / 75 kept) | 0 / 17 / 37 | 0 / 17 / 36 |

Net about even (42 searches up, 49 down, mostly one or two places: every al-Bukhārī entry got a little closer to every
search). The owner chose to ship it (cleaner meaning vectors). The search now leads with Bukhari 6953 (Urdu word for word as
typed), Bukhari 1 fourth in “also in”; t106 all 49 pass.

## Main card of a group: books and grading (2026-12-21, index `20261221b`)

Owner's rule, as the option “Bukhārī and Muslim first” (`hss-books`, off by default; off = closest copy first, as before): inside a group of the same hadith the main card is al-Bukhārī (closest wording among its copies), then Muslim,
then Abū Dāwūd and at-Tirmidhī only when graded ṣaḥīḥ, then the rest by closeness; “also in” follows the same order. The
group's place in the list does not change (still its closest copy), so the test numbers above are unchanged by this rule.
`sahih.json` (built by `write_sahih`, `--sahih`): al-Albānī's grade plain “Sahih”, Zubair's (if any) starting “Sahih” or
“Isnaad Sahih”, and sunnah.com's (if any) “Sahih”: Abū Dāwūd 2,403, at-Tirmidhī 1,912. The intentions search now opens on
Bukhari 6953 with Bukhari 1 first in “also in”, then the other Bukhārī copies, Muslim 1907, Abū Dāwūd 2201, the rest.

## Word-for-word order and Roman Urdu (2026-12-25)

Owner's report: “Jo khamosh raha wo nijaad paya” showed at-Tirmidhī 2501 6th at 🎯 90 %, under results of 59, 50, 52, 48 and 28 %.
Causes: the 📜 lift to 90 % is known only after the texts are read, so the order did not use it; “nijaad” was read as نجد, “wo” as و.

- **Order (`srLift`):** in each ten, a 📜 card passes the cards whose 🎯 is at least 25 points lower. Passing every card is worse.
- **Roman Urdu:** pronoun + ne / ko / ka … are two words, a double vowel must be a letter in the Urdu word, letters that are often
  mixed up (final d/t, g/gh, k/kh, th/t, -ah/-at) are tried when the word fits badly, final ۃ may be read t, and a few very short words are fixed.

Measured with the app's own worker and page code (`tests/search-bench/`): first / top 3 / top 10

| Set | Searches | Before | After |
|---|---|---|---|
| Tests 1–3 | 1,511 | 936 / 1,237 / 1,405 | 938 / 1,237 / 1,405 |
| Reported by the owner (`reported.json`; silence hadith, nijaad / nijaat and 3 more wordings) | 5 | 3 / 4 / 5 | 4 / 5 / 5 |
| Half-remembered wording: 5–8 (Urdu) or 7–10 (English) running words of a random hadith, one replaced | 304 | 101 / 151 / 184 | 127 / 166 / 184 |
| Roman Urdu | 50 | 29 / 40 / 48 | 29 / 41 / 48 |
| Roman Urdu with one slip or joined words | 88 | 46 / 65 / 80 | 48 / 70 / 82 |
| Everyday Roman Urdu words read right | 104 | 53 | 97 |
| Qurʾān search, Roman Urdu | 15 | 11 / 14 / 14 | 11 / 14 / 14 |

The everyday-word list and the rules were written together, so 97 of 104 shows what was repaired, not how other words do.

**Dropped:** calling a result “Shares some words” when the typed words are scattered in it. It marked 26–38 % of the other results but
also 12–25 % of the meant hadith.

## al-Adab al-Mufrad in the index (2026-12-30, index `20261230a`)

1,343 reports of an eleventh book, added with `make_hadith_emb.py --add adab`: the ten old books keep their vectors byte for byte, only
their share of the word weights moves. 37,217 hadith. English and Urdu are the app's own 🤖 translations. First download about 51 MB (was 49).
al-Albānī's three look-up books are not in it: their texts may not be stored.

**Old searches, before and after** (hadith meant; the 1,511 English ones, then 55 in Roman Urdu):

| Set | n | First | First 3 | First 10 |
|---|---|---|---|---|
| English, before | 1,511 | 938 (62.1 %) | 1,237 (81.9 %) | 1,405 (93.0 %) |
| English, after | 1,511 | 933 (61.7 %) | 1,234 (81.7 %) | 1,408 (93.2 %) |
| Roman Urdu, before | 55 | 33 | 46 | 53 |
| Roman Urdu, after | 55 | 33 | 45 | 53 |

Of the 11 that lost the first place, 8 lost it to a report in al-Adab, mostly on the same subject; 6 others won it. Made-up sayings (165) with a first result of
50 % or more: 56 before, 57 after.

**New searches** (`review/hadith-search-set-adab.json`: written by AI from the hadith text, told to avoid its words, without seeing results). The control is the same
instruction for 143 random hadith of the old books, so it shows how hard this wording is:

| Set | n | First | First 3 | First 10 |
|---|---|---|---|---|
| al-Adab, Arabic | 98 | 32 | 50 | 67 (68 %) |
| al-Adab, Urdu | 100 | 24 | 43 | 53 (53 %) |
| al-Adab, English | 100 | 19 | 27 | 44 (44 %) |
| Old books, Arabic | 49 | 9 | 14 | 22 (45 %) |
| Old books, Urdu | 46 | 16 | 22 | 30 (65 %) |
| Old books, English | 48 | 19 | 26 | 33 (69 %) |

Together 55 % (al-Adab) and 59 % (old books) in the first 10. English is the new book's weak side. Part of it is counting: al-Adab repeats many hadith of
al-Bukhārī and Muslim, and a result from there counts as a miss unless the index links the two. 36 easier searches, close to the text: 34 in the first 10.

## aṣ-Ṣaḥīḥah: numbers and links only (2026-12-31, index `20261231b`)

The series is rights-reserved, so the app holds no text of it. `sah.json` + `sah_*.bin` = 3,670 entries: number, page links, and meaning vectors. 3,602 of
them have a page on tohed.com (English, Urdu), found by the Arabic text; 298 of 299 links picked at random have the same number in the list of
islamicurdubooks.com (which uses the same order), and in the last one the text shows that our page is the right one. 68 link only to the Arabic on Shamela,
because no page has the same Arabic for certain. 1,096 have the same wording as a hadith of the app: when that hadith is among the first ten results, the number is shown whatever its score.

Other numbers are shown by meaning alone, from `HSS_SAHMIN` = 0.07 up. Measured with 300 hadith a language that are in the series (searched by about ten
words from the middle of another book's text) and 300 weak hadith of al-Jāmiʿ aṣ-Ṣaghīr that are probably not in it:

| Search | Right one in the first 5 | Right one shown at 0.06 / 0.07 / 0.08 | Any number shown for the other hadith at 0.06 / 0.07 / 0.08 |
|---|---|---|---|
| Arabic | 64 % | 54 / 45 / 36 % | 38 / 9 / 5 % |
| English | 28 % | 21 / 12 / 5 % | 78 / 42 / 17 % |
| Urdu | 21 % | 10 / 5 / 2 % | 78 / 32 / 10 % |

So meaning alone is weak in English and Urdu, and the box says that its numbers can be wrong. The measurement leaves out the “same wording” way, which
does not depend on the score. When a word of the search is in no hadith at all, only the “same wording” numbers are shown.

## at-Targhīb wa-t-Tarhīb and al-Jāmiʿ aṣ-Ṣaghīr in the index (2026-12-31, index `20261231d`)

5,772 + 14,563 hadith more: 57,552. Built with `--add adab,mundhiri,suyuti` (al-Adab again because 14 of its texts had changed); the ten hadith-api books keep
their vectors byte for byte. First download about 83 MB (was 57), the list for “Ignore narrator names” 9 MB (was 7).

Both books only quote other books, without chains, and hold many weak hadith. Put in as they are, they took first places: 849 instead of 933 of the 1,511
English searches. What was done:

- **Cut:** the Companion named before or after the words (`quoted()`) is left out of the meaning vectors and of the text length.
- **Pairs:** a quotation that stands word for word in another entry, and is at least 40 % of what is said there, is the same hadith however short it is
  (4,311 more pairs; 36 read, all right).
- **Groups:** the books with chains make the groups; a quotation joins one, and never is its main card. A group stands where its closest copy stands.
- **Handicap (owner's rule):** only hadith of the two books that al-Albānī did not grade ṣaḥīḥ or ḥasan as a whole rank 0.03 lower (`LOW`; the good ones are
  listed in `sahih.json`; since 2027-01-01 it is 0.2 on the new scale, `HO.low`). A weak one comes first in 9 of the 2,449 old searches.

Variants (English searches: first / first 3 / first 10; new searches in the first ten, of 54; weak or ungraded one first, of 2,449):

| Ranked lower | English | New | Weak first |
|---|---|---|---|
| All of the two books, 0.03 | 919 / 1,234 / 1,407 | 37 | 13 |
| Weak 0.03, ṣaḥīḥ and ḥasan 0.015 | 911 / 1,234 / 1,407 | 40 | 11 |
| **Only the weak, 0.03 (used)** | 896 / 1,224 / 1,404 | 44 | 9 |

Of the 34 searches that lost the first place between the first and the last row, 16 were read: in all 16 the new first card says the same thing as the one meant.

| Set | n | First | First 3 | First 10 |
|---|---|---|---|---|
| English, before | 1,511 | 933 | 1,234 | 1,408 |
| English, after | 1,511 | 896 | 1,224 | 1,404 |
| Roman Urdu, before | 105 | 62 | 85 | 101 |
| Roman Urdu, after | 105 | 54 | 85 | 99 |
| Half-remembered wording, before | 304 | 126 | 165 | 183 |
| Half-remembered wording, after | 304 | 116 | 154 | 180 |
| al-Adab, before | 298 | 75 | 120 | 164 |
| al-Adab, after | 298 | 80 | 128 | 167 |
| at-Targhīb, new searches | 27 | 9 | 19 | 23 |
| al-Jāmiʿ aṣ-Ṣaghīr, new searches | 27 | 14 | 18 | 21 |

The searches of the first rows were run on both versions with the same code (the RU row counts the 50 twice, as `sets.py` and `typo.py` both write them). Made-up sayings (165) with a first result of 50 % or more: 57 before, 68 after:
more hadith, more near ones. The new searches (`review/hadith-search-set-collections.json`) were written by AI from the hadith text before any result was seen; a small set.

**100 more searches** (same day, random hadith of the two books, written before any result was seen; the set file now holds 154): first 46, first 3 65, first 10 76.
Meant hadith graded ṣaḥīḥ or ḥasan: 56 of 65 in the first 10; weak or ungraded: 20 of 35. 5 of the 24 misses show the same saying under another number in the first 3.
With the book chosen under “Search in”: 83 % in the first 10. Checked on 576 lists of results: no quotation leads a group that has an original, no hadith
stands twice in a list, “Bukhārī and Muslim first” is kept. Weakest: vague searches in which no telling word of the hadith is used.

| The 100 searches | n | First | First 3 | First 10 |
|---|---|---|---|---|
| at-Targhīb, English | 20 | 9 | 15 | 15 |
| at-Targhīb, Urdu | 14 | 11 | 13 | 13 |
| at-Targhīb, Arabic | 10 | 5 | 6 | 6 |
| at-Targhīb, Roman Urdu | 4 | 1 | 2 | 3 |
| al-Jāmiʿ aṣ-Ṣaghīr, English | 25 | 7 | 11 | 18 |
| al-Jāmiʿ aṣ-Ṣaghīr, Urdu | 13 | 5 | 9 | 11 |
| al-Jāmiʿ aṣ-Ṣaghīr, Arabic | 10 | 7 | 8 | 8 |
| al-Jāmiʿ aṣ-Ṣaghīr, Roman Urdu | 4 | 1 | 1 | 2 |
| **All** | **100** | **46** | **65** | **76** |

The result of each of the 154 searches is in `review/hadith-search-results-collections.json`: `[set, search, hadith meant, its place (0 = not found), first card shown]`. There is no “before”: the older index did not hold the two books.

## A better order (2027-01-01, same index `20261231d`, no new download)

The two collections had cost first places (English 933 → 896 of 1,511). The new order, all of it worked out on the phone from files it already has:

    score = 7 × closeness + words − 0.4 × short − 0.1 if a collection that only quotes − 0.1 × ln(words of the text / 60)
    then: copies of the same hadith add up (their chances, e^(20 × score)); not graded ṣaḥīḥ or ḥasan − 0.2 (only the two collections)
    then, inside each ten cards: + 0.2 × share of the typed words standing in the same order

- **Closeness** = cosine averaged over the languages the hadith has, minus 0.6 × its closeness to the average search (`HO_HUB`, 384 numbers in the worker; it belongs to
  the model, so a new model needs a new one).
- **Links between the languages** are worked out during the search: words that stand in the same hadith at least four times as often as by chance. `links.json` is still
  used for the 🎯 score and “In it”.
- **Unknown words** are read as the closest word of the hadith (one letter off), an Arabic or Urdu word without its joined letters, or, in Latin letters, as the
  Roman Urdu converter reads it. So “gheebat” or “kalonji” alone is understood. The word is still named as found in no hadith, and the 🎯 score stays at most 40.
- **The card shown** is the closest copy by its own score, not by the added-up one: that is nearly the same for all copies, so the one with the most copies would lead and
  not the one that holds the typed words (t106: “a believer is not stung twice”).
- **The handicap** is 0.2 because of the very short searches: with 0.11 a hadith not graded good came first there 3 times of 219, before the change never; with 0.2 never again.
  It costs a few places for the hadith of the two collections themselves (first 84 → 79 of 154, before the change 69).

**The final test:** 540 searches written beforehand the way people type and never used for choosing a number, run with the app's own worker and page. The first run gave
246 / 341 / 382 and, for long hadith, 53 / 67 / 84. After it the two points above (which copy is shown, the handicap) were corrected, for the reasons given there and not by these
searches, and the test was run again; the table shows the order as it is in the app.
first / first 3 / first 10:

| Searches | n | Before | New |
|---|---|---|---|
| English | 148 | 80 / 104 / 126 | 92 / 119 / 133 |
| Roman Urdu | 149 | 48 / 68 / 81 | 71 / 99 / 115 |
| Urdu | 86 | 39 / 51 / 66 | 44 / 64 / 73 |
| Arabic | 58 | 32 / 41 / 51 | 38 / 48 / 54 |
| **All** | **441** | **199 / 264 / 324** | **245 / 330 / 375** |
| Long hadith | 99 | 49 / 66 / 79 | 51 / 66 / 83 |

For the 330 of them whose hadith is in the older books, the index without the two collections (`20261231b`) gave 149 / 202 / 244, today's 152 / 201 / 248, the new order 188 / 255 / 290.
36 searches lost the first place and 84 won it. The 36 were read: in 25 the new first card says the same thing as the hadith meant, or a part of it.

**The searches the numbers were chosen on** (so these flatter a little):

| Searches | n | Before | New |
|---|---|---|---|
| Tests 1–3, English | 1,511 | 896 / 1,224 / 1,404 | 1,029 / 1,325 / 1,460 |
| Roman Urdu | 193 | 95 / 154 / 179 | 110 / 156 / 186 |
| Half-remembered wording | 298 | 116 / 154 / 180 | 151 / 186 / 200 |
| al-Adab, without the hadith's own words | 298 | 80 / 128 / 167 | 130 / 191 / 234 |
| Older books, the same way | 142 | 41 / 65 / 85 | 65 / 91 / 115 |
| The two collections | 154 | 69 / 102 / 120 | 79 / 109 / 124 |
| As people type, 4 languages | 295 | 126 / 175 / 212 | 161 / 218 / 249 |
| Long hadith | 238 | 125 / 170 / 198 | 129 / 178 / 200 |

Made-up sayings with a first result of 50 % or more: 63 of 165 (before 72). A hadith of the two collections not graded ṣaḥīḥ or ḥasan comes first 15 times (before 26).
Time per search on the Mac: the same (167 ms, before 169); loading the index 0.4 s longer, once.

**219 very short searches** (1 to 3 words, 60 topics) have no single right answer; the first cards were read side by side. Roman Urdu is far better (before, the first card was
mostly about something else). English, Urdu and Arabic are about even: better for “evil eye”, “cutting family ties”, والدين, عسل; worse for “friday”, “paradise”, “witr”, كلب, and for Arabic words
with two meanings (سحر = magic or the time before dawn, حيه = snake or alive).

**Tried and dropped:** weights learned by regression (no better than the round numbers on searches not seen); extra vectors for the later parts of long hadith (5.6 MB more, no gain once the word
part was better); vectors with their common directions turned down (a gain, but every phone would download the index again); words counting less in long texts; other weights for links,
roots, length and the order of words (all within noise).

**Three words the owner reported (2027-01-01):**

- **“vahan”** with a v is wahn (وہن, love of this world and dislike of death, Abū Dāwūd 4297) when every other word of the search fits it (`RU_WAHNW`: “vahan ki bimari”,
  “vahan kya hai”); “wahan”, and “vahan” in any other sentence, stays “there”. The ✎ hint offers the other reading. وہن is searched as “wahn”, because without vowel marks it looks like
  the Arabic for “and they”. Now first: vahan, vahn, wahn, vahan kya hai, vahan ki bimari. “ummat me vahan ki bimari”: 4th.
- **“mashqooq”** (مشکوک) also searches مشتبہ and شبہات, the words the translations use (`HO_SAME`; one way only, or “mushtaba” alone gets worse). al-Bukhārī 52 now leads for “mashqooq cheezon se bacho”; before it was 8th or missing.
- **“riyakari”** was already understood (Ibn Mājah 4207 first) and is unchanged. A line of its own in `HO_SAME` with ریا and دکھاوا was tried and dropped: those words, written without marks, also stand
  in hadith about other things, so “dikhawe ki namaz” and “riyakari kya hai” got a worse first card. “riyakari ka gunah” stays weak.

**Known limits:** long hadith in Urdu are the one kind that did not gain (first 35 → 30 of 67). The result of every new search is in `review/hadith-search-results-order.json`:
`[set, search, hadith meant or topic, place before, place now (0 = not in the first ten), first card now]`. `final …` = the 540 above. They are used up: a next change needs new ones.

## Ideas tried and dropped

- Grouping repeats by meaning only — about half the pairs were different hadith; now meaning AND wording.
- Re-ranking by exact Arabic after meaning; capping the keyword score — no gain.
- Sorting results by 🎯 score — first place 354 → 337 and a hadith sharing one rare word (“salt flat” for “the earth is flat”) jumped to #1; back to closeness order.
- Opposite-word lists (sitting ↔ standing) — words the app would invent; rejected from a scholar's view.
- Chapter (bāb) headings from sunnah.com as a search field (“strict check”) — the best scholarly fix for searches like “drinking water sitting” (the hadith speak of standing), but sunnah.com is blocked in this environment; left for later.
- Bigger model (above).

## Known limits

- Vague or very short searches (two words) and Urdu are weakest; the right hadith can be outside the first 10.
- A made-up saying usually finds a real hadith on the same topic scored “Close topic” or better — read the hadith before quoting it.
- “In it” counts words anywhere in the hadith text, chain of narrators included, unless “Ignore narrator names” is on; the chain is cut by rule (Urdu translations often keep the narrator inside the sentence).
- The search can't tell when a hadith says the opposite of the typed words.
