import json,sys,os,time,numpy as np,importlib.util,onnxruntime as ort
from tokenizers import Tokenizer
sp=importlib.util.spec_from_file_location('m','/home/claude/quran-recitation-tajweed/scripts/make_hadith_emb.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
D='/home/claude/quran-recitation-tajweed/static/data/hadith-emb/20261219k'
c=json.load(open('corpus.json'));R={(b,r[0]):r for b,v in c.items() for r in v}
ids=json.load(open(D+'/ids.json'));who=[(b,n) for b in ids for n in ids[b]]
so=ort.SessionOptions();so.intra_op_num_threads=os.cpu_count() or 2
import re
src=open('/home/claude/quran-recitation-tajweed/scripts/make_hadith_emb.py').read();i=src.index('def embed(');j=src.index('\nSTOP = ')
ns=dict(m.__dict__);exec(src[i:j].replace('384','768'),ns);EMB=ns['embed']
sess=ort.InferenceSession('model-base/model_quantized.onnx',so);tok=Tokenizer.from_file('model-base/tokenizer.json')
lim=int(sys.argv[2]) if len(sys.argv)>2 else 0
for li,lang in ((1,'ar'),(2,'en'),(3,'ur')):
  if sys.argv[1]!='all' and lang!=sys.argv[1]:continue
  out=f'base_{lang}.npy'
  if os.path.exists(out):continue
  have=[i for i,w in enumerate(who) if R[w][li]]
  if lim:have=have[:lim]
  t0=time.time();texts=[m.strip_isnad(R[who[i]][li],lang) if lang in('ar','ur') else R[who[i]][li] for i in have]
  V=np.zeros((len(who),768),np.float32);V[have]=EMB(texts,sess,tok)
  print(lang,len(have),'texts',round(time.time()-t0),'s',flush=True)
  if not lim:np.save(out,V.astype(np.float16))
