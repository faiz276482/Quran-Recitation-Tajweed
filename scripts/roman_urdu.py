#!/usr/bin/env python3
"""Roman Urdu → Urdu script, for smart hadith search ("dene wala haath" → دینے والا ہاتھ).

The app has the SAME rules in JavaScript (romanUrdu / ruConvert in src/js/search/roman-urdu.js): change both together and run
    python3 scripts/roman_urdu.py --test <hadith-emb folder>
which prints conversions of sample phrases (and writes them for the JS parity check).
Each Roman word is turned into a consonant key; every Urdu word of the app's own hadith Urdu (ur-words.txt in the index
folder, built by make_hadith_emb.py) with the same key is a candidate, and the one whose spellings are closest wins
(typed short vowels that Urdu does not write cost little; how the word starts and ends must agree; frequency breaks ties).
A word with no candidate stays as typed. Nothing is ever written into hadith text: this only rewrites the user's query.
"""
import json, re, collections, math, sys, os
U2R={'ا':'a','آ':'a','ب':'b','پ':'p','ت':'t','ٹ':'t','ث':'s','ج':'j','چ':'ch','ح':'h','خ':'kh','د':'d','ڈ':'d','ذ':'z','ر':'r','ڑ':'r','ز':'z','ژ':'zh',
     'س':'s','ش':'sh','ص':'s','ض':'z','ط':'t','ظ':'z','ع':'','غ':'gh','ف':'f','ق':'k','ک':'k','ك':'k','گ':'g','ل':'l','م':'m','ن':'n','ں':'n','و':'w','ہ':'h','ه':'h','ھ':'h','ۂ':'h','ة':'h','ۃ':'h',
     'ء':'','ئ':'','ی':'y','ي':'y','ى':'y','ے':'e','ۓ':'e','أ':'a','إ':'i','ؤ':'w'}
FINAL_HE='ہهۂةۃ'
def ukeys(w):  # ڑ / ڈ may be typed d or r, and ھ is often not typed (acha = اچھا): index under each
  if ukey(w) is None:return []
  forms={w}
  if any(ch in 'ڑڈ' for ch in w):forms={w.replace('ڑ','د').replace('ڈ','د'),w.replace('ڑ','ر').replace('ڈ','ر')}
  if 'ھ' in w:forms|={f.replace('ھ','') for f in forms}
  if w[-1:] in ('ة','ۃ'):forms|={f[:-1]+'ت' for f in forms}   # zakat = زکوۃ
  if w.endswith('ں') and len(w)>2:forms|={f[:-1] for f in forms}   # final ں is often not typed (niyato = نیتوں)
  return list({k for k in map(ukey,forms) if k is not None})   # '' = vowel-only words (آئے, اے)
def ukey(w):
  k=[]
  for i,ch in enumerate(w):
    if ch not in U2R:return None
    if ch in 'اآعءئأإےۓ':continue
    if ch in 'وؤ' and i>0:continue
    if ch in 'یيى' and i>0:continue
    if ch in FINAL_HE and i==len(w)-1 and i>0:continue
    r=U2R[ch]
    if r and (not k or k[-1]!=r):k.append(r)
  return ''.join(k)
def variants(w):
  """a few Roman spellings of an Urdu word with a small cost each (Urdu leaves short vowels out; و/ی can be vowels or
  consonants; ع is often a vowel; ڑ/ڈ are typed d or r)"""
  opts=[('',0.0)]
  for i,ch in enumerate(w):
    last=i==len(w)-1
    if ch in 'وؤ':ch_o=[('w',0)] if i==0 else ([('o',0),('u',0),('w',0)] if not last else [('o',0),('u',0)])
    elif ch in 'یيى':ch_o=[('y',0),('i',0)] if i==0 else ([('e',0),('i',0),('y',0)] if not last else [('i',0),('y',0)])
    elif ch in 'ےۓ':ch_o=[('e',0)]
    elif ch in 'اآ':ch_o=[('a',0)] if not (i==0 and len(w)>1 and w[1] in 'یيو') else [('',0)]
    elif ch=='ع':ch_o=[('',0.1),('a',0.1),('i',0.1),('u',0.1)]
    elif ch in 'ڑڈ':ch_o=[('d',0),('r',0)]
    elif ch=='ں' and last and i>1:ch_o=[('n',0),('',0.1)]   # final ں is often not typed
    elif ch in 'ةۃ' and last and i>0:ch_o=[('t',0.05),('a',0.05),('h',0.1)]
    elif ch in FINAL_HE and last and i>0:ch_o=[('a',0.05),('h',0.1),('',0.2)]
    else:ch_o=[(U2R.get(ch,''),0)]
    opts=[(o+x,p+q) for o,p in opts for x,q in ch_o][:48]
  out={}
  for o,p in opts:
    o=re.sub(r'(.)\1+',r'\1',o)
    if o not in out or p<out[o]:out[o]=p
  return out
