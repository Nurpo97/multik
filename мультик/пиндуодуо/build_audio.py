# Дауысты жазады (онлайн Дәулет), біріктіреді, уақыт кестесі мен дыбыс эффектілерін жасайды. Фон музыкасы жоқ.
import json,subprocess,numpy as np,wave,os,sys
from concurrent.futures import ThreadPoolExecutor
R=48000;H=os.path.dirname(os.path.abspath(__file__));os.chdir(H+'/../..')
SC=json.load(open(H+'/мәтін.json'))
def tts(s):
    f='дауыс/pdd_'+s[0]
    if os.path.exists(f+'.mp3') and os.path.exists(f+'.txt') and open(f+'.txt').read()==s[1]:return
    r=subprocess.run(['node','дауыс.mjs',s[1],'--дауыс','дәулет','--жылдамдық','-8','--атауы','pdd_'+s[0]],capture_output=True,text=True)
    if '· онлайн ·' not in r.stdout:sys.exit('Онлайн дауыс шықпады: '+r.stdout+r.stderr)
    open(f+'.txt','w').write(s[1])
list(ThreadPoolExecutor(4).map(tts,SC))
FF=subprocess.check_output(['node','-e','console.log(require("@ffmpeg-installer/ffmpeg").path)']).decode().strip()
load=lambda f:np.frombuffer(subprocess.run([FF,'-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32)
t=.25;sc=[];vo=[]
for id,txt in SC:
    a=load(f'дауыс/pdd_{id}.mp3');w=json.load(open(f'дауыс/pdd_{id}.json'));e=min(len(a)/R,w[-1]['t']+w[-1]['d']+.25)
    a=a[:int(e*R)].copy();k=int(.05*R);a[-k:]*=np.linspace(1,0,k)
    sc.append(dict(id=id,t0=round(t,3),t1=round(t+e,3),txt=txt,w=[[x['w'],round(x['t'],3),round(x['d'],3)] for x in w]));vo.append((t,a));t+=e+.4
total=round(t+1.6,2);json.dump(dict(sc=sc,dur=total),open(H+'/timeline.json','w'),ensure_ascii=False)
N=int(total*R);v=np.zeros(N)
for t0,a in vo:i=int(t0*R);v[i:i+len(a)]+=a
L=int(.7*R);x=np.arange(L)/R;ns=np.random.default_rng(3).standard_normal(L);wh=np.zeros(L);a=0.
for i in range(L):a+=(.02+.25*np.sin(np.pi*i/L))*(ns[i]-a);wh[i]=a
wh*=np.sin(np.pi*x/.7)**2;fx=np.zeros(N)
def add(at,s,g):
    i=max(0,int(at*R));q=min(len(s),N-i);fx[i:i+q]+=g*s[:q]
T={s['id']:s['t0'] for s in sc}
x=np.arange(int(.9*R))/R;boom=np.sin(2*np.pi*(42*x+4*(1-np.exp(-x*18))))*np.exp(-x*5)
for k in ('h2','a1','a2','b1','c1','d1','e1','f1'):add(T[k]-.55,wh,.3)
for k in ('a1','b1','c1','d1','e1'):add(T[k]-.05,boom,.35)
add(T['f2']+2.2,np.sin(2*np.pi*1200*x[:6000])*np.exp(-x[:6000]*60),.25)
m=v+fx;m/=max(1,np.abs(m).max()/.97)
w=wave.open(H+'/audio.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((m*32767).astype(np.int16).tobytes());w.close()
print('dur',total);[print(s['id'],s['t0'],s['t1'],len(s['w']),' '.join(q[0] for q in s['w'])) for s in sc]
