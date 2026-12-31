# aṣ-Ṣaḥīḥah in smart search: only numbers, pages and vectors are stored, never a text (scripts/make_hadith_sah.py). The box itself: t106
import os,json,re
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..");ok=lambda c,m:print(("PASS " if c else "FAIL ")+m)
js=open(os.path.join(R,"src/js/search/hadith-search.js"),encoding="utf-8").read();V=re.search(r'HSS_V="(\w+)"',js)[1];D=os.path.join(R,"static/data/hadith-emb",V)
raw=open(os.path.join(D,"sah.json"),encoding="utf-8").read();J=json.loads(raw);n=len(J)
ok(not re.search(r'[^\[\]\d,."a-z]',raw) and not re.search(r'"(?!bukhari"|muslim"|abudawud"|tirmidhi"|nasai"|ibnmajah"|malik"|adab")[a-z]+"',raw),"sah.json holds numbers and names of the app's books, no text")
ok(n>3600 and all(len(x)==4 and x[0]>0 and x[1]>0 for x in J) and len({x[0] for x in J})==n,f"{n} entries, each number once, each with its Shamela page")
t=[x[2] for x in J if x[2]];ok(len(set(t))==len(t) and max(t)<=4103 and len(t)>.95*n,f"{len(t)} have their own page on tohed.com")
ok(all(os.path.getsize(os.path.join(D,f"sah_{l}.bin"))==n*384 for l in("ar","en","ur")) and os.path.getsize(os.path.join(D,"sah_len.bin"))==n,"one vector a language for each entry")
ids=json.load(open(os.path.join(D,"ids.json")));S={(b,float(k)) for b,L in ids.items() for k in L};ok(all((x[3][0],float(x[3][1])) in S for x in J if x[3]),"“same wording” points to hadith the app has")
