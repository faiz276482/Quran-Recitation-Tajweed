#!/usr/bin/env python3
"""Make questions-for-a-scholar.pdf: every book of the app whose translation was written by AI, with the doubtful places as questions.
    python3 review/scholar-pdf/make_pdf.py <folder with <book>.json = hadith-api's editions/ara-<book>.min.json>     (needs Playwright + Chromium, PyMuPDF)
With --page <folder> it writes the same questions as data for the web page instead (../../scholar/public/data): books.json and one file per book, no PDF.
So the numbers of the PDF and of the page are the same. Do not run it again once scholars have answered: the answers belong to the numbers.
The questions on at-Targhib are in questions.txt, the al-Adab list in ../adab-ai-translation.md, those on al-Jami as-Saghir in ../suyuti-tr/second-pass.md (only hadith al-Albani graded sahih or hasan), the others are the translator's own notes that speak of a doubt.
Every answer box is a field to type in, named like its question (A3); read_answers.py reads a returned PDF.
All hadith Arabic comes from the data by program, none is typed here."""
import html, json, os, re, sys
from datetime import date
import pymupdf as fitz
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", ".."); API = sys.argv[1]
LIB = os.path.join(ROOT, "static/data/hadith-lib/")
rd = lambda p: json.load(open(p, encoding="utf-8"))
esc = lambda s: html.escape(re.sub(r"<[^>]*>", " ", s or "")).replace("\n", "<br>")
BOOKS = [("bukhari", "Ṣaḥīḥ al-Bukhārī", "صحیح بخاری"), ("muslim", "Ṣaḥīḥ Muslim", "صحیح مسلم"), ("abudawud", "Sunan Abī Dāwūd", "سنن ابی داود"),
         ("tirmidhi", "Jāmiʿ at-Tirmidhī", "جامع ترمذی"), ("nasai", "Sunan an-Nasāʾī", "سنن نسائی"), ("ibnmajah", "Sunan Ibn Mājah", "سنن ابن ماجہ"),
         ("malik", "Muwaṭṭaʾ Mālik", "موطا امام مالک")]
DOUBT = re.compile(r"uncertain|unclear|ambig|not certain|not clear|exact sense|corrupt|misprint|scribal|garbled|cut off|incomplete|abruptly|probabl|presumabl|vocalisation|worth checking|interpretation", re.I)

M = {str(r[0]): r for r in rd(LIB + "mundhiri.json")["h"]}; MT = rd(LIB + "mundhiri-tr.json")
A = {str(r[0]): r for r in rd(LIB + "adab.json")["h"]}; AT = rd(LIB + "adab-tr.json")
S = {str(r[0]): r for r in rd(LIB + "suyuti.json")["h"]}; ST = rd(LIB + "suyuti-tr.json")
UR = {b: rd(os.path.join(ROOT, "static/data/hadith-ai-ur", b + ".json")) for b, *_ in BOOKS}
s = open(os.path.join(ROOT, "src/data/hadith-english-fixes.js"), encoding="utf-8").read()
EN = json.JSONDecoder().raw_decode(s[s.index("{", s.index("HB_ENFIX")):])[0]
AR = {b: {str(h["hadithnumber"]): h for h in rd(os.path.join(API, b + ".json"))["hadiths"]} for b, *_ in BOOKS}


BUF, REC = [], []  # for the web page: the hadith of the question being written, and all questions
plain = lambda s: re.sub(r"[ \t]+", " ", re.sub(r"<[^>]*>", " ", s or "")).strip()


def entry(name, n, ar, en, ur, note="", grade="", extra=""):
    assert ar.strip(), (name, n)
    BUF.append({k: v for k, v in dict(n=str(n), ar=plain(ar), en=plain(en), ur=plain(ur), note=plain(note), gr=plain(grade), src=plain(extra)).items() if v})
    return (f'<div class="h"><p class="no"><b>{name} {n}</b>{" · " + esc(grade) if grade else ""}</p><p class="ar" dir="rtl" lang="ar">{esc(ar)}</p>'
            + (f'<p class="src" dir="rtl" lang="ar">{esc(extra)}</p>' if extra else "") + '<div class="two">'
            + (f'<p class="en">{esc(en)}</p>' if en else "") + (f'<p class="ur" dir="rtl" lang="ur">{esc(ur)}</p>' if ur else "") + "</div>"
            + (f'<p class="nt"><b>Translator’s note:</b> {esc(note)}</p>' if note else "") + "</div>")


