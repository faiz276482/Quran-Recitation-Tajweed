import json,random,re
random.seed(20261225);O=[]
P=[('bukhari',60),('muslim',60),('abudawud',45),('tirmidhi',45),('nasai',45),('ibnmajah',45)]
for lang,tag,mn in(('urd','QU',5),('eng','QE',7)):
    for b,k in P:
        H=[h for h in json.load(open(__import__('os').environ['BENCH']+f'/ed/{lang}-{b}.json'))['hadiths'] if len(h['text'].split())>=mn*3]
        pool=[w for h in random.sample(H,300) for w in h['text'].split() if len(w)>3 and w.isalpha()]
        for h in random.sample(H,k//2+ (k%2)):
            w=[x for x in re.sub(r'[^\w\s]',' ',h['text']).split() if x!='_'];n=random.randint(mn,mn+3)
            lo=len(w)//3;s=random.randint(lo,max(lo,len(w)-n));q=w[s:s+n]
            i=random.choice([0,len(q)-1,len(q)-2]);q[i]=random.choice(pool)
            O.append([tag,' '.join(q),[b,h['hadithnumber']]])
json.dump(O,open('quote.json','w'),ensure_ascii=False);print(len(O));[print(x) for x in O[:4]+O[-4:]]
