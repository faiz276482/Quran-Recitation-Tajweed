# Hadith gradings the app flags as disputed — for review by a scholar

**Internal working file. Not part of the site:** this folder (`review/`) is not copied by `scripts/build.sh` and is not published by Netlify. Keep it out of `src/` and `static/`.

## What this is

The app shows hadith-api’s gradings. sunnah.com (the Darussalam / “Al-Albani” edition label) was cross-checked against them. In 95 hadith of Abū Dāwūd, at-Tirmidhī, an-Nasāʾī and Ibn Mājah the sunnah.com grade contradicts EVERY grade hadith-api records. For each one the maintainers looked up al-Albānī’s own grade in a source they could read (Dorar, al-Maktaba ash-Shāmilah, or an archive.org edition that prints his rulings) and the app now shows the result as described below. The app never says which scholar is right; it shows both and says so.

A scholar is asked to look at: (1) whether the way each card is worded is acceptable, (2) the entries marked **NEEDS REVIEW**, (3) the “scholars differ” entries, where the sources themselves disagree.

## How a card can look

- **One grade + ⚠ note** — al-Albānī’s grade in the source read equals hadith-api’s, so the card shows hadith-api’s grade and a ⚠ warning that sunnah.com differs.
- **“Graders differ”** — sunnah.com contradicts every hadith-api grade; both are shown, no side taken.
- **“🔎 Checked against al-Albānī” / “⚠ Scholars differ”** — extra block showing what his own book says (and whether that matches sunnah.com).
- **No extra check** — only “Graders differ”.

## Counts

- Total disputed: 95
- One grade + ⚠ (Dorar read): 42
- One grade + ⚠ (al-Albānī’s book / archive.org edition read): 37
- “Scholars differ” / extra block: 14
- Not resolved: 2

## Sunan an-Nasāʾī

