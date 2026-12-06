import re,json,subprocess
import os as _os, tempfile as _tf
ROOT=_os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
TMP=_os.path.join(_tf.gettempdir(),"tajweed-build"); _os.makedirs(TMP,exist_ok=True)

s=open(_os.path.join(ROOT,'src','index.html')).read()
def block(start,open_ch,close_ch):
    i=s.index(start)+len(start)-1;assert s[i]==open_ch
    d=0;q=None;k=i
    while True:
        c=s[k]
        if q:
            if c=='\\':k+=2;continue
            if c==q:q=None
        else:
            if c in '"\'`':q=c
            elif c==open_ch:d+=1
            elif c==close_ch:
                d-=1
                if d==0:return s[i:k+1]
        k+=1
dsec=block('const DSEC=[','[',']')
dq=block('const DQ={','{','}')
extra=''.join(m.group(0) for m in re.finditer(r'(?<![A-Za-z_.])DQ\.[a-z_0-9]+=\{[^\n]*?\};',s))
js=f'const DQ={dq};{extra.replace(chr(10),"")}const DSEC={dsec};require("fs").writeFileSync("'+TMP.replace("\\","/")+'/sec.json",JSON.stringify({DQ,DSEC}))'
open(TMP+'/ev.js','w').write(js)
r=subprocess.run(['node',TMP+'/ev.js'],capture_output=True,text=True);print(r.stderr[:500])
d=json.load(open(TMP+'/sec.json'));print(len(d['DSEC']),len(d['DQ']))
print([ (x['id'],x['tab'],len(x.get('items',[])),x.get('soon')) for x in d['DSEC']][:80])
