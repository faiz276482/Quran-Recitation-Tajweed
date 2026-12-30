# at-Targhīb wa-t-Tarhīb: what is left, and how to carry on

For whoever works on this next (another session or person). Read `CLAUDE.md` first, then `README.md` in this folder.
Work on branch `hadith-adab-mufrad` (PR #57). Never push to `main`; the owner merges with the word “merge”.

## 1. First pass: finish the translation

1. `python3 review/mundhiri-tr/next.py 2600` prints the next untranslated Arabic and how many are done.
2. Write the next `NNN.txt` (same format: `#number`, `E:`, `U:`, optional `N:`). Look at the last two files for the style and signs.
   `expand.py <draft> <NNN.txt>` replaces the short forms `@L@ @S@ @T@ @F@ @H@` of often repeated dhikr, so they stay the same everywhere.
3. `sh review/mundhiri-tr/push.sh "at-Targhib wa-t-Tarhib: translation, batch N (from-to)"` builds, commits and pushes to the PR branch.
4. After a few batches run `t162`.

Rules: translate from this Arabic only; no Arabic of a hadith or verse typed by hand; no text, note or translation of al-Albānī's
books (only his number, short grade and link are kept); printed verse numbers are often reversed, give the right one and say so in `N:`.

## 2. Second pass (the owner starts it; not before he says so)

Read every entry again against the Arabic; log in `second-pass.md`. Known: add a note to 1360 and 1416 (very short Arabic).

## 3. Smart search

Add `mundhiri` to the index (`BOOKS` / `OWN` in `scripts/make_hadith_emb.py`, `--add`, new `HSS_V` folder), measure, note the numbers in
`review/smart-hadith-search.md`. `t160` expects adab last in the index: update it.

## 4. Finish the PR

- Take out “still being written” (`own-books.js`, `releases.js`, Sources in `src/index.html`, README); drop `--part` in `push.sh`.
- Write the list for a scholar (like `review/adab-ai-translation.md`): all entries with an `N:` line and the points told to the owner.
- Update CLAUDE.md and ROADMAP.md; build; run t101 t106 t107 t109 t152 t160 t161 t162; push; wait for “merge”.

## Points for a scholar from batches 73-75

- 3949, 3951 and 4017, 3999: see the grading and the N: notes.
- 4034 (a woman who had two husbands): see the grading.
- 4108-4109 (standing up for someone): needs a named scholar's explanation.
- 4122: misprint in the Arabic ("evil" for "secret"), noted.
- 4126 (not greeting first, the narrow part of the road) and 4128-4133 (looking into a house): the notes name no scholar yet; a named, opened source is needed before they go live.
- Batches 76-77: 4185, 4201, 4205, 4253 ("outside Islam" / "disbelief": a named scholar's explanation needed); 4190-4196 (15th Shaʿbān: see the gradings); 4197 (wife whose husband is angry); 4202 and 4217 (taking one's own life: help note, helpline buttons as for 3697-3704); 4235-4241 ("I am time": the note is ours, needs a source); 4270 and 4274 (branches on graves: must not be read as a custom to copy without a scholar's ruling); misprints 4171 ("laughed"), 4207 (name), 4258 (doubtful word); verse numbers corrected 4164 (23:96), 4275 (33:58).
- Batch 78: 4292 (vomiting blood: note added, see the grading); 4296 (stoning: note says only courts); 4301-4302 (branches on graves, as 4270); 4311 (note on repentance is ours, 39:53); doubtful words 4291, 4318 (names); verse number corrected 4284 (33:58).
- Batches 79-80: 4387 (the "budala": our note only says to see the grading; needs a source); 4401-4403, 4419 (attributes of Allah, literal); 4350, 4389 misprints; verse numbers corrected 4341 (32:16-17), 4379 (33:58), 4434 (9:117-119, 9:95-96). 4434 is one long story: check that it reads well on a phone.
- Batches 81-82: 4438 (drinking the water of his ablution: "for him alone" is our note, needs a source); 4478-4485 (swearing by other than Allah / by another religion: needs a named scholar); 4495 ("My lineage": our note); 4518-4531 (killing snakes, geckos, dogs: safety note added; the rule on house snakes and on dogs needs a named scholar); 4519 ("whose blood had become lawful": must not go live without a named scholar's explanation); 4540 (4:58 corrected); misprints 4461, 4520, 4530, 4535, 4553 (a supplication with a misprint: check before it can be shared).
- `same.py` now also copies from earlier batches (`=4409`).
- Batches 83-84: 4558-4562 (killing a non-Muslim under covenant: a strong text to put beside 3591-3605, 4126 and 4519); 4584 ("the spirit of Allah"), 4579, 4672 (attributes, literal); 4606-4616 (fortune-tellers: "disbelieved", named scholar); 4620-4635 (images and photographs: named scholar, scholars differ on photographs); 4628-4629 (levelling graves: note says only those in authority; the Arabic of 4629 is shortened); 4640-4641 (the curse on sitting in the middle of a circle: explanation); 4666 (Najd: named scholar); 4666-4676 (al-Sham); verse numbers corrected 4580, 4584 (10:62), 4602 (3:31); misprint 4658.

## Right after the first run (owner, 2026-12-30), before anything else

1. Merge `origin/main` into this branch (never push to main). Main already has another feature released as 15.4.0.
2. This PR's release note becomes **15.5.0** (not 15.4.0), at the top of `RELEASES`, above main's 15.4.0.
3. Rebuild, run the tests of what the merge touched, push to PR #57. No merge of the PR without his word "merge".
- Batches 85-86: 4687-4696 (dogs; 4696 says the puppy was killed, 4693 and 4695 that it was put out); 4698 (cursing those who imitate the other sex: named scholar); 4702-4705 (a woman travelling without a mahram: named scholar); 4710-4720 (bells: what it means for ringtones and doorbells); 4708, 4740, 4762, 4769-4771 (attributes, literal); 4764 (stoning: note says only courts); 4794 (grief: our note); verse numbers corrected 4731 (7:54), 4743 (6:158), 4752 (83:14), 4782 (11:114), 4785 (42:20), 4795 (5:105); names 4707.
- Batches 87-88: 4810, 4823-4824 (most of the people of the Fire are women: named scholar); 4809 (keeping water from the sick: our note says follow the doctor); 4830 (Yaqub's story, as 3848: make the two notes the same); 4842-4843, 4829 (help by the weak = their supplication; our note, needs a source); 4847 (death better than trial: help note, ours); 4859 (Musa's private talk, attributes); 4797 (attributes); 4886; verse number corrected 4880 (90:10); misprints 4828, 4874, 4883 (name).
- Batches 89-90: 4915 (complaining of a calamity: our note); 4921 ("your child is your enemy": our note points to 64:14-15); 4924 (as 4810); 4941-4971 (his hunger ﷺ: no one should starve himself to imitate it; think of one note at the head of the chapter, with a named scholar); verse numbers corrected 4906 (19:39), 4943 (29:60), 4991 (46:20); misprint 4901.
- Batches 91-94: 5072 (the end of the Arabic is unclear); 5105-5107 (the man who had himself burned, "if Allah has power over me": literal, named scholar); 5045, 5161, 5168, 5190 (words about Allah, literal); 5097 and 5101 (wishing for death: help note, helpline buttons as for 3697-3704); 5134 (Abu Bakrah / Abu Bakr); 5095 (name of Talhah's father); 5178, 5185, 5186, 5194, 5206 (bearing illness: our notes say see a doctor); 5200 (see the grading); verse numbers corrected 5028 (53:59-60), 5044 and 5122 (14:14), 5113 (74:8), 5201-5202 (4:123), 5203 (2:284).
- Batch 95: 5223-5237 (fever and blindness: our notes); 5239 (Allah in the heaven, literal); 5241-5247 (amulets: 5247 says scholars differ on Quran amulets, needs a named, opened source); 5248-5261 (cupping, cauterizing: safety notes added; the medicine guide's rule asks for a linked medical page).
- Batch 96: 5289-5290 (sudden death, no will: see the grading); 5292 (the printed Arabic is mixed with words of another narration) and 5302 (breaks off): compare with another edition; 5297-5298.3 (Allah's love and hatred, literal); 5298.5 (our note points to 5097-5101); 5335-5336 (witnesses: our note, named scholar); verse numbers corrected 5284 (21:87), 5291 (4:12-13), 5292 (4:13), 5301 (2:156-157).
- Batch 97: 5344-5349, 5362 (the dead punished for the wailing of the living: named scholar); 5350-5351 (as 4185); 5353 (flute); 5360-5361 (announcing a death: named scholar); 5373 (his mother's grave); 5378-5381 (women visiting graves: scholars differ, named scholars); verse numbers corrected 5372 (4:10), 5390 (20:124), 5392 (14:27).
- Batch 98: 5400 ("his soul is put among the good souls": the wording of the Arabic here is short); 5402 (dying on a Friday: see the grading); 5410; 5417 beside 5419-5423 (raised in his clothes / unclothed: named scholar); 5419 (who is meant by "my companions": our note, named scholar); 5425 (words missing in the print); verse numbers corrected 5396, 5398 (14:27), 5400 (14:27, 20:124), 5419 (21:104, 5:117-118), 5422 (80:37).
- Batch 99: 5442 (a very long hadith with many of Allah's attributes, translated literally: check every line and that it reads well on a phone); 5435 (Arabic unclear near the mouth); 5450 (the man's words on color: our note); 5455-5456; verse numbers corrected 5450 (76:20), 5457 (21:47).
- Batch 100: 5460, 5464-5466 (seeing Allah, the shin, "a form", His laughing, the handful: literal; long texts, check every line); 5473-5475 (Uman / Amman of al-Balqa); verse numbers corrected 5466 (4:40), 5468 (99:4), 5469 (17:71).
- Batch 101: 5482-5484 (as 5419); 5490-5492 ("There is none of you but will come to it": what the coming means, named scholar); 5495 (the father; the end is short); 5506 (long, literal; "answered your prayer" of Nuh); verse numbers corrected 5490, 5492 (19:71-72).
- Batch 102: 5508, 5510 ("word of Allah and His spirit"; "three lies" of Ibrahim: our notes, named scholar); 5511; 5515; 5534 (long, see the grading); 5538 (Iblis "of the angels", Harut and Marut: see the grading and 18:50, beside 3575); verse numbers corrected 5509 (17:79), 5524 (2:201), 5526 (26:214), 5536 (15:49-50).
- Batch 103: 5557, 5583.2/5584 (text broken in the print: compare with another edition); 5578 (the earth on a fish: our note "not to be taken as established", needs a named scholar); 5586-5587 (wine, "dies a disbeliever"); 5593-5594 (al-Jabbar = a king: al-Mundhiri's own explanation, scholars differ); 5597 (honorific of one man for Abdullah ibn Amr as in the Arabic); 5603 (a named man); verse numbers corrected 5541, 5550, 5553, 5554, 5556, 5557, 5559, 5562, 5569, 5576, 5578, 5582, 5583.2, 5584, 5588-5590, 5598, 5602.
- Batch 104: 5621/5621.2 (one hadith cut in two in the edition; see the grading); 5607 (Abu Talib); 5629 ("white, curly-haired"); 5635 (as 5442: make the two texts agree); 5636-5637 (seeing Allah, literal); descriptions of the houris 5621.2-5650: keep the wording modest; verse numbers corrected 5611, 5612, 5615, 5616, 5621, 5621.2, 5635, 5637, 5642.
- Batch 105: 5659 (see the grading); 5668 beside 5690 (the name); 5674 ("its people" / "its root"); 5676 (words left out in the print); 5672 (amusements of the world); 5675.2 and 5676.2 stand twice in the edition; verse numbers corrected 5657, 5659, 5669, 5673, 5679, 5695, 5703.