| No. | sunnah.com | hadith-api | Status in the app | What was read |
|---|---|---|---|---|
| [99](https://sunnah.com/nasai:99) | Sahih (Darussalam) | Abu Ghuddah: Shadh; Al-Albani: Shadh; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [115](https://sunnah.com/nasai:115) | Da'if (Darussalam) | Abu Ghuddah: Sahih; Al-Albani: Sahih; Zubair Ali Zai: Sahih | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [278](https://sunnah.com/nasai:278) | Sahih (Darussalam) | Al-Albani: Daif | scholars differ / extra block | al-Albānī: **Muttafaq ʿalayh (agreed upon: al-Bukhārī and Muslim)** — source: an edition of Sunan an-Nasāʾī that prints al-Albānī’s rulings (archive.org). Equals sunnah.com. |
| [594](https://sunnah.com/nasai:594) | Da'if (Darussalam) | Abu Ghuddah: Sahih; Al-Albani: Sahih; Zubair Ali Zai: Sahih Muslim | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [651](https://sunnah.com/nasai:651) | Sahih (Darussalam) | Al-Albani: Daif | scholars differ / extra block | al-Albānī: **Ṣaḥīḥ al-isnād** — source: an edition of Sunan an-Nasāʾī that prints al-Albānī’s rulings (archive.org). Equals sunnah.com. |
| [836](https://sunnah.com/nasai:836) | Da'if (Darussalam) | Abu Ghuddah: Sahih; Al-Albani: Sahih; Zubair Ali Zai: Sahih  Witness Sahih Muslim (843/ 312) | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in al-Albānī’s own Ṣaḥīḥ / Ḍaʿīf Sunan books on shamela.ws equals hadith-api’s al-Albānī grade. |
| [1175](https://sunnah.com/nasai:1175) | Sahih (Darussalam) | Abu Ghuddah: Daif; Al-Albani: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in al-Albānī’s own Ṣaḥīḥ / Ḍaʿīf Sunan books on shamela.ws equals hadith-api’s al-Albānī grade. |
| [1211](https://sunnah.com/nasai:1211) | Sahih (Darussalam) | Abu Ghuddah: Daif Isnaad; Al-Albani: Daif Isnaad; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [1212](https://sunnah.com/nasai:1212) | Sahih (Darussalam) | Abu Ghuddah: Daif Isnaad; Al-Albani: Daif Isnaad; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [1731](https://sunnah.com/nasai:1731) | Da'if (Darussalam) | Abu Ghuddah: Sahih; Al-Albani: Sahih; Zubair Ali Zai: Sahih | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in al-Albānī’s own Ṣaḥīḥ / Ḍaʿīf Sunan books on shamela.ws equals hadith-api’s al-Albānī grade. |
| [1801](https://sunnah.com/nasai:1801) | Sahih (Darussalam) | Abu Ghuddah: Daif Isnaad; Al-Albani: Daif Isnaad; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in the archive.org edition of Sunan an-Nasāʾī that prints al-Albānī’s rulings equals hadith-api’s al-Albānī grade. |
| [1854](https://sunnah.com/nasai:1854) | Sahih (Darussalam) | Abu Ghuddah: Daif Isnaad; Al-Albani: Daif Isnaad; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in al-Albānī’s own Ṣaḥīḥ / Ḍaʿīf Sunan books on shamela.ws equals hadith-api’s al-Albānī grade. |
| [2398](https://sunnah.com/nasai:2398) | Sahih (Darussalam) | Al-Albani: Daif | scholars differ / extra block | al-Albānī: **Ṣaḥīḥ** — source: an edition of Sunan an-Nasāʾī that prints al-Albānī’s rulings (archive.org). Equals sunnah.com. |
| [2421](https://sunnah.com/nasai:2421) | Sahih (Darussalam) | Abu Ghuddah: Daif; Al-Albani: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [2429](https://sunnah.com/nasai:2429) | Sahih (Darussalam) | Abu Ghuddah: Daif; Al-Albani: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [2463](https://sunnah.com/nasai:2463) | Sahih (Darussalam) | Abu Ghuddah: Daif; Al-Albani: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [2520](https://sunnah.com/nasai:2520) | Da'if (Darussalam) | Abu Ghuddah: Sahih; Al-Albani: Sahih | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [2755](https://sunnah.com/nasai:2755) | Sahih (Darussalam) | Abu Ghuddah: Daif; Al-Albani: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in al-Albānī’s own Ṣaḥīḥ / Ḍaʿīf Sunan books on shamela.ws equals hadith-api’s al-Albānī grade. |
| [2839](https://sunnah.com/nasai:2839) | Sahih (Darussalam) | Abu Ghuddah: Shadh; Al-Albani: Shadh; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in al-Albānī’s own Ṣaḥīḥ / Ḍaʿīf Sunan books on shamela.ws equals hadith-api’s al-Albānī grade. |
| [2931](https://sunnah.com/nasai:2931) | Sahih (Darussalam) | Abu Ghuddah: Daif; Al-Albani: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in al-Albānī’s own Ṣaḥīḥ / Ḍaʿīf Sunan books on shamela.ws equals hadith-api’s al-Albānī grade. |
| [3269](https://sunnah.com/nasai:3269) | Sahih (Darussalam) | Abu Ghuddah: Daif; Al-Albani: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [3407](https://sunnah.com/nasai:3407) | Da'if (Darussalam) | Abu Ghuddah: Sahih; Al-Albani: Sahih; Zubair Ali Zai: Sahih | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [3776](https://sunnah.com/nasai:3776) | Sahih (Darussalam) | Abu Ghuddah: Daif; Al-Albani: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in al-Albānī’s own Ṣaḥīḥ / Ḍaʿīf Sunan books on shamela.ws equals hadith-api’s al-Albānī grade. |
| [3858](https://sunnah.com/nasai:3858) | Da'if (Darussalam) | Abu Ghuddah: Sahih Maqtu; Al-Albani: Sahih Maqtu | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in the archive.org edition of Sunan an-Nasāʾī that prints al-Albānī’s rulings equals hadith-api’s al-Albānī grade. |
| [3869](https://sunnah.com/nasai:3869) | Sahih (Darussalam) | Abu Ghuddah: Daif Isnaad; Al-Albani: Daif Isnaad | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in al-Albānī’s own Ṣaḥīḥ / Ḍaʿīf Sunan books on shamela.ws equals hadith-api’s al-Albānī grade. |
| [3903](https://sunnah.com/nasai:3903) | Sahih (Darussalam) | Al-Albani: Daif | scholars differ / extra block | al-Albānī: **Ṣaḥīḥ** — source: an edition of Sunan an-Nasāʾī that prints al-Albānī’s rulings (archive.org). Equals sunnah.com. |
| [3915](https://sunnah.com/nasai:3915) | Sahih (Darussalam) | Abu Ghuddah: Shadh; Al-Albani: Daif | scholars differ / extra block | al-Albānī: **Shādh (only for the added word “bi-shayʾ”)** — source: an edition of Sunan an-Nasāʾī that prints al-Albānī’s rulings (archive.org). Differs from sunnah.com. |
| [4011](https://sunnah.com/nasai:4011) | Da'if (Darussalam) | Abu Ghuddah: Sahih; Al-Albani: Sahih; Zubair Ali Zai: Sahih Bukhari | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in al-Albānī’s own Ṣaḥīḥ / Ḍaʿīf Sunan books on shamela.ws equals hadith-api’s al-Albānī grade. |
| [4018](https://sunnah.com/nasai:4018) | Sahih (Darussalam) | Abu Ghuddah: Daif Isnaad; Al-Albani: Daif Isnaad; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in the archive.org edition of Sunan an-Nasāʾī that prints al-Albānī’s rulings equals hadith-api’s al-Albānī grade. |
| [4050](https://sunnah.com/nasai:4050) | Sahih (Darussalam) | Abu Ghuddah: Shadh; Al-Albani: Shadh; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in al-Albānī’s own Ṣaḥīḥ / Ḍaʿīf Sunan books on shamela.ws equals hadith-api’s al-Albānī grade. |
| [4052](https://sunnah.com/nasai:4052) | Sahih (Darussalam) | Abu Ghuddah: Daif Isnaad; Al-Albani: Daif Isnaad; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [4053](https://sunnah.com/nasai:4053) | Sahih (Darussalam) | Abu Ghuddah: Daif Isnaad; Al-Albani: Daif Isnaad; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in al-Albānī’s own Ṣaḥīḥ / Ḍaʿīf Sunan books on shamela.ws equals hadith-api’s al-Albānī grade. |
| [4054](https://sunnah.com/nasai:4054) | Sahih (Darussalam) | Abu Ghuddah: Daif Isnaad; Al-Albani: Daif Isnaad; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [4055](https://sunnah.com/nasai:4055) | Sahih (Darussalam) | Abu Ghuddah: Daif Isnaad; Al-Albani: Daif Isnaad; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in al-Albānī’s own Ṣaḥīḥ / Ḍaʿīf Sunan books on shamela.ws equals hadith-api’s al-Albānī grade. |
| [4056](https://sunnah.com/nasai:4056) | Sahih (Darussalam) | Abu Ghuddah: Daif Isnaad; Al-Albani: Daif Isnaad; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [4310](https://sunnah.com/nasai:4310) | Sahih (Darussalam) | Abu Ghuddah: Daif; Al-Albani: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in al-Albānī’s own Ṣaḥīḥ / Ḍaʿīf Sunan books on shamela.ws equals hadith-api’s al-Albānī grade. |
| [4363](https://sunnah.com/nasai:4363) | Sahih (Darussalam) | Abu Ghuddah: Daif Isnaad; Al-Albani: Daif Isnaad; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in al-Albānī’s own Ṣaḥīḥ / Ḍaʿīf Sunan books on shamela.ws equals hadith-api’s al-Albānī grade. |
| [4828](https://sunnah.com/nasai:4828) | Sahih (Darussalam) | Abu Ghuddah: Daif Isnaad; Al-Albani: Daif Isnaad; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [4948](https://sunnah.com/nasai:4948) | Sahih (Darussalam) | Abu Ghuddah: Munkar; Al-Albani: Munkar; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [5644](https://sunnah.com/nasai:5644) | Sahih (Darussalam) | Abu Ghuddah: Daif; Al-Albani: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in the archive.org edition of Sunan an-Nasāʾī that prints al-Albānī’s rulings equals hadith-api’s al-Albānī grade. |

## Sunan Abī Dāwūd

| No. | sunnah.com | hadith-api | Status in the app | What was read |
|---|---|---|---|---|
| [483](https://sunnah.com/abudawud:483) | Da'if (Al-Albani) | Al-Albani: Sahih; Muhammad Muhyi Al-Din Abdul Hamid: Sahih; Shuaib Al Arnaut: Sahih; Zubair Ali Zai: Sahih Muslim (554) | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in al-Albānī’s own Ṣaḥīḥ / Ḍaʿīf Sunan books on shamela.ws equals hadith-api’s al-Albānī grade. |
| [484](https://sunnah.com/abudawud:484) | Sahih (Al-Albani) | Al-Albani: Daif; Muhammad Muhyi Al-Din Abdul Hamid: Daif; Shuaib Al Arnaut: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in al-Albānī’s own Ṣaḥīḥ / Ḍaʿīf Sunan books on shamela.ws equals hadith-api’s al-Albānī grade. |

## Jāmiʿ at-Tirmidhī

| No. | sunnah.com | hadith-api | Status in the app | What was read |
|---|---|---|---|---|
| [28](https://sunnah.com/tirmidhi:28) | Da'if (Darussalam) | Ahmad Muhammad Shakir: Sahih; Al-Albani: Sahih; Zubair Ali Zai: Sahih - Agreed Upon | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [45](https://sunnah.com/tirmidhi:45) | Sahih (Darussalam) | Ahmad Muhammad Shakir: Daif; Al-Albani: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in al-Albānī’s own Ṣaḥīḥ / Ḍaʿīf Sunan books on shamela.ws equals hadith-api’s al-Albānī grade. |
| [57](https://sunnah.com/tirmidhi:57) | Sahih (Darussalam) | Ahmad Muhammad Shakir: Very Daif; Al-Albani: Very Daif; Bashar Awad Maarouf: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [517](https://sunnah.com/tirmidhi:517) | Sahih (Darussalam) | Ahmad Muhammad Shakir: Shadh; Al-Albani: Shadh; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [749](https://sunnah.com/tirmidhi:749) | Da'if (Darussalam) | Ahmad Muhammad Shakir: Sahih; Al-Albani: Sahih; Zubair Ali Zai: Sahih Muslim | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [1666](https://sunnah.com/tirmidhi:1666) | Sahih (Darussalam) | Ahmad Muhammad Shakir: Daif; Al-Albani: Daif; Bashar Awad Maarouf: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [1757](https://sunnah.com/tirmidhi:1757) | Da'if (Darussalam) | Ahmad Muhammad Shakir: Sahih; Al-Albani: Sahih | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in al-Albānī’s own Ṣaḥīḥ / Ḍaʿīf Sunan books on shamela.ws equals hadith-api’s al-Albānī grade. |
| [1991](https://sunnah.com/tirmidhi:1991) | Da'if (Darussalam) | Ahmad Muhammad Shakir: Sahih; Al-Albani: Sahih; Bashar Awad Maarouf: Sahih; Zubair Ali Zai: Isnaad Sahih | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [2860](https://sunnah.com/tirmidhi:2860) | Sahih (Darussalam) | Ahmad Muhammad Shakir: Daif Isnaad; Al-Albani: Daif Isnaad; Zubair Ali Zai: Daif | scholars differ / extra block | al-Albānī: **Ḍaʿīf isnād (mursal: Saʿīd b. Abī Hilāl did not meet Jābir), yet he placed the hadith in his Silsilah aṣ-Ṣaḥīḥah because al-Bukhārī 7281 has a supporting report** — source: al-Silsilah aṣ-Ṣaḥīḥah no. 3595 (shamela.ws). Equals sunnah.com. |
| [2886](https://sunnah.com/tirmidhi:2886) | Sahih (Darussalam) | Ahmad Muhammad Shakir: Shadh; Al-Albani: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [3601](https://sunnah.com/tirmidhi:3601) | Sahih (Darussalam) | Zubair Ali Zai: Daif | scholars differ / extra block | al-Albānī: **Ṣaḥīḥ li-ghayrihi for the Prophet’s ﷺ words; the added words of Makḥūl are his own (maqṭūʿ), ṣaḥīḥ isnād to him but muʿḍal** — source: his Ṣaḥīḥ at-Targhīb wa-t-Tarhīb no. 1580 (shamela.ws). Equals sunnah.com. |
| [3611](https://sunnah.com/tirmidhi:3611) | Sahih (Darussalam) | Ahmad Muhammad Shakir: Daif; Al-Albani: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [3679](https://sunnah.com/tirmidhi:3679) | Da'if (Darussalam) | Ahmad Muhammad Shakir: Sahih; Al-Albani: Sahih; Zubair Ali Zai: Sahih | scholars differ / extra block | al-Albānī: **Ṣaḥīḥ (he first called it ḍaʿīf in Takhrīj al-Mishkāh 6031, then ṣaḥīḥ in Ṣaḥīḥ at-Tirmidhī 3679)** — source: Tarājuʿāt al-Albānī, a compilation of his changed rulings (shamela.ws). Differs from sunnah.com. |
| [3852](https://sunnah.com/tirmidhi:3852) | Sahih (Darussalam) | Ahmad Muhammad Shakir: Daif; Al-Albani: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [3888](https://sunnah.com/tirmidhi:3888) | Sahih (Darussalam) | Ahmad Muhammad Shakir: Daif Isnaad; Al-Albani: Daif Isnaad; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |

## Sunan Ibn Mājah

| No. | sunnah.com | hadith-api | Status in the app | What was read |
|---|---|---|---|---|
| [171](https://sunnah.com/ibnmajah:171) | Da'if (Darussalam) | Al-Albani: Sahih; Muhammad Fouad Abd al-Baqi: Sahih; Shuaib Al Arnaut: Sahih Lighairihi; Zubair Ali Zai: Sahih | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [410](https://sunnah.com/ibnmajah:410) | Sahih (Darussalam) | Al-Albani: Daif; Muhammad Fouad Abd al-Baqi: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in the archive.org edition of Sunan Ibn Mājah that prints his rulings equals hadith-api’s al-Albānī grade. |
| [650](https://sunnah.com/ibnmajah:650) | Sahih (Darussalam) | Al-Albani: Daif; Muhammad Fouad Abd al-Baqi: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [694](https://sunnah.com/ibnmajah:694) | Sahih (Darussalam) | Al-Albani: Daif; Muhammad Fouad Abd al-Baqi: Daif; Zubair Ali Zai: Daif | scholars differ / extra block | al-Albānī: **Ḍaʿīf in the full Ibn Mājah wording; only “whoever misses the ʿAṣr prayer, his deeds are void” is ṣaḥīḥ as the Prophet’s ﷺ word, the rest being Buraydah’s own words that a narrator wrongly raised** — source: Tamām al-Minnah p. 140 (shamela.ws) and Dorar (Irwāʾ al-Ghalīl 255). Differs from sunnah.com. |
| [762](https://sunnah.com/ibnmajah:762) | Da'if (Darussalam) | Al-Albani: Sahih; Muhammad Fouad Abd al-Baqi: Sahih; Zubair Ali Zai: Isnaad Sahih | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in the archive.org edition of Sunan Ibn Mājah that prints his rulings equals hadith-api’s al-Albānī grade. |
| [1008](https://sunnah.com/ibnmajah:1008) | Sahih (Darussalam) | Al-Albani: Daif; Muhammad Fouad Abd al-Baqi: Daif Munkar; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in the archive.org edition of Sunan Ibn Mājah that prints his rulings equals hadith-api’s al-Albānī grade. |
| [1085](https://sunnah.com/ibnmajah:1085) | Da’if (Darussalam) | Al-Albani: Sahih; Muhammad Fouad Abd al-Baqi: Sahih; Shuaib Al Arnaut: Sahih Lighairihi | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in the archive.org edition of Sunan Ibn Mājah that prints his rulings equals hadith-api’s al-Albānī grade. |
| [1271](https://sunnah.com/ibnmajah:1271) | Sahih (Darussalam) | Zubair Ali Zai: Daif | scholars differ / extra block | al-Albānī: **Ṣaḥīḥ** — source: an edition of Sunan Ibn Mājah that prints his rulings (archive.org). Equals sunnah.com. |
| [1433](https://sunnah.com/ibnmajah:1433) | Sahih (Darussalam) | Al-Albani: Daif; Muhammad Fouad Abd al-Baqi: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [1508](https://sunnah.com/ibnmajah:1508) | Da’if (Darussalam) | Al-Albani: Sahih; Muhammad Fouad Abd al-Baqi: Sahih | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in the archive.org edition of Sunan Ibn Mājah that prints his rulings equals hadith-api’s al-Albānī grade. |
| [1580](https://sunnah.com/ibnmajah:1580) | Sahih (Darussalam) | Muhammad Fouad Abd al-Baqi: Daif; Zubair Ali Zai: Daif | scholars differ / extra block | al-Albānī: **Ṣaḥīḥ** — source: an edition of Sunan Ibn Mājah that prints his rulings (archive.org). Equals sunnah.com. |
| [1889](https://sunnah.com/ibnmajah:1889) | Da'if (Darussalam) | Al-Albani: Sahih; Muhammad Fouad Abd al-Baqi: Sahih; Shuaib Al Arnaut: Sahih; Zubair Ali Zai: Sahih Bukhari | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in the archive.org edition of Sunan Ibn Mājah that prints his rulings equals hadith-api’s al-Albānī grade. |
| [1890](https://sunnah.com/ibnmajah:1890) | Sahih (Darussalam) | Al-Albani: Daif; Muhammad Fouad Abd al-Baqi: Daif; Shuaib Al Arnaut: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [1891](https://sunnah.com/ibnmajah:1891) | Da'if, (Darussalam) | Al-Albani: Sahih; Muhammad Fouad Abd al-Baqi: Sahih; Shuaib Al Arnaut: Sahih; Zubair Ali Zai: Sahih | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [2217](https://sunnah.com/ibnmajah:2217) | Da’if (Darussalam) | Al-Albani: Sahih; Muhammad Fouad Abd al-Baqi: Sahih; Shuaib Al Arnaut: Sahih; Zubair Ali Zai: Sahih | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [2237](https://sunnah.com/ibnmajah:2237) | Sahih (Darussalam) | Al-Albani: Daif; Muhammad Fouad Abd al-Baqi: Daif; Shuaib Al Arnaut: Very Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in the archive.org edition of Sunan Ibn Mājah that prints his rulings equals hadith-api’s al-Albānī grade. |
| [2387](https://sunnah.com/ibnmajah:2387) | Sahih (Darussalam) | Al-Albani: Daif; Muhammad Fouad Abd al-Baqi: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in the archive.org edition of Sunan Ibn Mājah that prints his rulings equals hadith-api’s al-Albānī grade. |
| [2393](https://sunnah.com/ibnmajah:2393) | Sahih (Darussalam) | Al-Albani: Daif; Muhammad Fouad Abd al-Baqi: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in the archive.org edition of Sunan Ibn Mājah that prints his rulings equals hadith-api’s al-Albānī grade. |
| [2430](https://sunnah.com/ibnmajah:2430) | Sahih (Darussalam) | Al-Albani: Daif; Muhammad Fouad Abd al-Baqi: Daif; Shuaib Al Arnaut: Daif; Zubair Ali Zai: Daif | scholars differ / extra block | al-Albānī: **Ḍaʿīf as Ibn Mājah gives it (this chain is weak); the raised (marfūʿ) hadith is Ḥasan through other chains** — source: Irwāʾ al-Ghalīl no. 1389 (shamela.ws; an edition of Sunan Ibn Mājah on archive.org prints the same split). Differs from sunnah.com. |
| [2503](https://sunnah.com/ibnmajah:2503) | Sahih (Darussalam) | Al-Albani: Daif; Muhammad Fouad Abd al-Baqi: Daif; Zubair Ali Zai: Daif | **NEEDS REVIEW** — “Graders differ” only | no independent al-Albānī grade found (searched Shamela’s whole library; not in the archive.org edition read, or not located). |
| [2564](https://sunnah.com/ibnmajah:2564) | Sahih (Darussalam) | Al-Albani: Daif; Muhammad Fouad Abd al-Baqi: Daif; Shuaib Al Arnaut: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [2611](https://sunnah.com/ibnmajah:2611) | Sahih (Darussalam) | Al-Albani: Daif; Muhammad Fouad Abd al-Baqi: Daif; Zubair Ali Zai: Daif | scholars differ / extra block | al-Albānī: **Ḍaʿīf for the “five hundred years” wording (al-Silsilah aḍ-Ḍaʿīfah vol. 13: that figure “does not hold”, while the hundred, seventy and forty year wordings do); his earlier Ṣaḥīḥ al-Jāmiʿ no. 5988 (citing Ṣaḥīḥah 2307) called it Ṣaḥīḥ** — source: al-Silsilah aḍ-Ḍaʿīfah vol. 13 p. 835 and Ṣaḥīḥ al-Jāmiʿ 5988 (shamela.ws). Differs from sunnah.com. |
| [2698](https://sunnah.com/ibnmajah:2698) | Da'if (Darussalam) | Al-Albani: Sahih; Muhammad Fouad Abd al-Baqi: Sahih; Shuaib Al Arnaut: Sahih Lighairihi; Zubair Ali Zai: Sahih | scholars differ / extra block | al-Albānī: **Ṣaḥīḥ li-ghayrihi** — source: his Ṣaḥīḥ at-Targhīb wa-t-Tarhīb no. 2285 (read on shamela.ws and Dorar; the archive.org edition of Sunan Ibn Mājah prints plain Ṣaḥīḥ). Differs from sunnah.com. |
| [2826](https://sunnah.com/ibnmajah:2826) | Da’if (Darussalam) | Al-Albani: Sahih; Muhammad Fouad Abd al-Baqi: Sahih; Zubair Ali Zai: Sahih | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [2908](https://sunnah.com/ibnmajah:2908) | Sahih (Darussalam) | Al-Albani: Daif Isnaad; Muhammad Fouad Abd al-Baqi: Daif Isnaad; Shuaib Al Arnaut: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [2928](https://sunnah.com/ibnmajah:2928) | Sahih (Darussalam) | Al-Albani: Daif; Muhammad Fouad Abd al-Baqi: Daif; Zubair Ali Zai: Daif | **NEEDS REVIEW** — “Graders differ” only | no independent al-Albānī grade found (searched Shamela’s whole library; not in the archive.org edition read, or not located). |
| [3239](https://sunnah.com/ibnmajah:3239) | Sahih (Darussalam) | Al-Albani: Daif Isnaad; Muhammad Fouad Abd al-Baqi: Daif Isnaad; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [3255](https://sunnah.com/ibnmajah:3255) | Sahih (Darussalam) | Al-Albani: Very Daif; Muhammad Fouad Abd al-Baqi: Very Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in the archive.org edition of Sunan Ibn Mājah that prints his rulings equals hadith-api’s al-Albānī grade. |
| [3288](https://sunnah.com/ibnmajah:3288) | Sahih (Darussalam) | Al-Albani: Daif; Muhammad Fouad Abd al-Baqi: Daif; Shuaib Al Arnaut: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [3419](https://sunnah.com/ibnmajah:3419) | Sahih (Darussalam) | Al-Albani: Daif; Muhammad Fouad Abd al-Baqi: Daif; Shuaib Al Arnaut: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [3507](https://sunnah.com/ibnmajah:3507) | Da’if (Darussalam) | Al-Albani: Sahih; Muhammad Fouad Abd al-Baqi: Sahih; Zubair Ali Zai: Isnaad Sahih | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in the archive.org edition of Sunan Ibn Mājah that prints his rulings equals hadith-api’s al-Albānī grade. |
| [3519](https://sunnah.com/ibnmajah:3519) | Sahih (Darussalam) | Al-Albani: Daif Isnaad; Muhammad Fouad Abd al-Baqi: Daif Isnaad; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [3532](https://sunnah.com/ibnmajah:3532) | Sahih (Darussalam) | Al-Albani: Daif; Muhammad Fouad Abd al-Baqi: Daif; Shuaib Al Arnaut: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in the archive.org edition of Sunan Ibn Mājah that prints his rulings equals hadith-api’s al-Albānī grade. |
| [3700](https://sunnah.com/ibnmajah:3700) | Da'if (Darussalam) | Al-Albani: Sahih; Muhammad Fouad Abd al-Baqi: Sahih; Shuaib Al Arnaut: Sahih; Zubair Ali Zai: Sahih | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in the archive.org edition of Sunan Ibn Mājah that prints his rulings equals hadith-api’s al-Albānī grade. |
| [3708](https://sunnah.com/ibnmajah:3708) | Sahih (Darussalam) | Al-Albani: Daif; Muhammad Fouad Abd al-Baqi: Daif; Shuaib Al Arnaut: Daif; Zubair Ali Zai: Daif | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [3763](https://sunnah.com/ibnmajah:3763) | Da'if (Darussalam) | Al-Albani: Sahih; Muhammad Fouad Abd al-Baqi: Sahih; Shuaib Al Arnaut: Sahih; Zubair Ali Zai: Sahih Muslim | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [3917](https://sunnah.com/ibnmajah:3917) | Da’if (Darussalam) | Al-Albani: Sahih; Muhammad Fouad Abd al-Baqi: Sahih; Shuaib Al Arnaut: Sahih; Zubair Ali Zai: Isnaad Sahih | one grade (hadith-api’s) + ⚠ | al-Albānī’s line on Dorar equals hadith-api’s al-Albānī grade (opened and read by the owner). |
| [4271](https://sunnah.com/ibnmajah:4271) | Da’if (Darussalam) | Al-Albani: Sahih; Muhammad Fouad Abd al-Baqi: Sahih; Shuaib Al Arnaut: Sahih; Zubair Ali Zai: Sahih | one grade (hadith-api’s) + ⚠ | al-Albānī’s printed grade in the archive.org edition of Sunan Ibn Mājah that prints his rulings equals hadith-api’s al-Albānī grade. |

## Hadith with no hadith-api al-Albānī grade (not “disputed”, listed for completeness)

These carry an al-Albānī grade read from a source, shown as “🔎 Checked against al-Albānī”, either because hadith-api has no grade or because the entry is a part of another hadith (sub-numbers such as 815.2).

| Book | No. | Grade read | Source | Equals sunnah.com? |
|---|---|---|---|---|
| Jāmiʿ at-Tirmidhī | 815.2 | Ṣaḥīḥ | Ṣaḥīḥ al-Tirmidhī | yes |
| Jāmiʿ at-Tirmidhī | 3604.07 | Ḍaʿīf | al-Silsilah al-Ḍaʿīfah | yes |
| Jāmiʿ at-Tirmidhī | 3604.04 | Ṣaḥīḥ except one phrase of the text | Ḍaʿīf Sunan at-Tirmidhī | no |
| Jāmiʿ at-Tirmidhī | 3604.05 | Ṣaḥīḥ without the raised (marfūʿ) wording | Ḍaʿīf Sunan at-Tirmidhī | no |
| Jāmiʿ at-Tirmidhī | 3604.06 | Ḍaʿīf | Ḍaʿīf al-Tirmidhī | no |
| Jāmiʿ at-Tirmidhī | 3604.09 | Ḍaʿīf | al-Silsilah al-Ḍaʿīfah | no |
| Jāmiʿ at-Tirmidhī | 3604.1 | Ḍaʿīf | Ḍaʿīf al-Tirmidhī | no |
| Sunan an-Nasāʾī | 2821.2 | Ṣaḥīḥ | Ṣaḥīḥ al-Nasāʾī | yes |
| Sunan an-Nasāʾī | 434.2 | Ṣaḥīḥ al-isnād | Ṣaḥīḥ al-Nasāʾī | yes |

## Sources used

- Dorar al-Saniyyah (dorar.net), opened by hand.
- al-Maktaba ash-Shāmilah (shamela.ws): al-Albānī’s Ṣaḥīḥ / Ḍaʿīf Sunan an-Nasāʾī, Abī Dāwūd and at-Tirmidhī, Ṣaḥīḥ at-Targhīb wa-t-Tarhīb, al-Silsilah aṣ-Ṣaḥīḥah and aḍ-Ḍaʿīfah, Ṣaḥīḥ al-Jāmiʿ, Irwāʾ al-Ghalīl, Tamām al-Minnah, Tarājuʿāt al-Albānī (a compilation by others, not his own text).
- archive.org editions of Sunan Ibn Mājah and Sunan an-Nasāʾī that print al-Albānī’s rulings (items `sunan-ibn-majah_202202`, `sunan-nasai_202202`; licence CC BY-NC-ND 4.0; read as page images).
- Not used: Ketabonline and Turath (robots / access).

## Points to look at first

- **Ibn Mājah 694**: only part of the wording is ṣaḥīḥ as the Prophet’s ﷺ words (Tamām al-Minnah p. 140; Irwāʾ 255); the card says so.
- **Ibn Mājah 2611**: his later Silsilah Ḍaʿīfah (vol. 13) says the “five hundred years” figure does not hold, while his earlier Ṣaḥīḥ al-Jāmiʿ 5988 calls the wording ṣaḥīḥ. The two books of his disagree.
- **Ibn Mājah 2430, an-Nasāʾī 3915**: partly ṣaḥīḥ/ḥasan, partly not.
- **Tirmidhī 3679**: he first called it ḍaʿīf then ṣaḥīḥ; the source for his change is a compilation of his retractions (not his own text) — a better source would help.
- **Ibn Mājah 2503 and 2928**: nothing found.
- Sub-numbered entries (e.g. Tirmidhī 3604.04) are parts of one hadith; some are graded differently from each other.