def rnorm(r):
  r=re.sub(r'[^a-z]','',r.lower())
  for a,b in (('aa','a'),('ee','i'),('ii','i'),('oo','u'),('uu','u'),('ei','e'),('au','o'),('ou','u'),('q','k'),('v','w'),('x','ks')):r=r.replace(a,b)
  r=re.sub(r'c(?!h)','k',r)
  return re.sub(r'(.)\1+',r'\1',r)
def rvars(r):  # "hai" = ہے, "kuttay" = کتے: ai / ay at the end may be ے
  n=rnorm(r);out={n}
  for a in ('ai','ay'):
    if n.endswith(a):out.add(n[:-2]+'e')
  if n.endswith('ye') and len(n)>2:out.add(n[:-2]+'e')   # khaye / aaye = کھائے / آئے
  return out
def rkey(r):
  r=rnorm(r);k=[];i=0
  while i<len(r):
    two=r[i:i+2]
    if two in ('kh','gh','sh','ch','zh'):
      if not k or k[-1]!=two:k.append(two)
      i+=2;continue
    c=r[i]
    if c in 'aeiou' or (c in 'wy' and i>0):i+=1;continue
    if c=='h' and i==len(r)-1 and i>0 and r[i-1] in 'aeiou':i+=1;continue
    if not k or k[-1]!=c:k.append(c)
    i+=1
  return ''.join(k)
VOW=set('aeiou')
def score(word,cand):
  """lower is better: spelling distance (vowels cheap) + variant cost + a vowel-start mismatch cost - a little for frequency"""
  w,n,vs=cand;rv=rvars(word)
  d=min(wlev(a,v)+p for a in rv for v,p in vs.items())
  r=rnorm(word);vi=r[:1] in 'aeiou';ui=w[:1] in 'اآعا'
  # how the typed word ends vs how the Urdu word ends: a (ا ہ), i/e (ی ے), o/u (و), or a consonant
  fe=lambda ch:'a' if ch in 'اآہهۂة' else ('i' if ch in 'یيىےۓئ' else ('u' if ch in 'وؤ' else 'c'))
  fr={'a':'a','e':'i','i':'i','y':'i','o':'u','u':'u'}.get(r[-1:],'c') if r else 'c'
  ends={fe(w[-1])}|({fe(w[-2])} if w[-1]=='ں' and len(w)>2 else set())   # niyato = نیتوں: the typed end may skip ں
  aa=-0.15 if re.sub(r'[^a-z]','',word.lower()).startswith('aa') and w[0]=='آ' else 0   # aaye = آئے, not اے
  # a long vowel typed double is a letter in Urdu: "sood" is سود, not سعد
  t=word.lower();lv=sum(0.4 for v,u in (('aa','اآع'),('ee','یيىےۓئ'),('oo','وؤ')) if v in t and not any(c in u for c in w))
  return d+aa+lv+(0.3 if vi!=ui else 0)+(0.3 if fr not in ends else 0)-0.06*min(math.log(n),8)
def wlev(a,b):  # vowels cheap, w/y medium, consonants full
  # a = what was typed, b = a spelling of the Urdu word: a typed vowel Urdu does not write is cheap (0.15)
  def da(x):return 0.15 if x in VOW else (0.5 if x in 'wyh' else 1)
  def ib(y):return 0.4 if y in VOW else (0.5 if y in 'wyh' else 1)
  p=[0.0]
  for y in b:p.append(p[-1]+ib(y))
  for x in a:
    c=[p[0]+da(x)]
    for j,y in enumerate(b,1):
      sub=0 if x==y else (0.4 if (x in VOW|{'w','y'} and y in VOW|{'w','y'}) else 1)
      c.append(min(p[j]+da(x),c[j-1]+ib(y),p[j-1]+sub))
    p=c
  return p[-1]


def load_words(path):
    idx = collections.defaultdict(list)
    for line in open(path, encoding="utf-8"):
        w, n = line.rstrip("\n").split("\t")
        for k in ukeys(w): idx[k].append((w, int(n), variants(w)))
    return idx


def best1(w, idx):
    C = idx.get(rkey(w), []) if re.search(r"[A-Za-z]", w) else []
    if not C: return None, 9.0
    c = min(C, key=lambda x: score(w, x))
    return c[0], score(w, c)