def own(name, rows, tr, n):
    r, t = rows[n], tr[n]; g = r[3][0] if r[3] else None
    return entry(name, n, r[2], t[0], t[1], t[2] if len(t) > 2 else "", f"al-Albānī: {g[0]} · {g[1]}" if g else "", r[4] if len(r) > 4 else "")


mund = lambda n: own("at-Targhīb", M, MT, n)
adab = lambda n: own("al-Adab al-Mufrad", A, AT, n)
suy = lambda n: own("al-Jāmiʿ aṣ-Ṣaghīr", S, ST, n)


def box(i, en, ur, cls=""):  # drawn as a link, so that its place in the PDF is known; the link then becomes the field
    return f'<p class="al"><span>{en}</span><span class="ur" dir="rtl">{ur}</span></p><a class="ans {cls}" href="http://field.invalid/{i}">&nbsp;</a>'


def q(i, en, ur, body, te="", tu=""):
    REC.append({k: v for k, v in dict(i=i, te=te, tu=tu, en=en, ur=ur, h=BUF[:]).items() if v}); BUF.clear()
    head = lambda t, x: (f"<b>{esc(t)}</b><br>" if t else "") + esc(x)
    return (f'<section class="q" id="{i}"><div class="qh"><p class="qi">{i}</p><div class="two"><div class="en">{head(te, en)}</div>'
            f'<div class="ur" dir="rtl" lang="ur">{head(tu, ur)}</div></div></div>{body}{box(i, f"{i} · Answer or comment", "جواب یا تبصرہ")}</section>')


def also(en, ur, L, fn):  # only the numbers in the PDF, the whole hadith on the web page
    for n in L: fn(n); BUF[-1]["more"] = 1
    return f'<p class="more">{en} · <span class="ur">{ur}</span> {", ".join(L)}</p>' if L else ""



PA, PB, PC, PD, PE, TOC = [], [], [], [], [], []
for l in open(os.path.join(HERE, "questions.txt"), encoding="utf-8"):
    f = [x.strip() for x in l.split("|")]
    if f[0] == "A":
        i = f"A{len(PA) + 1}"; rest = [n for n in f[1].split() if n not in f[2].split()]
        assert all(n in M and n in MT for n in rest), rest
        PA.append(q(i, f[5], f[6], "".join(map(mund, f[2].split())) + also("The same question for", "یہی سوال ان کے لیے بھی:", rest, mund), f[3], f[4])); TOC.append((i, f[3], f[4]))
    elif f[0] == "E": PE.append(q(f"E{len(PE) + 1}", f[2], f[3], "".join(map(suy, f[1].split()))))
    elif f[0] == "B": PB.append(q(f"B{len(PB) + 1}", f[2], f[3], "".join(map(mund, f[1].split()))))

ASK = ("Is the translation right? See the translator’s note, if there is one.", "کیا ترجمہ درست ہے؟ اگر مترجم کا نوٹ ہو تو اسے بھی دیکھیں۔")
NAME = ("Is the narrator’s name spelled rightly? Is the translation right?", "کیا راوی کا نام درست لکھا گیا ہے؟ کیا ترجمہ درست ہے؟")
OTHER = {"2": ("The narrator here is Ibn ʿUmar; other books usually name Ibn ʿAmr. Which is right?", "یہاں راوی ابن عمر ہیں؛ دوسری کتابوں میں عام طور پر ابن عمرو ہیں۔ کون سا درست ہے؟"),
         "635": ("The numbers in this report add up to 97, not 100. Is a word missing?", "اس روایت کے عدد مل کر 97 بنتے ہیں، 100 نہیں۔ کیا کوئی لفظ رہ گیا ہے؟"), "283": NAME, "904": NAME, "1060": NAME}
first = re.search(r"^40, 46, .*$", open(os.path.join(HERE, "..", "adab-ai-translation.md"), encoding="utf-8").read(), re.M).group(0)
for n in sorted(set(re.findall(r"\d+", first)) | set(OTHER), key=int): PC.append(q(f"C{len(PC) + 1}", *OTHER.get(n, ASK), adab(n)))

