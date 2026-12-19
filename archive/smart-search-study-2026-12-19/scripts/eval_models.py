# compare the small and base models on every test set; usage: python3 eval_models.py small|base
import os,sys,json,re,math,time,collections,numpy as np
MODEL=sys.argv[1]
os.environ.setdefault('XW','0.5');os.environ.setdefault('SW','1');sys.argv=['x']
src=open('eval6.py').read().split("for wgt,K,W2 in")[0];exec(src)   # corpus, kw index, links, small model (t/s), B (small)
if MODEL=='base':
  import onnxruntime as ort2
  from tokenizers import Tokenizer as T2
  so=ort2.SessionOptions();so.intra_op_num_threads=2
  s=ort2.InferenceSession('model-base/model_quantized.onnx',so);t=T2.from_file('model-base/tokenizer.json')
  def emb(q):
    e=t.encode('query: '+MK.sub('',q));i=np.array([e.ids]);h=s.run(None,{'input_ids':i,'attention_mask':np.ones_like(i)})[0][0].mean(0);return h/np.linalg.norm(h)
  B={}
  for l in('ar','en','ur'):
    X=np.load(f'base_{l}.npy').astype(np.float32);n=np.linalg.norm(X,axis=1,keepdims=True);B[l]=np.where(n>0,X/np.maximum(n,1e-9),np.nan)
exec(open('final_eval.py').read().split("res={'en'")[0].split("D='/home/claude")[1].join(["D='/home/claude",""]) if False else "")
D2='/home/claude/quran-recitation-tajweed/static/data/hadith-emb/20261219k'
P=np.fromfile(D2+'/same.bin',np.int32).reshape(-1,2);SAME=collections.defaultdict(set)
for a,b in P:SAME[a].add(b);SAME[b].add(a)
CH=np.fromfile(D2+'/chain.bin',np.int32).reshape(-1,2);CHP={a:b for a,b in CH};CHK=collections.defaultdict(list)
for a,b in CH:CHK[b].append(a)
IDFMAX=math.log(1+(N+.5)/.5)
def cov(q,i):
  U=[];seen=set();miss=False
  for w in re.findall(r"[A-Za-z]+|[\u0600-\u06FF]+",q):
    tt=terms(w)
    if not tt or tt[0] in seen:continue
    seen.add(tt[0]);have=[x for x in tt if x in df]
    if not have:U.append((False,IDFMAX));miss=True;continue
    al=set(have)|{y for x in have for _,y in LK.get(x,[]) if y in df}
    pl=[x for x in have if x[0]!='~'] or have
    U.append((any(x in docs[i] for x in al),max(idf(x) for x in pl)))
  return (sum(w for m,w in U if m)/sum(w for m,w in U) if U else 1),miss
def score2(dm,c,m):
  pm=max(0,min(100,dm/0.05*100));pw=100*min(1,max(0,(c-0.1)/0.6))**1.5
  p=max(1,min(99,round(min(pm,pw))));return min(p,40) if m else p
TT=[]
def S_(q):
  t0=time.time();v=emb(q);TT.append(time.time()-t0)
  vs=np.nan_to_num(np.nanmax(np.stack([B[l]@v for l in B]),0),nan=-2)-pen;sc=vs+float(os.environ.get('KWW','0.1'))*kw(q)
  o=[i for i in np.argsort(-sc)[:2000] if i not in CHP][:400];G=[]
  for i in o:
    g=next((g for g in G if g['h'] in SAME.get(i,())),None)
    if g:g['m'].append(i)
    else:G.append({'h':i,'m':[i]})
  for g in G:g['all']=set(g['m'])|{c for x in g['m'] for c in CHK.get(x,[])}
  return G[:60],vs,np.median(vs[::7])
sets=[]
S1=json.load(open('sample500.json'))
it=[]
for k in range(1,6):
  ns={};exec(open(f'batches/b{k}.py').read(),ns)
  for i,q in enumerate(ns['Q']):
    if q!='SKIP' and not (k==2 and i==28):it.append((q,tuple(S1[(k-1)*100+i][:2])))
  for gi,q in ns['UR'].items():it.append((q,tuple(S1[gi][:2])))
sets.append(('test 1 (548, 50 Urdu)',it))
for name,smp,pre in (('test 2 (473)','sample500b.json','c'),('test 3 (490)','sample500c.json','d')):
  S=json.load(open(smp));it=[]
  for k in range(1,6):
    ns={};exec(open(f'batches/{pre}{k}.py').read(),ns)
    for j,q in enumerate(ns['Q']):
      if q!='SKIP':it.append((q,tuple(S[(k-1)*100+j][:2])))
  sets.append((name,it))
ns={};exec(open('batches/roman.py').read(),ns);sys.path.insert(0,'/home/claude/quran-recitation-tajweed/scripts');import roman_urdu as RUm
ix=RUm.load_words(D2+'/ur-words.txt');sets.append(('Roman Urdu (50, converted)',[(RUm.convert(q,ix),tuple(S1[gi][:2])) for gi,q in ns['RU'].items()]))
out={}
for name,it in sets:
  c=collections.Counter();n=0;good=0
  for q,w in it:
    if w not in who:continue
    ti=who.index(w);G,vs,mv=S_(q);n+=1;r=next((i for i,g in enumerate(G) if ti in g['all']),None)
    for lim in (1,3,10):
      if r is not None and r<lim:c[lim]+=1
    if r is not None:
      h=G[r]['h'];cc,mm=cov(q,h);good+=score2(vs[h]-mv,cc,mm)>=50
  out[name]=dict(n=n,top1=c[1],top3=c[3],top10=c[10],good=good)
  print(MODEL,name,out[name],flush=True)
NS=open('calib4.py').read().split('NS=[')[1].split(']')[0];NS=eval('['+NS+']')
F1={};exec(open('batches/fake100.py').read(),F1);F2={};exec(open('batches/fake100b.py').read(),F2)
for name,FF in (('made-up 20 modern',NS),('made-up 100 (set 1)',F1['F']),('made-up 100 (set 2)',F2['F'])):
  hi=0
  for q in FF:
    G,vs,mv=S_(q);h=G[0]['h'];cc,mm=cov(q,h);hi+=score2(vs[h]-mv,cc,mm)>=50
  out[name]=dict(n=len(FF),good=hi);print(MODEL,name,out[name],flush=True)
out['ms_per_query']=round(1000*np.median(TT));print(MODEL,'median ms per query embedding',out['ms_per_query'])
json.dump(out,open(f'eval_{MODEL}_{os.environ.get("KWW","0.1")}.json','w'),indent=1)
