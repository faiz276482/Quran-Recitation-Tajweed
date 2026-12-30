import sys
E={'L':"There is no god but Allah",'S':"Glory be to Allah, and praise",
'T':"There is no god but Allah alone, without partner; His is the dominion and His is the praise, and He has power over everything",
'F':"Glory be to Allah, praise be to Allah, there is no god but Allah, and Allah is the greatest",
'H':"There is no might and no power except by Allah"}
U={'L':"اللہ کے سوا کوئی معبود نہیں",'S':"اللہ پاک ہے اور اس کی تعریف کے ساتھ",
'T':"اللہ کے سوا کوئی معبود نہیں، وہ اکیلا ہے، اس کا کوئی شریک نہیں، اسی کی بادشاہی ہے اور اسی کی تعریف ہے، اور وہ ہر چیز پر قادر ہے",
'F':"اللہ پاک ہے، سب تعریف اللہ کے لیے ہے، اللہ کے سوا کوئی معبود نہیں، اور اللہ سب سے بڑا ہے",
'H':"اللہ کے سوا نہ کوئی طاقت ہے نہ قوت"}
o=[]
for l in open(sys.argv[1]):
    m=E if l[0] in 'EN' else U
    for k,v in m.items(): l=l.replace('@%s@'%k,v)
    assert '@' not in l,l
    o.append(l)
open(sys.argv[2],'w').write(''.join(o))