# al-Jami as-Saghir: the points the second reading left open; numbers struck through (~~) are settled
OPEN, REST = [], []
for l in open(os.path.join(HERE, "..", "suyuti-tr", "second-pass.md"), encoding="utf-8"):
    m = re.match(r"- \*\*(.+?)\*\*:?(.*)", l)
    L = OPEN if m and (m[1].startswith(("Text or print", "Translated by", "Not translated"))) else REST if m and m[1].startswith("Meaning not certain") else None
    if L is not None: L += re.findall(r"(?<![~.\d])\d{1,5}(?:\.\d)?(?![\d~])", m[2])
use = lambda n: n in S and S[n][3] and S[n][3][0][0] in ("Sahih", "Hasan") and len(ST[n]) > 2 and ST[n][2]
OPEN = sorted({n for n in OPEN if use(n)}, key=float); REST = sorted({n for n in REST if use(n)} - set(OPEN), key=float)
for n in OPEN: PE.append(q(f"E{len(PE) + 1}", *ASK, suy(n)))
nE = len(PE) + 1
PE.append(q(f"E{nE}", "In these the translator was not certain of a meaning; the note in the app says what. If you have time, please look at some of them in the app.",
            "ان میں مترجم کو کسی معنی پر یقین نہ تھا؛ ایپ میں نوٹ یہ بتاتا ہے۔ اگر وقت ہو تو ان میں سے کچھ ایپ میں دیکھ لیں۔", also("In al-Jāmiʿ aṣ-Ṣaghīr", "الجامع الصغیر میں:", REST, suy)))

nD = 0
for b, name, nameur in BOOKS:
    items = {}  # the same note on several numbers = one question
    for n in sorted(set(UR[b]) | set(EN.get(b, {})), key=float):
        u, e = UR[b].get(n, []) + ["", ""], EN.get(b, {}).get(n, []) + ["", ""]
        notes = [re.sub(r"\s*\[A second AI.*?\]", "", x[1] or "") for x in (u, e)]
        note = " / ".join(x for x in dict.fromkeys(notes) if DOUBT.search(x))
        if note: items.setdefault(note, []).append((n, u[0], e[0]))
    if items: PD.append(f'<h3>{name} · <span class="ur">{nameur}</span></h3>')
    for note, L in items.items():
        nD += 1; W = {n: (u, e) for n, u, e in L}
        one = lambda n: entry(name, n, AR[b][n]["text"], W[n][1], W[n][0], note, " · ".join(f'{g["name"]}: {g["grade"]}' for g in AR[b][n].get("grades", [])[:3]))
        PD.append(q(f"D{nD}", *ASK, one(L[0][0]) + also("The same note stands on", "یہی نوٹ ان پر بھی ہے:", [x[0] for x in L[1:]], one))); REC[-1]["b"] = b

