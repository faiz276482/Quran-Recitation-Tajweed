import json,re
S=[x for x in json.load(open('sets.json')) if x[0]=='RU'];O=[]
PRO=r'\b(us|is|jis|kis|un|in|hum|tum) (ne|ko|ka|ke|ki|se|mein)\b'
def one(q,rx,z):
    ws=q.split()
    for i in sorted(range(len(ws)),key=lambda i:-len(ws[i])):
        n=re.sub(rx,z,ws[i],count=1)
        if n!=ws[i] and len(ws[i])>3:ws[i]=n;return ' '.join(ws)
    return None
for tag,f in(('RU join',lambda q:re.sub(PRO,r'\1\2',q)),('RU t>d',lambda q:one(q,r't$','d')),('RU gh>g kh>k',lambda q:one(q,r'(g|k)h',r'\1')),('RU woh>wo',lambda q:re.sub(r'\bwoh\b','wo',q)),('RU aa>a',lambda q:one(q,'aa','a'))):
    for _,q,w in S:
        n=f(q)
        if n and n!=q:O.append([tag,n,w])
O=S+O;json.dump(O,open('ru.json','w'));import collections;print(collections.Counter(x[0] for x in O))
