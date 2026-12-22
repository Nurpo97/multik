import json,subprocess,numpy as np,wave,sys
from pathlib import Path
from PIL import Image
P=Path(__file__).parent; SR=48000
order=[1,2,3,4,8,5,6,7]
texts={1:"Мына сусын тірі! Сенбейсіз бе?",2:"Қымыз бие сүтінен жасалады.",3:"Сүтті сабаға құйып, піспекпен ұзақ піседі.",
4:"Ішінде бактериялар мен ашытқы сүт қантын жеп, көпіршік шығарады. Тілді шымырлататын — сол!",8:"Аздап спирті де бар: шамамен бір-екі пайыз.",
5:"Геродот бие сүтін пісу туралы екі жарым мың жылдай бұрын жазған.",6:"Ал көктемгі қымызмұрындық рәсімі ЮНЕСКО тізіміне енген.",7:"Сіз қымыз ішесіз бе? Пікірге жазыңыз! Тіркелуді ұмытпаңыз!"}
J={i:json.load(open(P/f'assets/qymyz_{i}.json')) for i in order}
end={i:J[i][-1]['t']+J[i][-1]['d'] for i in order}
TOTAL=30.0; tail=1.0
gap=(TOTAL-tail-sum(end.values()))/(len(order)-1); print('gap',round(gap,3))
t=0; scenes=[]
mix=np.zeros(int(SR*TOTAL))
def dec(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',str(f),'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32)
def add(s,at,g=1):
    a=max(0,int(at*SR)); s=s[:len(mix)-a]; mix[a:a+len(s)]+=s*g
for k,i in enumerate(order):
    add(dec(P/f'assets/qymyz_{i}.mp3'),t)
    w=[x for x in texts[i].replace(' — ',' — ').split() if x!='—']
    if len(w)!=len(J[i]): print('MISMATCH',i,w,[x['w'] for x in J[i]])
    scenes.append(dict(id=i,start=0 if k==0 else round(t-gap/2+.05,3),voice=round(t,3),words=[dict(w=a,t=round(t+b['t'],3),e=round(t+b['t']+b['d'],3)) for a,b in zip(w,J[i])]))
    t+=end[i]+gap
rng=np.random.default_rng(3)
def whoosh(d=.5):
    n=int(d*SR); x=rng.standard_normal(n); f=np.fft.rfft(x); 
    out=np.zeros(n); hop=n//24; win=np.hanning(2*hop)
    for k in range(23):
        a=k*hop; seg=x[a:a+2*hop]; F=np.fft.rfft(seg*win[:len(seg)]); fr=np.fft.rfftfreq(len(seg),1/SR)
        c=400+2600*np.sin(np.pi*k/23); F*=np.exp(-((fr-c)/(c*.5))**2); out[a:a+len(seg)]+=np.fft.irfft(F,len(seg))
    out*=np.sin(np.pi*np.arange(n)/n)**1.5; return out/np.abs(out).max()
def hit(d=.45):
    s=np.arange(int(d*SR))/SR; return np.sin(2*np.pi*(55*s+45*(1-np.exp(-s*28))/28*2))*np.exp(-s*9)
for s in scenes[1:]: add(whoosh(),s['start']-.27,.22)
W={s['id']:s for s in scenes}
hits=[W[1]['words'][2]['t'],W[8]['words'][4]['t'],W[6]['words'][4]['t'],W[7]['words'][7]['t']+.4]
for h in hits: add(hit(),h,.22)
pk=np.abs(mix).max(); print('peak',pk)
if pk>.97: mix=np.tanh(mix*1.0)*.97 if False else mix*(.97/pk)
with wave.open(str(P/'public/mix.wav'),'wb') as f:
    f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((mix*32767).astype(np.int16).tobytes())
json.dump(dict(scenes=scenes,hits=hits),open(P/'timing.json','w'),ensure_ascii=False,indent=1)
(P/'timing.ts').write_text('export const T='+json.dumps(dict(scenes=scenes,hits=hits),ensure_ascii=False)+';')
g=rng.normal(128,26,(540,304)); Image.fromarray(np.clip(g,0,255).astype(np.uint8)).resize((1080,1920),Image.BICUBIC).save(P/'public/grain.png')
for s in scenes: print(s['id'],s['start'],s['voice'],[ (w['w'],w['t']) for w in s['words']])