PARTS = [("A", "Rulings and explanations", "احکام اور وضاحت", f"{len(PA)} topics of at-Targhīb wa-t-Tarhīb. Most important: a reader could misunderstand these without a scholar’s words. For an explanation that we may show, please name the scholar and the source.",
          f"الترغیب والترہیب کے {len(PA)} موضوع۔ سب سے اہم: عالم کی وضاحت کے بغیر پڑھنے والا انہیں غلط سمجھ سکتا ہے۔ جو وضاحت ہم دکھا سکیں، اس کے ساتھ عالم اور کتاب کا نام لکھ دیں۔", PA),
         ("B", "Wording in at-Targhīb wa-t-Tarhīb", "الترغیب والترہیب کے الفاظ", f"{len(PB)} questions on the wording. The Arabic is printed as in our source, also where we suspect a misprint.",
          f"الفاظ کے بارے میں {len(PB)} سوال۔ عربی ویسی ہی ہے جیسی ہمارے ماخذ میں ہے، وہاں بھی جہاں ہمیں چھپائی کی غلطی کا شبہ ہے۔", PB),
         ("C", "al-Adab al-Mufrad", "الادب المفرد", f"{len(PC)} reports whose Arabic was unclear to the translator or can be read in two ways.", f"{len(PC)} روایتیں جن کی عربی مترجم پر واضح نہ تھی یا دو طرح پڑھی جا سکتی ہے۔", PC),
         ("D", "The six books and the Muwaṭṭaʾ", "کتب ستہ اور موطا", f"{nD} places where the translator’s note speaks of a doubt. In these books the AI translated only hadith that had no Urdu, or a wrong or missing English, in our source.",
          f"{nD} مقام جہاں مترجم کے نوٹ میں شبہ ظاہر کیا گیا ہے۔ ان کتابوں میں AI نے صرف وہی حدیثیں ترجمہ کیں جن کا اردو ترجمہ ہمارے ماخذ میں نہیں تھا، یا انگریزی غلط یا غائب تھی۔", PD),
         ("E", "al-Jāmiʿ aṣ-Ṣaghīr with its additions", "الجامع الصغیر اور اس کے اضافے", f"{nE} questions on as-Suyūṭī’s collection: places where the print looks wrong or was not followed word for word, only in hadith that al-Albānī graded ṣaḥīḥ or ḥasan (E1 is the one exception). The subjects of Part A come in this book too; may your explanations there stand here as well?",
          f"امام سیوطی کے مجموعے پر {nE} سوال: وہ مقام جہاں چھپائی غلط لگتی ہے یا لفظ بہ لفظ ترجمہ نہیں کیا گیا، صرف ان حدیثوں میں جنہیں البانی نے صحیح یا حسن کہا ہے (سوائے E1 کے)۔ حصہ A کے موضوع اس کتاب میں بھی آتے ہیں؛ کیا وہاں کی وضاحت یہاں بھی لکھی جا سکتی ہے؟", PE)]


if "--page" in sys.argv:
    out = sys.argv[sys.argv.index("--page") + 1]; os.makedirs(out, exist_ok=True); B = []
    of = {"A": "mundhiri", "B": "mundhiri", "C": "adab", "E": "suyuti"}
    for b, name, nameur in [("mundhiri", "at-Targhīb wa-t-Tarhīb", "الترغیب والترہیب"), ("suyuti", "al-Jāmiʿ aṣ-Ṣaghīr", "الجامع الصغیر"), ("adab", "al-Adab al-Mufrad", "الادب المفرد")] + BOOKS:
        Q = [r for r in REC if (r.get("b") or of.get(r["i"][0])) == b]
        if not Q: continue
        B.append(dict(id=b, name=name, ur=nameur, h=sum(len(r["h"]) for r in Q), qs=[[r["i"]] + [x["n"] for x in r["h"] if not x.get("more")] for r in Q]))
        open(os.path.join(out, b + ".json"), "w", encoding="utf-8").write("[" + ",\n".join(json.dumps({k: v for k, v in r.items() if k != "b"}, ensure_ascii=False) for r in Q) + "]")
    assert sum(len(b["qs"]) for b in B) == len(REC) == len(PA) + len(PB) + len(PC) + nD + nE
    open(os.path.join(out, "books.json"), "w", encoding="utf-8").write("[" + ",\n".join(json.dumps(b, ensure_ascii=False) for b in B) + "]")
    print(*((b["name"], len(b["qs"]), b["h"]) for b in B), sep="\n"); sys.exit()


def part(k, en, ur, den, dur, body):
    return (f'<h2 id="{k}"><span>Part {k}: {en}</span><span class="ur" dir="rtl">حصہ {k}: {ur}</span></h2><div class="two lead"><p>{den}</p><p class="ur" dir="rtl">{dur}</p></div>' + "".join(body))


row = lambda *c: "<tr>" + "".join(f"<td>{x}</td>" for x in c) + "</tr>"
table = row("at-Targhīb wa-t-Tarhīb (al-Mundhirī)", f"{len(MT):,}", f"{len(MT):,}") + row("al-Adab al-Mufrad (al-Bukhārī)", f"{len(AT):,}", f"{len(AT):,}") + row("al-Jāmiʿ aṣ-Ṣaghīr with its additions (as-Suyūṭī)", f"{len(ST):,}", f"{len(ST):,}") + "".join(row(n, f"{len(UR[b]):,}", len(EN.get(b, {})) or "–") for b, n, _ in BOOKS)
toc = ""
for k, en, ur, *_ in PARTS:
    toc += f'<li><a href="#{k}"><b>Part {k}</b> · {en}</a><span class="ur">{ur}</span></li>'
    if k == "A": toc += "".join(f'<li class="s"><a href="#{i}">{i} · {esc(a)}</a><span class="ur">{esc(u)}</span></li>' for i, a, u in TOC)