# letters people mix up when typing (nijaad = نجات, gussa = غصہ, jhooth = جھوٹ, jannah = جنت): another spelling is taken only
# when it fits clearly better than the word as typed
MIX = [(r"d$", "t"), (r"t$", "d"), (r"g(?!h)", "gh"), (r"k(?!h)", "kh"), (r"th$", "t"), (r"ah$", "at")]


def best(w, idx):
    b, s = best1(w, idx); l = w.lower()
    if s > 0 and len(l) > 3:
        for a, z in MIX:
            if re.search(a, l):
                b2, s2 = best1(re.sub(a, z, l, count=1), idx)
                if b2 and s2 + 0.35 < s: b, s = b2, s2 + 0.35
    return b, s


# everyday words too short to tell apart by their letters (us could be اوس, kab could be کعب)
FIX = {"wo": "وہ", "woh": "وہ", "vo": "وہ", "voh": "وہ", "us": "اس", "is": "اس", "un": "ان", "in": "ان", "kis": "کس", "kab": "کب",
       "maa": "ماں", "khuda": "خدا", "wudu": "وضو", "tarah": "طرح", "phir": "پھر"}
# "vahan" with a v = wahn (وہن) when all other words read as one of these; see roman-urdu.js
WAHN = re.compile(r"^vahan+$", re.I); WAHNW = set("کیا ہے ہیں کی کا کے میں سے اور کو چیز وجہ کہتے بیماری مرض مطلب حدیث امت دل دلوں دنیا محبت موت نفرت دار خوف کمزوری مسلمان مسلمانوں".split())
def is_wahn(ws, idx): return any(map(WAHN.match, ws)) and best1("vahn", idx)[0] == "وہن" and all(WAHN.match(w) or best(w, idx)[0] in WAHNW for w in ws)
# "usne", "iske", "maine" are two Urdu words (اس نے)
PRO = re.compile(r"^(us|is|jis|kis|un|in|jin|h[au]m|tum|mai?n?|me|aap|unho|inho|jinho)n?(ne|ko|ka|ke|kay|ki|se|me|mein|par)$", re.I)


def split_pro(w):
    m = PRO.match(w)
    if not m: return w
    p, q = m[1].lower(), m[2]
    if p[0] == "m": return "main ne" if q == "ne" and re.match(r"^m(ai|e|ain)n?ne$", w, re.I) else w
    if p.endswith("ho"): return p + "n ne" if q == "ne" else w
    return p + " " + q if len(w) == len(p) + len(q) else w


def convert(text, idx):
    """word by word; two typed words that are one Urdu word ("daro madar" = دارومدار) are joined when that fits better"""
    ws, out, i = " ".join(map(split_pro, text.split())).split(), [], 0; wahn = is_wahn(ws, idx)
    while i < len(ws):
        if i + 1 < len(ws) and re.fullmatch(r"[A-Za-z]+", ws[i]) and re.fullmatch(r"[A-Za-z]+", ws[i + 1]):
            j, sj = best(ws[i] + ws[i + 1], idx)
            a, sa = best(ws[i], idx); b, sb = best(ws[i + 1], idx)
            if j and sj < 0.1 and len(rkey(ws[i] + ws[i + 1])) >= 4 and sj < (sa + sb) / 2 + 0.1:
                out.append(j); i += 2; continue
        w = FIX.get(ws[i].lower()) or ("وہن" if wahn and WAHN.match(ws[i]) else None) or best(ws[i], idx)[0]; out.append(w or ws[i]); i += 1
    return " ".join(out)


if __name__ == "__main__" and "--test" in sys.argv:
    idx = load_words(os.path.join(sys.argv[-1], "ur-words.txt"))
    T = ["dene wala haath lene wale haath se behtar hai", "DENA WALA HAATH", "muskurana sadqa hai", "haya imaan ka hissa hai",
         "billi ki wajah se aurat jahannum mein gayi", "namaz se pehle wuzu karo", "kuttay ko pani pilaya to bakhsh diya",
         "jo shakhs Allah aur akhirat par imaan rakhta hai", "padosi ko takleef na do", "bada gunah", "jo khamosh raha usne nijaad paya", "sood aur zakat", "vahan ki bimari", "wahan ki bimari", "jo vahan mare", "mashqooq cheezon se bacho", "gussa na karo", "maine usko uska haq diya", "Allah raat ke aakhri hisse mein aasman duniya par utarta hai"]
    for t in T: print(t, "→", convert(t, idx))
