# Дауыс бөліктерін біріктіреді, уақыт кестесін (timeline.json), музыка мен дыбыс эффектілерін жасайды.
import json,subprocess,numpy as np,wave,os
R=48000;os.chdir(os.path.dirname(os.path.abspath(__file__)))
V='../../дауыс/түркістан/';FF=subprocess.check_output(['node','-e','console.log(require("@ffmpeg-installer/ffmpeg").path)'],cwd='../..').decode().strip()
txt=json.load(open('мәтін.json'))
blocks=[['s1'],['s2'],['s3','s4'],['s5'],['s6'],['s7'],['s8','s9'],['s10'],['s11'],['s12'],['s13'],['s14','s15'],['s16','s17'],['s18'],['s19','s20'],['s21','s22','s23'],['s24','s25'],['s26','s27','s28'],['s29','s30']]
def load(f):
    a=subprocess.run([FF,'-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(R),'-'],capture_output=True).stdout
    return np.frombuffer(a,np.float32)
t=0.35;sc=[];bl=[];voice=[]
for bi,b in enumerate(blocks):
    if bi: t+=0.45
    b0=t
    for k,s in enumerate(b):
        if k: t+=0.12
        a=load(V+s+'.mp3');w=json.load(open(V+s+'.json'))
        # басы/соңындағы тыныштықты есепке ал
        sc.append({'id':s,'b':bi,'t0':round(t,3),'dur':round(len(a)/R,3),'text':[x[2] for x in txt if x[0]==s][0],'w0':round(w[0]['t'],3) if w else 0,'w1':round(w[-1]['t']+w[-1]['d'],3) if w else len(a)/R})
        voice.append((t,a));t+=len(a)/R
    bl.append({'b':bi,'t0':round(b0,3),'t1':round(t,3)})
total=round(t+1.6,2)
json.dump({'scenes':sc,'blocks':bl,'dur':total},open('timeline.json','w'),ensure_ascii=False,indent=0)
N=int(total*R);vo=np.zeros(N,np.float32)
for t0,a in voice: i=int(t0*R);vo[i:i+len(a)]+=a
# музыка: жұмсақ электронды фон, 104 BPM
tt=np.arange(N)/R;bpm=104;beat=60/bpm;mu=np.zeros(N,np.float32)
rng=np.random.default_rng(7)
chords=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]
f=lambda m:440*2**((m-69)/12)
bar=beat*4
for ci in range(int(total/bar)+1):
    c=chords[ci%4];s=int(ci*bar*R);e=min(N,int((ci+1)*bar*R))
    if s>=N:break
    x=tt[s:e]-ci*bar;env=np.minimum(1,x/0.6)*np.minimum(1,(bar-x)/0.5)
    for m in c: mu[s:e]+=0.05*env*(np.sin(2*np.pi*f(m)*x)+0.3*np.sin(2*np.pi*f(m)*2.003*x))
    # бас
    mu[s:e]+=0.07*env*np.sin(2*np.pi*f(c[0]-12)*x)
for bi in range(int(total/beat)+1):
    s=int(bi*beat*R)
    if s>=N:break
    L=min(N-s,int(0.25*R));x=np.arange(L)/R
    mu[s:s+L]+=0.35*np.sin(2*np.pi*(50+90*np.exp(-x*30))*x)*np.exp(-x*14)  # kick
    h=int((bi*beat+beat/2)*R)
    if h<N:
        L2=min(N-h,int(0.06*R));mu[h:h+L2]+=0.06*rng.standard_normal(L2)*np.exp(-np.arange(L2)/R*70)
# арпеджио
for k in range(int(total/(beat/2))):
    s=int(k*beat/2*R);
    if s>=N:break
    c=chords[int(k*beat/2/bar)%4];m=c[k%3]+12;L=min(N-s,int(0.3*R));x=np.arange(L)/R
    mu[s:s+L]+=0.035*np.sin(2*np.pi*f(m)*x)*np.exp(-x*9)
fade=np.minimum(1,tt/1.0)*np.minimum(1,(total-tt)/1.5);mu*=fade
# whoosh әр блок басында
sfx=np.zeros(N,np.float32)
for b in bl[1:]:
    s=int((b['t0']-0.45)*R);L=int(0.7*R);x=np.arange(L)/R
    n=rng.standard_normal(L).astype(np.float32)
    # қарапайым төменгі жиілік сүзгісі, жиілігі өзгереді
    y=np.zeros(L,np.float32);a=0
    for i in range(L):
        k=0.02+0.25*np.sin(np.pi*i/L);a+=k*(n[i]-a);y[i]=a
    sfx[s:s+L]+=0.5*y*np.sin(np.pi*x/0.7)**2
mix=vo*1.0+mu*0.32+sfx*0.5
mix/=max(1,np.abs(mix).max()/0.97)
with wave.open('audio.wav','wb') as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((mix*32767).astype(np.int16).tobytes())
print('dur',total,'scenes',len(sc))