intro = f'''<h1>Questions for a scholar<br><span class="ur">عالم کی خدمت میں سوالات</span></h1><p class="sub">Quran Tajweed Reader · {date.today().isoformat()}</p>
<div class="two lead"><div><p>as-salāmu ʿalaykum wa raḥmatullāh. Quran Tajweed Reader is a free app for reading the Quran and hadith. Some hadith had no translation that we were allowed to use, so <b>an AI translated them from the Arabic</b>. In the app they stand under a clear “AI” label, closed until the reader opens them. <b>No scholar has checked them yet.</b> We ask for your help with the places below.</p>
<p><b>How to answer:</b> type in the box under each question, in any language, save the PDF and send it back. If your phone cannot type in the boxes, open it in Adobe Acrobat Reader (free), or send a message with the question’s number, for example “A3: …”. Any part helps; if your time is short, please begin with Part A.</p><p>In Parts C, D and E the translator’s notes are in English only.</p></div>
<div class="ur" dir="rtl"><p>السلام علیکم ورحمۃ اللہ۔ Quran Tajweed Reader قرآن اور حدیث پڑھنے کی ایک مفت ایپ ہے۔ کچھ حدیثوں کا ایسا ترجمہ نہیں ملا جسے استعمال کرنے کی ہمیں اجازت ہو، اس لیے <b>ان کا ترجمہ عربی سے AI (مصنوعی ذہانت) نے کیا ہے</b>۔ ایپ میں ان پر “AI” صاف لکھا ہے، اور پڑھنے والا خود کھولے تب ہی نظر آتے ہیں۔ <b>ابھی تک کسی عالم نے انہیں نہیں دیکھا۔</b> نیچے کے مقامات پر آپ کی مدد درکار ہے۔</p>
<p><b>جواب کا طریقہ:</b> ہر سوال کے نیچے کے خانے میں کسی بھی زبان میں لکھیں، PDF محفوظ کریں اور واپس بھیج دیں۔ اگر فون پر خانے میں لکھا نہ جا سکے تو Adobe Acrobat Reader (مفت) میں کھولیں، یا سوال کے نمبر کے ساتھ پیغام بھیج دیں، جیسے “A3: …”۔ جتنا ہو سکے کافی ہے؛ وقت کم ہو تو حصہ A سے شروع کریں۔</p><p>حصہ C، D اور E میں مترجم کے نوٹ صرف انگریزی میں ہیں۔</p></div></div>
<h3>What the AI translated · <span class="ur">AI نے کیا ترجمہ کیا</span></h3><table><tr><th>Book</th><th>Hadith in Urdu</th><th>Hadith in English</th></tr>{table}</table>
{box("name", "Your name, and whether we may name you in the app", "آپ کا نام، اور کیا ہم ایپ میں آپ کا نام لکھ سکتے ہیں؟", "one")}
<h3 class="new">Contents · <span class="ur">فہرست</span></h3><ul class="toc">{toc}</ul>{box("general", "General comments", "عمومی تبصرہ")}
<p class="cr">Arabic of at-Targhīb, al-Adab al-Mufrad and al-Jāmiʿ aṣ-Ṣaghīr: OpenITI, CC BY-NC-SA 4.0 (these parts keep that licence). Arabic and gradings of the other books: fawazahmed0/hadith-api. Of al-Albānī’s work on these three books only the short grade is given.</p>'''
CSS = open(os.path.join(ROOT, "src/css/font-quran.css"), encoding="utf-8").read() + '''
@page{size:A4;margin:14mm 13mm 16mm}body{font:10.5pt/1.5 "Helvetica Neue",Arial,sans-serif;color:#1c2420;margin:0}
h1{font-size:23pt;line-height:1.5;color:#0c5a41;margin:0}h1 .ur{font-size:21pt}.sub{color:#5b6a63;margin:2pt 0 8pt}.new{break-before:page}
h2{break-before:page;display:flex;justify-content:space-between;align-items:center;color:#0c5a41;border-bottom:2pt solid #0c5a41;font-size:15pt;margin:0 0 6pt}h2 .ur{font-size:15pt}h3{color:#0c5a41;font-size:12pt;margin:12pt 0 4pt;break-after:avoid}
.ur{direction:rtl;unicode-bidi:isolate;font-family:"Noto Nastaliq Urdu",serif;line-height:2.15;font-size:10.5pt}.two{display:flex;gap:14pt}.two>*{flex:1;min-width:0;margin:0}.two p{margin:0 0 6pt}
.q{margin:0 0 14pt;border-top:1.2pt solid #0c5a41}.qh{background:#e9f3ee;padding:5pt 8pt;break-inside:avoid;break-after:avoid;display:flex;gap:10pt}.qh .two{flex:1}.qi{font-weight:700;font-size:13pt;color:#0c5a41;margin:0;min-width:28pt}
.h{padding:6pt 8pt 4pt;border-bottom:.5pt solid #cdd8d2}.no{margin:0;color:#0c5a41;font-size:9.5pt;break-after:avoid}.ar{font:14pt/2 "Amiri Quran","Geeza Pro",serif;margin:2pt 0 4pt}.src{font:10.5pt/1.9 "Amiri Quran","Geeza Pro",serif;color:#55635c;margin:0 0 4pt}
.nt{background:#fbf5e4;padding:3pt 6pt;font-size:9.5pt;margin:4pt 0}.more{font-size:10pt;margin:4pt 8pt}
.al{display:flex;justify-content:space-between;align-items:center;margin:4pt 8pt 0;color:#5b6a63;font-size:9pt;break-after:avoid;break-inside:avoid}.al .ur{font-size:9pt;line-height:1.9}.ans{display:block;border:.8pt solid #7d8f86;border-radius:3pt;height:74pt;margin:2pt 8pt 5pt;break-inside:avoid;text-decoration:none}.ans.one{height:24pt}
table{border-collapse:collapse;font-size:10pt}td,th{border:.5pt solid #b9c7c0;padding:2pt 8pt;text-align:left}.toc{list-style:none;padding:0;margin:0}.toc li{display:flex;justify-content:space-between;align-items:center;gap:10pt;border-bottom:.4pt solid #dde5e1;break-inside:avoid}.toc .s{padding-left:14pt;font-size:9pt}.toc .s .ur{font-size:8pt;line-height:1.9}.toc a{color:#1c2420;text-decoration:none}.cr{font-size:8.5pt;color:#5b6a63}'''
doc = f'<!doctype html><html lang="en"><meta charset="utf-8"><title>Questions for a scholar: the AI translations of Quran Tajweed Reader</title><style>{CSS}</style><body>{intro}{"".join(part(*p) for p in PARTS)}</body></html>'
out = os.path.join(HERE, "questions-for-a-scholar.pdf")
foot = '<div style="font:7pt Arial;color:#777;width:100%;text-align:center">Quran Tajweed Reader · AI translations, not yet checked by a scholar · <span class="pageNumber"></span> / <span class="totalPages"></span></div>'
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(); g.set_content(doc, wait_until="load"); g.evaluate("document.fonts.ready.then(() => 1)")
    g.pdf(path=out, prefer_css_page_size=True, print_background=True, display_header_footer=True, header_template="<span></span>", footer_template=foot, outline=False, tagged=False)
    b.close()
pdf = fitz.open(out); want = len(PA) + len(PB) + len(PC) + nD + nE + 2; got = []
for page in pdf:
    for l in [x for x in page.get_links() if "field.invalid/" in x.get("uri", "")]:
        w = fitz.Widget(); w.field_name = l["uri"].split("/")[-1]; w.field_type = fitz.PDF_WIDGET_TYPE_TEXT; w.rect = l["from"] + (2, 2, -2, -2)
        w.field_flags = 0 if w.field_name == "name" else fitz.PDF_TX_FIELD_IS_MULTILINE; w.text_fontsize = 11; w.field_label = "Answer " + w.field_name
        page.delete_link(l); page.add_widget(w); got.append(w.field_name)
assert len(got) == len(set(got)) == want, (len(got), len(set(got)), want)
pdf.save(out + ".new", garbage=3, deflate=True); pdf.close(); os.replace(out + ".new", out)
print(f"A {len(PA)} · B {len(PB)} · C {len(PC)} · D {nD} · E {nE} · {os.path.getsize(out) / 1e6:.1f} MB")
