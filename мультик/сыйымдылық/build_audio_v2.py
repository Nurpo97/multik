# Дауысты біріктіреді, уақыт кестесін, тыныш фон музыкасын және «вжух» дыбысын жасайды.
import json,subprocess,numpy as np,wave,os
R=48000;os.chdir(os.path.dirname(os.path.abspath(__file__)))
V='../../дауыс/сыйымдылық/';FF=subprocess.check_output(['node','-e','console.log(require("@ffmpeg-installer/ffmpeg").path)'],cwd='../..').decode().strip()
load=lambda f:np.frombuffer(subprocess.run([FF,'-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32)
t=.3;sc=[];vo=[]
for id,_,ch in json.load(open('мәтін_v2.json')):
    a=load(V+id+'.mp3');w=json.load(open(V+id+'.json'));e=w[-1]['t']+w[-1]['d']+.12
    a=a[:int(e*R)].copy();k=int(.05*R);a[-k:]*=np.linspace(1,0,k)
    sc.append(dict(id=id,t0=round(t,3),t1=round(t+e,3),w=[round(x['t'],3) for x in w],ch=ch));vo.append((t,a));t+=e+(.3 if id in('s14',) else .5)
total=round(t+1.9,2);json.dump(dict(sc=sc,dur=total),open('timeline_v2.json','w'),ensure_ascii=False)
N=int(total*R);v=np.zeros(N,np.float32)
for t0,a in vo:i=int(t0*R);v[i:i+len(a)]+=a
tt=np.arange(N)/R;beat=60/100;bar=4*beat;mu=np.zeros(N);f=lambda m:440*2**((m-69)/12);rng=np.random.default_rng(3)
ch=[[57,60,64],[53,57,60],[48,55,64],[55,59,62]]
for c in range(int(total/bar)+1):
    s,e=int(c*bar*R),min(N,int((c+1)*bar*R))
    if s>=N:break
    x=tt[s:e]-c*bar;en=np.minimum(1,x/.5)*np.minimum(1,(bar-x)/.4)
    for m in ch[c%4]:mu[s:e]+=.05*en*(np.sin(2*np.pi*f(m)*x)+.3*np.sin(4.01*np.pi*f(m)*x))
    mu[s:e]+=.08*en*np.sin(2*np.pi*f(ch[c%4][0]-12)*x)
for k in range(int(total/(beat/2))):
    s=int(k*beat/2*R);L=min(N-s,int(.35*R));x=np.arange(L)/R;m=ch[int(k*beat/2/bar)%4][[0,1,2,1][k%4]]+12
    mu[s:s+L]+=.05*np.sin(2*np.pi*f(m)*x)*np.exp(-x*9)
    if k%4==0:mu[s:s+L]+=.25*np.sin(2*np.pi*(48*x+3*(1-np.exp(-x*30))))*np.exp(-x*13)
mu*=np.minimum(1,tt)*np.minimum(1,(total-tt)/1.5)
b=int(.01*R);env=np.convolve(np.abs(v[:N//b*b]).reshape(-1,b).max(1),np.ones(40)/40,'same');duck=1-.45*np.clip(np.interp(tt,np.arange(len(env))*.01,env)*6,0,1)
L=int(.7*R);x=np.arange(L)/R;ns=rng.standard_normal(L);wh=np.zeros(L);a=0.
for i in range(L):a+=(.02+.25*np.sin(np.pi*i/L))*(ns[i]-a);wh[i]=a
wh*=np.sin(np.pi*x/.7)**2;fx=np.zeros(N)
def add(at,s,g):
    i=max(0,int(at*R));q=min(len(s),N-i);fx[i:i+q]+=g*s[:q]
T={s['id']:s for s in sc}
for s in sc[1:]:add(s['t0']-.45,wh,.25)
x=np.arange(int(.9*R))/R;boom=np.sin(2*np.pi*(42*x+4*(1-np.exp(-x*18))))*np.exp(-x*5)
for id,w in [('c'+str(i),5) for i in range(2,7)]+[('sum',4),('s15',3)]:add(T[id]['t0']+T[id]['w'][w],boom,.35)
add(T['s17']['t0']+1.25,np.sin(2*np.pi*1200*x[:3000])*np.exp(-x[:3000]*90),.3)
mix=v+mu*.32*duck+fx;pk=np.abs(mix).max();mix/=max(1,pk/.97)
w=wave.open('audio_v2.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((mix*32767).astype(np.int16).tobytes());w.close()
rms=lambda z:20*np.log10(np.sqrt(np.mean(z**2)));sp=np.interp(tt,np.arange(len(env))*.01,env)>.05
print('dur',total,'peak',round(float(pk),2),'дауыс/музыка дБ',round(float(rms(v[sp])-rms((mu*.32*duck)[sp])),1))
