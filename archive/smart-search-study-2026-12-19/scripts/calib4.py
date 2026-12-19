import os,sys,numpy as np,json
sys.argv=['x'];src=open('evalall.py').read().split("def run(")[0].replace("Ev=np.nan_to_num","#");exec(src)
def S(q):
  v=emb(q);vs=np.nan_to_num(np.nanmax(np.stack([B[l]@v for l in B]),0),nan=-2)-pen;return vs+0.1*kw(q)
NS=["Cauliflower cures cancer","smartphones are bad for children","the earth is flat","bitcoin price will rise","football world cup final",
"how to bake a chocolate cake","electric cars are better than petrol","vaccines cause autism","coffee helps you study","dinosaurs lived millions of years ago",
"Sex is good","wifi password","learning python programming","climate change and global warming","the stock market crashed",
"pizza with extra cheese","cricket match India vs Pakistan","video games make you violent","aliens built the pyramids","tomatoes are fruit"]
out={'ns':[],'right':[]}
for q in NS:
  sc=S(q);med=float(np.median(sc[::7]));o=np.argsort(-sc);out['ns'].append((q,float(sc[o[0]]),float(sc[o[0]]-med),who[o[0]]))
rng=np.random.default_rng(0)
for lang,ti,vs,ks in cache:
  sc=vs+0.1*ks;med=float(np.median(sc[::7]));top=int(np.argmax(sc))
  out['right'].append((lang,float(sc[ti]),float(sc[ti]-med),int(top==ti)))
json.dump(out,open('calib4.json','w'),default=str)
for x in out['ns']:print(round(x[1],3),round(x[2],3),x[0],x[3])
