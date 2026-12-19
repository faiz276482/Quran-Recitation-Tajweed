import json,re,sys,numpy as np,onnxruntime as ort,collections,math
from tokenizers import Tokenizer
sys.path.insert(0,'.');from kw2 import terms
import os;SW=float(os.environ.get('SW','0.5'))
D='/home/claude/quran-recitation-tajweed/static/data/hadith-emb/20261219k'
c=json.load(open('corpus.json'));ids=json.load(open(D+'/ids.json'));who=[(b,n) for b in ids for n in ids[b]]
R={(b,r[0]):r for b,v in c.items() for r in v};N=len(who)
docs=[set(terms(R[w][1]+" "+R[w][2]+" "+R[w][3])) for w in who];df=collections.Counter()
for s in docs:df.update(s)
post=collections.defaultdict(list)
for i,s in enumerate(docs):
  for t in s:post[t].append(i)
idf=lambda t:math.log(1+(N-df[t]+.5)/(df[t]+.5))*(SW if t[0]=='~' else 1)
B={l:np.fromfile(f'{D}/{l}.bin',np.int8).reshape(-1,384).astype(np.float32) for l in('ar','en','ur')}
for l in B:n=np.linalg.norm(B[l],axis=1,keepdims=True);B[l]=np.where(n>0,B[l]/np.maximum(n,1e-9),np.nan)
L=np.fromfile(D+'/len.bin',np.uint8).astype(np.float32);pen=0.04*np.maximum(0,1-L*2/150)
s=ort.InferenceSession('model/model_quantized.onnx');t=Tokenizer.from_file('model/tokenizer.json')
MK=re.compile("[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]")
def emb(q):
  e=t.encode('query: '+MK.sub('',q));i=np.array([e.ids]);h=s.run(None,{'input_ids':i,'attention_mask':np.ones_like(i),'token_type_ids':np.zeros_like(i)})[0][0].mean(0);return h/np.linalg.norm(h)
LK=json.load(open('/home/claude/quran-recitation-tajweed/static/data/hadith-emb/20261219k/links.json'));XW=float(os.environ.get('XW','0'))
def kw(q):
  qt=[x for x in set(terms(q)) if x in df];tot=sum(idf(x) for x in qt);k=np.zeros(N,np.float32)
  for x in qt:k[post[x]]+=idf(x)
  if XW:
    seen=set(qt)
    for x in list(qt):
      for d,y in LK.get(x,[]):
        if y in df and y not in seen:seen.add(y);k[post[y]]+=XW*d*idf(y)
  return k/tot if tot else k
exec(open('eval.py').read().split("Q={'intention'")[1].join(["Q={'intention'",""]) if False else "")
src=open('eval.py').read();i=src.index("pats={");j=src.index("\nEN={(b,r[0])")
exec(src[i:j])
pats['smile']=r'smil\w* (in the face of|at) your brother|meet your brother with a smiling'
Q['smile']=["Smiling is considered charity","smiling at your brother is charity","مسکرانا صدقہ ہے","مسکراہٹ بھی صدقہ ہے","يعتبر الابتسام صدقة","الابتسامة في وجه الأخ صدقة"]
Q['dog']+=["رجل سقى كلبا عطشان فغفر الله له"];Q['cat']+=["امرأة دخلت النار في هرة حبستها"];Q['mercy']+=["ارحموا من في الأرض يرحمكم من في السماء"];Q['anger']+=["رجل طلب النصيحة فقال لا تغضب"];Q['strong']+=["القوي هو الذي يملك نفسه عند الغضب"];Q['modesty']+=["الحياء من الإيمان"];Q['knowledge']+=["من سلك طريقا يطلب فيه علما سهل الله له طريقا إلى الجنة"]
EN={(b,r[0]):r[2] for b,v in c.items() for r in v}
cache={}
for wgt,K,W2 in [(0.1,0,0)]:
  tot=h1=h10=0;rr=0;ul=0
  for k,qs in Q.items():
    rel={w for w in who if EN.get(w) and re.search(pats[k],EN[w],re.I)}
    for q in qs:
      if q not in cache:v=emb(q);cache[q]=(np.nan_to_num(np.nanmax(np.stack([B[l]@v for l in B]),0),nan=-2)-pen,kw(q))
      vs,ks=cache[q];sc=vs+wgt*ks
      if K:
        c_=np.argsort(-sc)[:K];sc2=np.full(N,-9,np.float32);sc2[c_]=vs[c_]+W2*ks[c_];sc=sc2
      top=np.argsort(-sc)[:10];tw=[who[i] for i in top]
      h=[i for i,w in enumerate(tw) if w in rel];tot+=1;h1+=bool(h and h[0]==0);h10+=bool(h);rr+=1/(h[0]+1) if h else 0
      if re.search('ابتسام|Smiling|مسکراہٹ',q):print('   ',wgt,K,W2,q,'->',h[0]+1 if h else None)
  print('w',wgt,K,W2,'n',tot,'top1',h1,'top10',h10,'MRR',round(rr/tot,3))
if len(sys.argv)>1:
  for q in sys.argv[1:]:
    v=emb(q);vs=np.nan_to_num(np.nanmax(np.stack([B[l]@v for l in B]),0),nan=-2)-pen;ks=kw(q);sc=vs+0.1*ks;o=np.argsort(-sc)
    print(q,[(who[i],round(float(vs[i]),3),round(float(ks[i]),2)) for i in o[:6]])
    for w in [('bukhari',9),('bukhari',24),('muslim',57)]:
      i=who.index(w);print('  ',w,'rank',int(np.where(o==i)[0][0])+1,round(float(vs[i]),3),round(float(ks[i]),2))
