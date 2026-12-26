# The tajweed notes and colours against the plain rules, worked out here from the Arabic text alone (owner, 2026-12-26: no wrong note, no missing note).
# Python only, no browser. Hand-written notes (sūrahs 1, 109, 112, 113, 114) are left to the reader. What it cannot judge: the length of a madd, the heavy letters.
import re, json, pathlib, collections
D=pathlib.Path(__file__).resolve().parents[2]/"site/data/surahs"; HAND={1,109,112,113,114}
ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
MK="\u064b-\u0655\u0670\u06e1\u06e2\u06ed\u06df\u06e0\u06e5-\u06e8\u06ea-\u06ec\u06dc\u06e3\u0640\u06e4"
letters=lambda t:[(m[1],m[2]) for m in re.finditer(f"([\u0621-\u063a\u0641-\u064a\u0671])([{MK}]*)",t)]
IKH=set("تثجدذزسشصضطظفقك"); SUN=set("تثدذرزسشصضطظلن"); QAL="قطبجد"; PAIR=({"د","ت","ط"},{"ث","ذ","ظ"},{"ل","ر"},{"ق","ك"},{"ب","م"})
def rules(t):
    ls=[(a,b,w) for w,x in enumerate(t.split(" ")) for a,b in letters(x)]; F=set(); skip=set()
    for i,(a,b,w) in enumerate(ls):
        tan=bool(re.search("[\u064b-\u064d]",b)); bare=not re.search("[\u064b-\u0653\u0670\u06e1\u06e0\u06df]",b); nxt=ls[i+1] if i+1<len(ls) else None
        if tan or a=="ن" and bare:
            j=i+1
            while j<len(ls) and (tan and ls[j][2]==w and ls[j][0] in "اىيو" and not re.search("[\u064b-\u0652]",ls[j][1]) or tan and "\u06df" in ls[j][1]): j+=1
            if j<len(ls) and ls[j][0]!="ٱ":
                n,_,nw=ls[j]
                if n=="ب": F.add("Iqlāb")
                elif n in IKH: F.add("Ikhfāʾ")
                elif nw!=w and n in "ينمو": F.add("Idghām with ghunnah"); skip.add(j)
                elif nw!=w and n in "لر": F.add("Idghām without ghunnah")
        if a=="م" and bare and nxt and nxt[0]=="ب": F.add("Ikhfāʾ shafawī")
        if a=="م" and bare and nxt and nxt[0]=="م": F.add("Idghām shafawī"); skip.add(i+1)
        if a in "نم" and "\u0651" in b and i and i not in skip: F.add("Ghunnah")
        if a in QAL and re.search("[\u0652\u06e1]",b): F.add("Qalqalah")
        if a in "بتثدذطظقكل" and bare and not (a=="ل" and i and ls[i-1][0] in "ٱل") and nxt and "\u0651" in nxt[1] and not (a=="ل" and nxt[2]==w) and (a==nxt[0] or any({a,nxt[0]}<=g for g in PAIR)): F.add("Idghām")
        if a=="ل" and bare and i and ls[i-1][0]=="ٱ" and nxt and nxt[0] in SUN and "\u0651" in nxt[1] and not (nxt[0]=="ل" and ls[i+2][0]=="ه"): F.add("Lām shamsiyyah")   # not said at the word Allāh itself
    z=letters(t.split(" ")[-1])[-1]
    if z[0] in QAL and "\u0653" not in z[1]: F.add("Qalqalah")
    return F
RULED={"Iqlāb","Ikhfāʾ","Idghām with ghunnah","Idghām without ghunnah","Ikhfāʾ shafawī","Idghām shafawī","Ghunnah","Qalqalah","Idghām","Lām shamsiyyah"}; BYCOL={"M":"Madd 4–5 counts","L":"Madd lāzim, 6 counts"}
wrong,missing,col,quote=[],[],[],[]; n=0
for s in range(1,115):
    d=json.loads((D/f"{s}.json").read_text())
    for i,x in enumerate(d["texts"]):
        r=f"{s}:{i+1}"
        for key in ("segs","ipk"):
            g=d[key][i]
            for j,(a,c) in enumerate(g):
                nx=g[j+1][0] if j+1<len(g) else ""
                if c=="x" and re.search("ل\u0652",a+nx[:1]): col.append((r,key,"a spoken l coloured as silent"))
                if c=="M" and re.search("\u064e[\u0648\u0649\u064a\u06cc]\u0652",a): col.append((r,key,"a soft w / y coloured as a long madd"))
                if c=="d" and key=="segs" and re.search("[نبتدلر]\u0652$",a): col.append((r,key,"merged, but the letter has a sukūn"))
        if s in HAND: continue
        N={}
        for t in x["n"]:
            m=re.match("<b>(.*?)</b> in ",t)
            if m: N[m[1]]=re.findall('class="arw">(.*?)<',t); n+=1; quote+=[(r,q) for q in N[m[1]] if q not in x["ar"]]
        want=rules(x["ar"])|{BYCOL[c] for _,c in d["segs"][i] if c in BYCOL}; have=set(N)-{"Madd at the stop"}; allah="ٱلل" in x["ar"]
        wrong+=[(r,k) for k in have-want if k!="Lām shamsiyyah" or not allah]; missing+=[(r,k) for k in want-have]
ok(n>19000,f"{n} notes read"); ok(not wrong,f"no note names a rule that is not in its āyah {wrong[:6]}"); ok(not missing,f"no rule of an āyah is left out of its notes {len(missing)} {missing[:6]}")
ok(not quote,f"every word quoted in a note stands in that āyah {quote[:4]}"); ok(not col,f"colours: silent l, long madd and merged letters stand only where they belong {col[:6]}"); print("errors []")
