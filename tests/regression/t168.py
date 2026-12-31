"""🔊 Arabic in the books printed without vowel marks (al-Adab al-Mufrad, at-Targhīb, al-Jāmiʿ aṣ-Ṣaghīr; owner, 2027-01-01): the phone's voice reads it, also when the
natural voice is chosen, and a line says that it adds the vowels itself; without an Arabic voice on the phone the natural one is asked; other books are as before."""
import sys
from playwright.sync_api import sync_playwright
B=sys.argv[1] if len(sys.argv)>1 else "http://localhost:8099"
P=F=0
def ok(c,m):
    global P,F
    P+=bool(c);F+=not c;print("PASS" if c else "FAIL",m)
STUB="""window.__say=[];const V=%s;window.SpeechSynthesisUtterance=function(t){this.text=t};Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>V,speak(u){window.__say.push([u.voice&&u.voice.name,u.text]);setTimeout(()=>u.onstart&&u.onstart({}),20)},cancel(){},pause(){},resume(){},addEventListener(){}}});
localStorage.setItem('tts-voice-ar',JSON.stringify(%s));"""
EN="{lang:'en-US',name:'Sam',voiceURI:'s',localService:true}";AR="[{lang:'ar-SA',name:'Majed',voiceURI:'m',localService:true},"+EN+"]";NO="["+EN+"]"
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    def play(h,V,choice):
        x=b.new_context(viewport={"width":390,"height":844},service_workers="block");g=x.new_page();g.on("pageerror",lambda e:errs.append(str(e)))
        g.route("**/*huggingface*/**",lambda r:r.abort());g.add_init_script(STUB%(V,choice));g.goto(B+"/#"+h)
        c=g.locator(".hd [data-hsay=ar]").first;c.wait_for(timeout=30000);c.click();g.wait_for_timeout(900)
        s=g.evaluate("window.__say");n=g.locator(".hdsay").first.inner_text() if g.locator(".hdsay").count() else "";on=g.locator(".hd [data-hsay=ar].on").count()
        if on:c.click();g.wait_for_timeout(200)
        off=g.locator(".hd [data-hsay=ar].on").count();x.close();return s,n,on,off
    for h in ("hadith-adab-1","hadith-mundhiri-1","hadith-suyuti-2"):
        s,n,on,off=play(h,AR,"'piper'");ok(s and s[0][0]=="Majed" and s[0][1].strip() and "no vowel marks" in n and on==1 and off==0,f"{h}: the phone's voice reads it, a line says so, Stop ends it")
    s,n,*_=play("hadith-adab-1",AR,"null");ok(s and "no vowel marks" in n,"no voice chosen yet: it reads at once, without the question about the download")
    s,n,*_=play("hadith-adab-1",NO,"'piper'");ok(not s and "natural Arabic voice" in n,"no Arabic voice on the phone: the natural voice is asked")
    s,n,*_=play("hadith-bukhari-1",AR,"'piper'");ok(not s and "vowel" not in n,"al-Bukhārī with the natural voice chosen: the natural voice, as before")
    s,n,*_=play("hadith-bukhari-1",AR,"''");ok(s and "vowel" not in n,"al-Bukhārī with the phone's voice: no line about vowels")
    b.close()
print("pageerrors",errs);print(f"pass {P} fail {F}");sys.exit(1 if F or errs else 0)
