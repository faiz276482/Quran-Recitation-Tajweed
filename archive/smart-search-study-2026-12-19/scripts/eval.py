import json,re,sys,numpy as np,onnxruntime as ort
from tokenizers import Tokenizer
D=sys.argv[1]
c=json.load(open('/home/claude/work/corpus.json'));ids=json.load(open(D+'/ids.json'))
who=[(b,n) for b in ids for n in ids[b]]
B={l:np.fromfile(f'{D}/{l}.bin',np.int8).reshape(-1,384).astype(np.float32) for l in ('ar','en','ur')}
for l in B:
  n=np.linalg.norm(B[l],axis=1,keepdims=True);B[l]=np.where(n>0,B[l]/np.maximum(n,1e-9),np.nan)
LEN={(b,r[0]):max(len(r[1]),len(r[2]),len(r[3])) for b,v in c.items() for r in v}
SHORT=np.array([max(0.0,1-LEN[w]/150) for w in who],np.float32)
rng=np.random.default_rng(0);R={}
for l in []:
  X=np.nan_to_num(B[l]);ok=np.where(np.abs(X).sum(1)>0)[0];P=X[rng.choice(ok,4000,replace=False)]
  r=np.zeros(len(X),np.float32)
  for i in range(0,len(X),4000):
    S=X[i:i+4000]@P.T;S.sort(1);r[i:i+4000]=S[:,-11:-1].mean(1)
  R[l]=r
s=ort.InferenceSession('/home/claude/work/model/model_quantized.onnx');t=Tokenizer.from_file('/home/claude/work/model/tokenizer.json')
MK=re.compile("[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]")
def emb(q):
  e=t.encode('query: '+MK.sub('',q));ids_=np.array([e.ids]);m=np.ones_like(ids_)
  h=s.run(None,{'input_ids':ids_,'attention_mask':m,'token_type_ids':np.zeros_like(ids_)})[0][0].mean(0);return h/np.linalg.norm(h)
pats={'intention':r'(deeds|actions) (are|depend).*intention','road':r'remov\w* .*(harm|thorn|obstacle|bone).*(road|way|path)','strong':r'strong (man|person|is not|one)','neighbour':r'believes in Allah and the Last Day.*(neighbo)','anger':r'(do not|don\'t) (get|become|be) angry','knowledge':r'path .*(seek|search).*knowledge','mercy':r'(merciful|mercy) .*(earth)','dog':r'dog.*(thirst|thirsty)','date':r'(fire|Fire).*(half|piece).*(date)','cat':r'woman.*(cat)','mustard':r'(mustard|atom).*(pride|arrogance)','modesty':r'(modesty|haya|shyness).*(part|branch) of (faith|belief|iman)'}
Q={'intention':["actions are judged by what you intended","اعمال کا دارومدار نیتوں پر ہے","الأعمال بالنيات"],
'road':["removing something harmful from the path is charity","راستے سے تکلیف دہ چیز ہٹانا صدقہ ہے"],
'strong':["the strong person is the one who controls himself when angry","طاقتور وہ ہے جو غصے میں خود پر قابو رکھے"],
'neighbour':["whoever believes in Allah should not harm his neighbour","جو اللہ اور آخرت پر ایمان رکھتا ہے وہ اپنے پڑوسی کو تکلیف نہ دے"],
'anger':["a man asked for advice and he was told do not get angry","ایک شخص نے نصیحت مانگی تو فرمایا غصہ نہ کرو"],
'knowledge':["seeking knowledge makes the road to paradise easy","جو علم کی تلاش میں نکلے اللہ اس کے لیے جنت کا راستہ آسان کر دیتا ہے"],
'mercy':["be merciful to those on earth and the one above will be merciful to you","زمین والوں پر رحم کرو آسمان والا تم پر رحم کرے گا"],
'dog':["a man gave water to a thirsty dog and was forgiven","the prostitute who gave water to a dog","ایک شخص نے پیاسے کتے کو پانی پلایا تو اللہ نے اسے بخش دیا"],
'date':["save yourself from hellfire even with half a date","آگ سے بچو چاہے کھجور کا ایک ٹکڑا دے کر"],
'cat':["a woman went to hell because of a cat she locked up","ایک عورت بلی کی وجہ سے جہنم میں گئی"],
'mustard':["even a tiny bit of arrogance keeps you out of paradise","جس کے دل میں رائی کے دانے برابر تکبر ہو وہ جنت میں نہیں جائے گا"],
'modesty':["shyness is part of faith","حیا ایمان کا حصہ ہے"]}
EN={(b,r[0]):r[2] for b,v in c.items() for r in v}
mode=sys.argv[2:] or ['max','ar','en','ur','mean']
for md in mode:
  tot=hit1=hit10=0;rr=0
  for k,qs in Q.items():
    rel={w for w in who if EN.get(w) and re.search(pats[k],EN[w],re.I)}
    for q in qs:
      v=emb(q);S={l:B[l]@v for l in B}
      if md.startswith('len'):
        a=float(md[3:]);sc=np.nanmax(np.stack(list(S.values())),0)-a*SHORT
      elif md.startswith('csls'):
        a=float(md[4:] or 0.5);sc=np.nanmax(np.stack([S[l]-a*R[l] for l in S]),0)
      elif md=='max':sc=np.nanmax(np.stack(list(S.values())),0)
      elif md=='mean':sc=np.nanmean(np.stack(list(S.values())),0)
      else:sc=S[md]
      sc=np.nan_to_num(sc,nan=-2);top=np.argsort(-sc)[:10];tw=[who[i] for i in top]
      tot+=1;h=[i for i,w in enumerate(tw) if w in rel];hit1+=bool(h and h[0]==0);hit10+=bool(h);rr+=1/(h[0]+1) if h else 0
      if md==mode[0] and not h:print('  MISS',k,q,tw[:3])
  print(md,'n',tot,'top1',hit1,'top10',hit10,'MRR',round(rr/tot,3))
