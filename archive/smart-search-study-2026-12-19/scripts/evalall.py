import json,sys,os,numpy as np
os.environ.setdefault('XW','0.5');os.environ.setdefault('SW','1');sys.argv=['x']
src=open('eval6.py').read().split("for wgt,K,W2 in")[0];exec(src)
S=json.load(open('sample500.json'))
Ev=np.nan_to_num(B['en']);Av=np.nan_to_num(B['ar']);Uv=np.nan_to_num(B['ur'])
def sim(i,J):return np.maximum.reduce([Ev[J]@Ev[i],Av[J]@Av[i],Uv[J]@Uv[i]])
items=[]
for k in range(1,6):
  ns={};exec(open(f'batches/b{k}.py').read(),ns)
  for i,q in enumerate(ns['Q']):
    if q!='SKIP' and not (k==2 and i==28):items.append(('en',(k-1)*100+i,q))  # b2#28 = my wrong essence (Muwatta 28)
  for gi,q in ns['UR'].items():items.append(('ur',gi,q))
cache=[]
for lang,gi,q in items:
  v=emb(q);vs=np.nan_to_num(np.nanmax(np.stack([B[l]@v for l in B]),0),nan=-2)-pen
  cache.append((lang,who.index((S[gi][0],S[gi][1])),vs,kw(q)))
def run(cap,th,w=0.1):
  out={'en':[0,0,0,0],'ur':[0,0,0,0]}
  for lang,ti,vs,ks in cache:
    k_=np.minimum(ks,cap) if cap else ks;o=np.argsort(-(vs+w*k_))[:400]
    heads=[];g=None
    for j in o:
      if heads:
        ss=sim(j,np.array(heads));kk=int(np.argmax(ss))
        if ss[kk]>=th:
          if j==ti:g=kk
          continue
      if j==ti:g=len(heads)
      heads.append(j)
      if g is not None and len(heads)>60:break
    out[lang][3]+=1
    if g is not None:
      for z,lim in enumerate((1,3,10)):
        if g<lim:out[lang][z]+=1
  return out
for cap,th in [(None,0.93),(1.0,0.93),(1.0,0.92),(1.0,0.91),(None,0.92),(0.8,0.93)]:
  r=run(cap,th);print(f"cap {cap} group {th}: "+" | ".join(f"{l} n={v[3]} #1 {v[0]} top3 {v[1]} top10 {v[2]}" for l,v in r.items()))
