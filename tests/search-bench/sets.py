import json,sys
A='../../archive/smart-search-study-2026-12-19/tests/'
S=[json.load(open(A+f'sample500{x}.json')) for x in('','b','c')];out=[]
def L(f):
    n={};exec(open(A+f).read(),n);return n
for name,s,p in(('T1',S[0],'b'),('T2',S[1],'c'),('T3',S[2],'d')):
    for k in range(1,6):
        n=L(f'{p}{k}.py')
        for i,q in enumerate(n['Q']):
            if q!='SKIP' and not(p=='b' and k==2 and i==28):out.append([name,q,s[(k-1)*100+i][:2]])
        for g,q in n.get('UR',{}).items():out.append(['T1',q,s[g][:2]])
for g,q in L('roman.py')['RU'].items():out.append(['RU',q,S[0][g][:2]])
# searches the owner reported from his phone: add each new one to reported.json
for q,w in json.load(open('reported.json')):out.append(['RU reported',q,w])
for f in('fake20_modern.py','fake100_set1.py','fake100_set2.py'):
    n=L(f);v=next(v for k,v in n.items() if isinstance(v,list));out+=[['F'+f[4:-3],q,None] for q in v]
json.dump(out,open('sets.json','w'),ensure_ascii=False)
import collections;print(collections.Counter(x[0] for x in out))
