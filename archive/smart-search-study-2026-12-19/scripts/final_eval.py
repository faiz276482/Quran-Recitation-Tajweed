import os,sys,json,re,math,numpy as np,collections
sys.argv=['x'];src=open('evalall.py').read().split("def run(")[0].replace("Ev=np.nan_to_num","#");exec(src)
D='/home/claude/quran-recitation-tajweed/static/data/hadith-emb/20261219k'
P=np.fromfile(D+'/same.bin',np.int32).reshape(-1,2);SAME=collections.defaultdict(set)
for a,b in P:SAME[a].add(b);SAME[b].add(a)
CH=np.fromfile(D+'/chain.bin',np.int32).reshape(-1,2);CHP={a:b for a,b in CH};CHK=collections.defaultdict(list)
for a,b in CH:CHK[b].append(a)
IDFMAX=math.log(1+(N+.5)/.5)
def cov(q,i):
  U=[];seen=set();miss=False
  for w in re.findall(r"[A-Za-z]+|[\u0600-\u06FF]+",q):
    t=terms(w)
    if not t or t[0] in seen:continue
    seen.add(t[0]);have=[x for x in t if x in df]
    if not have:U.append((False,IDFMAX));miss=True;continue
    al=set(have)|{y for x in have for _,y in LK.get(x,[]) if y in df}
    pl=[x for x in have if x[0]!='~'] or have
    U.append((any(x in docs[i] for x in al),max(idf(x) for x in pl)))
  return (sum(w for m,w in U if m)/sum(w for m,w in U) if U else 1),miss
def pct(d,c,m):
  f=min(1,max(0,(c-0.1)/0.6))**1.5;p=max(1,min(99,round(min(100,(d-0.03)/0.12*100)*f)));return min(p,40) if m else p
band=lambda p:'Strong' if p>=75 else 'Good' if p>=50 else 'Possible' if p>=25 else 'Weak'
def search(sc):
  med=np.median(sc[::7]);o=[i for i in np.argsort(-sc)[:2000] if i not in CHP][:400];G=[]
  for i in o:
    g=next((g for g in G if g['h'] in SAME.get(i,())),None)
    if g:g['m'].append(i)
    else:G.append({'h':i,'m':[i]})
  for g in G:g['all']=set(g['m'])|{c for x in g['m'] for c in CHK.get(x,[])}
  return G,med
res={'en':collections.Counter(),'ur':collections.Counter()};B2=collections.Counter();n={'en':0,'ur':0};chainT=0
for (lang,gi,q),(l,ti,vs,ks) in zip(items,cache):
  sc=vs+0.1*ks;G,med=search(sc);n[lang]+=1
  if ti in CHP:chainT+=1
  r=next((k for k,g in enumerate(G) if ti in g['all']),None)
  for lim in (1,3,10,20):
    if r is not None and r<lim:res[lang][lim]+=1
  tt=CHP.get(ti,ti);c,m=cov(q,tt);B2[band(pct(sc[tt]-med,c,m))]+=1
for l in res:print(l,n[l],{f'top{k}':f"{v} ({v*100//n[l]}%)" for k,v in sorted(res[l].items())})
print('bands of the meant hadith',dict(B2),'| targets that are chain-only',chainT)
SS=[("Smiling is considered charity",["tirmidhi:1956","tirmidhi:1970"]),("يُعتبر الابتسام صدقة",["tirmidhi:1956"]),
("You get rewarder as per your intentions",["bukhari:1","bukhari:54","muslim:4927","nasai:75"]),("You get rewarded as per your intentions",["bukhari:1","bukhari:54","muslim:4927","nasai:75"]),
("اعمال کا دارومدار نیتوں پر ہے",["bukhari:1","bukhari:54","muslim:4927","nasai:75"]),("None amongst you believe truly until he loves for his brother",["muslim:170","bukhari:13","nawawi:13"]),
("Cauliflower cures cancer",[]),("Sex is good",[]),("a believer is not stung twice",["bukhari:6133"])]
for q,T in SS:
  v=emb(q);vs=np.nan_to_num(np.nanmax(np.stack([B[l]@v for l in B]),0),nan=-2)-pen;sc=vs+0.1*kw(q);G,med=search(sc)
  T2={who.index((b,float(x) if '.' in x else int(x))) for b,x in (y.split(':') for y in T) if (b,float(x) if '.' in x else int(x)) in who}
  r=next((k for k,g in enumerate(G) if g['all']&T2),None);h=G[0]['h'];c,m=cov(q,h);p=pct(sc[h]-med,c,m)
  print(f"{q[:45]:45} | #1 {who[h][0]} {who[h][1]} {p}% {band(p)} | meant hadith at {('#'+str(r+1)) if r is not None else ('-' if not T else 'not in top 400')}")
